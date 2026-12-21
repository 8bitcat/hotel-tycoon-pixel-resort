# Hotel Tycoon: Pixel Resort – överlämning

Bundle `io.eightbitcat.hoteltycoonpixelresort`, Apple ID 6850263794, repo `8bitcat/hotel-tycoon-pixel-resort` (publikt,
Pages = integritet, support, självuppdatering). Koncept: `D:/GamesProjects/studio/fabrik/koncept/k-202612202030-1.json`.

## Spelet (`spel/`)
- Canvasspel i Drömgården-stilen: `js/kit.js` + `js/figur.js` från dromgarden-app, resten ritas i `js/grafik.js`.
- `js/spel.js` innehåller regler, guide, gäster, rum, personal, butik och rutor. `js/plattform.js` sköter köp,
  notiser, betygsfrågan och självuppdateringen. `js/i18n/` har 15 språk.
- Testa: `node spel/testa.cjs [--lang de] [--snabb]` spelar guiden och tar bilder av alla skärmar till `spel/bilder/`.
- Ljud: `tools/ljud/` (ACE-Step + Stable Audio via `D:/GamesProjects/ai-ljud`, `ht_start.cmd` i GPU-kön, `ht_valj.py` väljer).

## Butiken och App Store Connect
- Texter: `app/appstore-en.md` (huvudspråk), `app/appstore.md` (sv) och `app/appstore-<locale>.md` för 13 språk till.
  Köptexterna ligger i `app/iap-<locale>.json`.
- `node asc/asc-app.mjs koll|grund|info|version|bilder|granskning|pris|bygge|skicka`, `node asc/asc-iap.mjs lista|allt`,
  `ruby asc/apple-privacy.rb satt`.
- Skärmbilder: `node tools/storebilder.cjs alla` (6,9", 5 per språk) och `node tools/storebilder.cjs iap`
  (granskningsbilden för köpen, 1206×2622).
- Servern: `server/` (Cloudflare Worker «hotel», hotel.8bitcat.io) har kompiskoder och push. Driftsätt med
  `bash tools/server-deploy.sh`, testa med `node server/test.mjs`.

## Bygge
`wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/hotel-tycoon-pixel-resort/ios-linux/bygg.sh hotel <version>` via
byggkön (`jobb.mjs ny --ko bygg` och sedan `kor`). Från Git Bash krävs `MSYS_NO_PATHCONV=1`, annars skrivs /mnt/d om.

Läget och de rekommenderade valen står i `BESLUT.md`.

## Läget 21 dec och nästa steg
- 1.0 (1) är inskickad (4ab76025-8d2e-496f-bbfd-dd8237bcc2d2, AFTER_APPROVAL), med 7 köp i samma inskick. Tornet väcker
  appens session när Apple svarar. Ingen egen vänteloop.
- **Vid avslag:** läs Apples skäl (`node asc/asc-app.mjs inskick`) och rätta. Läs först `D:\GamesProjects\APPLE-FEL.md`.
  Bygg sedan nytt (`bygg.sh hotel 1.0`, byggnumret räknas upp själv), kör `asc-app.mjs bygge`, och därefter `skicka`
  (som markerar raden åtgärdad).
- **Vid godkännande:** appen går ut av sig själv. Kontrollera att köpen blev APPROVED (`asc-iap.mjs lista`) och skriv en rad
  i BESLUT.md.
- **Senare (1.1):** fler hotell (fjällen, öknen, isen), som femte stjärnans ruta lovar. Självuppdatering via
  `version.json` på Pages, som inte finns än (`tools/slapp.mjs` ska skrivas). Fler skärmbilder och PPO-test.
