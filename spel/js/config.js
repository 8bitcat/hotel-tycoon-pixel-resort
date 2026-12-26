// Spelversionen och adresserna. Släpp en självuppdatering: node tools/slapp.mjs X.Y.Z "…"
export const VERSION = '1.2.1';
// AI-ljudet i spel/audio/ är inte godkänt av Carl (23 dec 2026). Med false spelas bara syntljuden, musikvalet i menyn är
// dolt och app/build.mjs lämnar audio/ utanför appen och självuppdateringen. Sätt true först när Carl har sagt ja.
export const AI_LJUD = false;
export const WEB = 'https://8bitcat.github.io/hotel-tycoon-pixel-resort/';
export const APP_STORE_ID = '6850263794';
export const BUNDLE = 'io.eightbitcat.hoteltycoonpixelresort';
export const STATS_APP = 'hoteltycoon';
export const SERVER = 'https://hotel.8bitcat.io';
// Besök hos kompisar (s6). Slås på när servern med /hotell, /besok och /gava är driftsatt (tools/server-deploy.sh). ?besok=1 provar.
export const BESOK_PA = false || /[?&]besok=1/.test(globalThis.location?.search || '');
