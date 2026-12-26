# Hotel Tycoon: Pixel Resort – överlämning (26 dec 2026, 1.2 inskickad)

Bundle `io.eightbitcat.hoteltycoonpixelresort`, Apple ID 6850263794, repo `8bitcat/hotel-tycoon-pixel-resort` (publikt,
Pages = integritet, support, självuppdatering). Koncept: `D:/GamesProjects/studio/fabrik/koncept/k-202612202030-1.json`
(fas «inskickad»).

## Läget nu
- **1.1 är ute i App Store.** Självuppdatering **1.2.1** är ute (26 dec), med Fjällstugan (hotell två).
- **1.2 (bygge 4) är inskickad**, id `22c49c8e-2bee-4571-bb55-421a2b63abe8`, AFTER_APPROVAL: Game Center och tre framhävda köp.
- **Nyårshändelsen** är inskickad för sig, id `66db50c2-125b-430e-a9aa-04c9c30fff8b`.
- **Rapporten: 31 av 33 förslag klara.** Kvar är bildtestet (p4) och besök hos en kompis (s6), se nedan.
- Ingen självuppdatering medan 1.2 granskas. Nya ändringar byggs till TestFlight som bygge 5.

## Balansen
- Siffrorna: `spel/js/balans.js` (Solgläntan = `NYA`, Fjällstugan = `FJALL`). Båda I BALANS, 20 av 20 mål (26 dec).
- Mät i `C:/GamesProjects/balansagenten`: kopiera `spel/js` till `kopior/hoteltycoonpixelresort-balans/js` och `kopior/hoteltycoonfjall/js`,
  ta bort de gamla mätfilerna för kopian i `ut/hoteltycoonpixelresort/`, kör `node agent.mjs hoteltycoonpixelresort --fron 3` och `node agent.mjs hoteltycoonfjall --fron 3`.
  Fälla: kraschar spelet vid start sätter agenten betyg på de gamla mätfilerna.

## AI-ljudet väntar på Carl
- Musiken (`spel/audio/music/lounge.m4a`) och de 13 effekterna är gjorda med AI, och Carl har inte godkänt dem. De är avstängda
  från och med självuppdatering och appversion 1.1: spelet använder syntljuden och har ingen musik.
- Filerna ligger kvar i repot. När Carl har sagt ja: skriv det i BESLUT.md, sätt `AI_LJUD = true` i `spel/js/config.js`,
  släpp en ny version och lägg tillbaka musikraden i butikstexterna (se git-historiken för `app/appstore*.md`).
- Ljudet gick ut utan godkännande i App Store 1.0 (1), i självuppdatering 1.0.1 (23 dec) och i TestFlight 1.0 (2).

## Vad som väntar och på vad
- **Apple:** granskningen av 1.2 och nyårshändelsen. När en av dem är klar: `node asc/asc-ppo.mjs skicka` (bildtestet), och `starta` när det är godkänt.
- **Carl:** ja till att uppdatera kompisservern (`bash tools/server-deploy.sh`). Sedan `node server/test.mjs`, `BESOK_PA = true` i config.js och ny självuppdatering.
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
