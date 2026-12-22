#include maps\_utility;
#include common_scripts\utility;
#include maps\_zombiemode_utility;

// CS GUNS IN A NORMAL GAME OF ZOMBIES ("Kino with CS guns": made on Kino der Toten, since cs-maps on every zombies
// map) - not part of the original game. Loaded only with +set fs_game mods/cstest, and it only does something with
// cs_mode 1 and cs_kino 1 (Play-CS-Kino.bat, Play-CS-Kino-Sandbox.bat, Play-CS-Zombies.bat = any map).
// A normal game in which every gun is a CS gun (the engine's cs_<name>_zm / cs_<name>_upgraded_zm weapons):
//  - start: the CS knife + BO1's frags; cs_kino_start_gun glock adds the Glock-18
//  - mystery box: the box-only CS guns (level.cskino_box_guns: the strong ones) and nothing else (no wonder weapon
//    of any map); as in Black Ops, a gun the walls sell is not in the box. cs_kino_box_all 1: all 33 other CS guns.
//    The map's wonder weapons, monkey bombs and the like stay in the box as well (cs_kino_wonder, default 1;
//    2 = also the M72 LAW and China Lake; 0 = CS guns only)
//  - every gun wall sells a CS gun at the wall's own price (cskino_build_table: BO1 / WaW wall gun -> CS gun): the
//    cheap walls the cheap CS guns. How strong a CS gun is against zombies follows the gun whose wall it took (the
//    engine's table, tools/cs2/balance.mjs; that tool checks that its wall and box lists are the ones below)
//  - Pack-a-Punch, wall ammo, last stand pistols, weapon limit: the retail scripts, fed with the CS names
// Nothing of the retail scripts is replaced: this file only uses their hooks (maps\_zombiemode_ffotd, the level.*
// function pointers) and edits their tables. README: mods/cstest/README.md ("Kino with CS guns").
// Sandbox (cs_sandbox 1) and the automatic check (cs_kino_check 1): the second half of this file.

