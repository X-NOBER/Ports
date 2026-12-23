#include maps\_utility;
#include common_scripts\utility;
#include maps\_zombiemode_utility;

//-------------------------------------------------------------------------------
// CS mod, TEST ONLY (not a port, not part of the game): the per-zombie logger of the "zombies get stuck" lane
// (notes/cs2/PROGRESS-riese.md). It reads the retail scripts' own fields and changes nothing a zombie does. Works in
// every mode with the mod folder loaded (cs_mode 1 and cs_mode 0), any zombies map.
//   cs_zm_trace 1        the logger: lines "cszt ..." in <fs_game>/games_mp.log (reduce: tools/cs2/zm_trace.mjs)
//   cs_zm_trace_bots N   N test clients join before the game starts (a co-op game of N + 1 players)
//   cs_zm_trace_hold 1   the test players: every player stands where he spawned and cannot be hurt; a zombie that has
//                        been within 110 units of a player for cs_zm_trace_kill seconds (default 3) is killed in that
//                        player's name (the game's own damage path). So zombies have to come in by themselves, and
//                        one that does not is never helped: the round waits for the retail failsafe.
//   cs_zm_trace_hold 2   as 1, but each player stands at one of the windows nearest to the start (player i at window
//                        i, cs_zm_trace_hold_dist units inside its node, default 100), where players stand in the
//                        first rounds
//   cs_zm_trace_rounds N the line "cszt done" when round N is finished (default 8)
// Lines (t = level ms, o = origin):
//   S <id> spawn      E <id> state change      K <id> has not left a 24 unit circle for 10 s (every 5 s)
//   D <id> death      R round start            B <id> bad_path notify
// States: spawn (rising / before zombie_think has picked a window), goto (walking to its window's node), nospot
// (at the window, all three attack spots taken), tospot (walking to its attack spot), tear (at its spot: boards),
// enter (find_flesh started, not yet through the window), inside (zombie_complete_emerging_into_playable_area), dog.
//-------------------------------------------------------------------------------

