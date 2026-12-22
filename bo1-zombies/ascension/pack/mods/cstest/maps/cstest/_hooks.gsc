// CS GUN TEST MOD - with +set fs_mods "... cstest" (mods/_stack/maps/_modstack.gsc): the same calls as its
// maps/zombie_pentagon_ffotd.gsc makes with +set fs_game mods/cstest.

register()
{
	maps\_modstack::add( "zombie_pentagon_ffotd::main_start", maps\cstest\_cstest::main_start );
	maps\_modstack::add( "zombie_pentagon_ffotd::main_end", maps\cstest\_cstest::main_end );
}