cskino_wanted()
{
	// any zombies map (this file is only reached from the zombies scripts' hooks)
	return GetDvarInt( #"cs_kino" ) == 1;
}


// cs_kino_wonder: what of the map's own box stays in it next to the CS guns. 1 (also when the dvar is not set) = the
// wonder weapons, the special grenades and the explosive crossbow; 2 = also the M72 LAW and China Lake; 0 = nothing.
// The client's list (clientscripts\_zombiemode_ffotd.csc cskino_box_list) follows the same rule.
cskino_wonder()
{
	if ( GetDvar( #"cs_kino_wonder" ) == "" )
	{
		return 1;
	}
	return GetDvarInt( #"cs_kino_wonder" );
}


// with cs_mode 0 the CS weapons do not exist: Kino is then BO1's, unchanged
cskino_on()
{
	return GetDvarInt( #"cs_mode" ) == 1 && cskino_wanted();
}


cskino_log( msg )
{
	// the game log (<fs_game>/games_mp.log): PrintLn is a developer-only builtin and never reaches a log
	LogPrint( "cskino: " + msg + "\n" );
	if ( GetDvarInt( #"cs_kino_log" ) == 1 )
	{
		IPrintLn( "cskino: " + msg );
	}
}


// name = the CS2 class (weapon cs_<name>_zm), label = what the player reads (= the engine's HUD name), vox = BO1's
// pick-up line class
cskino_gun( name, label, class, vox )
{
	gun = SpawnStruct();
	gun.name = name;
	gun.weapon = "cs_" + name + "_zm";
	gun.upgraded = "cs_" + name + "_upgraded_zm";
	gun.label = label;
	gun.class = class;
	gun.vox = vox;
	gun.cost = 1000;	// only the wall guns are ever sold
	gun.box = false;	// in the mystery box (cskino_build_table: level.cskino_box_guns)
	level.cskino_guns[level.cskino_guns.size] = gun;
	level.cskino_gun_by_weapon[gun.weapon] = gun;
	level.cskino_gun_by_weapon[gun.upgraded] = gun;
}


// THE WALL TABLE: bo1 = a wall's retail weapon (the trigger's zombie_weapon_upgrade), name = the CS gun sold there.
// One table for all maps; the price is the wall's own (the map's weapon table, cskino_walls_setup).
cskino_wall( bo1, name )
{
	level.cskino_wall_rank[bo1] = level.cskino_wall_gun.size;
	level.cskino_wall_gun[bo1] = name;
}


cskino_build_table()
{
	level.cskino_guns = [];
	level.cskino_gun_by_weapon = [];
	level.cskino_walls = [];
	level.cskino_wall_gun = [];
	level.cskino_wall_rank = [];
	level.cskino_knife = "knife_ballistic_zm";
	level.cskino_start = "cs_glock_zm";
	level.cskino_start_upgraded = "cs_glock_upgraded_zm";

	// CS2's buy-menu order (= src/bgame/cs_weapons/_list.inc)
	cskino_gun( "glock", "Glock-18", "pistol", "pistol" );
	cskino_gun( "usp_silencer", "USP-S", "pistol", "pistol" );
	cskino_gun( "hkp2000", "P2000", "pistol", "pistol" );
	cskino_gun( "p250", "P250", "pistol", "pistol" );
	cskino_gun( "fiveseven", "Five-SeveN", "pistol", "pistol" );
	cskino_gun( "tec9", "Tec-9", "pistol", "pistol" );
	cskino_gun( "cz75a", "CZ75-Auto", "pistol", "pistol" );
	cskino_gun( "elite", "Dual Berettas", "pistol", "dualwield" );
	cskino_gun( "deagle", "Desert Eagle", "pistol", "pistol" );
	cskino_gun( "revolver", "R8 Revolver", "pistol", "pistol" );
	cskino_gun( "mac10", "MAC-10", "smg", "smg" );
	cskino_gun( "mp9", "MP9", "smg", "smg" );
	cskino_gun( "mp7", "MP7", "smg", "smg" );
	cskino_gun( "mp5sd", "MP5-SD", "smg", "smg" );
	cskino_gun( "ump45", "UMP-45", "smg", "smg" );
	cskino_gun( "p90", "P90", "smg", "smg" );
	cskino_gun( "bizon", "PP-Bizon", "smg", "smg" );
	cskino_gun( "ak47", "AK-47", "rifle", "assault" );
	cskino_gun( "m4a1", "M4A4", "rifle", "assault" );
	cskino_gun( "m4a1_silencer", "M4A1-S", "rifle", "assault" );
	cskino_gun( "galilar", "Galil AR", "rifle", "assault" );
	cskino_gun( "famas", "FAMAS", "rifle", "burstrifle" );
	cskino_gun( "sg556", "SG 553", "rifle", "assault" );
	cskino_gun( "aug", "AUG", "rifle", "assault" );
	cskino_gun( "ssg08", "SSG 08", "sniper", "sniper" );
	cskino_gun( "awp", "AWP", "sniper", "sniper" );
	cskino_gun( "g3sg1", "G3SG1", "sniper", "sniper" );
	cskino_gun( "scar20", "SCAR-20", "sniper", "sniper" );
	cskino_gun( "nova", "Nova", "shotgun", "shotgun" );
	cskino_gun( "xm1014", "XM1014", "shotgun", "shotgun" );
	cskino_gun( "sawedoff", "Sawed-Off", "shotgun", "shotgun" );
	cskino_gun( "mag7", "MAG-7", "shotgun", "shotgun" );
	cskino_gun( "m249", "M249", "mg", "mg" );
	cskino_gun( "negev", "Negev", "mg", "mg" );

	// THE LADDER (tools/cs2/balance.mjs has the numbers): the walls in the order of their Black Ops price sell the CS
	// guns in the order of their CS2 price and class, and each CS gun is as strong against zombies as the gun whose
	// wall it took: 200 and 500 to 600 (the start rooms) the cheap pistols, 1000 to 1200 the SMGs and the two cheap
	// rifles, 1200 to 1500 the shotguns, the dear walls the machine guns. The strong guns are the box's.
	// Black Ops' wall guns (Kino, Five, Ascension, Call of the Dead, Shangri-La, Moon).
	// These nine are Kino's walls and "cs_goto wall <n>" on Kino is this order.
	cskino_wall( "m14_zm", "p250" );					// 500: the semi-automatic of the start room
	cskino_wall( "rottweil72_zm", "elite" );			// 500, Olympia: two barrels, two pistols
	cskino_wall( "mpl_zm", "mac10" );					// 1000
	cskino_wall( "mp5k_zm", "mp5sd" );
	cskino_wall( "pm63_zm", "mp9" );
	cskino_wall( "mp40_zm", "ump45" );
	cskino_wall( "ak74u_zm", "galilar" );				// 1200
	cskino_wall( "m16_zm", "famas" );					// the burst rifle
	cskino_wall( "ithaca_zm", "nova" );					// 1500, Stakeout: the pump shotgun
	// World at War's wall guns (Nacht, Verrueckt, Shi No Numa, Der Riese). No two walls of one map sell the same CS
	// gun. Three CS guns stand on two retail guns' walls, never on one map: the Galil AR (AK74u, STG-44), the Nova
	// (Stakeout, trench gun) and the Negev (BAR, BAR with bipod). (These 23 are every gun wall of the ten maps.)
	cskino_wall( "zombie_kar98k", "usp_silencer" );		// 200: the two cheapest pistols
	cskino_wall( "zombie_type99_rifle", "hkp2000" );	// 200, Arisaka
	cskino_wall( "zombie_m1carbine", "cz75a" );			// 600: semi-automatic carbines and rifles: the 500 dollar pistols
	cskino_wall( "zombie_m1garand", "fiveseven" );
	cskino_wall( "zombie_gewehr43", "tec9" );
	cskino_wall( "zombie_type100_smg", "bizon" );		// 1000
	cskino_wall( "zombie_thompson", "mp7" );			// 1200
	cskino_wall( "zombie_stg44", "galilar" );
	cskino_wall( "zombie_doublebarrel", "mag7" );
	cskino_wall( "zombie_doublebarrel_sawed", "sawedoff" );
	cskino_wall( "zombie_shotgun", "nova" );			// 1500, trench gun: the pump shotgun
	cskino_wall( "zombie_fg42", "m249" );				// 1500: Black Ops' strongest wall gun, a machine gun there too
	cskino_wall( "zombie_bar", "negev" );				// 1800: the squad's automatic rifle
	cskino_wall( "zombie_bar_bipod", "negev" );			// 2500
	// THE BOX: the guns no wall sells, and the M249 (on the maps whose walls do not sell it: cskino_walls_setup takes
	// a map's wall guns out). cs_kino_box_all 1: every CS gun but the start pistol, wall guns too (as before the ladder).
	level.cskino_box_guns = "deagle revolver p90 ak47 m4a1 m4a1_silencer sg556 aug ssg08 awp g3sg1 scar20 xm1014 m249";
	level.cskino_box_all = GetDvarInt( #"cs_kino_box_all" ) == 1;
	names = StrTok( level.cskino_box_guns, " " );
	for ( i = 0; i < level.cskino_guns.size; i++ )
	{
		gun = level.cskino_guns[i];
		gun.box = level.cskino_box_all && gun.weapon != level.cskino_start;
		for ( n = 0; n < names.size; n++ )
		{
			if ( names[n] == gun.name )
			{
				gun.box = true;
			}
		}
	}
	// (test: cs_kino_walltest <retail gun> takes its line out, so that wall goes the unknown gun's way)
	if ( GetDvar( #"cs_kino_walltest" ) != "" )
	{
		level.cskino_wall_gun[GetDvar( #"cs_kino_walltest" )] = undefined;
	}
}


//-------------------------------------------------------------------------------
// init. main_start: called by maps\_zombiemode_ffotd::main_start(), i.e. at the top of maps\_zombiemode::main():
// after the map's include_weapons(), before maps\_zombiemode_weapons::init() builds its tables and sets up the walls.
//-------------------------------------------------------------------------------
main_start()
{
	cskino_build_table();

	// BO1's guns leave the box (they stay "included": the retail scripts name some of them). That is every map's
	// launchers as well; the wonder weapons and special box items the map has stay (cskino_wonder).
	wonder = cskino_wonder();
	was_in_box = "";
	keys = GetArrayKeys( level.zombie_include_weapons );
	for ( i = 0; i < keys.size; i++ )
	{
		if ( is_true( level.zombie_include_weapons[keys[i]] ) )
		{
			was_in_box = was_in_box + " " + keys[i];
		}
		if ( wonder >= 2 && ( keys[i] == "m72_law_zm" || keys[i] == "china_lake_zm" ) )
		{
			continue;
		}
		if ( wonder >= 1 && ( keys[i] == "zombie_cymbal_monkey" || keys[i] == "ray_gun_zm" || keys[i] == "thundergun_zm" || keys[i] == "crossbow_explosive_zm"
			|| keys[i] == "freezegun_zm" || keys[i] == "tesla_gun_zm"
			|| keys[i] == "zombie_black_hole_bomb" || keys[i] == "zombie_nesting_dolls" || keys[i] == "sniper_explosive_zm" || keys[i] == "humangun_zm"
			|| keys[i] == "shrink_ray_zm" || keys[i] == "microwavegundw_zm" || keys[i] == "zombie_quantum_bomb" ) )
		{
			continue;
		}
		if ( IsSubStr( keys[i], "knife_ballistic_" ) )
		{
			// knife_ballistic_zm is the CS knife under cs_mode: not a box weapon, not a gun for the weapon limit
			level.zombie_include_weapons[keys[i]] = undefined;
			continue;
		}
		level.zombie_include_weapons[keys[i]] = false;
	}
	cskino_log( "map " + ToLower( GetDvar( #"mapname" ) ) + ": the map's own box (" + keys.size + " weapons included) was:" + was_in_box );

	// every CS gun: included (PrecacheItem makes the engine register the weapon now: the walls need it in
	// cskino_walls_setup() and init_weapon_upgrade()); in the box: the box guns (cskino_build_table)
	for ( i = 0; i < level.cskino_guns.size; i++ )
	{
		gun = level.cskino_guns[i];
		include_weapon( gun.weapon, gun.box );
		include_weapon( gun.upgraded, false );
	}

	level.cskino_prev_add_weapons = level._zombie_custom_add_weapons;
	level._zombie_custom_add_weapons = ::cskino_add_weapons;

	// the lethal grenade: the CS HE grenade is the zombies frag (the engine's host weapon). The World at War maps
	// register their stielhandgranate instead (maps\_zombiemode::main calls the override below after this function)
	level.cskino_prev_offhand_defaults = level.register_offhand_weapons_for_level_defaults_override;
	level.register_offhand_weapons_for_level_defaults_override = ::cskino_offhand_defaults;
}


// level.register_offhand_weapons_for_level_defaults_override: the map's own (or the retail defaults), then the frag as
// the grenade every player starts with, whatever the map had (the map's own grenade stays registered: its scripts may
// name it). cs_kino_frag 0: the map's grenade stays the players' (then keys 4 / G do nothing on those maps).
cskino_offhand_defaults()
{
	level.register_offhand_weapons_for_level_defaults_override = level.cskino_prev_offhand_defaults;
	maps\_zombiemode_utility::register_offhand_weapons_for_level_defaults();
	level.cskino_map_lethal = level.zombie_lethal_grenade_player_init;
	if ( IsDefined( level.cskino_map_lethal ) && level.cskino_map_lethal != "frag_grenade_zm" && GetDvar( #"cs_kino_frag" ) != "0" )
	{
		include_weapon( "frag_grenade_zm", false );
		register_lethal_grenade_for_level( "frag_grenade_zm" );
		level.zombie_lethal_grenade_player_init = "frag_grenade_zm";
	}
}


// A wall that does not sell a gun stays the map's: grenades, mines, knives
cskino_wall_is_gun( bo1 )
{
	if ( IsSubStr( bo1, "grenade" ) || IsSubStr( bo1, "claymore" ) || IsSubStr( bo1, "betty" ) || IsSubStr( bo1, "spikemore" )
		|| IsSubStr( bo1, "knife" ) || IsSubStr( bo1, "equip_" ) || is_offhand_weapon( bo1 ) )
	{
		return false;
	}
	return true;
}


// A wall gun the table does not know (or whose CS gun another wall gun of this map already has): a CS gun of the
// wall's price tier that no wall of this map sells yet
cskino_wall_fallback( cost, used )
{
	// (the ladder's tiers, wall guns first: a box gun on a wall would be as strong as in the box)
	tier = "mac10 mp9 ump45 bizon mp5sd mp7 p90";
	if ( cost <= 300 )
	{
		tier = "usp_silencer hkp2000 p250 elite tec9 fiveseven cz75a";
	}
	else if ( cost <= 600 )
	{
		tier = "p250 elite tec9 fiveseven cz75a usp_silencer hkp2000";
	}
	else if ( cost > 1300 )
	{
		tier = "nova mag7 sawedoff negev m249 xm1014";
	}
	else if ( cost > 1000 )
	{
		tier = "galilar famas mp7 mag7 sawedoff m4a1_silencer";
	}
	names = StrTok( tier, " " );
	for ( i = 0; i < names.size; i++ )
	{
		if ( !IsDefined( used[names[i]] ) )
		{
			return names[i];
		}
	}
	for ( i = 0; i < level.cskino_guns.size; i++ )
	{
		if ( !IsDefined( used[level.cskino_guns[i].name] ) && level.cskino_guns[i].weapon != level.cskino_start )
		{
			return level.cskino_guns[i].name;
		}
	}
	return names[0];
}


// THE WALL SHIFT. A CS gun's world model has its origin (tag_weapon) where a Black Ops gun has it: the hand's tag,
// 7.5 - 11.3 in ahead of the trigger (tools/cs2/build_view.mjs HOLD; until 2026-10-12 it was above the trigger). The
// box and the Pack-a-Punch machine place a gun by its origin as they place Black Ops' own. A wall's model stands where
// the map put the long gun the wall sold, and the chalk was drawn for the CS gun with its origin above the trigger: so a
// wall's model is put forward by what its origin moved: inches towards the muzzle, inches up
// (`node tools/cs2/build_view.mjs --hold`: "trigger", and "bore" - 0.64). Redo a gun's row when its hold changes.
cskino_wall_shift( name, forward, up )
{
	level.cskino_wall_shift[name] = ( forward, 0, up );
}


cskino_wall_shifts()
{
	level.cskino_wall_shift = [];
	cskino_wall_shift( "ak47", 9.51, -0.24 );
	cskino_wall_shift( "aug", 8.99, -0.43 );
	cskino_wall_shift( "awp", 9.36, -1.07 );
	cskino_wall_shift( "bizon", 10.36, 0.12 );
	cskino_wall_shift( "cz75a", 8.19, -1.01 );
	cskino_wall_shift( "deagle", 8.86, -1.63 );
	cskino_wall_shift( "elite", 8.17, -1.53 );
	cskino_wall_shift( "famas", 8.55, -0.49 );
	cskino_wall_shift( "fiveseven", 8.89, -0.83 );
	cskino_wall_shift( "g3sg1", 9.01, -1.19 );
	cskino_wall_shift( "galilar", 8.90, -0.05 );
	cskino_wall_shift( "glock", 9.00, -0.98 );
	cskino_wall_shift( "hkp2000", 8.34, -1.12 );
	cskino_wall_shift( "m249", 8.93, -2.21 );
	cskino_wall_shift( "m4a1", 8.28, -1.31 );
	cskino_wall_shift( "m4a1_silencer", 8.15, -1.22 );
	cskino_wall_shift( "mac10", 11.09, 0.62 );
	cskino_wall_shift( "mag7", 8.63, -1.12 );
	cskino_wall_shift( "mp5sd", 9.69, -0.74 );
	cskino_wall_shift( "mp7", 11.32, 1.37 );
	cskino_wall_shift( "mp9", 10.77, 1.17 );
	cskino_wall_shift( "negev", 9.45, -1.85 );
	cskino_wall_shift( "nova", 7.60, -0.06 );
	cskino_wall_shift( "p250", 8.57, -1.14 );
	cskino_wall_shift( "p90", 11.34, 2.61 );
	cskino_wall_shift( "revolver", 7.80, -2.21 );
	cskino_wall_shift( "sawedoff", 7.50, -0.24 );
	cskino_wall_shift( "scar20", 9.63, -0.72 );
	cskino_wall_shift( "sg556", 8.46, -0.78 );
	cskino_wall_shift( "ssg08", 8.98, -0.76 );
	cskino_wall_shift( "tec9", 8.30, -1.39 );
	cskino_wall_shift( "ump45", 10.27, -0.14 );
	cskino_wall_shift( "usp_silencer", 7.66, -1.30 );
	cskino_wall_shift( "xm1014", 9.00, 0.31 );
}

// The walls: what a wall sells is its trigger's zombie_weapon_upgrade. EVERY gun wall of the map (targetname
// weapon_upgrade) gets the CS gun of the table, at the price the map's weapon table has for the gun it replaces.
// Called from cskino_add_weapons: the map's weapon table is built, maps\_zombiemode_weapons::init_weapon_upgrade()
// (hints, the walls' think threads) comes right after. level.cskino_walls: one entry per wall, in the table's order
// ("cs_goto wall <n>").
cskino_walls_setup()
{
	cskino_wall_shifts();
	triggers = GetEntArray( "weapon_upgrade", "targetname" );
	used = [];	// CS gun -> the retail gun it stands for on this map
	walls = [];
	other = "";
	for ( i = 0; i < triggers.size; i++ )
	{
		bo1 = triggers[i].zombie_weapon_upgrade;
		if ( !IsDefined( bo1 ) )
		{
			continue;
		}
		if ( bo1 == "stielhandgranate" && IsDefined( level.zombie_weapons["frag_grenade_zm"] ) && level.zombie_lethal_grenade_player_init == "frag_grenade_zm" )
		{
			// the World at War maps' grenade wall: the frag (= the CS HE grenade), the price stays the wall's
			if ( IsDefined( level.zombie_weapons[bo1] ) )
			{
				level.zombie_weapons["frag_grenade_zm"].cost = level.zombie_weapons[bo1].cost;
			}
			triggers[i].zombie_weapon_upgrade = "frag_grenade_zm";
			other = other + " " + bo1 + "->frag_grenade_zm";
			continue;
		}
		if ( !cskino_wall_is_gun( bo1 ) )
		{
			other = other + " " + bo1;
			continue;
		}
		cost = 1000;
		if ( IsDefined( level.zombie_weapons[bo1] ) && IsDefined( level.zombie_weapons[bo1].cost ) )
		{
			cost = level.zombie_weapons[bo1].cost;
		}
		else
		{
			cskino_log( "wall gun " + bo1 + " is not in the map's weapon table: price 1000" );
		}
		name = level.cskino_wall_gun[bo1];
		if ( !IsDefined( name ) || ( IsDefined( used[name] ) && used[name] != bo1 ) )
		{
			was = "unknown";
			if ( IsDefined( name ) )
			{
				was = name + " is taken by " + used[name];
			}
			name = cskino_wall_fallback( cost, used );
			cskino_log( "wall gun " + bo1 + " (" + cost + "): " + was + ", by price tier -> " + name );
			level.cskino_wall_gun[bo1] = name;
			level.cskino_wall_rank[bo1] = level.cskino_wall_rank.size + 100;
		}
		used[name] = bo1;
		// as in Black Ops: a gun this map's walls sell is not in its box
		if ( !level.cskino_box_all )
		{
			level.zombie_include_weapons["cs_" + name + "_zm"] = false;
		}
		wall = SpawnStruct();
		wall.bo1 = bo1;
		wall.gun = level.cskino_gun_by_weapon["cs_" + name + "_zm"];
		wall.gun.cost = cost;
		wall.cost = cost;
		wall.trigger = triggers[i];
		wall.rank = level.cskino_wall_rank[bo1];
		triggers[i].zombie_weapon_upgrade = wall.gun.weapon;
		// the model that swings out of the wall: the CS gun's world model once it has one (until then the
		// engine gives the weapon its BO1 base gun's model, and the wall keeps the map's own)
		if ( IsDefined( triggers[i].target ) )
		{
			models = GetEntArray( triggers[i].target, "targetname" );
			world = GetWeaponModel( wall.gun.weapon );
			if ( models.size > 0 && IsDefined( world ) && IsSubStr( world, "cs2_" ) )
			{
				models[0] SetModel( world );
				// on its chalk, where it came out before its origin became the hand's tag (cskino_wall_shifts)
				shift = level.cskino_wall_shift[name];
				if ( IsDefined( shift ) && !IsDefined( models[0].cskino_wall_at ) )
				{
					models[0].cskino_wall_at = models[0].origin;
					models[0].origin = models[0].origin + AnglesToForward( models[0].angles ) * shift[0] + AnglesToUp( models[0].angles ) * shift[2];
				}
			}
		}
		// in the table's order (walls of the same gun: the map's order)
		at = walls.size;
		while ( at > 0 && walls[at - 1].rank > wall.rank )
		{
			walls[at] = walls[at - 1];
			at--;
		}
		walls[at] = wall;
	}
	level.cskino_walls = walls;
	level.cskino_walls_other = other;
	for ( i = 0; i < walls.size; i++ )
	{
		cskino_log( "wall " + ( i + 1 ) + ": " + walls[i].bo1 + " -> " + walls[i].gun.weapon + " " + walls[i].cost );
	}
	cskino_log( "walls: " + walls.size + " gun walls of " + triggers.size + " weapon_upgrade triggers replaced; left as the map has them:" + other );
}


// level._zombie_custom_add_weapons: the end of maps\_zombiemode_weapons::init_weapons(). What add_zombie_weapon()
// builds, for every CS gun (not called itself: it precaches the hint as a localized string).
cskino_add_weapons()
{
	if ( IsDefined( level.cskino_prev_add_weapons ) )
	{
		[[ level.cskino_prev_add_weapons ]]();
	}
	cskino_walls_setup();
	for ( i = 0; i < level.cskino_guns.size; i++ )
	{
		gun = level.cskino_guns[i];
		struct = SpawnStruct();
		struct.weapon_name = gun.weapon;
		struct.upgrade_name = gun.upgraded;
		struct.weapon_classname = "weapon_" + gun.weapon;
		struct.hint = &"ZOMBIE_WEAPONCOSTAMMO";	// init_weapon_upgrade() sets it with the cost; cskino_wall_hints() replaces it
		struct.cost = gun.cost;
		struct.vox = gun.vox;
		struct.vox_response = undefined;
		struct.is_in_box = level.zombie_include_weapons[gun.weapon];
		struct.ammo_cost = round_up_to_ten( int( gun.cost * 0.5 ) );
		level.zombie_weapons[gun.weapon] = struct;
	}
}


// main_end: called by maps\_zombiemode_ffotd::main_end(), the end of maps\_zombiemode::main() (still level init)
main_end()
{
	level thread cskino_late_init();
	if ( GetDvarInt( #"cs_kino_soak_bot" ) == 1 )
	{
		level thread cskino_soak_bot();
	}
}


// cs_mode 0 with cs_kino 1: BO1's Kino. Nothing is changed; with cs_kino_stockprobe 1 (the checks' comparison runs:
// "what does the original game do here?") it logs the grenade refill rule and every down of the player.
main_end_stock()
{
	if ( GetDvarInt( #"cs_kino_stockprobe" ) == 1 )
	{
		level thread cskino_stock_probe();
	}
}


cskino_refill_probe( player, tag )
{
	lethal = player get_player_lethal_grenade();
	line = tag + " refill rule (" + lethal + ", magazine " + WeaponClipSize( lethal ) + ", max " + WeaponMaxAmmo( lethal ) + "):";
	for ( n = 0; n <= 4; n++ )
	{
		player SetWeaponAmmoClip( lethal, n );
		frac = player GetFractionMaxAmmo( lethal );
		maps\_zombiemode::award_grenades_for_survivors();
		line = line + " " + n + " (fraction " + frac + ") -> " + player GetWeaponAmmoClip( lethal ) + ";";
	}
	LogPrint( "cskino: " + line + "\n" );
}


cskino_stock_probe()
{
	flag_wait( "all_players_connected" );
	flag_wait( "all_players_spawned" );
	wait( 3 );
	players = get_players();
	player = players[0];
	cskino_refill_probe( player, "stock probe:" );
	// quick revive (solo: one more life), so that a knock-down is a last stand as in the CS down test and not the end
	player thread maps\_zombiemode_perks::give_perk( "specialty_quickrevive", false );
	was_down = false;
	helped = 0;
	for ( ;; )
	{
		wait( 0.1 );
		// the player stands still: from level time 45 s on a zombie is put in front of him every 10 s (as the soak does)
		if ( GetTime() > 45000 + helped * 10000 && !was_down )
		{
			zombies = GetAiSpeciesArray( "axis", "all" );
			if ( zombies.size > 0 )
			{
				angles = player GetPlayerAngles();
				zombies[0] ForceTeleport( player.origin + AnglesToForward( ( 0, angles[1], 0 ) ) * 100, ( 0, 0, 0 ) );
				helped++;
				LogPrint( "cskino: stock probe: zombie " + helped + " put in front of the player, health " + player.health + ", t " + GetTime() + "\n" );
			}
		}
		down = player maps\_laststand::player_is_in_laststand();
		if ( down != was_down )
		{
			wait( 2 );
			current = player GetCurrentWeapon();
			LogPrint( "cskino: stock probe: down " + down + " in round " + level.round_number + ", health " + player.health + ", in hand " + current + " "
				+ player GetWeaponAmmoClip( current ) + "/" + player GetWeaponAmmoStock( current ) + ", t " + GetTime() + "\n" );
			was_down = down;
		}
	}
}


// cs_kino_soak_bot 1 (the 2-player check): a second player joins before the game starts. He is a server-side test
// client: he stands where he spawns and does nothing, but for the zombies scripts the game is a 2-player game (no solo
// rules: quick revive needs power, a downed player waits for the other one and bleeds out).
cskino_soak_bot()
{
	// (while the map loads the server takes no client: from its first frames on it does)
	bot = undefined;
	for ( i = 0; i < 100 && !IsDefined( bot ); i++ )
	{
		wait( 0.05 );
		bot = AddTestClient();
	}
	if ( !IsDefined( bot ) )
	{
		cskino_log( "soak bot: AddTestClient gave nothing" );
		return;
	}
	cskino_log( "soak bot: joined as entity " + bot GetEntityNumber() + " at t " + GetTime() );
	flag_wait( "all_players_connected" );
	wait( 5 );
	players = get_players();
	cskino_log( "soak bot: players " + players.size + ", solo_game " + flag( "solo_game" ) );
	state = "";
	for ( ;; )
	{
		wait( 0.25 );
		players = get_players();
		if ( players.size < 2 )
		{
			continue;
		}
		p = players[1];
		now = p.sessionstate;
		if ( p maps\_laststand::player_is_in_laststand() )
		{
			now = "down";
		}
		if ( now != state )
		{
			wait( 2 );
			pistol = "undefined";
			if ( IsDefined( p.laststandpistol ) )
			{
				pistol = p.laststandpistol;
			}
			cskino_log( "soak player 2: " + state + " -> " + now + " in round " + level.round_number + ", last stand pistol " + pistol + ", " + cskino_soak_holds( p ) );
			state = now;
		}
	}
}


cskino_late_init()
{
	// after the map's own main() has run to its first wait, so nothing below is overwritten by it
	wait( 0.05 );

	level.cskino_prev_offhand_give = level.zombiemode_offhand_weapon_give_override;
	level.zombiemode_offhand_weapon_give_override = ::cskino_weapon_give_fix;
	level.player_too_many_weapons_monitor_callback = ::cskino_too_many_weapons;
	// last stand: the retail functions with the CS start pistol's names
	level.zombie_last_stand = ::cskino_last_stand_pistol_swap;
	level.zombie_last_stand_ammo_return = ::cskino_last_stand_restore_pistol_ammo;
	level.laststandpistol = level.cskino_start;
	SetDvar( "cs_slot_carry", "1" );	// keys 1 / 2 = the two carried guns (engine: bg_cs_zombies.cpp)
	// the frag can be the weapon in the player's hand now (the CS grenade, key 4): Pack-a-Punch takes any "included"
	// weapon that is held, so the frag leaves that list (its level.zombie_weapons entry, wall buy and refills stay)
	if ( IsDefined( level.zombie_lethal_grenade_list ) )
	{
		for ( i = 0; i < level.zombie_lethal_grenade_list.size; i++ )
		{
			level.zombie_include_weapons[level.zombie_lethal_grenade_list[i]] = undefined;
		}
	}

	cskino_wall_hints();
	level thread cskino_pistol_rank();
	level thread cskino_laststandpistol_watch();
	level thread cskino_players();
	level thread cskino_dual_models();
	pool = 0;
	keys = GetArrayKeys( level.zombie_weapons );
	for ( i = 0; i < keys.size; i++ )
	{
		if ( level.zombie_weapons[keys[i]].is_in_box )
		{
			pool++;
		}
	}
	cskino_log( "start: " + level.cskino_guns.size + " CS guns, walls " + level.cskino_walls.size + ", box pool " + pool + ", wonder "
		+ cskino_wonder() + ", sandbox " + GetDvarInt( #"cs_sandbox" ) + ", map " + ToLower( GetDvar( #"mapname" ) ) );
	cskino_pool_log( "start" );
	if ( GetDvarInt( #"cs_kino_log" ) == 1 )
	{
		level thread cskino_status_log();
	}
	// The campaign cover tutorial indexes this table on low health. Zombies maps have no entry.
	// CS mod: supply the missing false value so damage/last stand does not cast undefined to bool.
	if ( !IsDefined( level.early_level[level.script] ) )
	{
		level.early_level[level.script] = false;
	}
	if ( GetDvarInt( #"cs_sandbox" ) == 1 )
	{
		level thread cskino_sandbox();
	}
	else if ( GetDvarInt( #"cs_kino_soak" ) == 1 )
	{
		level thread cskino_soak();
	}
	if ( GetDvarInt( #"cs_kino_loadoutcheck" ) == 1 && GetDvarInt( #"kisak_headless_client" ) == 1 )
	{
		level thread cskino_loadoutcheck();
	}
}


// CS mod test, not a port. Observe a normal spawn before preparing purchases on the real map triggers.
cskino_loadout_sample( step )
{
	cskino_log( "loadoutcheck " + step + ": held " + self GetCurrentWeapon() + ", guns " + self cskino_guns_held().size
		+ ", knife " + self HasWeapon( self CSKnifeWeapon() ) + ", glock " + self HasWeapon( level.cskino_start )
		+ ", upgraded " + self HasWeapon( level.cskino_start_upgraded ) + ", score " + self.score
		+ ", down " + self maps\_laststand::player_is_in_laststand() );
}


cskino_loadoutcheck()
{
	flag_wait( "all_players_spawned" );
	cskino_check_wait_until( 20000 );
	players = get_players();
	player = players[0];
	player cskino_loadout_sample( "start" );
	// The runner presses 1/2 before this sample; with no guns both must leave the knife selected.
	wait( 2 );
	player cskino_loadout_sample( "slots" );
	if ( ToLower( GetDvar( #"mapname" ) ) != "zombie_theater" )
	{
		cskino_log( "loadoutcheck done (map start)" );
		return;
	}
	flag_clear( "spawn_zombies" );
	player EnableInvulnerability();
	zombies = GetAiSpeciesArray( "axis", "all" );
	for ( i = 0; i < zombies.size; i++ )
	{
		zombies[i] DoDamage( zombies[i].health + 666, zombies[i].origin );
	}
	player maps\_zombiemode_score::add_to_player_score( 20000 );
	cskino_sandbox_power( player );
	cskino_sandbox_doors( player );
	level thread cskino_box_next_watch();
	cskino_mt( player, StrTok( "mt_maxammo", " " ) );
	player cskino_loadout_sample( "maxammo" );
	cskino_goto_pap( player );
	wait( 1 );
	pap = cskino_pap_trigger();
	score = player.score;
	pap notify( "trigger", player );
	wait( 1 );
	cskino_log( "loadoutcheck knife pap cost " + ( score - player.score ) );
	player cskino_loadout_sample( "pap" );
	cskino_mt( player, StrTok( "mt_quickrevive", " " ) );
	player cskino_loadout_sample( "perk" );
	cskino_mt( player, StrTok( "mt_down", " " ) );
	player EnableInvulnerability();
	player cskino_loadout_sample( "revived" );
	for ( i = 1; i <= 3; i++ )
	{
		cskino_mt( player, StrTok( "mt_wall " + i, " " ) );
		wait( 1 );
		player cskino_loadout_sample( "wall" + i );
	}
	// Repeat the first-gun case through the box, including the replacement after two guns.
	guns = player cskino_guns_held();
	for ( i = 0; i < guns.size; i++ )
	{
		player TakeWeapon( guns[i] );
	}
	player SwitchToWeapon( player CSKnifeWeapon() );
	SetDvar( "cs_box_next_weapon", "cs_ak47_zm" );
	cskino_goto_box( player );
	wait( 1 );
	chest = cskino_active_chest();
	chest notify( "trigger", player );
	wait( 7 );
	chest notify( "trigger", player );
	wait( 1 );
	player cskino_loadout_sample( "box" );
	cskino_log( "loadoutcheck done" );
}


// cs_kino_log 1: where the game is 30 s after the players spawned (round, zombies, what each player holds)
cskino_status_log()
{
	flag_wait( "all_players_spawned" );
	wait( 30 );
	players = get_players();
	for ( i = 0; i < players.size; i++ )
	{
		lethal = players[i] get_player_lethal_grenade();
		nades = -1;
		if ( !IsDefined( lethal ) )
		{
			lethal = "undefined";
		}
		else if ( players[i] HasWeapon( lethal ) )
		{
			nades = players[i] GetWeaponAmmoClip( lethal );
		}
		cskino_log( "status at 30 s: round " + level.round_number + ", zombies alive " + GetAiSpeciesArray( "axis", "all" ).size + ", player " + i + " holds "
			+ players[i] GetCurrentWeapon() + ", guns " + players[i] cskino_guns_held().size + ", knife " + players[i] HasWeapon( players[i] CSKnifeWeapon() )
			+ ", grenade " + lethal + " " + nades + ", score " + players[i].score + ", health " + players[i].health );
	}
	cskino_pool_log( "30 s" );
}


// The box pool by name: how many CS guns, and every weapon in it that is not one (none without cs_kino_wonder)
cskino_pool_log( when )
{
	cs = 0;
	bo1 = "";
	keys = GetArrayKeys( level.zombie_weapons );
	for ( i = 0; i < keys.size; i++ )
	{
		if ( !level.zombie_weapons[keys[i]].is_in_box )
		{
			continue;
		}
		if ( IsDefined( level.cskino_gun_by_weapon[keys[i]] ) )
		{
			cs++;
		}
		else
		{
			bo1 = bo1 + " " + keys[i];
		}
	}
	if ( bo1 == "" )
	{
		bo1 = " none";
	}
	cskino_log( "box pool at " + when + ": " + cs + " CS guns, not CS:" + bo1 );
}


// "Hold F to buy Galil AR [Cost: 1200]" (plain text: the retail strings have BO1's gun names baked in). After the
// first purchase the retail script shows its own weapon / ammo / upgraded ammo line.
cskino_wall_hints()
{
	for ( w = 0; w < level.cskino_walls.size; w++ )
	{
		wall = level.cskino_walls[w];
		if ( IsDefined( wall.trigger ) )
		{
			wall.trigger SetHintString( "Hold ^3[{+activate}]^7 to buy " + wall.gun.label + " [Cost: " + wall.cost + "]" );
		}
		else
		{
			cskino_log( "wall " + wall.bo1 + " not found" );
		}
	}
}


//-------------------------------------------------------------------------------
// Dual Berettas: two pistols in the mystery box and in the Pack-a-Punch machine. The retail scripts show a second
// model only for the names in their own weapon_is_dual_wield(); here the second one is spawned beside the model they
// placed (the box: chest_origin.weapon_model; the machine: the script_model with the gun's model at it) and linked
// to it, so it floats, sinks and leaves with it. The client's cycling models while the box spins show one pistol.
//-------------------------------------------------------------------------------
cskino_is_dual( weapon )
{
	return IsDefined( weapon ) && ( weapon == "cs_elite_zm" || weapon == "cs_elite_upgraded_zm" );
}


// the map's Pack-a-Punch trigger; undefined on a map without one (Nacht, Verrueckt, Shi No Numa)
cskino_pap_trigger()
{
	triggers = GetEntArray( "zombie_vending_upgrade", "targetname" );
	if ( triggers.size > 0 )
	{
		return triggers[0];
	}
	return undefined;
}


cskino_pap_machine( pap )
{
	if ( IsDefined( pap ) && IsDefined( pap.target ) )
	{
		machines = GetEntArray( pap.target, "targetname" );
		if ( machines.size > 0 )
		{
			return machines[0];
		}
	}
	return undefined;
}


cskino_dual_models()
{
	pap = cskino_pap_trigger();
	machine = cskino_pap_machine( pap );
	pap_since = undefined;	// GetTime() when the machine started on the gun it is busy with
	for ( ;; )
	{
		wait( 0.05 );
		for ( i = 0; i < level.chests.size; i++ )
		{
			org = level.chests[i].chest_origin;
			if ( IsDefined( org ) && IsDefined( org.weapon_model ) && cskino_is_dual( org.weapon_string ) && !IsDefined( org.weapon_model.cskino_twin )
				&& org.weapon_model.model == GetWeaponModel( org.weapon_string ) )
			{
				org.weapon_model cskino_twin( ( -3, -3, -3 ) );	// (BO1's own offset for its dual wield guns)
			}
		}
		if ( !IsDefined( machine ) || !flag( "pack_machine_in_use" ) )
		{
			pap_since = undefined;
		}
		else if ( !IsDefined( pap_since ) )
		{
			pap_since = GetTime();
		}
		if ( IsDefined( machine ) && flag( "pack_machine_in_use" ) && IsDefined( pap.current_weapon ) && cskino_is_dual( pap.current_weapon ) )
		{
			model = GetWeaponModel( pap.current_weapon );
			ents = GetEntArray( "script_model", "classname" );
			for ( i = 0; i < ents.size; i++ )
			{
				if ( ents[i].model == model && !IsDefined( ents[i].cskino_twin ) && !IsDefined( ents[i].cskino_is_twin )
					&& DistanceSquared( ents[i].origin, machine.origin ) < 100 * 100 )
				{
					ents[i] cskino_twin( ( 3, 3, 3 ) );
					// the pair coming out (the one going in is gone 0.85 s after the machine started): the twin wears
					// the first one's Pack-a-Punch skin (the engine paints a model that shows an upgraded CS gun)
					if ( GetTime() - pap_since > 2000 && IsDefined( level.zombie_weapons[pap.current_weapon] ) )
					{
						ents[i].cskino_twin UseWeaponHideTags( level.zombie_weapons[pap.current_weapon].upgrade_name );
					}
				}
			}
		}
	}
}


cskino_twin( offset )
{
	twin = Spawn( "script_model", self.origin + offset );
	twin.angles = self.angles;
	twin SetModel( self.model );
	twin.cskino_is_twin = true;
	twin LinkTo( self );
	self.cskino_twin = twin;
	twin thread cskino_twin_follow( self, self.model );
}


cskino_twin_follow( owner, model )
{
	// until the first model is deleted (taken, timed out) or becomes something else (the teddy bear)
	while ( IsDefined( owner ) && owner.model == model )
	{
		wait( 0.05 );
	}
	self Delete();
}


//-------------------------------------------------------------------------------
// the player: start loadout, the knife as an extra weapon
//-------------------------------------------------------------------------------
cskino_players()
{
	// every player gets the loop, whenever he joined (polled: a player who connects in the same frame this starts in
	// is neither in get_players() yet nor does his "connecting" come again; the entity's fields are cleared when a
	// new client takes the slot)
	for ( ;; )
	{
		players = get_players();
		for ( i = 0; i < players.size; i++ )
		{
			if ( !IsDefined( players[i].cskino_player_loop ) )
			{
				players[i].cskino_player_loop = true;
				players[i] thread cskino_player();
			}
		}
		wait( 0.1 );
	}
}


// Cosmetic knives share the held-knife rules and never enter gun carry/box/PAP lists.
cskino_is_knife( weapon )
{
    return weapon == level.cskino_knife || IsSubStr( weapon, "cs_knife_" );
}


cskino_is_gun( weapon )
{
	return weapon != "none" && !cskino_is_knife( weapon ) && !is_offhand_weapon( weapon ) && WeaponInventoryType( weapon ) == "primary";
}


// the guns the player carries (GetWeaponsListPrimaries() leaves the CS knife out: engine, cs_knife_extra_slot)
cskino_guns_held()
{
	guns = [];
	primaries = self GetWeaponsListPrimaries();
	for ( i = 0; i < primaries.size; i++ )
	{
		if ( !cskino_is_knife( primaries[i] ) )
		{
			guns[guns.size] = primaries[i];
		}
	}
	return guns;
}


cskino_player()
{
	self notify( "cskino_player" );
	self endon( "cskino_player" );
	self endon( "disconnect" );
	// CS mod: solo game-over takes every weapon while the player is still alive/playing.
	// Do not re-give and draw the knife after the retail fake-death notification.
	if ( GetDvar( #"cs_knife_style" ) != "cs" )
	{
		self endon( "fake_death" );
	}

	told = false;
	none_ticks = 0;
	for ( ;; )
	{
		wait( 0.05 );
		if ( !IsDefined( self.sessionstate ) || self.sessionstate != "playing" || !IsAlive( self ) )
		{
			continue;
		}
		if ( self maps\_laststand::player_is_in_laststand() )
		{
			continue;
		}
		// Every spawn and the too-many-weapons penalty give BO1's pistol. Last stand is handled separately above.
		bo1_table = GetDvarInt( #"cs_kino_bo1table" ) == 1;	// (that mode measures BO1's own guns, the M1911 too)
		if ( self HasWeapon( "m1911_zm" ) && !bo1_table )
		{
			start_gun = cskino_start_gun();
			if ( IsDefined( start_gun ) )
			{
				self cskino_swap_weapon( "m1911_zm", start_gun );
			}
			else
			{
				held_start = self GetCurrentWeapon() == "m1911_zm" || self GetCurrentWeapon() == "none";
				self TakeWeapon( "m1911_zm" );
				if ( !self HasWeapon( self CSKnifeWeapon() ) )
				{
					self GiveWeapon( self CSKnifeWeapon() );
				}
				if ( held_start )
				{
					self SwitchToWeapon( self CSKnifeWeapon() );
				}
			}
		}
		if ( self HasWeapon( "m1911_upgraded_zm" ) && !bo1_table )
		{
			self cskino_swap_weapon( "m1911_upgraded_zm", level.cskino_start_upgraded );
		}
		drinking = IsDefined( self.is_drinking ) && self.is_drinking > 0;
		// the knife is always there. (The bowie purchase turns a ballistic knife into its bowie version: undo that;
		// the bowie itself is kept and makes the CS knife stronger: engine, cs_zombie_bowie_scale.)
		// (the sickle of Call of the Dead does the same with its own version)
		if ( !drinking && ( self HasWeapon( "knife_ballistic_bowie_zm" ) || self HasWeapon( "knife_ballistic_sickle_zm" ) ) )
		{
			other = "knife_ballistic_bowie_zm";
			if ( self HasWeapon( "knife_ballistic_sickle_zm" ) )
			{
				other = "knife_ballistic_sickle_zm";
			}
			held = self GetCurrentWeapon() == other;
			self TakeWeapon( other );
			self GiveWeapon( self CSKnifeWeapon() );
			if ( held )
			{
				self SwitchToWeapon( self CSKnifeWeapon() );
			}
		}
		if ( !self HasWeapon( self CSKnifeWeapon() ) && !self HasWeapon( "knife_ballistic_bowie_zm" ) && !self HasWeapon( "knife_ballistic_sickle_zm" ) )
		{
			self GiveWeapon( self CSKnifeWeapon() );
		}
		current = self GetCurrentWeapon();
		if ( cskino_is_gun( current ) )
		{
			self.cskino_lastgun = current;
		}
		// the HE grenade (the frag: a held weapon under cs_mode): how many, for cskino_weapon_give_fix
		lethal = self get_player_lethal_grenade();
		if ( IsDefined( level.cskino_map_lethal ) && level.cskino_map_lethal != level.zombie_lethal_grenade_player_init
			&& self HasWeapon( level.cskino_map_lethal ) )
		{
			// a World at War map's own grenade (its scripts or its wall gave it): the frag, with the same count
			count = self GetWeaponAmmoClip( level.cskino_map_lethal );
			self TakeWeapon( level.cskino_map_lethal );
			lethal = level.zombie_lethal_grenade_player_init;
			self set_player_lethal_grenade( lethal );
			if ( !self HasWeapon( lethal ) )
			{
				self GiveWeapon( lethal );
			}
			self SetWeaponAmmoClip( lethal, count );
			cskino_log( "grenade " + level.cskino_map_lethal + " -> " + lethal + ", " + count );
		}
		self.cskino_nade_count = undefined;
		if ( IsDefined( lethal ) && self HasWeapon( lethal ) )
		{
			self.cskino_nade_count = self GetWeaponAmmoClip( lethal );
		}
		// another grenade bought at a wall (semtex: Call of the Dead, Shangri-La, Moon) replaces the frag, and with it the
		// CS HE grenade: it is BO1's own, thrown BO1's way
		if ( IsDefined( lethal ) && lethal != "frag_grenade_zm" && !IsDefined( self.cskino_told_frag_key ) )
		{
			self.cskino_told_frag_key = true;
			self IPrintLnBold( "This grenade is thrown with H (BO1's quick throw). Keys 4 / G are the HE grenade, which it replaced." );
		}
		// empty hands (e.g. the only gun is in the Pack-a-Punch machine): the knife
		if ( current == "none" && !drinking && !self IsSwitchingWeapons() )
		{
			none_ticks++;
			if ( none_ticks >= 10 )
			{
				guns = self cskino_guns_held();
				if ( guns.size > 0 )
				{
					self SwitchToWeapon( guns[0] );
				}
				else
				{
					self SwitchToWeapon( self CSKnifeWeapon() );
				}
				none_ticks = 0;
			}
		}
		else
		{
			none_ticks = 0;
		}
		if ( !told )
		{
			told = true;
			self SetClientDvar( "cg_fov", "90" );	// CS: 90 deg horizontal at 4:3
			self SetClientDvar( "cs_slot_carry", "1" );
			self thread cskino_tell_keys();
			cskino_log( "player ready, current " + self GetCurrentWeapon() + ", guns " + self cskino_guns_held().size
				+ ", knife " + self HasWeapon( self CSKnifeWeapon() ) + ", start " + GetDvar( #"cs_kino_start_gun" ) );
		}
	}
}


cskino_tell_keys()
{
	self endon( "disconnect" );
	if ( GetDvarInt( #"cs_hints" ) != 1 )	// the start-of-game text is off unless asked for
	{
		return;
	}
	wait( 4 );
	if ( GetDvarInt( #"cs_sandbox" ) == 1 )
	{
		self IPrintLnBold( "CS sandbox: god mode, 500000 points, power on, doors open, no zombies" );
		self IPrintLnBold( "Console: cs_goto box / pap / wall 1-" + level.cskino_walls.size + " / spawn, cs_box_next <gun>, cs_give <gun>, cs_sandbox_zombies <n>" );
	}
	else
	{
		if ( GetDvar( #"cs_kino_start_gun" ) == "glock" )
		{
			self IPrintLnBold( "Zombies with CS guns: Glock-18 and knife. The box and the walls give CS guns." );
		}
		else if ( IsDefined( cskino_start_gun() ) )
		{
			self IPrintLnBold( "Zombies with CS guns: start gun " + GetDvar( #"cs_kino_start_gun" ) + " and knife." );
		}
		else
		{
			self IPrintLnBold( "Zombies with CS guns: knife only. Buy your first gun from a wall or the box." );
		}
	}
	self IPrintLnBold( "Keys: 1 2 your guns, 3 knife, 4 grenade, Q last weapon, E use / buy, F inspect, right mouse = second mode" );
}


// cs_kino_start_gun: none = knife only; a CS gun by its name (glock, ak47, ...; ak47_upgraded = the Pack-a-Punched
// one) = that gun at every spawn. An unknown name counts as none.
cskino_start_gun()
{
	weapon = "cs_" + GetDvar( #"cs_kino_start_gun" ) + "_zm";
	if ( !IsDefined( level.cskino_gun_by_weapon[weapon] ) )
	{
		return undefined;
	}
	return weapon;
}


// BO1 pistol out, CS pistol in (with the same "is in my hands" state)
cskino_swap_weapon( old, new )
{
	held = self GetCurrentWeapon() == old || self GetCurrentWeapon() == "none";
	self TakeWeapon( old );
	if ( !self HasWeapon( new ) && self cskino_guns_held().size < 2 )
	{
		self GiveWeapon( new );
		self GiveStartAmmo( new );
		held = held || self cskino_guns_held().size == 1;
	}
	if ( held && self HasWeapon( new ) )
	{
		self SwitchToWeapon( new );
	}
}


// level.zombiemode_offhand_weapon_give_override: treasure_chest_give_weapon() and weapon_give() call it right after
// they took the held weapon away to make room. If that was the knife or the HE grenade (the frag is a weapon in the
// hand under cs_mode; BO1 never has one there): it comes back, the grenade with its count, and the gun that was held
// before it goes instead.
cskino_weapon_give_fix( weapon )
{
	if ( IsDefined( level.cskino_prev_offhand_give ) )
	{
		if ( self [[ level.cskino_prev_offhand_give ]]( weapon ) )
		{
			return true;
		}
	}
	back = undefined;
	if ( !is_offhand_weapon( weapon ) )
	{
		lethal = self get_player_lethal_grenade();
		if ( !self HasWeapon( self CSKnifeWeapon() ) && !self HasWeapon( "knife_ballistic_bowie_zm" ) && !self HasWeapon( "knife_ballistic_sickle_zm" ) )
		{
			self GiveWeapon( self CSKnifeWeapon() );
			back = "knife";
		}
		if ( IsDefined( lethal ) && IsDefined( self.cskino_nade_count ) && !self HasWeapon( lethal ) )
		{
			self GiveWeapon( lethal );
			self SetWeaponAmmoClip( lethal, self.cskino_nade_count );
			back = "grenade";
		}
	}
	if ( IsDefined( back ) )
	{
		limit = 2;
		if ( self HasPerk( "specialty_additionalprimaryweapon" ) )
		{
			limit = 3;
		}
		guns = self cskino_guns_held();
		if ( guns.size >= limit )
		{
			take = guns[0];
			if ( IsDefined( self.cskino_lastgun ) && self HasWeapon( self.cskino_lastgun ) )
			{
				take = self.cskino_lastgun;
			}
			self TakeWeapon( take );
			cskino_log( back + " in hand: " + take + " makes room for " + weapon );
		}
	}
	return false;
}


// level.player_too_many_weapons_monitor_callback: the retail penalty (everything taken, score to 0) only for a real
// third gun, never in the sandbox (cs_give hands out anything)
cskino_too_many_weapons( weapons )
{
	if ( GetDvarInt( #"cs_sandbox" ) == 1 )
	{
		return false;
	}
	limit = 2;
	if ( self HasPerk( "specialty_additionalprimaryweapon" ) )
	{
		limit = 3;
	}
	return self cskino_guns_held().size > limit;
}


//-------------------------------------------------------------------------------
// last stand: maps\_zombiemode.gsc's pistol functions with the CS start pistol in place of the M1911
//-------------------------------------------------------------------------------

// the retail script sets level.laststandpistol to the M1911 (start) and to the upgraded M1911 (solo quick revive)
cskino_laststandpistol_watch()
{
	for ( ;; )
	{
		if ( level.laststandpistol == "m1911_zm" )
		{
			level.laststandpistol = level.cskino_start;
		}
		else if ( level.laststandpistol == "m1911_upgraded_zm" )
		{
			level.laststandpistol = level.cskino_start_upgraded;
		}
		wait( 0.05 );
	}
}


// level.pistol_values: which held pistol a downed player uses (higher = better). Retail's rule for solo is kept: a
// pistol ranked 4 or lower is replaced by the upgraded start pistol.
cskino_pistol_rank()
{
	flag_wait( "_start_zm_pistol_rank" );
	wait( 0.1 );	// after the retail last_stand_pistol_rank_init()
	order = [];
	// (weakest first by the damage a bullet does to a zombie: tools/cs2/balance.mjs)
	order[order.size] = "glock";
	order[order.size] = "usp_silencer";
	order[order.size] = "hkp2000";
	order[order.size] = "tec9";
	order[order.size] = "p250";	// spot 4
	order[order.size] = "elite";
	order[order.size] = "fiveseven";
	order[order.size] = "cz75a";
	order[order.size] = "deagle";
	order[order.size] = "revolver";
	level.pistol_values = [];
	for ( i = 0; i < order.size; i++ )
	{
		level.pistol_values[level.pistol_values.size] = "cs_" + order[i] + "_zm";
	}
	for ( i = 0; i < order.size; i++ )
	{
		level.pistol_values[level.pistol_values.size] = "cs_" + order[i] + "_upgraded_zm";
	}
	level.pistol_values[level.pistol_values.size] = "ray_gun_zm";
	level.pistol_values[level.pistol_values.size] = "ray_gun_upgraded_zm";
}


cskino_last_stand_pistol_swap()
{
	if ( self has_powerup_weapon() )
	{
		self.lastActiveWeapon = "none";
	}
	if ( !self HasWeapon( self.laststandpistol ) )
	{
		self GiveWeapon( self.laststandpistol );
	}
	ammoclip = WeaponClipSize( self.laststandpistol );
	doubleclip = ammoclip * 2;
	if ( is_true( self._special_solo_pistol_swap ) || ( self.laststandpistol == level.cskino_start_upgraded && !self.hadpistol ) )
	{
		self._special_solo_pistol_swap = 0;
		self.hadpistol = false;
		self SetWeaponAmmoStock( self.laststandpistol, doubleclip );
	}
	else if ( flag( "solo_game" ) && self.laststandpistol == level.cskino_start_upgraded )
	{
		self SetWeaponAmmoStock( self.laststandpistol, doubleclip );
	}
	else if ( self.laststandpistol == level.cskino_start )
	{
		self SetWeaponAmmoStock( self.laststandpistol, doubleclip );
	}
	else if ( self.laststandpistol == "ray_gun_zm" || self.laststandpistol == "ray_gun_upgraded_zm" )
	{
		if ( self.stored_weapon_info[ self.laststandpistol ].total_amt >= ammoclip )
		{
			self SetWeaponAmmoClip( self.laststandpistol, ammoclip );
			self.stored_weapon_info[ self.laststandpistol ].given_amt = ammoclip;
		}
		else
		{
			self SetWeaponAmmoClip( self.laststandpistol, self.stored_weapon_info[ self.laststandpistol ].total_amt );
			self.stored_weapon_info[ self.laststandpistol ].given_amt = self.stored_weapon_info[ self.laststandpistol ].total_amt;
		}
		self SetWeaponAmmoStock( self.laststandpistol, 0 );
	}
	else
	{
		if ( self.stored_weapon_info[ self.laststandpistol ].stock_amt >= doubleclip )
		{
			self SetWeaponAmmoStock( self.laststandpistol, doubleclip );
			self.stored_weapon_info[ self.laststandpistol ].given_amt = doubleclip + self.stored_weapon_info[ self.laststandpistol ].clip_amt + self.stored_weapon_info[ self.laststandpistol ].left_clip_amt;
		}
		else
		{
			self SetWeaponAmmoStock( self.laststandpistol, self.stored_weapon_info[ self.laststandpistol ].stock_amt );
			self.stored_weapon_info[ self.laststandpistol ].given_amt = self.stored_weapon_info[ self.laststandpistol ].total_amt;
		}
	}
	self SwitchToWeapon( self.laststandpistol );
	cskino_log( "last stand pistol " + self.laststandpistol );
}


cskino_last_stand_restore_pistol_ammo()
{
	self.weapon_taken_by_losing_specialty_additionalprimaryweapon = undefined;
	if ( !IsDefined( self.stored_weapon_info ) )
	{
		return;
	}
	weapon_inventory = self GetWeaponsList();
	weapon_to_restore = GetArrayKeys( self.stored_weapon_info );
	for ( i = 0; i < weapon_inventory.size; i++ )
	{
		weapon = weapon_inventory[i];
		if ( weapon != self.laststandpistol )
		{
			continue;
		}
		for ( j = 0; j < weapon_to_restore.size; j++ )
		{
			if ( weapon != weapon_to_restore[j] )
			{
				continue;
			}
			info = self.stored_weapon_info[weapon];
			if ( weapon != level.cskino_start )
			{
				last_total = self GetWeaponAmmoClip( weapon ) + self GetWeaponAmmoStock( weapon );
				used_amt = info.given_amt - last_total;
				if ( used_amt >= info.stock_amt )
				{
					used_amt -= info.stock_amt;
					info.stock_amt = 0;
					info.clip_amt -= used_amt;
					if ( info.clip_amt < 0 )
					{
						info.clip_amt = 0;
					}
				}
				else
				{
					new_stock_amt = info.stock_amt - used_amt;
					if ( new_stock_amt < info.stock_amt )
					{
						info.stock_amt = new_stock_amt;
					}
				}
			}
			self SetWeaponAmmoClip( weapon, info.clip_amt );
			self SetWeaponAmmoStock( weapon, info.stock_amt );
			break;
		}
	}
}


//-------------------------------------------------------------------------------
// SANDBOX (cs_sandbox 1, Play-CS-Kino-Sandbox.bat): the real Kino with its real box, walls and Pack-a-Punch machine,
// set up so that they can be tried at once: no zombies until asked, god mode, 500000 points, power on, every door and
// debris open, the box never moves. Console (engine: src/game/g_cs_zombies.cpp turns them into the request dvars):
//   cs_goto box | pap | spawn | wall <1-9>     cs_box_next <gun>     cs_sandbox_zombies <n>     cs_give <gun>
//-------------------------------------------------------------------------------
cskino_sandbox()
{
	SetDvar( "cs_goto_request", "" );
	SetDvar( "cs_sandbox_zombies_request", "" );
	SetDvar( "cs_box_next_weapon", "" );
	flag_wait( "all_players_connected" );
	flag_clear( "spawn_zombies" );
	level.cskino_zombies_wanted = 0;
	level thread cskino_sandbox_zombies();
	flag_wait( "all_players_spawned" );
	wait( 2 );
	players = get_players();
	player = players[0];
	level.cskino_spawn_origin = player.origin;
	level.cskino_spawn_angles = player GetPlayerAngles();
	if ( GetDvarInt( #"cs_sandbox_teddy" ) != 1 )
	{
		SetDvar( "magic_chest_movable", "0" );	// no teddy bear: the box stays where it is
	}
	level thread cskino_sandbox_players();
	level thread cskino_box_next_watch();
	level thread cskino_goto_watch();
	cskino_sandbox_power( player );
	cskino_sandbox_doors( player );
	cskino_log( "sandbox ready" );
	if ( GetDvarInt( #"cs_kino_mapcheck" ) == 1 )
	{
		level thread cskino_mapcheck( player );
	}
	if ( GetDvarInt( #"cs_kino_check" ) == 1 )
	{
		level thread cskino_check( player );
	}
	if ( GetDvarInt( #"cs_kino_bo1table" ) == 1 )
	{
		level thread cskino_bo1_table( player );
	}
	if ( GetDvarInt( #"cs_kino_perktest" ) == 1 )
	{
		level thread cskino_perktest( player );
	}
	if ( GetDvarInt( #"cs_kino_downtest" ) == 1 )
	{
		level thread cskino_downtest( player );
	}
	if ( GetDvarInt( #"cs_kino_nadetest" ) == 1 )
	{
		level thread cskino_nadetest( player );
	}
}


cskino_sandbox_players()
{
	for ( ;; )
	{
		players = get_players();
		for ( i = 0; i < players.size; i++ )
		{
			if ( !IsDefined( level.cskino_downtest ) )
			{
				players[i] EnableInvulnerability();
			}
			// (not during the automatic check: it measures what each purchase costs, and tops the score up itself)
			if ( players[i].score < 400000 && GetDvarInt( #"cs_kino_check" ) != 1 && !is_true( players[i].cskino_hud_points ) )
			{
				players[i] maps\_zombiemode_score::add_to_player_score( 500000 - players[i].score );
			}
		}
		wait( 1 );
	}
}


// maps\zombie_theater::wait_for_power() waits on this trigger: using it runs the retail power-on sequence
// (perk machines, Pack-a-Punch, teleporter)
cskino_sandbox_power( player )
{
	if ( !flag( "power_on" ) )
	{
		// (other maps: the same trigger where they have it, else their own switch's name; a map without power has none)
		names = StrTok( "use_elec_switch use_power_switch use_master_switch", " " );
		for ( n = 0; n < names.size; n++ )
		{
			trigs = GetEntArray( names[n], "targetname" );
			for ( i = 0; i < trigs.size; i++ )
			{
				trigs[i] notify( "trigger", player );
			}
		}
		for ( i = 0; i < 200 && !flag( "power_on" ); i++ )
		{
			wait( 0.05 );
		}
	}
	cskino_log( "power " + flag( "power_on" ) );
}


// as zombie_devgui_open_sesame(): the door / debris triggers' own think functions open them, without the cost while
// zombie_unlock_all is set
cskino_sandbox_doors( player )
{
	SetDvar( "zombie_unlock_all", 1 );
	doors = GetEntArray( "zombie_door", "targetname" );
	for ( i = 0; i < doors.size; i++ )
	{
		doors[i] notify( "trigger", player );
		wait( 0.05 );
	}
	debris = GetEntArray( "zombie_debris", "targetname" );
	for ( i = 0; i < debris.size; i++ )
	{
		debris[i] notify( "trigger", player );
		wait( 0.05 );
	}
	wait( 1 );
	SetDvar( "zombie_unlock_all", 0 );
	cskino_log( "opened doors " + doors.size + ", debris " + debris.size );
}


// round_spawning() waits on the retail flag "spawn_zombies" before every spawn: open it for as many spawns as were
// asked for (cs_sandbox_zombies <n>); cs_zombies 1 = a normal game's spawning
cskino_sandbox_zombies()
{
	for ( ;; )
	{
		wait( 0.1 );
		request = GetDvar( #"cs_sandbox_zombies_request" );
		if ( request != "" )
		{
			SetDvar( "cs_sandbox_zombies_request", "" );
			level.cskino_zombies_wanted += int( request );
			cskino_log( "zombies: " + int( request ) + " asked for" );
		}
		if ( GetDvarInt( #"cs_zombies" ) == 1 )
		{
			if ( !flag( "spawn_zombies" ) )
			{
				flag_set( "spawn_zombies" );
			}
			continue;
		}
		if ( level.cskino_zombies_wanted <= 0 || !IsDefined( level.zombie_total ) )
		{
			continue;
		}
		if ( level.zombie_total < level.cskino_zombies_wanted )
		{
			level.zombie_total = level.cskino_zombies_wanted;
		}
		target = level.zombie_total - level.cskino_zombies_wanted;
		level.cskino_zombies_wanted = 0;
		flag_set( "spawn_zombies" );
		for ( i = 0; i < 300 && level.zombie_total > target; i++ )
		{
			wait( 0.1 );
		}
		flag_clear( "spawn_zombies" );
	}
}


// cs_box_next <gun>: the box's next result. The retail pick (treasure_chest_ChooseWeightedRandomWeapon) chooses among
// the weapons whose table entry says "in the box": until a box shows the wanted gun, it is the only such entry.
cskino_box_next_watch()
{
	for ( ;; )
	{
		wait( 0.1 );
		want = GetDvar( #"cs_box_next_weapon" );
		if ( want == "" )
		{
			continue;
		}
		SetDvar( "cs_box_next_weapon", "" );
		if ( !IsDefined( level.zombie_weapons[want] ) )
		{
			cskino_log( "box next: " + want + " is not a weapon of this map" );
			continue;
		}
		players = get_players();
		held = false;
		for ( i = 0; i < players.size; i++ )
		{
			if ( want != "zombie_cymbal_monkey" && players[i] maps\_zombiemode_weapons::has_weapon_or_upgrade( want ) )
			{
				held = true;
			}
		}
		if ( held )
		{
			IPrintLn( "cs_box_next: a player already holds " + want + " (the box never gives a gun you have)" );
			continue;
		}
		keys = GetArrayKeys( level.zombie_weapons );
		saved = [];
		for ( i = 0; i < keys.size; i++ )
		{
			saved[keys[i]] = level.zombie_weapons[keys[i]].is_in_box;
			level.zombie_weapons[keys[i]].is_in_box = ( keys[i] == want );
		}
		IPrintLn( "cs_box_next: the next box gives " + want );
		cskino_log( "box next " + want );
		// until a box has it (or another request comes)
		done = false;
		while ( !done && GetDvar( #"cs_box_next_weapon" ) == "" )
		{
			for ( i = 0; i < level.chests.size; i++ )
			{
				if ( IsDefined( level.chests[i].chest_origin.weapon_string ) && level.chests[i].chest_origin.weapon_string == want )
				{
					done = true;
				}
			}
			wait( 0.05 );
		}
		for ( i = 0; i < keys.size; i++ )
		{
			level.zombie_weapons[keys[i]].is_in_box = saved[keys[i]];
		}
	}
}


// a place to stand in front of something: on the floor, with a clear line to it, as near to "dist" as there is room.
// side_a / side_b (yaws, optional): the two sides to try first (the box: its two long sides), the roomier one wins.
cskino_spot_at( origin, dist, yaw )
{
	dir = AnglesToForward( ( 0, yaw, 0 ) );
	target = origin + ( 0, 0, 20 );
	trace = BulletTrace( target, target + dir * dist, false, undefined );
	room = trace["fraction"] * dist;
	if ( room < 40 )
	{
		return undefined;
	}
	spot = target + dir * ( room - 18 );
	ground = BulletTrace( spot, spot - ( 0, 0, 200 ), false, undefined );
	if ( ground["fraction"] >= 1 || abs( ground["position"][2] - origin[2] ) > 90 )
	{
		return undefined;
	}
	result = SpawnStruct();
	result.spot = ground["position"];
	result.room = room;
	return result;
}


cskino_stand_spot( origin, dist, side_a, side_b )
{
	best = undefined;
	if ( IsDefined( side_a ) )
	{
		a = cskino_spot_at( origin, dist, side_a );
		b = cskino_spot_at( origin, dist, side_b );
		if ( IsDefined( a ) && ( !IsDefined( b ) || a.room >= b.room ) )
		{
			best = a;
		}
		else if ( IsDefined( b ) )
		{
			best = b;
		}
		if ( IsDefined( best ) && best.room >= 60 )
		{
			return best.spot;
		}
	}
	best = undefined;
	for ( yaw = 0; yaw < 360; yaw += 30 )
	{
		c = cskino_spot_at( origin, dist, yaw );
		if ( IsDefined( c ) && ( !IsDefined( best ) || c.room > best.room ) )
		{
			best = c;
		}
	}
	if ( IsDefined( best ) )
	{
		return best.spot;
	}
	return undefined;
}


cskino_goto( player, origin, dist, side_a, side_b, what )
{
	spot = cskino_stand_spot( origin, dist, side_a, side_b );
	if ( !IsDefined( spot ) )
	{
		spot = origin;
	}
	player SetOrigin( spot );
	eye = spot + ( 0, 0, 64 );
	player SetPlayerAngles( VectorToAngles( origin - eye ) );
	cskino_log( "goto " + what + " " + spot );
}


cskino_active_chest()
{
	if ( IsDefined( level.chest_index ) && IsDefined( level.chests[level.chest_index] ) )
	{
		return level.chests[level.chest_index];
	}
	return level.chests[0];
}


cskino_goto_box( player, dist )
{
	chest = cskino_active_chest();
	// in front of one of its long sides, the roomier one, looking at where the gun floats ("cs_goto box <units>": from
	// that far, 120 without; close up you look down into the box, as a player who walked up to it)
	if ( !IsDefined( dist ) || dist < 30 )
	{
		dist = 120;
	}
	yaw = chest.chest_origin.angles[1];
	cskino_goto( player, chest.chest_origin.origin + ( 0, 0, 30 ), dist, yaw, yaw + 180, "box " + chest.script_noteworthy );
}


cskino_goto_pap( player )
{
	trig = cskino_pap_trigger();
	machine = cskino_pap_machine( trig );
	if ( !IsDefined( machine ) )
	{
		IPrintLn( "cs_goto pap: this map has no Pack-a-Punch machine" );
		cskino_log( "goto pap: no machine on this map" );
		return;
	}
	// in front of the machine, looking at where it holds the gun out: maps\_zombiemode_perks::third_person_weapon_upgrade
	// puts the gun 25 units in front of machine.origin + (0,0,35), "front" being the back of its angles + 90
	front = machine.angles[1] - 90;
	gun_spot = machine.origin + ( 0, 0, 35 ) + AnglesToForward( ( 0, front, 0 ) ) * 25;
	cskino_goto( player, gun_spot, 85, front, front, "pap" );
}


cskino_goto_wall( player, n )
{
	if ( n < 1 || n > level.cskino_walls.size || !IsDefined( level.cskino_walls[n - 1].trigger ) )
	{
		IPrintLn( "cs_goto wall <1-" + level.cskino_walls.size + ">" );
		return;
	}
	wall = level.cskino_walls[n - 1];
	model = wall.trigger;	// (a wall without a gun model: the trigger itself)
	if ( IsDefined( wall.trigger.target ) )
	{
		models = GetEntArray( wall.trigger.target, "targetname" );
		if ( models.size > 0 )
		{
			model = models[0];
		}
	}
	// facing the wall: the gun lies along it (maps\_zombiemode_weapons::weapon_show slides it out sideways, yaw +- 90)
	at = model.origin;
	if ( IsDefined( model.cskino_wall_at ) )
	{
		at = model.cskino_wall_at;	// the wall's own place (the chalk), not the shifted origin
	}
	cskino_goto( player, at, 70, model.angles[1] + 90, model.angles[1] - 90, "wall " + n + " " + wall.gun.label );
}


cskino_goto_watch()
{
	level.cskino_step_tick = 0;
	for ( ;; )
	{
		wait( 0.1 );
		request = GetDvar( #"cs_goto_request" );
		if ( request == "" )
		{
			continue;
		}
		SetDvar( "cs_goto_request", "" );
		players = get_players();
		player = players[0];
		tokens = StrTok( request, " " );
		if ( tokens.size < 1 )
		{
			continue;
		}
		if ( tokens[0] == "box" )
		{
			dist = undefined;
			if ( tokens.size > 1 )
			{
				dist = int( tokens[1] );
			}
			cskino_goto_box( player, dist );
		}
		else if ( tokens[0] == "pap" )
		{
			cskino_goto_pap( player );
		}
		else if ( tokens[0] == "wall" && tokens.size > 1 )
		{
			cskino_goto_wall( player, int( tokens[1] ) );
		}
		else if ( tokens[0] == "check" )
		{
			level.cskino_check_tick++;	// the automatic check's clock (cskino_check)
		}
		else if ( tokens[0] == "step" )
		{
			level.cskino_step_tick++;	// the grenade test's clock (cskino_nadetest)
		}
		else if ( tokens[0] == "spawn" )
		{
			player SetOrigin( level.cskino_spawn_origin );
			player SetPlayerAngles( level.cskino_spawn_angles );
		}
		else if ( GetSubStr( tokens[0], 0, 3 ) == "mt_" )
		{
			level thread cskino_mt( player, tokens );	// the mechanics test's steps (tools/cs2/kino_mech.mjs)
		}
		else
		{
			IPrintLn( "cs_goto box | pap | spawn | wall <1-" + level.cskino_walls.size + ">" );
		}
	}
}


//-------------------------------------------------------------------------------
// THE AUTOMATIC CHECK (cs_kino_check 1 in the sandbox; tools/cs2/kino_check.mjs runs it headless and reads the log).
// One cycle per gun, started by the console command "cs_goto check" (the test client's timetable sends it every 30 s,
// together with its screenshots, cs_zm_info lines and trigger pulls at fixed offsets):
//    0.0 s  only the Glock-18 left; the box is told its result, the player stands at it and opens it
//    8.0 s  the gun is taken out of the box            (screenshot at 7.5 s: the gun floating in the open box)
//   11.0 s  at Pack-a-Punch: the gun goes in
//   19.0 s  the upgraded gun is taken                  (screenshot at 18.5 s: the machine holding it)
//   22.5 s  wall guns only: bought at their wall (screenshot at 24.2 s, then a shot), 25.5 s: ammo bought
// cs_kino_check_list "awp nova": only these guns (default: all).
//-------------------------------------------------------------------------------
cskino_check_say( msg )
{
	LogPrint( "cskino: " + msg + "\n" );
}


cskino_check_wait_until( t )
{
	while ( GetTime() < t )
	{
		wait( 0.05 );
	}
}


// Explicit Glock fixture for the arsenal/mechanics checks, independent of the normal spawn loadout.
cskino_check_strip()
{
	guns = self cskino_guns_held();
	for ( i = 0; i < guns.size; i++ )
	{
		if ( guns[i] != level.cskino_start )
		{
			self TakeWeapon( guns[i] );
		}
	}
	if ( !self HasWeapon( level.cskino_start ) )
	{
		self GiveWeapon( level.cskino_start );
	}
	self GiveStartAmmo( level.cskino_start );
	self SwitchToWeapon( level.cskino_start );
}


cskino_check_held( gun_name, step )
{
	weapon = self GetCurrentWeapon();
	cskino_check_say( "check " + gun_name + " " + step + " held " + weapon + " clip " + self GetWeaponAmmoClip( weapon ) + " of "
		+ WeaponClipSize( weapon ) + " stock " + self GetWeaponAmmoStock( weapon ) + " of " + WeaponMaxAmmo( weapon )
		+ " guns " + self cskino_guns_held().size + " knife " + self HasWeapon( self CSKnifeWeapon() ) + " score " + self.score );
}


cskino_check( player )
{
	level.cskino_check_tick = 0;
	names = StrTok( GetDvar( #"cs_kino_check_list" ), " " );
	guns = [];
	for ( i = 0; i < level.cskino_guns.size; i++ )
	{
		use = names.size == 0;
		for ( n = 0; n < names.size; n++ )
		{
			if ( names[n] == level.cskino_guns[i].name )
			{
				use = true;
			}
		}
		if ( use )
		{
			guns[guns.size] = level.cskino_guns[i];
		}
	}
	// "bo1:galil_zm" in the list: a BO1 gun of this map through the same steps, for the same screenshots (what the
	// box, the machine and the camera show for a gun of the original game)
	for ( n = 0; n < names.size; n++ )
	{
		if ( GetSubStr( names[n], 0, 4 ) != "bo1:" || !IsDefined( level.zombie_weapons[GetSubStr( names[n], 4 )] ) )
		{
			continue;
		}
		ref = SpawnStruct();
		ref.name = names[n];
		ref.weapon = GetSubStr( names[n], 4 );
		ref.upgraded = level.zombie_weapons[ref.weapon].upgrade_name;
		ref.label = ref.weapon;
		guns[guns.size] = ref;
	}
	cskino_check_say( "check start, " + guns.size + " guns" );
	for ( i = 0; i < guns.size; i++ )
	{
		while ( level.cskino_check_tick <= i )
		{
			wait( 0.05 );
		}
		cskino_check_gun( player, guns[i] );
	}
	cskino_check_say( "check done" );
}


cskino_check_gun( player, gun )
{
	t0 = GetTime();
	player cskino_check_strip();
	if ( player.score < 500000 )
	{
		player maps\_zombiemode_score::add_to_player_score( 500000 - player.score );
	}
	cskino_check_say( "check " + gun.name + " begin t " + t0 + " label " + gun.label );

	// --- the mystery box
	if ( gun.weapon != level.cskino_start )
	{
		SetDvar( "cs_box_next_weapon", gun.weapon );
		cskino_goto_box( player );
		wait( 0.6 );
		chest = cskino_active_chest();
		score = player.score;
		chest notify( "trigger", player );
		cskino_check_wait_until( t0 + 8000 );
		shown = "none";
		model = "none";
		if ( IsDefined( chest.chest_origin.weapon_string ) )
		{
			shown = chest.chest_origin.weapon_string;
		}
		if ( IsDefined( chest.chest_origin.weapon_model ) )
		{
			model = chest.chest_origin.weapon_model.model;
		}
		cskino_check_say( "check " + gun.name + " box shown " + shown + " model " + model + " cost " + ( score - player.score ) );
		chest notify( "trigger", player );
		wait( 0.7 );
		player cskino_check_held( gun.name, "box" );
	}
	else
	{
		cskino_check_say( "check " + gun.name + " box shown startpistol model none cost 0" );
		cskino_check_wait_until( t0 + 8700 );
		player cskino_check_held( gun.name, "box" );
	}

	// --- Pack-a-Punch
	cskino_check_wait_until( t0 + 11000 );
	cskino_goto_pap( player );
	if ( player GetCurrentWeapon() != gun.weapon && player HasWeapon( gun.weapon ) )
	{
		player SwitchToWeapon( gun.weapon );
	}
	wait( 1.2 );
	pap = GetEnt( "zombie_vending_upgrade", "targetname" );
	score = player.score;
	pap notify( "trigger", player );
	cskino_check_wait_until( t0 + 19000 );
	in_machine = "none";
	if ( IsDefined( pap.current_weapon ) && pap.current_weapon != "" )
	{
		in_machine = pap.current_weapon;
	}
	cskino_check_say( "check " + gun.name + " pap machine " + in_machine + " upgraded model " + GetWeaponModel( gun.upgraded ) + " cost " + ( score - player.score ) );
	pap notify( "trigger", player );
	wait( 1.0 );
	player cskino_check_held( gun.name, "pap" );

	// --- the wall
	wall = undefined;
	for ( w = 0; w < level.cskino_walls.size; w++ )
	{
		if ( level.cskino_walls[w].gun == gun )
		{
			wall = w;
		}
	}
	cskino_check_wait_until( t0 + 22500 );
	if ( IsDefined( wall ) )
	{
		player cskino_check_strip();
		cskino_goto_wall( player, wall + 1 );
		wait( 0.5 );
		trig = level.cskino_walls[wall].trigger;
		score = player.score;
		trig notify( "trigger", player );
		wait( 0.7 );
		cskino_check_say( "check " + gun.name + " wall cost " + ( score - player.score ) + " price " + level.cskino_walls[wall].cost );
		player cskino_check_held( gun.name, "wall" );
		cskino_check_wait_until( t0 + 25500 );
		score = player.score;
		stock = player GetWeaponAmmoStock( gun.weapon ) + player GetWeaponAmmoClip( gun.weapon );
		trig notify( "trigger", player );
		wait( 0.5 );
		cskino_check_say( "check " + gun.name + " wallammo cost " + ( score - player.score ) + " rounds " + stock + " to "
			+ ( player GetWeaponAmmoStock( gun.weapon ) + player GetWeaponAmmoClip( gun.weapon ) ) );
	}
	cskino_check_wait_until( t0 + 27500 );
	cskino_check_say( "check " + gun.name + " end" );
}


// cs_kino_mapcheck 1 (sandbox; tools/cs2/maps_check.mjs): the short check of one map. No timetable: the script does
// one wall buy (wall 1), one box take (AK-47) and, where the map has a machine, one Pack-a-Punch, and logs what the
// player holds after each. "mapcheck done" is the last line.
cskino_mapcheck( player )
{
	wait( 2 );
	lethal = player get_player_lethal_grenade();
	nades = -1;
	if ( IsDefined( lethal ) && player HasWeapon( lethal ) )
	{
		nades = player GetWeaponAmmoClip( lethal );
	}
	else if ( !IsDefined( lethal ) )
	{
		lethal = "undefined";
	}
	cskino_check_say( "mapcheck " + ToLower( GetDvar( #"mapname" ) ) + ": held " + player GetCurrentWeapon() + ", guns " + player cskino_guns_held().size
		+ ", knife " + player HasWeapon( player CSKnifeWeapon() ) + ", grenade " + lethal + " " + nades + ", walls " + level.cskino_walls.size
		+ ", chests " + level.chests.size + ", pap " + IsDefined( cskino_pap_trigger() ) + ", power " + flag( "power_on" ) + ", last stand pistol " + level.laststandpistol );
	cskino_pool_log( "mapcheck" );

	// --- a wall buy, and its ammo
	if ( level.cskino_walls.size > 0 )
	{
		wall = level.cskino_walls[0];
		player cskino_check_strip();
		wait( 0.5 );
		cskino_goto_wall( player, 1 );
		wait( 0.5 );
		score = player.score;
		wall.trigger notify( "trigger", player );
		wait( 1.5 );
		cskino_check_say( "mapcheck wall 1 " + wall.bo1 + " -> " + wall.gun.weapon + " cost " + ( score - player.score ) + " price " + wall.cost );
		player cskino_check_held( wall.gun.name, "mapcheck wall" );
		player SetWeaponAmmoStock( wall.gun.weapon, 0 );
		score = player.score;
		wall.trigger notify( "trigger", player );
		wait( 1 );
		cskino_check_say( "mapcheck wallammo cost " + ( score - player.score ) + " stock " + player GetWeaponAmmoStock( wall.gun.weapon ) + " of " + WeaponMaxAmmo( wall.gun.weapon ) );
	}

	// --- the box: told to give the AK-47, opened, taken
	player cskino_check_strip();
	wait( 0.5 );
	SetDvar( "cs_box_next_weapon", "cs_ak47_zm" );
	cskino_goto_box( player );
	wait( 0.6 );
	chest = cskino_active_chest();
	score = player.score;
	chest notify( "trigger", player );
	wait( 7 );
	shown = "none";
	if ( IsDefined( chest.chest_origin.weapon_string ) )
	{
		shown = chest.chest_origin.weapon_string;
	}
	cskino_check_say( "mapcheck box shown " + shown + " cost " + ( score - player.score ) );
	chest notify( "trigger", player );
	wait( 1.5 );
	player cskino_check_held( "ak47", "mapcheck box" );

	// --- Pack-a-Punch, where the map has it and it can be used now
	pap = cskino_pap_trigger();
	if ( IsDefined( pap ) && player HasWeapon( "cs_ak47_zm" ) )
	{
		cskino_goto_pap( player );
		player SwitchToWeapon( "cs_ak47_zm" );
		wait( 1.5 );
		score = player.score;
		pap notify( "trigger", player );
		wait( 6 );
		pap notify( "trigger", player );
		wait( 1.5 );
		cskino_check_say( "mapcheck pap cost " + ( score - player.score ) + " power " + flag( "power_on" ) + " player at " + player.origin + " machine at "
			+ cskino_pap_machine( pap ).origin + " trigger at " + pap.origin );
		player cskino_check_held( "ak47", "mapcheck pap" );
	}
	else
	{
		cskino_check_say( "mapcheck pap: no machine on this map" );
	}
	cskino_pool_log( "mapcheck end" );
	if ( GetDvarInt( #"cs_kino_mapcheck_semtex" ) == 1 )
	{
		cskino_mapcheck_semtex( player );
	}
	cskino_check_say( "mapcheck done" );
}


// cs_kino_mapcheck_semtex 1: the semtex wall (Call of the Dead, Shangri-La, Moon) is bought, then 20 s of "how many
// are left" (the test client's timetable presses the grenade keys meanwhile)
cskino_mapcheck_semtex( player )
{
	trig = undefined;
	triggers = GetEntArray( "weapon_upgrade", "targetname" );
	for ( i = 0; i < triggers.size; i++ )
	{
		if ( IsDefined( triggers[i].zombie_weapon_upgrade ) && triggers[i].zombie_weapon_upgrade == "sticky_grenade_zm" )
		{
			trig = triggers[i];
		}
	}
	if ( !IsDefined( trig ) )
	{
		cskino_check_say( "mapcheck semtex: no semtex wall on this map" );
		return;
	}
	player SetOrigin( level.cskino_spawn_origin );
	before = player get_player_lethal_grenade();
	trig notify( "trigger", player );
	wait( 1.5 );
	lethal = player get_player_lethal_grenade();
	count = player GetWeaponAmmoClip( lethal );
	cskino_check_say( "mapcheck semtex bought: grenade " + before + " -> " + lethal + " " + count + ", held " + player GetCurrentWeapon() + ", has frag " + player HasWeapon( "frag_grenade_zm" ) );
	for ( t = 0; t < 200; t++ )
	{
		wait( 0.1 );
		now = player GetWeaponAmmoClip( lethal );
		if ( now != count )
		{
			cskino_check_say( "mapcheck semtex count " + count + " -> " + now + ", held " + player GetCurrentWeapon() );
			count = now;
		}
	}
	cskino_check_say( "mapcheck semtex end: " + lethal + " " + count + ", held " + player GetCurrentWeapon() );
}


// cs_kino_bo1table 1 (sandbox; tools/cs2/kino_damage.mjs): BO1's own Kino guns and their upgrades, one every 3 s from
// level time 30 s on, so that the test client's "cs_zm_info" timetable prints what the game holds for each (damage, fire
// time, magazine, reserve): the numbers the CS damage scale is derived from.
cskino_bo1_table( player )
{
	names = [];
	keys = GetArrayKeys( level.zombie_weapons );
	for ( i = 0; i < keys.size; i++ )
	{
		if ( IsDefined( level.cskino_gun_by_weapon[keys[i]] ) || is_offhand_weapon( keys[i] ) || WeaponInventoryType( keys[i] ) != "primary" )
		{
			continue;
		}
		// cs_kino_bo1table_filter <text>[,<text>]: only the weapons with one of the texts in the name ("zombie_": the
		// World at War guns)
		if ( GetDvar( #"cs_kino_bo1table_filter" ) != "" )
		{
			texts = StrTok( GetDvar( #"cs_kino_bo1table_filter" ), "," );
			wanted = false;
			for ( t = 0; t < texts.size; t++ )
			{
				if ( IsSubStr( keys[i], texts[t] ) )
				{
					wanted = true;
				}
			}
			if ( !wanted )
			{
				continue;
			}
		}
		names[names.size] = keys[i];
		if ( IsDefined( level.zombie_weapons[keys[i]].upgrade_name ) )
		{
			names[names.size] = level.zombie_weapons[keys[i]].upgrade_name;
		}
	}
	cskino_log( "bo1 table: " + names.size + " weapons" );
	for ( i = 0; i < names.size; i++ )
	{
		cskino_check_wait_until( 30000 + i * 3000 );
		player cskino_check_strip();
		player GiveWeapon( names[i] );
		player GiveStartAmmo( names[i] );
		player SwitchToWeapon( names[i] );
		cskino_check_wait_until( 30000 + i * 3000 + 2800 );
		player TakeWeapon( names[i] );
	}
	cskino_log( "bo1 table done" );
}


// cs_kino_perktest 1 (sandbox; README "Kino: checks"): the AK-47 and the Glock-18 without and with Speed Cola +
// Double Tap. 20 s cycles from level time 30 s: the first without the perks, the second with them. The test client's
// timetable fires and reloads; the shot times, recoil indexes and reload times are in the console log.
cskino_perktest( player )
{
	// cs_kino_perktest_gun <name>: another gun than the AK-47 (to look at its view animations under the perks)
	gun = "cs_ak47_zm";
	if ( GetDvar( #"cs_kino_perktest_gun" ) != "" && IsDefined( level.cskino_gun_by_weapon["cs_" + GetDvar( #"cs_kino_perktest_gun" ) + "_zm"] ) )
	{
		gun = "cs_" + GetDvar( #"cs_kino_perktest_gun" ) + "_zm";
	}
	for ( cycle = 0; cycle < 2; cycle++ )
	{
		t0 = 30000 + cycle * 20000;
		cskino_check_wait_until( t0 );
		if ( cycle == 1 )
		{
			player SetPerk( "specialty_rof" );
			player SetPerk( "specialty_fastreload" );
		}
		player cskino_check_strip();
		player GiveWeapon( gun );
		player GiveStartAmmo( gun );
		player SwitchToWeapon( gun );
		cskino_log( "perktest " + gun + " cycle " + cycle + " t " + GetTime() + " rof " + player HasPerk( "specialty_rof" ) + " fastreload " + player HasPerk( "specialty_fastreload" ) );
		cskino_check_wait_until( t0 + 8000 );
		player SwitchToWeapon( level.cskino_start );
	}
}


//-------------------------------------------------------------------------------
// THE SOAK (cs_kino_soak 1, a normal game, not the sandbox; tools/cs2/kino_run.ps1 -Extra "+set cs_kino_soak 1"): a
// scripted player for a long unattended game. The test client's timetable pulls the trigger; this script only points
// the player at the nearest zombie, keeps him alive (he cannot be hurt) and goes shopping between the shots: wall guns,
// the box, Pack-a-Punch, wall ammo. Every shot, hit, kill, point and purchase is the game's own. cs_kino_soak_rounds
// (default 10): the report line "soak done" comes when that many rounds are finished.
//-------------------------------------------------------------------------------
cskino_soak()
{
	flag_wait( "all_players_connected" );
	flag_wait( "all_players_spawned" );
	wait( 3 );
	players = get_players();
	player = players[0];
	level.cskino_soak_home = player.origin;
	level.cskino_soak_busy = false;
	level.cskino_soak_buys = 0;
	level.cskino_soak_helped = 0;
	level.cskino_soak_hurt = GetDvarInt( #"cs_kino_soak_hurt" ) == 1;
	level.cskino_soak_idle = GetDvarInt( #"cs_kino_soak_down" ) == 1;	// stands still until he has been down once
	level.cskino_soak_downs = 0;
	// cs_kino_soak_points <n>: n points at the start and no waiting for a round before a purchase (a standing bot does
	// not live long enough to earn Pack-a-Punch: this way he gets through the whole shopping list while he lives)
	if ( GetDvarInt( #"cs_kino_soak_points" ) > 0 )
	{
		player maps\_zombiemode_score::add_to_player_score( GetDvarInt( #"cs_kino_soak_points" ) );
		level.cskino_soak_rich = true;
	}
	cskino_log( "soak start, home " + player.origin + ", can be hurt " + level.cskino_soak_hurt + ", solo " + flag( "solo_game" ) + ", score " + player.score );
	if ( !level.cskino_soak_hurt )
	{
		level thread cskino_soak_alive( player );
	}
	else
	{
		level thread cskino_soak_laststand( player );
		level thread cskino_soak_grenades( player );
		level thread cskino_soak_end( player );
	}
	level thread cskino_soak_aim( player );
	level thread cskino_soak_shop( player );
	level thread cskino_soak_rounds( player );
}


// what the player holds, for the log: every gun with its ammunition, the knife, the grenades
cskino_soak_holds( player )
{
	guns = player cskino_guns_held();
	list = "";
	for ( i = 0; i < guns.size; i++ )
	{
		list = list + guns[i] + " " + player GetWeaponAmmoClip( guns[i] ) + "/" + player GetWeaponAmmoStock( guns[i] ) + ", ";
	}
	lethal = player get_player_lethal_grenade();
	nades = 0;
	if ( IsDefined( lethal ) && player HasWeapon( lethal ) )
	{
		nades = player GetWeaponAmmoClip( lethal );
	}
	return "in hand " + player GetCurrentWeapon() + "; " + list + "knife " + player HasWeapon( player CSKnifeWeapon() ) + ", grenades " + nades;
}


// the vulnerable soak: every down and every revive, with what the player holds before, while down and after
cskino_soak_laststand( player )
{
	was_down = false;
	before = "";
	for ( ;; )
	{
		wait( 0.1 );
		down = player maps\_laststand::player_is_in_laststand();
		if ( !down && !was_down )
		{
			before = cskino_soak_holds( player );
		}
		if ( down && !was_down )
		{
			level.cskino_soak_downs++;
			lives = -1;
			if ( IsDefined( player.lives ) )
			{
				lives = player.lives;
			}
			cskino_log( "soak down " + level.cskino_soak_downs + " in round " + level.round_number + ", lives " + lives + ", before: " + before );
			wait( 2 );
			pistol = "undefined";
			if ( IsDefined( player.laststandpistol ) )
			{
				pistol = player.laststandpistol;
			}
			cskino_log( "soak down " + level.cskino_soak_downs + " +2 s: last stand pistol " + pistol + ", " + cskino_soak_holds( player ) );
		}
		if ( !down && was_down )
		{
			wait( 2.5 );
			cskino_log( "soak revived after down " + level.cskino_soak_downs + ": " + cskino_soak_holds( player ) );
			level.cskino_soak_idle = false;
		}
		was_down = down;
	}
}


// the vulnerable soak throws its grenades: with a zombie in sight 300 to 900 units away the HE grenade is taken in the
// hand (as key 4 does), the timetable's trigger pull throws it, and the gun comes back
cskino_soak_grenades( player )
{
	thrown = 0;
	for ( ;; )
	{
		wait( 6 );
		lethal = player get_player_lethal_grenade();
		if ( level.cskino_soak_busy || level.cskino_soak_idle || !IsDefined( lethal ) || !player HasWeapon( lethal ) || player GetWeaponAmmoClip( lethal ) < 1
			|| player maps\_laststand::player_is_in_laststand() || ( IsDefined( player.is_drinking ) && player.is_drinking > 0 ) )
		{
			continue;
		}
		if ( !IsDefined( level.cskino_soak_target_dist ) || level.cskino_soak_target_dist < 300 || level.cskino_soak_target_dist > 900 )
		{
			continue;
		}
		gun = player GetCurrentWeapon();
		if ( !cskino_is_gun( gun ) && !cskino_is_knife( gun ) )
		{
			continue;
		}
		have = player GetWeaponAmmoClip( lethal );
		level.cskino_soak_nade = true;
		player SwitchToWeapon( lethal );
		for ( i = 0; i < 60 && player GetWeaponAmmoClip( lethal ) == have && !player maps\_laststand::player_is_in_laststand(); i++ )
		{
			wait( 0.05 );
		}
		held = player GetCurrentWeapon();
		if ( player GetWeaponAmmoClip( lethal ) < have )
		{
			thrown++;
		}
		cskino_log( "soak grenade: in hand " + held + ", " + have + " -> " + player GetWeaponAmmoClip( lethal ) + ", thrown so far " + thrown + ", target at " + int( level.cskino_soak_target_dist ) );
		wait( 0.3 );
		if ( !player maps\_laststand::player_is_in_laststand() && player HasWeapon( gun ) )
		{
			player SwitchToWeapon( gun );
		}
		level.cskino_soak_nade = undefined;
	}
}


cskino_soak_end( player )
{
	level waittill( "end_game" );
	cskino_log( "soak over: the game ended in round " + level.round_number + ", kills " + player.kills + ", downs " + level.cskino_soak_downs
		+ ", buys " + level.cskino_soak_buys + ", t " + GetTime() );
}


cskino_soak_alive( player )
{
	for ( ;; )
	{
		player EnableInvulnerability();
		wait( 1 );
	}
}


cskino_soak_aim( player )
{
	last_kills = -1;
	last_change = GetTime();
	for ( ;; )
	{
		wait( 0.05 );
		zombies = GetAiSpeciesArray( "axis", "all" );
		eye = player GetEye();
		best = undefined;
		best_dist = 0;
		for ( i = 0; i < zombies.size; i++ )
		{
			if ( !IsAlive( zombies[i] ) )
			{
				continue;
			}
			spot = zombies[i].origin + ( 0, 0, 44 );
			dist = Distance( eye, spot );
			if ( !BulletTracePassed( eye, spot, false, player ) )
			{
				dist += 100000;	// out of sight: only if nothing else
			}
			if ( !IsDefined( best ) || dist < best_dist )
			{
				best = zombies[i];
				best_dist = dist;
			}
		}
		level.cskino_soak_target_dist = undefined;
		if ( IsDefined( best ) && best_dist < 100000 )
		{
			level.cskino_soak_target_dist = best_dist;
		}
		if ( level.cskino_soak_idle )
		{
			// (the down test: he looks at the floor and lets them come)
			player SetPlayerAngles( ( 80, 0, 0 ) );
			continue;
		}
		if ( level.cskino_soak_hurt )
		{
			// the timetable pulls the trigger all the time: the vulnerable player (who has to live on his ammunition)
			// only shoots with a zombie in sight; otherwise his controls are frozen
			// (and only within 500 units: the trigger holds are bursts, which climb off a far target)
			shoot = IsDefined( level.cskino_soak_target_dist ) && level.cskino_soak_target_dist < 500
				&& ( !level.cskino_soak_busy || IsDefined( level.cskino_soak_nade ) );
			player FreezeControls( !shoot && !player maps\_laststand::player_is_in_laststand() );
		}
		if ( IsDefined( best ) && !level.cskino_soak_busy )
		{
			// at the head (CS: x4), or the chest if the head is hidden; the vulnerable player at the chest (a burst
			// climbs from there to the head instead of over it)
			spot = best GetTagOrigin( "j_head" );
			if ( level.cskino_soak_hurt )
			{
				spot = best GetTagOrigin( "j_spine4" );
			}
			if ( !IsDefined( spot ) || !BulletTracePassed( eye, spot, false, player ) )
			{
				spot = best.origin + ( 0, 0, 44 );
			}
			player SetPlayerAngles( VectorToAngles( spot - eye ) );
		}
		// a zombie that never comes into sight would hold the round for ever: after 45 s without a kill the nearest
		// one is brought in front of the player (counted in the report)
		if ( player.kills != last_kills || zombies.size == 0 )
		{
			last_kills = player.kills;
			last_change = GetTime();
		}
		else if ( GetTime() - last_change > 45000 && IsDefined( best ) && best_dist > 100000
			&& ( !IsDefined( best.animname ) || best.animname != "quad_zombie" ) )	// (a quad may still be in its roof entrance)
		{
			angles = player GetPlayerAngles();
			forward = AnglesToForward( ( 0, angles[1], 0 ) );
			best ForceTeleport( player.origin + forward * 120, ( 0, 0, 0 ) );
			level.cskino_soak_helped++;
			last_change = GetTime();
		}
	}
}


cskino_soak_trigger( player, trig, what, wait_time )
{
	score = player.score;
	trig notify( "trigger", player );
	wait( wait_time );
	level.cskino_soak_buys++;
	current = player GetCurrentWeapon();
	cskino_log( "soak round " + level.round_number + " " + what + ": paid " + ( score - player.score ) + ", holds " + current
		+ " " + player GetWeaponAmmoClip( current ) + "/" + player GetWeaponAmmoStock( current ) );
}


cskino_soak_go_home( player )
{
	player SetOrigin( level.cskino_soak_home );
	level.cskino_soak_busy = false;
}


// one purchase per call; true if something was bought
cskino_soak_buy( player, step )
{
	guns = player cskino_guns_held();
	current = player GetCurrentWeapon();
	if ( !cskino_is_gun( current ) && guns.size > 0 && step != "ammo" )
	{
		player SwitchToWeapon( guns[0] );
		wait( 1 );
		current = player GetCurrentWeapon();
	}
	level.cskino_soak_busy = true;
	done = false;
	if ( step == "wall1" && player.score >= 500 )
	{
		cskino_goto_wall( player, 1 );
		wait( 0.3 );
		cskino_soak_trigger( player, level.cskino_walls[0].trigger, "wall " + level.cskino_walls[0].gun.label, 1 );
		done = true;
	}
	else if ( step == "wall7" && player.score >= 1200 )
	{
		cskino_goto_wall( player, 7 );
		wait( 0.3 );
		cskino_soak_trigger( player, level.cskino_walls[6].trigger, "wall " + level.cskino_walls[6].gun.label, 1 );
		done = true;
	}
	else if ( step == "box" && player.score >= 950 && !flag( "moving_chest_now" ) )
	{
		if ( IsDefined( level.cskino_soak_boxlist ) && level.cskino_soak_boxnext < level.cskino_soak_boxlist.size )
		{
			// cs_kino_soak_mech: the box's next result is the list's next gun (as the sandbox's cs_box_next)
			SetDvar( "cs_box_next_weapon", "cs_" + level.cskino_soak_boxlist[level.cskino_soak_boxnext] + "_zm" );
			level.cskino_soak_boxnext++;
			wait( 0.4 );
		}
		cskino_goto_box( player );
		wait( 0.3 );
		chest = cskino_active_chest();
		cskino_soak_trigger( player, chest, "box opened", 6.5 );
		shown = "nothing";
		if ( IsDefined( chest.chest_origin.weapon_string ) )
		{
			shown = chest.chest_origin.weapon_string;
		}
		cskino_soak_trigger( player, chest, "box gave " + shown, 1.5 );
		done = true;
	}
	else if ( step == "power" )
	{
		cskino_sandbox_power( player );
		done = true;
	}
	else if ( GetSubStr( step, 0, 5 ) == "perk:" )
	{
		// a perk machine: its trigger, as a player's use (the retail script checks points, power and the bottle)
		perk = GetSubStr( step, 5 );
		machines = GetEntArray( "zombie_vending", "targetname" );
		done = player HasPerk( perk );
		for ( i = 0; i < machines.size && !done; i++ )
		{
			if ( !IsDefined( machines[i].script_noteworthy ) || machines[i].script_noteworthy != perk || player HasPerk( perk ) )
			{
				continue;
			}
			if ( perk != "specialty_quickrevive" && !flag( "power_on" ) )
			{
				continue;
			}
			score = player.score;
			machines[i] notify( "trigger", player );
			for ( w = 0; w < 80 && !player HasPerk( perk ); w++ )
			{
				wait( 0.1 );	// the bottle
			}
			if ( player HasPerk( perk ) )
			{
				level.cskino_soak_buys++;
				cskino_log( "soak round " + level.round_number + " perk " + perk + ": paid " + ( score - player.score ) + ", " + cskino_soak_holds( player ) );
				done = true;
			}
		}
	}
	else if ( step == "frags" && player.score >= 250 )
	{
		// the frag wall
		walls = GetEntArray( "weapon_upgrade", "targetname" );
		for ( i = 0; i < walls.size && !done; i++ )
		{
			if ( walls[i].zombie_weapon_upgrade == "frag_grenade_zm" )
			{
				cskino_soak_trigger( player, walls[i], "frag wall (" + cskino_soak_holds( player ) + ")", 1 );
				cskino_log( "soak frag wall: " + cskino_soak_holds( player ) );
				done = true;
			}
		}
	}
	else if ( step == "pap" && player.score >= 5000 && flag( "power_on" ) && IsDefined( level.cskino_gun_by_weapon[current] )
		&& !maps\_zombiemode_weapons::is_weapon_upgraded( current ) )
	{
		cskino_goto_pap( player );
		wait( 0.5 );
		pap = GetEnt( "zombie_vending_upgrade", "targetname" );
		cskino_soak_trigger( player, pap, "pack-a-punch " + current, 7 );
		cskino_soak_trigger( player, pap, "pack-a-punch took", 1.5 );
		done = true;
	}
	else if ( step == "ammo" )
	{
		// ammo for a wall gun (or its upgrade) the player holds
		for ( w = level.cskino_walls.size - 1; w >= 0 && !done; w-- )
		{
			gun = level.cskino_walls[w].gun;
			cost = level.zombie_weapons[gun.weapon].ammo_cost;
			if ( player HasWeapon( gun.upgraded ) )
			{
				cost = 4500;
			}
			if ( ( player HasWeapon( gun.weapon ) || player HasWeapon( gun.upgraded ) ) && player.score >= cost )
			{
				cskino_goto_wall( player, w + 1 );
				wait( 0.3 );
				cskino_soak_trigger( player, level.cskino_walls[w].trigger, "wall ammo " + gun.label, 1 );
				done = true;
			}
		}
	}
	cskino_soak_go_home( player );
	return done;
}


cskino_soak_has_ammo( weapon )
{
	return self GetWeaponAmmoClip( weapon ) + self GetWeaponAmmoStock( weapon ) > 0;
}


cskino_soak_shop( player )
{
	// what to buy, in order; a step waits for its round and for the points
	steps = [];
	rounds = [];
	if ( level.cskino_soak_hurt )
	{
		// what a player does: quick revive first (solo: 500, no power needed), a wall gun, power, Juggernog, the box,
		// Pack-a-Punch, the other perks, grenades from the wall
		steps[steps.size] = "perk:specialty_quickrevive";	rounds[rounds.size] = 1;
		steps[steps.size] = "wall7";	rounds[rounds.size] = 3;
		steps[steps.size] = "power";	rounds[rounds.size] = 4;
		steps[steps.size] = "perk:specialty_armorvest";	rounds[rounds.size] = 4;
		steps[steps.size] = "frags";	rounds[rounds.size] = 5;
		steps[steps.size] = "box";		rounds[rounds.size] = 6;
		steps[steps.size] = "perk:specialty_fastreload";	rounds[rounds.size] = 7;
		steps[steps.size] = "pap";		rounds[rounds.size] = 8;
		steps[steps.size] = "perk:specialty_rof";	rounds[rounds.size] = 9;
		steps[steps.size] = "frags";	rounds[rounds.size] = 10;
		steps[steps.size] = "box";		rounds[rounds.size] = 11;
		steps[steps.size] = "pap";		rounds[rounds.size] = 12;
		steps[steps.size] = "perk:specialty_quickrevive";	rounds[rounds.size] = 12;
		steps[steps.size] = "frags";	rounds[rounds.size] = 13;
		steps[steps.size] = "box";		rounds[rounds.size] = 14;
	}
	else if ( GetDvarInt( #"cs_kino_soak_mech" ) == 1 )
	{
		// the guns with a mechanic (scopes, shotguns, the mechanic pistols), each from the box, every second one
		// Pack-a-Punched; the perks that change their timers from round 5 on. 30000 points at the start pay for it.
		level.cskino_soak_boxlist = StrTok( "awp nova usp_silencer aug xm1014 revolver ssg08 elite cz75a scar20 sawedoff m4a1_silencer mag7 g3sg1 sg556 famas", " " );
		level.cskino_soak_boxnext = 0;
		SetDvar( "cs_box_next_weapon", "" );
		level thread cskino_box_next_watch();
		player maps\_zombiemode_score::add_to_player_score( 30000 );
		steps[steps.size] = "power";	rounds[rounds.size] = 1;
		for ( r = 1; r <= 10; r++ )
		{
			steps[steps.size] = "box";	rounds[rounds.size] = r;
			if ( r % 2 == 0 )
			{
				steps[steps.size] = "pap";	rounds[rounds.size] = r;
			}
			if ( r == 5 )
			{
				steps[steps.size] = "perk:specialty_fastreload";	rounds[rounds.size] = r;
				steps[steps.size] = "perk:specialty_rof";	rounds[rounds.size] = r;
			}
			if ( r >= 5 )
			{
				steps[steps.size] = "box";	rounds[rounds.size] = r;
			}
		}
	}
	else
	{
		steps[steps.size] = "wall7";	rounds[rounds.size] = 3;	// Galil AR: the gun the points are saved for
		steps[steps.size] = "power";	rounds[rounds.size] = 5;
		steps[steps.size] = "box";		rounds[rounds.size] = 5;
		steps[steps.size] = "pap";		rounds[rounds.size] = 6;
		steps[steps.size] = "wall1";	rounds[rounds.size] = 7;	// Desert Eagle
		steps[steps.size] = "box";		rounds[rounds.size] = 8;
		steps[steps.size] = "pap";		rounds[rounds.size] = 9;
		steps[steps.size] = "box";		rounds[rounds.size] = 10;
	}
	next = 0;
	tries = 0;
	for ( ;; )
	{
		wait( 2 );
		if ( !IsDefined( level.round_number ) || player maps\_laststand::player_is_in_laststand() )
		{
			continue;
		}
		if ( level.cskino_soak_idle && next > 0 )
		{
			continue;	// the down test: quick revive is bought, now he waits to be knocked down
		}
		if ( IsDefined( level.cskino_soak_nade ) )
		{
			continue;	// a grenade is in his hand
		}
		// out of ammo: the other gun, else ammo from a wall, else the first wall's gun again, else the knife
		current = player GetCurrentWeapon();
		if ( cskino_is_knife( current ) || ( cskino_is_gun( current ) && !player cskino_soak_has_ammo( current ) ) )
		{
			guns = player cskino_guns_held();
			switched = false;
			for ( i = 0; i < guns.size; i++ )
			{
				if ( !switched && player cskino_soak_has_ammo( guns[i] ) )
				{
					player SwitchToWeapon( guns[i] );
					switched = true;
				}
			}
			if ( !switched )
			{
				// every gun is empty (the game has put the knife in his hands by then): ammo, or a wall gun
				if ( !cskino_soak_buy( player, "ammo" ) && !cskino_soak_buy( player, "wall7" ) && !cskino_soak_buy( player, "wall1" )
					&& !cskino_is_knife( current ) )
				{
					player SwitchToWeapon( player CSKnifeWeapon() );
				}
			}
			continue;
		}
		if ( level.cskino_soak_hurt && IsDefined( level.cskino_soak_target_dist ) && level.cskino_soak_target_dist < 300 )
		{
			continue;	// a zombie is near and in sight: the vulnerable player fights first and shops in the lulls
		}
		if ( next < steps.size && ( level.round_number >= rounds[next] || IsDefined( level.cskino_soak_rich ) ) )
		{
			if ( cskino_soak_buy( player, steps[next] ) || tries >= 30 )
			{
				next++;
				tries = 0;
			}
			else
			{
				tries++;	// not enough points yet (or the box is moving): again in 2 s, for a minute
			}
		}
	}
}


cskino_soak_rounds( player )
{
	want = GetDvarInt( #"cs_kino_soak_rounds" );
	if ( want < 1 )
	{
		want = 10;
	}
	last = 0;
	for ( ;; )
	{
		wait( 0.5 );
		if ( !IsDefined( level.round_number ) || level.round_number == last )
		{
			continue;
		}
		last = level.round_number;
		guns = player cskino_guns_held();
		list = "";
		for ( i = 0; i < guns.size; i++ )
		{
			list = list + " " + guns[i];
		}
		cskino_log( "soak round " + last + " starts, t " + GetTime() + " score " + player.score + " kills " + player.kills + " buys "
			+ level.cskino_soak_buys + " helped " + level.cskino_soak_helped + " guns" + list );
		if ( last > want )
		{
			cskino_log( "soak done: " + want + " rounds finished, kills " + player.kills + ", score " + player.score );
			return;
		}
	}
}


// cs_kino_downtest 1 (sandbox): the solo last stand with the CS pistols. At level time 30 s the player has quick revive
// as a solo player has after buying it (the retail script then makes the upgraded start pistol the last stand pistol)
// and is knocked down; the log says which weapon he holds while down and after the revive.
cskino_downtest( player )
{
	cskino_check_wait_until( 30000 );
	level.cskino_downtest = true;
	player cskino_check_strip();
	player SetPerk( "specialty_quickrevive" );
	level.laststandpistol = "m1911_upgraded_zm";	// what zombiemode_solo_last_stand_pistol() sets
	wait( 0.5 );
	cskino_log( "downtest: before, holds " + player GetCurrentWeapon() + ", level pistol " + level.laststandpistol + ", solo " + flag( "solo_game" ) );
	player DisableInvulnerability();
	player DoDamage( player.health + 200, player.origin );
	for ( i = 0; i < 12; i++ )
	{
		wait( 2 );
		current = player GetCurrentWeapon();
		cskino_log( "downtest: +" + ( ( i + 1 ) * 2 ) + " s laststand " + player maps\_laststand::player_is_in_laststand() + " holds " + current + " "
			+ player GetWeaponAmmoClip( current ) + "/" + player GetWeaponAmmoStock( current ) + " guns " + player cskino_guns_held().size
			+ " knife " + player HasWeapon( player CSKnifeWeapon() ) + " glock " + player GetWeaponAmmoClip( level.cskino_start ) + "/" + player GetWeaponAmmoStock( level.cskino_start ) );
	}
	cskino_log( "downtest done" );
}


//-------------------------------------------------------------------------------
// cs_kino_nadetest 1 (sandbox; README "Kino: checks"): the HE grenade in a game of Kino. The test client's timetable
// presses the keys (cs_slot 1-4, cs_lastweapon, weapnext, the trigger, +smoke) and sends "cs_goto step" before each
// scripted step below; "cs_zm_info" after each key prints the weapon in the player's hands (console log), the lines
// here ("nadetest ...") say what he holds and what each purchase did.
//   step 1  only the Glock-18 and the knife, no grenades            (then key 4: nothing happens)
//   step 2  grenades from the frag wall, an AK-47 as the second gun, monkey bombs
//           (then the keys 1 2 3 4, Q, the wheel four times, a throw, a monkey bomb)
//   step 3  with the grenade in the hand: the MAC-10 wall            (the grenade stays, the gun held before it goes)
//   step 4  with the grenade in the hand: Pack-a-Punch               (nothing: the machine does not take a grenade)
//   step 5  the round's refill (maps\_zombiemode::award_grenades_for_survivors) from 0, 1, 2, 3 and 4 grenades
//   step 6  one grenade left                                         (then: key 1, key 4, a throw: the gun comes back)
//   step 7  no grenade left: the frag wall again
//-------------------------------------------------------------------------------
cskino_nadetest_wait( step )
{
	while ( level.cskino_step_tick < step )
	{
		wait( 0.05 );
	}
}


cskino_nadetest_say( player, what )
{
	cskino_check_say( "nadetest " + what + ": " + cskino_soak_holds( player ) + ", score " + player.score );
}


cskino_nadetest_fire( player )
{
	for ( ;; )
	{
		player waittill( "grenade_fire", grenade, weapname );
		left = -1;
		if ( player HasWeapon( weapname ) )
		{
			left = player GetWeaponAmmoClip( weapname );
		}
		cskino_check_say( "nadetest grenade_fire " + weapname + " left " + left + " in hand " + player GetCurrentWeapon() );
	}
}


cskino_nadetest_frag_wall( player )
{
	walls = GetEntArray( "weapon_upgrade", "targetname" );
	for ( i = 0; i < walls.size; i++ )
	{
		if ( walls[i].zombie_weapon_upgrade == "frag_grenade_zm" )
		{
			score = player.score;
			walls[i] notify( "trigger", player );
			wait( 0.5 );
			return score - player.score;
		}
	}
	return -1;
}


cskino_nadetest( player )
{
	lethal = player get_player_lethal_grenade();
	level thread cskino_nadetest_fire( player );
	cskino_nadetest_wait( 1 );
	player cskino_check_strip();
	if ( player HasWeapon( lethal ) )
	{
		player SetWeaponAmmoClip( lethal, 0 );
	}
	wait( 0.3 );
	cskino_nadetest_say( player, "step 1 start (lethal " + lethal + ", included for Pack-a-Punch " + IsDefined( level.zombie_include_weapons[lethal] ) + ")" );

	cskino_nadetest_wait( 2 );
	paid = cskino_nadetest_frag_wall( player );
	player GiveWeapon( "cs_ak47_zm" );
	player GiveStartAmmo( "cs_ak47_zm" );
	player maps\_zombiemode_weap_cymbal_monkey::player_give_cymbal_monkey();
	wait( 0.3 );
	cskino_nadetest_say( player, "step 2 frag wall paid " + paid + ", AK-47 and monkey bombs given" );

	cskino_nadetest_wait( 3 );
	cskino_nadetest_say( player, "step 3 before the MAC-10 wall" );
	score = player.score;
	level.cskino_walls[2].trigger notify( "trigger", player );
	wait( 1.2 );
	cskino_nadetest_say( player, "step 3 MAC-10 wall paid " + ( score - player.score ) );

	cskino_nadetest_wait( 4 );
	cskino_nadetest_say( player, "step 4 before Pack-a-Punch" );
	pap = GetEnt( "zombie_vending_upgrade", "targetname" );
	score = player.score;
	pap notify( "trigger", player );
	wait( 1.5 );
	cskino_nadetest_say( player, "step 4 Pack-a-Punch paid " + ( score - player.score ) + " machine in use " + flag( "pack_machine_in_use" ) );

	cskino_nadetest_wait( 5 );
	// the round's refill, for every count (BO1's rule, as this engine runs it: see README "Kino: checks")
	cskino_refill_probe( player, "nadetest step 5" );
	player SetWeaponAmmoClip( lethal, 3 );
	wait( 0.2 );

	cskino_nadetest_wait( 6 );
	player SetWeaponAmmoClip( lethal, 1 );
	wait( 0.2 );
	cskino_nadetest_say( player, "step 6 one grenade left" );

	cskino_nadetest_wait( 7 );
	cskino_nadetest_say( player, "step 7 before the frag wall" );
	paid = cskino_nadetest_frag_wall( player );
	cskino_nadetest_say( player, "step 7 frag wall paid " + paid );
	cskino_check_say( "nadetest done" );
}


//-------------------------------------------------------------------------------
// THE MECHANICS TEST (sandbox; tools/cs2/kino_mech.mjs runs it headless and reads the logs): the CS guns' mechanics
// (scopes, shotguns, silencers, R8, Dual Berettas, CZ75, burst) in a game of Kino. The scenario is the test client's
// timetable: it presses the keys and sends the steps below as "cs_goto mt_<step> [argument]" (with cs_goto box / pap /
// wall <n> and cs_box_next <gun>). Every step answers with one "cskino: mt ..." line: what the player holds.
//   mt_strip            only the start pistol and the knife
//   mt_give <gun>[+]    the gun (+ = its Pack-a-Punch version) with its start ammunition, in the hands
//   mt_use box | pap    the active box / the Pack-a-Punch machine is used (open, take; give, take)
//   mt_wall <n>         wall n is used (buy the gun, buy its ammunition)
//   mt_zombie <health>  three zombies with that health are let in and walk to the player, who is kept aiming at the
//                       nearest one (0: off, the zombies die); what they lose and the points are said per shot
//   mt_perks 0|1        Speed Cola and Double Tap
//   mt_maxammo          a Max Ammo power-up is dropped on the player
//   mt_quickrevive      Quick Revive is bought at its machine (the bottle: about 5 s)
//   mt_down             the player takes lethal damage (solo with Quick Revive: last stand, revived after 10 s); what
//                       he holds is said every second for 15 s
//   mt_say <tag>        what the player holds
//   mt_ammo <clip>,<stock>  sandbox HUD states (cs_goto forwards only one argument)
//   mt_giveraw <weapon>  any weapon of the map by its full name (m14_zm), for the balance check
//   mt_aim head|chest   where mt_zombie's player aims (default the chest)
//-------------------------------------------------------------------------------
cskino_mt_say( player, what )
{
	cskino_check_say( "mt " + what + ": " + cskino_soak_holds( player ) + ", score " + player.score + ", laststand "
		+ player maps\_laststand::player_is_in_laststand() + ", t " + GetTime() );
}


cskino_mt( player, tokens )
{
	verb = tokens[0];
	arg = "";
	if ( tokens.size > 1 )
	{
		arg = tokens[1];
	}
	if ( verb == "mt_say" )
	{
		cskino_mt_say( player, "say " + arg );
	}
	else if ( verb == "mt_points" && tokens.size > 1 )
	{
		player.cskino_hud_points = true;
		player.score = int( arg );
		player maps\_zombiemode_score::set_player_score_hud();
		cskino_mt_say( player, "points" );
	}
	else if ( verb == "mt_powerup" )
	{
		powerup = "double_points";
		if ( arg == "insta_kill" )
		{
			powerup = arg;
		}
		level thread maps\_zombiemode_powerups::specific_powerup_drop( powerup, player.origin );
		cskino_mt_say( player, "powerup " + powerup );
	}
	else if ( verb == "mt_hudhit" )
	{
		zombies = GetAiSpeciesArray( "axis", "all" );
		attacker = undefined;
		for ( z = 0; z < zombies.size; z++ )
		{
			if ( IsAlive( zombies[z] ) && ( !IsDefined( attacker ) || Distance( zombies[z].origin, player.origin ) < Distance( attacker.origin, player.origin ) ) )
			{
				attacker = zombies[z];
			}
		}
		if ( IsDefined( attacker ) )
		{
			level.cskino_downtest = true;
			player DisableInvulnerability();
			wait( 0.05 );
			// Retail overrides damage with the attacking zombie's meleeDamage (the live map can differ from Mod Tools).
			expected = player.health - attacker.meleeDamage;
			// SP takes attacker/piece/MOD, not MP's attacker/inflictor/headshot/MOD.
			player DoDamage( 150, attacker.origin, attacker, -1, "melee" );
			wait( 0.05 );
			player EnableInvulnerability();
			level.cskino_downtest = undefined;
			cskino_mt_say( player, "hudhit zombie " + attacker GetEntityNumber() + " health " + player.health + " expected " + expected );
		}
		else
		{
			cskino_check_say( "mt hudhit: no living zombie" );
		}
	}
	else if ( verb == "mt_ammo" && tokens.size > 1 )
	{
		values = StrTok( arg, "," );
		if ( values.size == 2 )
		{
			weapon = player GetCurrentWeapon();
			player SetWeaponAmmoClip( weapon, int( values[0] ) );
			player SetWeaponAmmoStock( weapon, int( values[1] ) );
			cskino_mt_say( player, "ammo" );
		}
	}
	else if ( verb == "mt_strip" )
	{
		player cskino_check_strip();
		wait( 0.2 );
		cskino_mt_say( player, "strip" );
	}
	else if ( verb == "mt_give" )
	{
		weapon = "cs_" + arg + "_zm";
		if ( arg.size > 1 && GetSubStr( arg, arg.size - 1 ) == "+" )
		{
			weapon = "cs_" + GetSubStr( arg, 0, arg.size - 1 ) + "_upgraded_zm";
		}
		if ( !IsDefined( level.zombie_weapons[weapon] ) && !IsDefined( level.cskino_gun_by_weapon[weapon] ) && GetSubStr( weapon, weapon.size - 12 ) != "_upgraded_zm" )
		{
			cskino_check_say( "mt give " + arg + ": " + weapon + " is not a weapon of this game" );
			return;
		}
		player GiveWeapon( weapon );
		player GiveStartAmmo( weapon );
		player SwitchToWeapon( weapon );
		wait( 0.2 );
		cskino_mt_say( player, "give " + arg );
	}
	else if ( verb == "mt_giveraw" )
	{
		// any weapon of the map by its full name (the balance check: a Black Ops gun next to the CS gun that stands for it)
		player GiveWeapon( arg );
		player GiveStartAmmo( arg );
		player SwitchToWeapon( arg );
		wait( 0.2 );
		cskino_mt_say( player, "giveraw " + arg );
	}
	else if ( verb == "mt_aim" )
	{
		// where mt_zombie's player aims: "head" (the j_head bone) or anything else = the chest
		level.cskino_mt_aim_head = ( arg == "head" );
		cskino_mt_say( player, "aim " + arg );
	}
	else if ( verb == "mt_use" )
	{
		score = player.score;
		if ( arg == "pap" )
		{
			pap = GetEnt( "zombie_vending_upgrade", "targetname" );
			pap notify( "trigger", player );
		}
		else
		{
			chest = cskino_active_chest();
			chest notify( "trigger", player );
		}
		wait( 0.8 );
		cskino_mt_say( player, "use " + arg + " paid " + ( score - player.score ) );
	}
	else if ( verb == "mt_wall" )
	{
		n = int( arg );
		if ( n < 1 || n > level.cskino_walls.size || !IsDefined( level.cskino_walls[n - 1].trigger ) )
		{
			cskino_check_say( "mt wall " + arg + ": no such wall" );
			return;
		}
		score = player.score;
		level.cskino_walls[n - 1].trigger notify( "trigger", player );
		wait( 0.8 );
		cskino_mt_say( player, "wall " + n + " paid " + ( score - player.score ) );
	}
	else if ( verb == "mt_zombie" )
	{
		level notify( "cskino_mt_zombie_end" );
		wait( 0.1 );
		zombies = GetAiSpeciesArray( "axis", "all" );
		for ( z = 0; z < zombies.size; z++ )
		{
			zombies[z] DoDamage( zombies[z].health + 666, zombies[z].origin );
		}
		if ( int( arg ) > 0 )
		{
			level thread cskino_mt_zombie( player, int( arg ) );
		}
		else
		{
			cskino_mt_say( player, "zombie off" );
		}
	}
	else if ( verb == "mt_perks" )
	{
		if ( int( arg ) == 1 )
		{
			player SetPerk( "specialty_fastreload" );
			player SetPerk( "specialty_rof" );
		}
		else
		{
			player UnsetPerk( "specialty_fastreload" );
			player UnsetPerk( "specialty_rof" );
		}
		wait( 0.1 );
		cskino_mt_say( player, "perks speed cola " + player HasPerk( "specialty_fastreload" ) + " double tap " + player HasPerk( "specialty_rof" ) );
	}
	else if ( verb == "mt_maxammo" )
	{
		cskino_mt_say( player, "maxammo before" );
		level thread maps\_zombiemode_powerups::specific_powerup_drop( "full_ammo", player.origin );
		wait( 1.5 );
		cskino_mt_say( player, "maxammo after" );
	}
	else if ( verb == "mt_quickrevive" || verb == "mt_jug" )
	{
		// bought at its machine as a player does (solo: 500, no power needed); the bottle takes about 4 s
		perk = "specialty_quickrevive";
		if ( verb == "mt_jug" )
		{
			perk = "specialty_armorvest";
		}
		machines = GetEntArray( "zombie_vending", "targetname" );
		score = player.score;
		for ( i = 0; i < machines.size; i++ )
		{
			if ( IsDefined( machines[i].script_noteworthy ) && machines[i].script_noteworthy == perk && !player HasPerk( perk ) )
			{
				machines[i] notify( "trigger", player );
			}
		}
		for ( w = 0; w < 80 && !player HasPerk( perk ); w++ )
		{
			wait( 0.1 );
		}
		wait( 1.5 );
		lives = -1;
		if ( IsDefined( player.lives ) )
		{
			lives = player.lives;
		}
		if ( verb == "mt_jug" )
		{
			cskino_mt_say( player, "jug " + player HasPerk( perk ) + " paid " + ( score - player.score ) + " health " + player.health );
		}
		else
		{
			cskino_mt_say( player, "quickrevive " + player HasPerk( perk ) + " paid " + ( score - player.score ) + " lives " + lives );
		}
	}
	else if ( verb == "mt_down" )
	{
		// (Quick Revive must have been bought: mt_quickrevive. The perk alone, set by script, has no life in a solo
		// game and the lethal damage does nothing.)
		level.cskino_downtest = true;
		lives = -1;
		if ( IsDefined( player.lives ) )
		{
			lives = player.lives;
		}
		player DisableInvulnerability();
		wait( 0.05 );
		cskino_mt_say( player, "down before (health " + player.health + ", quick revive " + player HasPerk( "specialty_quickrevive" ) + ", lives " + lives + ")" );
		// a zombie's melee hits (the nearest zombie as the attacker; the game takes 60 a hit whatever is asked for:
		// 100 -> 40 -> down), 0.4 s apart until he is down; without a zombie: plain damage
		hits = 0;
		for ( h = 0; h < 8 && !player maps\_laststand::player_is_in_laststand(); h++ )
		{
			zombies = GetAiSpeciesArray( "axis", "all" );
			attacker = undefined;
			for ( z = 0; z < zombies.size; z++ )
			{
				if ( IsAlive( zombies[z] ) && ( !IsDefined( attacker ) || Distance( zombies[z].origin, player.origin ) < Distance( attacker.origin, player.origin ) ) )
				{
					attacker = zombies[z];
				}
			}
			if ( IsDefined( attacker ) )
			{
				player DoDamage( player.health + 200, attacker.origin, attacker, attacker, 0, "MOD_MELEE" );
			}
			else
			{
				player DoDamage( player.health + 200, player.origin );
			}
			hits++;
			wait( 0.4 );
		}
		cskino_check_say( "mt down: " + hits + " hits, health " + player.health + " laststand " + player maps\_laststand::player_is_in_laststand() + " t " + GetTime() );
		for ( i = 1; i <= 15; i++ )
		{
			wait( 1 );
			cskino_mt_say( player, "down +" + i + " s" );
		}
		level.cskino_downtest = undefined;
	}
	else
	{
		cskino_check_say( "mt: unknown step " + verb );
	}
}


// Zombies for the test's shots (mt_zombie <health>): three zombies are let in and walk to the player as in a game (he
// cannot be hurt); each gets <health> when it is first seen. The player is kept where he stands, aiming at the chest
// of the nearest one. Every script tick in which a zombie lost health or the score changed is said: one line per shot
// = what the zombies lost and the points it gave; a zombie that died is said too. (A zombie teleported in front of
// the player, as maps\cstest\_cstest::cstest_shot_test does on Five, is not reliable on Kino: one that rises from the
// ground is not solid at first and the shots go through it.)
cskino_mt_zombie( player, want_health )
{
	level endon( "cskino_mt_zombie_end" );
	base = player.origin;
	cskino_check_say( "mt zombie: base " + base + " health wanted " + want_health );
	tracked = [];
	score = player.score;
	asked = 0;
	for ( ;; )
	{
		zombies = GetAiSpeciesArray( "axis", "all" );
		alive = 0;
		lost = 0;
		nearest = undefined;
		near_dist = 0;
		for ( z = 0; z < zombies.size; z++ )
		{
			if ( !IsAlive( zombies[z] ) )
			{
				continue;
			}
			alive++;
			if ( !IsDefined( zombies[z].cskino_mt_health ) )
			{
				zombies[z].health = want_health;
				zombies[z].cskino_mt_health = want_health;
				tracked[tracked.size] = zombies[z];
				cskino_check_say( "mt zombie: target " + zombies[z] GetEntityNumber() + " health " + want_health + " t " + GetTime() );
			}
			if ( zombies[z].health != zombies[z].cskino_mt_health )
			{
				lost += zombies[z].cskino_mt_health - zombies[z].health;
				zombies[z].cskino_mt_health = zombies[z].health;
			}
			dist = Distance( zombies[z].origin, base );
			if ( !IsDefined( nearest ) || dist < near_dist )
			{
				nearest = zombies[z];
				near_dist = dist;
			}
		}
		killed = 0;
		left = [];
		for ( i = 0; i < tracked.size; i++ )
		{
			if ( IsDefined( tracked[i] ) && IsAlive( tracked[i] ) )
			{
				left[left.size] = tracked[i];
			}
			else
			{
				killed++;
			}
		}
		tracked = left;
		if ( lost != 0 || killed > 0 || player.score != score )
		{
			cskino_check_say( "mt zombie: weapon " + player GetCurrentWeapon() + " damage " + lost + " points " + ( player.score - score ) + " killed " + killed
				+ " nearest " + int( near_dist ) + " score " + player.score + " t " + GetTime() );
			score = player.score;
		}
		if ( alive < 3 && GetTime() > asked )
		{
			SetDvar( "cs_sandbox_zombies_request", "" + ( 3 - alive ) );
			asked = GetTime() + 8000;
		}
		player SetOrigin( base );
		if ( IsDefined( nearest ) )
		{
			// (the chest bone, not a height above the feet: a zombie that swings at the player leans under such a line)
			bone = "j_spine4";
			if ( is_true( level.cskino_mt_aim_head ) )
			{
				bone = "j_head";
			}
			player SetPlayerAngles( VectorToAngles( nearest GetTagOrigin( bone ) - player GetEye() ) );
		}
		wait( 0.05 );
	}
}
