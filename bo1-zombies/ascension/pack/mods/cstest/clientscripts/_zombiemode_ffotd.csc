#include clientscripts\_utility;


main_start()
{
	// CS GUNS IN A NORMAL GAME (cs_kino 1, mods/cstest, any zombies map): the weapons the mystery box cycles through
	// while it spins are chosen here on the client. The map's own list is already built (clientscripts\<map>::
	// include_weapons runs before clientscripts\_zombiemode::main, which calls this).
	if ( cskino_on() )
	{
		cskino_box_list();
	}
}


main_end()
{
	// the box's spin is the mod's own (cskino_box_callback below) instead of
	// clientscripts\_zombiemode_weapons::weapon_box_callback, which clientscripts\_zombiemode::main has registered by now
	// (register_clientflag_callback refuses a second function for a flag: the table is set directly)
	if ( cskino_on() )
	{
		level._client_flag_callbacks["scriptmover"][level._ZOMBIE_SCRIPTMOVER_FLAG_BOX_RANDOM] = ::cskino_box_callback;
	}
}


// CS GUN MOD - not part of the original game. Loaded only with +set fs_game mods/cstest. The retail
// clientscripts\_zombiemode_ffotd.csc (common_zombie_patch) is this file with both functions empty.
cskino_on()
{
	// any zombies map (clientscripts\_zombiemode::main calls this file on all of them)
	return GetDvarInt( #"cs_mode" ) == 1 && GetDvarInt( #"cs_kino" ) == 1;
}


// What the box shows while it spins = what it can give: the box guns of the server's table
// (maps\cstest\_cskino::cskino_build_table, level.cskino_box_guns: the lines with "true" here), in the table's order;
// with cs_kino_box_all 1 every CS gun but the start pistol; plus the BO1 items the server keeps in the box
// (cs_kino_wonder, default 1: maps\cstest\_cskino::main_start). "node tools/cs2/box_cycle.mjs lists" compares the two files.
cskino_box_list()
{
	level._display_box_weapons = [];
	all = GetDvarInt( #"cs_kino_box_all" ) == 1;
	cskino_box_gun( "usp_silencer", all );
	cskino_box_gun( "hkp2000", all );
	cskino_box_gun( "p250", all );
	cskino_box_gun( "fiveseven", all );
	cskino_box_gun( "tec9", all );
	cskino_box_gun( "cz75a", all );
	cskino_box_gun( "elite", all );
	cskino_box_gun( "deagle", true );
	cskino_box_gun( "revolver", true );
	cskino_box_gun( "mac10", all );
	cskino_box_gun( "mp9", all );
	cskino_box_gun( "mp7", all );
	cskino_box_gun( "mp5sd", all );
	cskino_box_gun( "ump45", all );
	cskino_box_gun( "p90", true );
	cskino_box_gun( "bizon", all );
	cskino_box_gun( "ak47", true );
	cskino_box_gun( "m4a1", true );
	cskino_box_gun( "m4a1_silencer", true );
	cskino_box_gun( "galilar", all );
	cskino_box_gun( "famas", all );
	cskino_box_gun( "sg556", true );
	cskino_box_gun( "aug", true );
	cskino_box_gun( "ssg08", true );
	cskino_box_gun( "awp", true );
	cskino_box_gun( "g3sg1", true );
	cskino_box_gun( "scar20", true );
	cskino_box_gun( "nova", all );
	cskino_box_gun( "xm1014", true );
	cskino_box_gun( "sawedoff", all );
	cskino_box_gun( "mag7", all );
	cskino_box_gun( "m249", true );
	cskino_box_gun( "negev", all );
	// the same rule as the server's (maps\cstest\_cskino::cskino_wonder): not set = 1
	wonder = 1;
	if ( GetDvar( #"cs_kino_wonder" ) != "" )
	{
		wonder = GetDvarInt( #"cs_kino_wonder" );
	}
	if ( wonder >= 2 )
	{
		cskino_box_weapon( "m72_law_zm" );
		cskino_box_weapon( "china_lake_zm" );
	}
	if ( wonder >= 1 )
	{
		cskino_box_weapon( "zombie_cymbal_monkey" );
		cskino_box_weapon( "ray_gun_zm" );
		cskino_box_weapon( "thundergun_zm" );
		cskino_box_weapon( "crossbow_explosive_zm" );
		cskino_box_weapon( "freezegun_zm" );
		cskino_box_weapon( "tesla_gun_zm" );
		cskino_box_weapon( "zombie_black_hole_bomb" );
		cskino_box_weapon( "zombie_nesting_dolls" );
		cskino_box_weapon( "sniper_explosive_zm" );
		cskino_box_weapon( "humangun_zm" );
		cskino_box_weapon( "shrink_ray_zm" );
		cskino_box_weapon( "microwavegundw_zm" );
		cskino_box_weapon( "zombie_quantum_bomb" );
	}
}


cskino_box_gun( name, in_box )
{
	if ( !in_box )
	{
		return;
	}
	// a box gun that a wall of this map sells is not in this map's box (the server: cskino_walls_setup; the client
	// does not see the walls): the M249 on Der Riese's FG42 wall
	if ( name == "m249" && ToLower( GetDvar( #"mapname" ) ) == "zombie_cod5_factory" && GetDvarInt( #"cs_kino_box_all" ) != 1 )
	{
		return;
	}
	level._display_box_weapons[level._display_box_weapons.size] = "cs_" + name + "_zm";
}


// a BO1 item of cs_kino_wonder 1: on the maps that have it (the map's own include_weapon lines, the same as the
// server's: the server keeps an item in the box only where the map includes it)
cskino_box_weapon( weapon )
{
	if ( !IsDefined( level._included_weapons ) )
	{
		return;
	}
	for ( i = 0; i < level._included_weapons.size; i++ )
	{
		if ( level._included_weapons[i] == weapon )
		{
			level._display_box_weapons[level._display_box_weapons.size] = weapon;
			return;
		}
	}
}


// The Dual Berettas: two pistols, as the gun the box stops on (maps\cstest\_cskino::cskino_dual_models)
cskino_box_is_dual( weapon )
{
	return weapon == "cs_elite_zm";
}


//-------------------------------------------------------------------------------
// THE BOX'S SPIN. The server sets a client flag on the box while it picks (3.9 s:
// maps\_zombiemode_weapons::treasure_chest_weapon_spawn), then clears it, waits a network frame and spawns the gun it
// stopped on. What is seen meanwhile is the client's: retail's clientscripts\_zombiemode_weapons::weapon_floats_up
// spawns a model at the bottom of the box, moves it 64 units up in 3 s (slowly at first) and gives it another weapon's
// model 39 times, 20 of them in the first second. Seen in the mod (tools/cs2/box_cycle.mjs: a screenshot every 100 ms):
//  - for the first second the gun is under the straw and behind the box's front: half the guns of a spin are never seen
//  - the model is deleted when the 39 changes are done, about 0.3 s before the server's gun arrives: an empty box
//    between the spin and the result
//  - the same gun twice in a row reads as "nothing changed"
// So the mod spins the box itself (only with cs_kino 1):
//  - the gun comes out as the lid swings open (above the box's rim 0.55 s after the spin starts), then floats up to
//    retail's end point, where the server's gun will appear: every gun of the spin is seen from in front of the box,
//    except the first few while the lid is still shut
//  - after its last change it stays until the server ends the spin, and then 0.1 s more (the server's network frame):
//    until the server's gun is there
//  - never the same gun twice in a row; the Dual Berettas are two pistols
// Retail's cadence (the waits between changes) and its end point are kept.
//-------------------------------------------------------------------------------
cskino_box_callback( localClientNum, set, newEnt )
{
	if ( localClientNum != 0 )
	{
		return;
	}
	if ( set )
	{
		self thread cskino_box_spin();
	}
	else
	{
		self thread cskino_box_stop();
	}
}


cskino_box_cleanup()
{
	if ( IsDefined( self.cskino_box_models ) )
	{
		for ( i = 0; i < self.cskino_box_models.size; i++ )
		{
			if ( IsDefined( self.cskino_box_models[i] ) )
			{
				self.cskino_box_models[i].dw Delete();
				self.cskino_box_models[i] Delete();
			}
		}
		self.cskino_box_models = undefined;
	}
}


// the server's gun is spawned a network frame (0.1 s) after the flag is cleared: the spin's last gun stays until then
cskino_box_stop()
{
	self notify( "cskino_box_stop" );
	self endon( "cskino_box_spin" );
	wait( 0.1 );
	self cskino_box_cleanup();
}


cskino_box_pick( last )
{
	weapon = clientscripts\_zombiemode_weapons::treasure_chest_ChooseRandomWeapon();
	for ( tries = 0; tries < 8 && IsDefined( last ) && weapon == last; tries++ )
	{
		weapon = clientscripts\_zombiemode_weapons::treasure_chest_ChooseRandomWeapon();
	}
	return weapon;
}


cskino_box_show( weapon )
{
	modelname = GetWeaponModel( weapon );
	for ( i = 0; i < self.cskino_box_models.size; i++ )
	{
		model = self.cskino_box_models[i];
		if ( !IsDefined( model ) )
		{
			continue;
		}
		model SetModel( modelname );
		model useweaponhidetags( weapon );
		if ( cskino_box_is_dual( weapon ) || clientscripts\_zombiemode_weapons::weapon_is_dual_wield( weapon ) )
		{
			model.dw SetModel( clientscripts\_zombiemode_weapons::get_left_hand_weapon_model_name( weapon ) );
			model.dw useweaponhidetags( weapon );
			model.dw Show();
		}
		else
		{
			model.dw Hide();
		}
	}
}


// The lid (maps\_zombiemode_weapons::treasure_lid_open: 105 degrees in 0.5 s, the server's, seen about 0.2 s late) is
// still shut for the first 0.3 s: the gun waits inside the box, above the straw, comes out with the lid in the next
// 0.25 s (to just above the box's rim), then floats up to retail's end point, slowing down.
cskino_box_rise( top )
{
	self endon( "entityshutdown" );
	wait( 0.3 );
	self MoveTo( top - ( 0, 0, 26 ), 0.25 );
	wait( 0.25 );
	self MoveTo( top, 2.45, 0, 2 );
}


cskino_box_spin()
{
	self notify( "cskino_box_spin" );
	self endon( "cskino_box_spin" );
	self endon( "cskino_box_stop" );

	self cskino_box_cleanup();
	self.cskino_box_models = [];

	number_cycles = 39;
	floatHeight = 64;
	twin = ( 3, 3, 3 );

	players = getlocalplayers();
	for ( i = 0; i < players.size; i++ )
	{
		model = spawn( i, self.origin + ( 0, 0, 14 ), "script_model" );
		model.angles = self.angles + ( 0, 180, 0 );
		model.dw = spawn( i, model.origin - twin, "script_model" );
		model.dw.angles = model.angles;
		model.dw Hide();
		self.cskino_box_models[i] = model;
		model thread cskino_box_rise( self.origin + ( 0, 0, floatHeight ) );
		model.dw thread cskino_box_rise( self.origin + ( 0, 0, floatHeight ) - twin );
	}

	weapon = cskino_box_pick( undefined );
	self cskino_box_show( weapon );

	// retail's cadence; after the last change the gun stays until the server ends the spin (cskino_box_stop)
	for ( i = 0; i < number_cycles; i++ )
	{
		if ( i < 20 )
		{
			wait( 0.05 );
		}
		else if ( i < 30 )
		{
			wait( 0.1 );
		}
		else if ( i < 35 )
		{
			wait( 0.2 );
		}
		else if ( i < 38 )
		{
			wait( 0.3 );
		}
		else
		{
			break;	// (retail changes it once more and deletes it in the same frame)
		}

		weapon = cskino_box_pick( weapon );
		self cskino_box_show( weapon );
	}
}
