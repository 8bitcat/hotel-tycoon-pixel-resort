# Hotel Tycoon: Pixel Resort – överlämning (21 dec 2026, efter inskicket av 1.0)

Bundle `io.eightbitcat.hoteltycoonpixelresort`, Apple ID 6850263794, repo `8bitcat/hotel-tycoon-pixel-resort` (publikt,
Pages = integritet, support, självuppdatering). Koncept: `D:/GamesProjects/studio/fabrik/koncept/k-202612202030-1.json`
(fas «inskickad»).

## Läget nu
- **1.0 (bygge 1) är inskickad till App Review**, id `4ab76025-8d2e-496f-bbfd-dd8237bcc2d2`, WAITING_FOR_REVIEW,
  AFTER_APPROVAL. Alla 7 köpen (WAITING_FOR_REVIEW) ligger i samma inskick.
- TestFlight: bygge 1 är VALID och IN_BETA_TESTING, och Carl står som INSTALLED.
- **Inget pågår.** Ingen vakt, ingen loop, inget bakgrundsskal, och inget jobb i byggkön eller i grafikkortets kö
  (bygg:274/job-000353 är klart, gpu:89/job-000347 är klart).

## Vad som väntar och på vad
- **Apple:** granskningen av 1.0 och de 7 köpen. Tornet väcker sessionen när läget ändras.

## Nästa steg när du väcks
- **Avslag:**
  1. `node asc/asc-app.mjs inskick` visar Apples skäl. Läs `D:\GamesProjects\APPLE-FEL.md` och rätta.
  2. Committa och bygg via byggkön: `jobb.mjs ny --ko bygg …`, sedan
     `MSYS_NO_PATHCONV=1 node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/hotel-tycoon-pixel-resort/ios-linux/bygg.sh hotel 1.0`.
     Byggnumret räknas upp själv.
  3. `node asc/asc-testflight.mjs --bundle io.eightbitcat.hoteltycoonpixelresort`, `node asc/asc-app.mjs bygge`, sedan `skicka`.
  4. SendMessage till «App Store-läget» med det nya inskicks-id:t.
- **Godkänd:** appen går ut av sig själv. Kontrollera att köpen är APPROVED (`node asc/asc-iap.mjs lista`), skriv en rad
  i BESLUT.md och kör `klart.mjs --typ slappt`.
- **1.1 (senare):**
  - fler hotell (fjällen, öknen, isen), som rutan för femte stjärnan lovar;
  - `tools/slapp.mjs` och `version.json` på Pages för självuppdateringen (filen saknas nu, och appen hoppar då tyst över
    uppdateringen);
  - fler skärmbilder och ett PPO-test.

## Öppna frågor
- Inga. Alla val är gjorda med det rekommenderade alternativet och står i `BESLUT.md`.

## Var bevisen finns
- `BESLUT.md`: alla rekommenderade val, likhetskollen (Drömgården 28 %, Sudsbury House 2 %, Hospital 0 %, Café 1 %,
  Hollowmere 1 %, Heroes 5 %, Car Wash 4 %) och inskicks-id:t.
- Inskickskollen gav 0 fel och 0 varningar (byggloggen, steg 6/8). Bygget blev VALID 21 dec kl. 17:38.
- Genomspelning utan fel: `node spel/testa.cjs --snabb --lang <sv|de|fi|en|tr>`, med bilder i `spel/bilder/`.
- ASC-läget: `node asc/asc-app.mjs koll` (15 språk, 5 skärmbilder 6,9" per språk, pris 0, 174 länder utan Kina) och
  `node asc/asc-iap.mjs lista`.

## Hur projektet hänger ihop
- **Spelet (`spel/`):**
  - Canvas i Drömgården-stilen: `js/kit.js` och `js/figur.js` kommer från dromgarden-app. Resten ritas i `js/grafik.js`.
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
