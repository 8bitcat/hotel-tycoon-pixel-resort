# Hotel Tycoon: Pixel Resort – överlämning (23 dec 2026, 1.1 inskickad)

Bundle `io.eightbitcat.hoteltycoonpixelresort`, Apple ID 6850263794, repo `8bitcat/hotel-tycoon-pixel-resort` (publikt,
Pages = integritet, support, självuppdatering). Koncept: `D:/GamesProjects/studio/fabrik/koncept/k-202612202030-1.json`
(fas «inskickad»).

## Läget nu
- **1.0 är ute i App Store** med alla 7 köp godkända.
- **Självuppdatering 1.1.0 är ute** (23 dec): den nya grafiken, utan AI-ljud. Den ersatte 1.0.1 från samma morgon.
- **1.1 (bygge 3) är inskickad**, id `eb37d9a4-dde9-4219-aa1b-4c47fec565c8`, WAITING_FOR_REVIEW, AFTER_APPROVAL. Ny appikon,
  nya butiksbilder (bytta 23 dec) och nyhetstexter på 15 språk. Inga köp är ändrade. TestFlight: IN_BETA_TESTING, Carl INSTALLED.
- Före och efter: https://kingensdator.taildec823.ts.net/rapport/hotel-tycoon-pixel-resort-omritning/
- **Inget pågår.** Inget jobb i köerna och inget bakgrundsskal.

## Balansen (grenen `balans`, C:/GamesProjects/_balans/hoteltycoonpixelresort)
- Klar och provad, inte släppt. Släpps som självuppdatering 1.1.1 när 1.1 är godkänd, från den mappen:
  `node tools/slapp.mjs 1.1.1 "Ny balans"` och sedan `bash tools/push.sh origin HEAD:master`.
  Det första kommandot pushar grenen `balans` och taggen, det andra uppdaterar Pages.
- Siffrorna: `spel/js/balans.js`. Prov: `adaptrar/hoteltycoonpixelresort-sparfil.mjs` och `-spela.mjs` i balansagenten.

## AI-ljudet väntar på Carl
- Musiken (`spel/audio/music/lounge.m4a`) och de 13 effekterna är gjorda med AI, och Carl har inte godkänt dem. De är avstängda
  från och med självuppdatering och appversion 1.1: spelet använder syntljuden och har ingen musik.
- Filerna ligger kvar i repot. När Carl har sagt ja: skriv det i BESLUT.md, sätt `AI_LJUD = true` i `spel/js/config.js`,
  släpp en ny version och lägg tillbaka musikraden i butikstexterna (se git-historiken för `app/appstore*.md`).
- Ljudet gick ut utan godkännande i App Store 1.0 (1), i självuppdatering 1.0.1 (23 dec) och i TestFlight 1.0 (2).

## Vad som väntar och på vad
- **Apple:** granskningen av 1.1. Tornet väcker sessionen när läget ändras.
- **Carl:** beslut om AI-ljudet.

## Nästa steg när du väcks
- **Avslag:** `node asc/asc-app.mjs inskick` visar läget. Läs `D:\GamesProjects\APPLE-FEL.md`, rätta, bygg via byggkön
  (`bygg.sh hotel 1.1`, byggnumret räknas upp själv), kör `asc-testflight.mjs`, `asc-app.mjs bygge` och `skicka`.
- **Godkänd:** 1.1 går ut av sig själv. Skriv en rad i BESLUT.md och kör `klart.mjs --typ slappt`.
- **Nästa självuppdatering:** högre än 1.1.0, alltså `node tools/slapp.mjs 1.1.1 "…"`. Skriptet vägrar medan 1.1 granskas.
- **Apples timkvot** (3 600 anrop, delas av alla spel): `node asc/asc-kvot.mjs` visar hur mycket som är kvar.
- **Senare:** fler hotell (fjällen, öknen, isen), som rutan för femte stjärnan lovar, och ett PPO-test.
- Spelet har inget Game Center.

## Öppna frågor
- Godkänner Carl AI-musiken och de 13 effekterna?

## Var bevisen finns
- `BESLUT.md`: alla rekommenderade val, likhetskollen (Drömgården 28 %, Sudsbury House 2 %, Hospital 0 %, Café 1 %,
  Hollowmere 1 %, Heroes 5 %, Car Wash 4 %) och inskicks-id:t.
- Inskickskollen gav 0 fel och 0 varningar (byggloggen, steg 6/8). Bygget blev VALID 21 dec kl. 17:38.
- Genomspelning utan fel: `node spel/testa.cjs --snabb --lang <sv|de|fi|en|tr>`, med bilder i `spel/bilder/`.
- ASC-läget: `node asc/asc-app.mjs koll` (15 språk, 5 skärmbilder 6,9" per språk, pris 0, 174 länder utan Kina) och
  `node asc/asc-iap.mjs lista`.

## Hur projektet hänger ihop
- **Spelet (`spel/`):**
  - Canvas i Drömgården-stilen: `js/kit.js` kommer från dromgarden-app. Figurerna ritas i `js/gast.js` och resten i `js/grafik.js`.
  - Typsnittet byggs med `python tools/typsnitt/bygg.py`. Bilder av alla vyer: `node tools/omritning.cjs efter`
    (kör aldrig `fore`, det skriver över bilderna av den gamla grafiken). `SPRAK=de MATT=430x932` provar språk och storlek.
  - `js/spel.js` innehåller regler, guide, gäster, rum, personal, butik och rutor. `js/plattform.js` sköter köp, notiser,
    betygsfrågan och självuppdateringen. Språkfilerna ligger i `js/i18n/` (15 språk), och `tools/i18n-koll.mjs` kontrollerar dem.
- **Ljud (`tools/ljud/`):** ACE-Step och Stable Audio körs via `D:/GamesProjects/ai-ljud` (`ht_start.cmd` i GPU-kön).
  `ht_valj.py` väljer tagningar och kodar till `spel/audio/` (13 effekter och loungemusiken).
- **Butiken:**
  - Texterna ligger i `app/appstore*.md` och `app/iap-*.json`.
  - Skärmbilder: `node tools/storebilder.cjs alla|iap`.
  - ASC-verktygen ligger i `asc/`. App Privacy sätts med `ruby asc/apple-privacy.rb satt` (publicerad 21 dec).
- **Servern (`server/`):** Cloudflare Worker «hotel» på hotel.8bitcat.io sköter kompiskoder och push.
  Driftsätt med `bash tools/server-deploy.sh` och testa med `node server/test.mjs`.
- **Push till GitHub:** `bash tools/push.sh origin master` (8bitcats token).
