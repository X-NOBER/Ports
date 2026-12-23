#include maps\_utility;
#include common_scripts\utility;
#include maps\_zombiemode_utility;

#using_animtree( "generic_human" );

// CS mod test, not a port. Opt-in headless fixture; actual input, target acquisition and damage stay native.
say( text )
{
	LogPrint( "knife_bo: " + text + "\n" );
}

main()
{
	flag_wait( "all_players_spawned" );
	players = get_players();
	player = players[0];
	player EnableInvulnerability();
	wait( 3 );
	weapon = "m1911_zm";
	if ( GetDvarInt( #"cs_mode" ) != 0 ) { weapon = player CSKnifeWeapon(); }
	player GiveWeapon( weapon );
	player SwitchToWeapon( weapon );
	// Arm A: starting pistol and the player's knife_zm, exactly as a fresh retail game.
	base = ( -102, -1256, 82.625 ); // fixed Kino start-room location in every arm
	eye = player GetEye();
	best = 0;
	yaw = 0;
	for ( a = 0; a < 360; a += 30 )
	{
		trace = BulletTrace( eye, eye + AnglesToForward( ( 0, a, 0 ) ) * 400, false, player );
		if ( trace["fraction"] > best )
		{
			best = trace["fraction"];
			yaw = a;
		}
	}
	forward = AnglesToForward( ( 0, yaw, 0 ) );
	say( "base " + base + " yaw " + yaw + " room " + best * 400 );
	// The nearest exterior goal with boards is the start-room window. Preserve its native boards.
	goals = GetStructArray( "exterior_goal", "targetname" );
	window = undefined;
	near = 999999;
	for ( i = 0; i < goals.size; i++ )
	{
		if ( IsDefined( goals[i].barrier_chunks ) && goals[i].barrier_chunks.size > 0
			&& Distance( goals[i].origin, base ) < near )
		{
			window = goals[i];
			near = Distance( goals[i].origin, base );
		}
	}
	case_count = 20;
	capture = GetDvarInt( #"cs_knife3_blood" ) == 1;
	if ( capture ) { case_count = 2; }
	for ( case_index = 0; case_index < case_count; case_index++ )
	{
		// Preserve all knife2 cases at full damage; add half/full cases before acquiring Bowie/insta-kill.
		n = case_index;
		if ( capture )
		{
			n = 0;
			type = "default";
			if ( case_index == 1 ) { type = "karambit"; }
			if ( GetDvarInt( #"cs_mode" ) == 0 ) { type = "stock" + case_index; }
			SetDvar( "cs_knife3_case", type );
			if ( case_index == 1 && GetDvarInt( #"cs_mode" ) != 0 )
			{
				SetDvar( "kisak_testclient_keys", ( GetTime() + 100 ) + " 100000|0 cs_knife_set karambit" );
				wait( 2 );
			}
		}
		if ( case_index >= 9 && case_index <= 12 ) { n = case_index + 2; }
		if ( case_index == 13 ) { n = 9; }
		if ( case_index == 14 || case_index == 15 ) { n = case_index + 1; }
		if ( case_index == 16 ) { n = 10; }
		SetDvar( "cs_knife_light_scale", "1" );
		if ( n >= 11 ) { SetDvar( "cs_knife_light_scale", "0.5" ); }
		name = "inside";
		dist = 40;
		stand = base;
		face = yaw;
		if ( n == 1 ) { name = "lunge"; dist = 80; }
		if ( n == 2 ) { name = "outside"; dist = 200; }
		if ( n == 3 ) { name = "miss"; dist = 300; }
		health = 5000;
		if ( n == 5 ) { name = "right"; }
		if ( n == 6 ) { name = "repeat"; }
		if ( n == 7 ) { name = "round1"; health = 150; }
		if ( n == 8 ) { name = "round3"; health = 350; }
		if ( n == 9 )
		{
			name = "bowie5";
			health = 550;
			player GiveWeapon( "bowie_knife_zm" );
		}
		if ( n == 10 )
		{
			name = "instakill";
		}
		if ( n == 11 ) { name = "light5000"; }
		if ( n == 12 ) { name = "heavy5000"; }
		if ( n == 13 ) { name = "light150"; health = 150; }
		if ( n == 14 ) { name = "heavy150"; health = 150; }
		if ( n == 15 ) { name = "bowie_light"; }
		if ( n == 16 ) { name = "bowie_heavy"; }
		if ( n == 17 ) { name = "instaright"; }
		if ( n == 18 ) { name = "wall"; dist = 300; }
		if ( n == 19 ) { name = "instalight"; }
		pos = base + forward * dist;
		if ( n == 4 )
		{
			name = "window";
			if ( !IsDefined( window ) )
			{
				say( "FAIL no boarded window" );
				continue;
			}
			pos = window.origin;
			toward = VectorNormalize( ( base[0] - pos[0], base[1] - pos[1], 0 ) );
			stand = pos + toward * 40;
			angles = VectorToAngles( pos - stand );
			face = angles[1];
			say( "window origin " + pos + " stand " + stand + " boards " + window.barrier_chunks.size );
		}
		SetDvar( "cs_knife_bo_case", name );
		target = undefined;
		for ( w = 0; w < 400 && !IsDefined( target ); w++ )
		{
			zombies = GetAiSpeciesArray( "axis", "all" );
			for ( z = 0; z < zombies.size; z++ )
			{
				if ( IsAlive( zombies[z] ) ) { target = zombies[z]; break; }
			}
			wait( 0.05 );
		}
		if ( !IsDefined( target ) ) { say( "FAIL no zombie" ); return; }
		target.health = health;
		target StopAnimScripted( 0 ); // cancel window/entry root motion before fixing its position
		player SetOrigin( stand );
		player SetPlayerAngles( ( ATan( 22 / dist ), face, 0 ) );
		if ( name == "wall" ) { player SetPlayerAngles( ( 85, face, 0 ) ); }
		target ForceTeleport( pos, ( 0, face + 180, 0 ) );
		// Console button commands enter before next frame's native aim assist; 'hold bit' is injected later.
		button = "attack";
		if ( GetDvarInt( #"cs_mode" ) == 0 ) { button = "melee"; }
		if ( ( name == "right" || name == "heavy5000" || name == "heavy150" || name == "bowie_heavy" || name == "instaright" )
			&& GetDvarInt( #"cs_mode" ) != 0 ) { button = "speed_throw"; }
		if ( name == "instakill" || name == "instaright" || name == "instalight" )
		{
			level thread maps\_zombiemode_powerups::specific_powerup_drop( "insta_kill", stand );
		}
		start = GetTime() + 1200;
		keys = start + " 100000|0 +" + button + "|60 -" + button;
		if ( name == "light150" && GetDvarInt( #"cs_mode" ) != 0 )
		{
			keys += "|850 +attack|910 -attack";
		}
		if ( name == "round3" || ( name == "repeat" && GetDvarInt( #"cs_mode" ) == 0 ) )
		{
			keys += "|850 +" + button + "|910 -" + button + "|1700 +" + button + "|1760 -" + button;
		}
		if ( name == "repeat" && GetDvarInt( #"cs_mode" ) != 0 )
		{
			keys = start + " 100000|0 +attack|2000 -attack";
		}
		// Capture after the last attack's recovery; the existing mid-swing sheet is separate evidence.
		keys += "|2600 screenshotJpeg knife2_" + GetDvar( #"cs_knife_bo_arm" ) + "_" + name + "_after";
		if ( name == "inside" || name == "light5000" || name == "heavy5000" )
		{
			keys += "|140 screenshotJpeg knife3_" + GetDvar( #"cs_knife_bo_arm" ) + "_" + name + "_blood";
		}
		SetDvar( "kisak_testclient_keys", keys );
		score = player.score;
		say( "case " + name + " start " + start + " hp " + target.health + " score " + score
			+ " target " + target GetEntityNumber() );
		for ( t = 0; t < 80; t++ )
		{
			if ( IsAlive( target ) )
			{
				target StopAnimScripted( 0 );
				target ForceTeleport( pos, ( 0, face + 180, 0 ) );
				if ( name == "window" )
				{
					// Use the same stopped standing-idle pose in each game before native acquisition.
					target SetAnimKnob( %ai_zombie_idle_v1_delta, 1, 0, 0 );
					target SetAnimTime( %ai_zombie_idle_v1_delta, 0 );
				}
			}
			wait( 0.05 );
		}
		hp = 0;
		endpos = pos;
		if ( IsDefined( target ) && IsAlive( target ) ) { hp = target.health; }
		if ( IsDefined( target ) ) { endpos = target.origin; }
		say( "case " + name + " end hp " + hp + " points " + ( player.score - score )
			+ " move " + Distance( player.origin, stand ) + " targetpos " + endpos );
	}
	say( "done" );
	SetDvar( "kisak_testclient_keys", ( GetTime() + 1000 ) + " 100000|0 quit" );
}