main_end()
{
	if ( GetDvarInt( #"cs_zm_trace_bots" ) > 0 )
	{
		level thread cszt_bots( GetDvarInt( #"cs_zm_trace_bots" ) );
	}
	if ( GetDvarInt( #"cs_zm_trace" ) == 1 )
	{
		level thread cszt_main();
	}
}


cszt_log( msg )
{
	LogPrint( "cszt " + msg + "\n" );
}


cszt_str( value )
{
	if ( !IsDefined( value ) )
	{
		return "-";
	}
	return "" + value;
}


cszt_bots( count )
{
	// (while the map loads the server takes no client: from its first frames on it does)
	for ( n = 0; n < count; n++ )
	{
		bot = undefined;
		for ( i = 0; i < 100 && !IsDefined( bot ); i++ )
		{
			wait( 0.05 );
			bot = AddTestClient();
		}
		if ( !IsDefined( bot ) )
		{
			cszt_log( "bots: AddTestClient gave nothing for bot " + n );
			return;
		}
		cszt_log( "bots: bot " + n + " joined as entity " + bot GetEntityNumber() + " at t " + GetTime() );
	}
}


cszt_main()
{
	flag_wait( "all_players_connected" );
	flag_wait( "all_players_spawned" );
	wait( 2 );
	level.cszt_next = 0;
	players = get_players();
	list = "";
	for ( i = 0; i < players.size; i++ )
	{
		list = list + " p" + i + " " + players[i].origin;
	}
	cszt_log( "start t " + GetTime() + " map " + ToLower( GetDvar( #"mapname" ) ) + " cs_mode " + GetDvarInt( #"cs_mode" ) + " players " + players.size
		+ " solo " + flag( "solo_game" ) + " hold " + GetDvarInt( #"cs_zm_trace_hold" ) + " windows " + level.exterior_goals.size + list );
	for ( i = 0; i < level.exterior_goals.size; i++ )
	{
		goal = level.exterior_goals[i];
		chunks = 0;
		if ( IsDefined( goal.barrier_chunks ) )
		{
			chunks = goal.barrier_chunks.size;
		}
		cszt_log( "W " + i + " o " + goal.origin + " ang " + goal.angles[1] + " zone " + cszt_str( goal.script_string ) + " nw " + cszt_str( goal.script_noteworthy )
			+ " chunks " + chunks );
	}
	if ( GetDvarInt( #"cs_zm_trace_hold" ) > 0 )
	{
		level thread cszt_hold( GetDvarInt( #"cs_zm_trace_hold" ) );
	}
	level thread cszt_rounds();
	for ( ;; )
	{
		wait( 0.1 );
		zombies = GetAiSpeciesArray( "axis", "all" );
		for ( i = 0; i < zombies.size; i++ )
		{
			if ( IsAlive( zombies[i] ) && !IsDefined( zombies[i].cszt_id ) )
			{
				zombies[i].cszt_id = level.cszt_next;
				level.cszt_next++;
				zombies[i] thread cszt_zombie();
			}
		}
	}
}


cszt_rounds()
{
	want = GetDvarInt( #"cs_zm_trace_rounds" );
	if ( want < 1 )
	{
		want = 8;
	}
	last = 0;
	for ( ;; )
	{
		wait( 0.25 );
		if ( !IsDefined( level.round_number ) || level.round_number == last )
		{
			continue;
		}
		last = level.round_number;
		players = get_players();
		cszt_log( "R " + last + " t " + GetTime() + " players " + players.size + " timeout_spawn " + level.zombies_timeout_spawn + " timeout_play "
			+ level.zombies_timeout_playspace + " spawned " + level.cszt_next + " dog_round " + flag( "dog_round" ) );
		if ( last == want + 1 )
		{
			cszt_log( "done: " + want + " rounds finished, t " + GetTime() );
		}
	}
}


cszt_window_index( node )
{
	if ( !IsDefined( node ) )
	{
		return -1;
	}
	for ( i = 0; i < level.exterior_goals.size; i++ )
	{
		if ( level.exterior_goals[i] == node )
		{
			return i;
		}
	}
	return -1;
}


cszt_state()
{
	if ( is_true( self.isdog ) )
	{
		return "dog";
	}
	if ( is_true( self.completed_emerging_into_playable_area ) )
	{
		return "inside";
	}
	if ( !IsDefined( self.first_node ) )
	{
		return "spawn";
	}
	if ( !is_true( self.got_to_entrance ) )
	{
		return "goto";
	}
	if ( !self.ignoreall )
	{
		return "enter";
	}
	if ( !IsDefined( self.attacking_spot_index ) || !IsDefined( self.attacking_spot ) )
	{
		return "nospot";
	}
	if ( Distance2D( self.origin, self.attacking_spot ) > 4 )
	{
		return "tospot";
	}
	return "tear";
}


cszt_player_dist()
{
	players = get_players();
	best = 99999;
	for ( i = 0; i < players.size; i++ )
	{
		dist = Distance( self.origin, players[i].origin );
		if ( dist < best )
		{
			best = dist;
		}
	}
	return int( best );
}


cszt_zombie()
{
	self endon( "death" );
	id = self.cszt_id;
	self.cszt_state = "new";
	self.cszt_badpath = 0;
	self thread cszt_death( id, GetTime() );
	self thread cszt_badpath_watch( id );
	cszt_log( "S " + id + " t " + GetTime() + " r " + level.round_number + " ent " + self GetEntityNumber() + " o " + self.origin + " sn "
		+ cszt_str( self.script_noteworthy ) + " ss " + cszt_str( self.script_string ) + " tg " + cszt_str( self.target ) + " dog " + is_true( self.isdog ) );
	ref_origin = self.origin;
	ref_time = GetTime();
	last_stuck = 0;
	for ( ;; )
	{
		now = self cszt_state();
		if ( now != self.cszt_state )
		{
			cszt_log( "E " + id + " t " + GetTime() + " " + self.cszt_state + " > " + now + " o " + self.origin + " w " + cszt_window_index( self.first_node )
				+ " spot " + cszt_str( self.attacking_spot_index ) );
			self.cszt_state = now;
			// (a new state starts its own standing time: the board tearing before it is not part of it)
			ref_origin = self.origin;
			ref_time = GetTime();
		}
		t = GetTime();
		if ( Distance( self.origin, ref_origin ) >= 24 )
		{
			ref_origin = self.origin;
			ref_time = t;
		}
		else if ( t - ref_time >= 10000 && t - last_stuck >= 5000 )
		{
			last_stuck = t;
			spot_dist = -1;
			if ( IsDefined( self.attacking_spot ) )
			{
				spot_dist = int( Distance2D( self.origin, self.attacking_spot ) );
			}
			chunks = "-";
			if ( IsDefined( self.first_node ) && IsDefined( self.first_node.barrier_chunks ) )
			{
				chunks = "up";
				if ( all_chunks_destroyed( self.first_node.barrier_chunks ) )
				{
					chunks = "down";
				}
			}
			cszt_log( "K " + id + " t " + t + " r " + level.round_number + " st " + self.cszt_state + " for " + ( t - ref_time ) + " o " + self.origin
				+ " pd " + self cszt_player_dist() + " w " + cszt_window_index( self.first_node ) + " spot " + cszt_str( self.attacking_spot_index )
				+ " sd " + spot_dist + " chunks " + chunks + " gp " + self.goalpos + " gr " + self.goalradius + " bp " + self.cszt_badpath
				+ " ia " + self.ignoreall );
		}
		wait( 0.25 );
	}
}


cszt_badpath_watch( id )
{
	self endon( "death" );
	for ( ;; )
	{
		self waittill( "bad_path" );
		self.cszt_badpath++;
		if ( self.cszt_badpath <= 3 )
		{
			cszt_log( "B " + id + " t " + GetTime() + " st " + self.cszt_state + " o " + self.origin + " gp " + self.goalpos + " n " + self.cszt_badpath );
		}
		wait( 0.5 );
	}
}


cszt_death( id, born )
{
	self waittill( "death", attacker );
	by = "none";
	if ( IsDefined( attacker ) )
	{
		by = "other";
		if ( IsPlayer( attacker ) )
		{
			by = "player";
		}
	}
	if ( !IsDefined( self ) )
	{
		cszt_log( "D " + id + " t " + GetTime() + " life " + ( GetTime() - born ) + " by " + by + " st gone" );
		return;
	}
	cszt_log( "D " + id + " t " + GetTime() + " life " + ( GetTime() - born ) + " by " + by + " st " + self.cszt_state + " o " + self.origin + " pd "
		+ self cszt_player_dist() + " held " + is_true( self.cszt_holdkill ) + " w " + cszt_window_index( self.first_node ) );
}


// cs_zm_trace_hold: the standing test players
cszt_hold( mode )
{
	kill_ms = GetDvarFloat( #"cs_zm_trace_kill" ) * 1000;
	if ( kill_ms <= 0 )
	{
		kill_ms = 3000;
	}
	players = get_players();
	if ( mode == 2 )
	{
		// player i at the i-th nearest window: cs_zm_trace_hold_dist units (default 100) from its outside node into
		// the building (the node looks into the building), facing the window
		inside = GetDvarInt( #"cs_zm_trace_hold_dist" );
		if ( inside == 0 )
		{
			inside = 100;
		}
		goals = get_array_of_closest( players[0].origin, level.exterior_goals, undefined, players.size );
		for ( i = 0; i < players.size && i < goals.size; i++ )
		{
			spot = goals[i].origin + AnglesToForward( goals[i].angles ) * inside;
			players[i] SetOrigin( spot + ( 0, 0, 8 ) );
			players[i] SetPlayerAngles( ( 0, goals[i].angles[1] + 180, 0 ) );
			cszt_log( "hold: player " + i + " at window " + cszt_window_index( goals[i] ) + " " + goals[i].origin );
		}
		wait( 0.5 );
	}
	for ( i = 0; i < players.size; i++ )
	{
		players[i].cszt_home = players[i].origin;
		cszt_log( "hold: player " + i + " home " + players[i].origin );
	}
	for ( ;; )
	{
		wait( 0.25 );
		players = get_players();
		for ( i = 0; i < players.size; i++ )
		{
			players[i] EnableInvulnerability();
			if ( IsDefined( players[i].cszt_home ) && Distance( players[i].origin, players[i].cszt_home ) > 48 )
			{
				players[i] SetOrigin( players[i].cszt_home );	// (pushed away by the crowd)
			}
		}
		zombies = GetAiSpeciesArray( "axis", "all" );
		t = GetTime();
		for ( i = 0; i < zombies.size; i++ )
		{
			zombie = zombies[i];
			if ( !IsAlive( zombie ) )
			{
				continue;
			}
			near = undefined;
			for ( j = 0; j < players.size; j++ )
			{
				if ( Distance( zombie.origin, players[j].origin ) < 110 )
				{
					near = players[j];
					break;
				}
			}
			if ( !IsDefined( near ) )
			{
				zombie.cszt_near_t = undefined;
				continue;
			}
			if ( !IsDefined( zombie.cszt_near_t ) )
			{
				zombie.cszt_near_t = t;
			}
			else if ( t - zombie.cszt_near_t >= kill_ms )
			{
				zombie.cszt_holdkill = true;
				zombie DoDamage( zombie.health + 666, zombie.origin, near );
			}
		}
	}
}
