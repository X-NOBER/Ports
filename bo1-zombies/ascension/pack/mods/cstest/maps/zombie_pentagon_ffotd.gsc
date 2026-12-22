#include maps\_utility;
#include common_scripts\utility;
#include maps\_zombiemode_utility;

// CS GUN TEST MOD - not part of the original game. Loaded only with +set fs_game mods/cstest.
// Retail maps\zombie_pentagon_ffotd.gsc is this file with both functions empty (the map's "fix for the day" hook,
// called at the start and at the end of maps\zombie_pentagon::main()). Everything is in maps\cstest\_cstest.gsc.
// With cs_kino 1 Five is a normal game with CS guns (maps\cstest\_cskino.gsc, started by maps\_zombiemode_ffotd.gsc as on
// every map) and the CS test stays off.

main_start()
{
	if ( maps\cstest\_cskino::cskino_wanted() )
	{
		return;
	}
	maps\cstest\_cstest::main_start();
}


main_end()
{
	if ( maps\cstest\_cskino::cskino_wanted() )
	{
		return;
	}
	maps\cstest\_cstest::main_end();
}
