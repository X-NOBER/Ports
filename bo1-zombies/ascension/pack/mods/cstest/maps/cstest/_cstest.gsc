#include maps\_utility;
#include common_scripts\utility;
#include maps\_zombiemode_utility;

// CS GUN TEST MOD: the player gets the CS weapons (cs_ak47_zm = AK-47, cs_glock_zm = Glock-18, knife_ballistic_zm = knife) with full ammo, god mode,
// reserve refilled every 10 s, zombies off unless cs_zombies is 1. The CS handling itself is engine side (cs_mode 1,
// src/bgame/bg_cs_weapon.cpp, the named weapons cs_<name>_zm in bg_cs_arsenal.cpp); this script only sets the scene.
// Any other CS gun: the console command cs_give <weapon> (cs_give m4a4, cs_give awp, cs_give ak47+ = upgraded).
// Hooked on Five (maps\zombie_pentagon_ffotd.gsc) and on every other zombies map, Kino included (maps\_zombiemode_ffotd.gsc).

main_start()
{
}


main_end()
{
	level thread cstest_zombies_switch();
	level thread cstest_main();
	// three held weapons: zombies takes everything away from a player with more than two (player_too_many_weapons_monitor)
	level.player_too_many_weapons_monitor_callback = ::cstest_weapon_limit_off;
}


cstest_weapon_limit_off( weapons )
{
	return false;
}


cstest_log( msg )
{
	PrintLn( "cstest: " + msg );
}


cstest_main()
{
	flag_wait( "all_players_connected" );
	flag_wait( "all_players_spawned" );
	wait( 1 );

	// the CS weapons: with cs_mode 1 the engine has every CS2 gun as cs_<name>_zm (table: src/bgame/cs_weapons); with
	// cs_mode 0 those names do not exist and the test gives the BO1 guns it always gave
	level.cstest_weapons = [];
	if ( GetDvarInt( #"cs_mode" ) == 1 )
	{
		level.cstest_weapons[0] = "cs_ak47_zm";	// AK-47
		level.cstest_weapons[1] = "cs_glock_zm";	// Glock-18
	}
	else
	{
		level.cstest_weapons[0] = "ak74u_zm";
		level.cstest_weapons[1] = "m1911_zm";
	}
	level.cstest_weapons[2] = "knife_ballistic_zm";	// knife (the only knife def that is a held weapon)
	start = GetDvar( #"cs_start" );	// the one in your hands at the start: ak47 / glock / knife (or the weapon name)
	if ( start == "knife" )
	{
		start = "knife_ballistic_zm";
	}
	else if ( start == "glock" || start == "m1911_zm" || start == "cs_glock_zm" )
	{
		start = level.cstest_weapons[1];
	}
	else if ( start != "knife_ballistic_zm" )
	{
		start = level.cstest_weapons[0];
	}
	cstest_log( "start, weapon " + start + ", cs_mode " + GetDvarInt( #"cs_mode" ) );
	players = get_players();
	for ( i = 0; i < players.size; i++ )
	{
		players[i] thread cstest_player( start );
	}
	if ( GetDvarInt( #"cs_knife_test" ) > 0 )
	{
		level thread cstest_knife_test( players[0] );
	}
	if ( GetDvarInt( #"cs_nade_test" ) == 1 )
	{
		level thread cstest_nade_test( players[0] );
	}
	if ( GetDvarInt( #"cs_shot_test" ) == 1 || GetDvar( #"cs_shot_perks" ) != "" )
	{
		level thread cstest_shot_test( players[0] );	// shotguns: pellets, damage, points, perks (end of this file)
	}
}


cstest_player( start )
{
	self endon( "disconnect" );

	self EnableInvulnerability();
	self SetClientDvar( "cg_fov", "90" );	// CS: 90 deg horizontal at 4:3, which is what cg_fov measures
	if ( GetDvarInt( #"cs_mode" ) == 1 && self HasWeapon( "m1911_zm" ) )
	{
		self TakeWeapon( "m1911_zm" );	// the starting pistol: the CS pistol slot is the Glock-18's
	}
	for ( i = 0; i < level.cstest_weapons.size; i++ )
	{
		weapon = level.cstest_weapons[i];
		if ( i == 2 )
		{
			weapon = self CSKnifeWeapon();
		}
		if ( !self HasWeapon( weapon ) )
		{
			if ( i < 2 && GetDvarInt( #"cs_mode" ) != 1 )
			{
				self maps\_zombiemode_weapons::weapon_give( weapon );
			}
			else
			{
				self GiveWeapon( weapon );	// past the two-weapon limit: weapon_give would take the held one away
			}
		}
		self GiveMaxAmmo( weapon );
		self SetWeaponAmmoClip( weapon, WeaponClipSize( weapon ) );
	}
	if ( start == "knife_ballistic_zm" )
	{
		start = self CSKnifeWeapon();
	}
	self SwitchToWeapon( start );
	self thread cstest_grenades();
	if ( GetDvarInt( #"cs_hints" ) != 1 )
	{
		// the start-of-game text is off unless asked for
	}
	else if ( GetDvarInt( #"cs_mode" ) == 1 )
	{
		self IPrintLnBold( "CS test: AK-47 + Glock-18 + knife + HE grenade (right mouse = Glock burst / knife stab / underhand throw)" );
		self IPrintLnBold( "CS keys: 1 2 3 weapons, 4 grenade, Q last, F inspect, CTRL duck, SHIFT walk, E use" ); // cs-controls
	}
	else
	{
		self IPrintLnBold( "CS test: cs_mode is 0, the guns handle like BO1" );
	}
	cstest_log( "player ready, current " + self GetCurrentWeapon() + ", clip " + self GetWeaponAmmoClip( start )
		+ ", " + level.cstest_weapons[0] + " " + self GetWeaponAmmoClip( level.cstest_weapons[0] ) + "/" + self GetWeaponAmmoStock( level.cstest_weapons[0] )
		+ ", " + level.cstest_weapons[1] + " " + self GetWeaponAmmoClip( level.cstest_weapons[1] ) + "/" + self GetWeaponAmmoStock( level.cstest_weapons[1] ) );

	for ( ;; )
	{
		wait( 10 );
		self EnableInvulnerability();
		if ( GetDvarInt( #"cs_norefill" ) == 1 )	// cs_norefill 1: run dry (the empty click)
		{
			continue;
		}
		for ( i = 0; i < level.cstest_weapons.size; i++ )
		{
			if ( self HasWeapon( level.cstest_weapons[i] ) )
			{
				self GiveMaxAmmo( level.cstest_weapons[i] );	// reserve only: CS has a magazine, so the clip is yours to empty
			}
		}
	}
}


// Grenades: the count is zombies' own (frag_grenade_zm: the round scripts give 2 to 4, the maximum is 4; nothing here
// changes those rules). For the test only: when the player has had none for 3 s, they get the maximum back, so
// throwing is never over. cs_norefill 1 turns this off too (to see the last grenade switch back to the previous weapon).
// cs_nade_refill <seconds> changes the 3 s; 0 = topped up to the maximum all the time (the headless flight checks).
cstest_grenades()
{
	self endon( "disconnect" );

	lethal = self get_player_lethal_grenade();
	cstest_log( "grenades: " + lethal + " x " + self GetWeaponAmmoClip( lethal ) + " of " + WeaponClipSize( lethal ) );
	self thread cstest_grenade_watch();
	empty = 0;
	for ( ;; )
	{
		wait( 0.5 );
		lethal = self get_player_lethal_grenade();
		delay = 3;
		if ( GetDvar( #"cs_nade_refill" ) != "" )
		{
			delay = GetDvarFloat( #"cs_nade_refill" );
		}
		if ( !self HasWeapon( lethal ) || GetDvarInt( #"cs_norefill" ) == 1 )
		{
			empty = 0;
			continue;
		}
		if ( delay <= 0 )
		{
			if ( self GetWeaponAmmoClip( lethal ) < WeaponClipSize( lethal ) )
			{
				self SetWeaponAmmoClip( lethal, WeaponClipSize( lethal ) );
			}
			continue;
		}
		if ( self GetWeaponAmmoClip( lethal ) > 0 )
		{
			empty = 0;
			continue;
		}
		empty += 0.5;
		if ( empty >= delay )
		{
			self SetWeaponAmmoClip( lethal, WeaponClipSize( lethal ) );
			cstest_log( "grenades refilled: " + lethal + " x " + self GetWeaponAmmoClip( lethal ) );
			empty = 0;
		}
	}
}


// what the scripts see of a throw: the same notify a BO1 quick throw gives (the log line is for the tests)
cstest_grenade_watch()
{
	self endon( "disconnect" );

	for ( ;; )
	{
		self waittill( "grenade_fire", grenade, weapname );
		waittillframeend;	// zombies' own grenade_fire watcher (player_grenade_watcher) has run: it sets grenade.team
		team = "none";
		if ( IsDefined( grenade ) && IsDefined( grenade.team ) )
		{
			team = grenade.team;
		}
		cstest_log( "grenade_fire " + weapname + " ent " + grenade GetEntityNumber() + " left " + self GetWeaponAmmoClip( weapname ) + " current " + self GetCurrentWeapon() + " team " + team );
	}
}


// round_spawning() waits on the retail flag "spawn_zombies" before every spawn: keep it equal to cs_zombies
cstest_zombies_switch()
{
	flag_wait( "all_players_connected" );
	last = -1;
	for ( ;; )
	{
		on = 0;
		if ( GetDvarInt( #"cs_zombies" ) == 1 )
		{
			on = 1;
		}
		if ( on && !flag( "spawn_zombies" ) )
		{
			flag_set( "spawn_zombies" );
		}
		else if ( !on && flag( "spawn_zombies" ) )
		{
			flag_clear( "spawn_zombies" );
		}
		if ( on != last )
		{
			last = on;
			cstest_log( "zombies " + on );
			if ( on )
			{
				IPrintLn( "CS test: zombies ON (cs_zombies 0 to stop new ones)" );
			}
			else
			{
				IPrintLn( "CS test: zombies OFF (cs_zombies 1 to turn them on)" );
			}
		}
		wait( 0.5 );
	}
}


// cs_knife_test 1 (headless check of the knife rules, with cs_zombies 1): one zombie and the player are pinned in set
// poses, case after case, while the test client's keys slash and stab; the engine logs every attack (cs_knife:).
// case = distance player -> zombie, sideways offset, zombie yaw relative to the player's (0 = its back to the player),
// zombie health, seconds
cstest_knife_case( dist, side, face, health, secs )
{
	c = SpawnStruct();
	c.dist = dist;
	c.side = side;
	c.face = face;
	c.health = health;
	c.secs = secs;
	level.cstest_knife_cases[level.cstest_knife_cases.size] = c;
}


cstest_knife_test( player )
{
	level.cstest_knife_cases = [];
	cstest_knife_case( 40, 0, 180, 5000, 12 );	// front
	cstest_knife_case( 40, 0, 0, 5000, 12 );	// back
	for ( d = 30; d <= 75; d += 5 )
	{
		cstest_knife_case( d, 0, 180, 5000, 6 );	// range
	}
	for ( side = 12; side <= 36; side += 6 )
	{
		cstest_knife_case( 36, side, 180, 5000, 6 );	// beside the line: the box sweep
	}
	cstest_knife_case( 300, 0, 180, 5000, 12 );	// misses
	cstest_knife_case( 40, 0, 180, 150, 6 );	// round 1 health, front
	cstest_knife_case( 40, 0, 0, 150, 12 );		// round 1 health, back
	// Knife looks check: the command timetable chooses far/front/back without changing the damage tests above.
	if ( GetDvarInt( #"cs_knife_test" ) == 2 )
	{
		level.cstest_knife_cases = [];
		cstest_knife_case( 300, 0, 180, 1000000, 240 );
	}
	wait( 6 );
	// stand where there is room ahead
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
	base = player.origin;
	forward = AnglesToForward( ( 0, yaw, 0 ) );
	right = AnglesToRight( ( 0, yaw, 0 ) );
	cstest_say( "knife test: base " + base + " yaw " + yaw + " room " + ( best * 400 ) );
	for ( i = 0; i < level.cstest_knife_cases.size; i++ )
	{
		c = level.cstest_knife_cases[i];
		target = undefined;
		pos = base + forward * c.dist + right * c.side;
		for ( t = 0; t < c.secs * 20; t++ )
		{
			if ( GetDvarInt( #"cs_knife_test" ) == 2 )
			{
				pose = GetDvarInt( #"cs_knife_pose" );
				c.dist = 30;
				if ( pose == 0 )
				{
					c.dist = 300;
				}
				c.face = 180;
				if ( pose == 2 )
				{
					c.face = 0;
				}
				pos = base + forward * c.dist;
			}
			zombies = GetAiSpeciesArray( "axis", "all" );
			if ( !IsDefined( target ) || !IsAlive( target ) )
			{
				target = undefined;
				if ( zombies.size > 0 && ( t == 0 || GetDvarInt( #"cs_knife_test" ) == 2 ) )
				{
					target = zombies[0];
					target.health = c.health;
					cstest_say( "knife case " + i + " dist " + c.dist + " side " + c.side + " face " + c.face + " health "
						+ c.health + " score " + player.score );
				}
				else if ( zombies.size > 0 && t > 0 )
				{
					wait( 0.05 );
					continue;	// the case's zombie died: the rest of the case has no target
				}
				else
				{
					t = -1;	// no zombie yet
					wait( 0.05 );
					continue;
				}
			}
			for ( z = 0; z < zombies.size; z++ )
			{
				if ( zombies[z] != target )
				{
					zombies[z] DoDamage( zombies[z].health + 666, zombies[z].origin );	// only the test zombie
				}
			}
			target ForceTeleport( pos, ( 0, yaw + c.face, 0 ) );
			player SetOrigin( base );
			player SetPlayerAngles( ( 0, yaw, 0 ) );
			wait( 0.05 );
		}
		cstest_say( "knife case " + i + " end, score " + player.score );
	}
	cstest_say( "knife test done" );
}


// PrintLn does not reach the console log: the knife test also says its lines on screen (they do)
cstest_say( msg )
{
	PrintLn( "cstest: " + msg );
	IPrintLn( "cstest: " + msg );
}


// cs_nade_test 1 (headless check that the CS-thrown grenade's explosion is the frag's, with cs_zombies 1; run it with
// cs_mode 1 and with cs_mode 0 + the quick throw and compare the lines): the player is pinned and cannot be hurt; one
// zombie is kept at a set distance from every grenade the player throws, wherever it flies, until it explodes. Each
// grenade is one case: distance, zombie health. Logged: where it exploded, the distance, the damage and means of death
// the zombie's "damage" notify gave, the zombie's health and the player's score before and after.
cstest_nade_test( player )
{
	dists = [];
	healths = [];
	for ( d = 30; d <= 230; d += 40 )
	{
		dists[dists.size] = d;
		healths[healths.size] = 5000;
	}
	dists[dists.size] = 60;	// round 1 health: a kill
	healths[healths.size] = 150;
	dists[dists.size] = 150;
	healths[healths.size] = 150;
	wait( 6 );
	eye = player GetEye();
	best = 0;
	yaw = 0;
	for ( a = 0; a < 360; a += 30 )
	{
		trace = BulletTrace( eye, eye + AnglesToForward( ( 0, a, 0 ) ) * 600, false, player );
		if ( trace["fraction"] > best )
		{
			best = trace["fraction"];
			yaw = a;
		}
	}
	base = player.origin;
	forward = AnglesToForward( ( 0, yaw, 0 ) );
	room = best * 600 - 40;
	cstest_say( "nade test: base " + base + " yaw " + yaw + " room " + room + " lethal " + player get_player_lethal_grenade() );
	player EnableInvulnerability();
	level.cstest_nade_case = 0;
	level.cstest_nade_live = undefined;
	player thread cstest_nade_test_throws( dists, healths );
	target = undefined;
	for ( ;; )
	{
		i = level.cstest_nade_case;
		if ( i >= dists.size )
		{
			break;
		}
		zombies = GetAiSpeciesArray( "axis", "all" );
		if ( !IsDefined( target ) || !IsAlive( target ) )
		{
			target = undefined;
			if ( zombies.size > 0 && !IsDefined( level.cstest_nade_live ) )
			{
				target = zombies[0];
				target.health = healths[i];
				target thread cstest_nade_test_damage();
			}
		}
		for ( z = 0; z < zombies.size; z++ )
		{
			if ( IsDefined( target ) && zombies[z] != target )
			{
				zombies[z] DoDamage( zombies[z].health + 666, zombies[z].origin );	// only the test zombie
			}
		}
		level.cstest_nade_target = target;
		angles = player GetPlayerAngles();
		player SetOrigin( base );
		player SetPlayerAngles( ( angles[0], yaw, 0 ) );
		if ( IsDefined( target ) )
		{
			pos = base - forward * 120;	// parked behind the player until a grenade flies
			if ( IsDefined( level.cstest_nade_live ) )
			{
				g = level.cstest_nade_live.origin;
				// on the player's side of the grenade: the floor it has just flown over (throw it further than the distance)
				pos = ( g[0], g[1], base[2] ) - forward * dists[i];
				level.cstest_nade_last = g;
				level.cstest_nade_target_pos = pos;
			}
			target ForceTeleport( pos, ( 0, yaw, 0 ) );
		}
		wait( 0.05 );
	}
	cstest_say( "nade test done" );
}


cstest_nade_test_throws( dists, healths )
{
	for ( ;; )
	{
		self waittill( "grenade_fire", grenade, weapname );
		i = level.cstest_nade_case;
		if ( i >= dists.size )
		{
			return;
		}
		target = level.cstest_nade_target;
		if ( !IsDefined( target ) || !IsAlive( target ) )
		{
			cstest_say( "nade case " + i + " skipped: no zombie when " + weapname + " was thrown" );
			continue;
		}
		target.health = healths[i];
		health = target.health;
		score = self.score;
		level.cstest_nade_live = grenade;
		grenade waittill( "explode", position );
		at = level.cstest_nade_target_pos;
		level.cstest_nade_live = undefined;
		wait( 0.4 );
		left = 0;
		if ( IsDefined( target ) && IsAlive( target ) )
		{
			left = target.health;
		}
		cstest_say( "nade case " + i + " " + weapname + " dist " + dists[i] + " exploded " + position + " zombie at " + at + " measured "
			+ Distance( position, at ) + " health " + health + " -> " + left + " score " + score + " -> " + self.score );
		level.cstest_nade_case++;
	}
}


cstest_nade_test_damage()
{
	self endon( "death" );
	for ( ;; )
	{
		self waittill( "damage", amount, attacker, direction, point, mod );
		who = "other";
		if ( IsDefined( attacker ) && IsPlayer( attacker ) )
		{
			who = "player";
		}
		cstest_say( "nade damage " + amount + " " + mod + " by " + who + " health left " + self.health );
	}
}


// cs_shot_test 1 (headless check of the CS shotguns' pellets, tools/cs2/shotgun_check.mjs; with cs_zombies 1): the player
// and one zombie (health 100000) are pinned, the zombie cs_shot_dist units ahead (default 150), the player aiming at its
// chest; the test client's keys fire. Every change of the zombie's health or the player's score is said: one line per
// shot = the damage of the pellets that hit and the points the shot gave. The engine logs each pellet (cs_pellet:).
// cs_shot_perks "specialty_fastreload,specialty_rof" (Speed Cola, Double Tap): given to the player at the start, with
// or without the pinned zombie.
cstest_shot_test( player )
{
	wait( 5 );
	perks = StrTok( GetDvar( #"cs_shot_perks" ), "," );
	for ( i = 0; i < perks.size; i++ )
	{
		player SetPerk( perks[i] );
		cstest_say( "shot test: perk " + perks[i] + " has " + player HasPerk( perks[i] ) );
	}
	if ( GetDvarInt( #"cs_shot_test" ) != 1 )
	{
		return;
	}
	wait( 1 );
	dist = GetDvarInt( #"cs_shot_dist" );
	if ( dist <= 0 )
	{
		dist = 150;
	}
	eye = player GetEye();
	best = 0;
	yaw = 0;
	for ( a = 0; a < 360; a += 30 )
	{
		trace = BulletTrace( eye, eye + AnglesToForward( ( 0, a, 0 ) ) * 800, false, player );
		if ( trace["fraction"] > best )
		{
			best = trace["fraction"];
			yaw = a;
		}
	}
	base = player.origin;
	forward = AnglesToForward( ( 0, yaw, 0 ) );
	pitch = ATan( 22 / dist );	// from the eye (64) down to the chest (42 above the zombie's feet)
	cstest_say( "shot test: base " + base + " yaw " + yaw + " room " + ( best * 800 ) + " dist " + dist + " pitch " + pitch );
	target = undefined;
	health = 0;
	score = player.score;
	for ( ;; )
	{
		zombies = GetAiSpeciesArray( "axis", "all" );
		if ( !IsDefined( target ) || !IsAlive( target ) )
		{
			target = undefined;
			if ( zombies.size > 0 )
			{
				target = zombies[0];
				target.health = 100000;
				health = target.health;
				score = player.score;
				cstest_say( "shot test: target " + target GetEntityNumber() + " dist " + dist + " health " + health + " score " + score );
			}
		}
		for ( z = 0; z < zombies.size; z++ )
		{
			if ( IsDefined( target ) && zombies[z] != target )
			{
				zombies[z] DoDamage( zombies[z].health + 666, zombies[z].origin );	// only the test zombie
			}
		}
		if ( IsDefined( target ) )
		{
			if ( target.health != health || player.score != score )
			{
				cstest_say( "shot test: weapon " + player GetCurrentWeapon() + " dist " + dist + " damage " + ( health - target.health )
					+ " points " + ( player.score - score ) + " health " + target.health + " score " + player.score );
				health = target.health;
				score = player.score;
			}
			target ForceTeleport( base + forward * dist, ( 0, yaw + 180, 0 ) );
		}
		player SetOrigin( base );
		player SetPlayerAngles( ( pitch, yaw, 0 ) );
		wait( 0.05 );
	}
}
