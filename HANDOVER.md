# Hotel Tycoon: Pixel Resort – överlämning (22 dec 2026, omritningen i TestFlight, 1.0 väntar på Apple)

Bundle `io.eightbitcat.hoteltycoonpixelresort`, Apple ID 6850263794, repo `8bitcat/hotel-tycoon-pixel-resort` (publikt,
Pages = integritet, support, självuppdatering). Koncept: `D:/GamesProjects/studio/fabrik/koncept/k-202612202030-1.json`
(fas «inskickad»).

## Läget nu
- **1.0 (bygge 1) är inskickad till App Review**, id `4ab76025-8d2e-496f-bbfd-dd8237bcc2d2`, WAITING_FOR_REVIEW,
  AFTER_APPROVAL. Alla 7 köpen (WAITING_FOR_REVIEW) ligger i samma inskick.
- TestFlight: 1.0 (2) med omritningen är IN_BETA_TESTING, och Carl står som INSTALLED (22 dec kl. 20:35).
- **Inget pågår.** Ingen vakt, ingen loop, inget bakgrundsskal, och inget jobb i byggkön eller i grafikkortets kö
  (bygg:346/job-000435 är klart och omhändertaget).

- **Omritningen är klar (22 dec)** och ligger i master (grenen `omritning`). Den är bara ute i TestFlight som 1.0 (2).
  Inskicket är orört: Apple granskar bygge 1 med den gamla grafiken. Före och efter:
  https://kingensdator.taildec823.ts.net/rapport/hotel-tycoon-pixel-resort-omritning/

## AI-ljudet väntar på Carl
- Musiken (`spel/audio/music/lounge.m4a`) och de 13 effekterna är gjorda med AI, och Carl har inte godkänt dem. De är avstängda
  från och med självuppdatering och appversion 1.1: spelet använder syntljuden och har ingen musik.
- Filerna ligger kvar i repot. När Carl har sagt ja: skriv det i BESLUT.md, sätt `AI_LJUD = true` i `spel/js/config.js`,
  släpp en ny version och lägg tillbaka musikraden i butikstexterna (se git-historiken för `app/appstore*.md`).
- Ljudet gick ut utan godkännande i App Store 1.0 (1), i självuppdatering 1.0.1 (23 dec) och i TestFlight 1.0 (2).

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
- **Godkänd 1.0 – gör detta direkt, i den här ordningen:**
  1. Självuppdateringen med omritningen, **före** 1.1 skickas in: `node tools/slapp.mjs 1.0.1 "Ny grafik"`.
     - Skriptet vägrar medan en version ligger hos Apple, eller om läget inte går att läsa. `--prova` visar spärren och
       provbygger paketet utan att publicera. Kört 22 dec: spärren sa STOPP, paketet blev 46 filer. Ett skarpt släpp är inte kört.
     - **Bygge 1 (det som granskas) hämtar uppdateringar från rätt adress**, så grafiken behöver inte vänta på 1.1.
       Koden från f587361 kördes mot ett låtsassläpp (`node tools/uppdateringsprov.cjs f587361`): den läser
       https://8bitcat.github.io/hotel-tycoon-pixel-resort/version.json, hämtar 1.0.1 och väljer det till nästa start.
       Provet hade en låtsad iPhone-brygga, så hämtningen är inte sedd på en riktig telefon. Samma metod som School Tycoon
       (24 släpp). Bubble Shooter är ingen bra förlaga: den har inte släppt någon självuppdatering.
     - `version.json` (1.0.0, utan paket) är committad men **inte pushad**, eftersom en push lägger ut den på Pages.
       Släppskriptet skriver över den och pushar allt.
     - Kontrollera efteråt att `version.json` och paketet svarar 200, och se på telefonen att den nya grafiken kommer efter omstart.
     - Den nya appikonen följer inte med självuppdateringen. Den kommer med 1.1.
  2. Skapa och skicka in **1.1** med den nya grafiken, den nya appikonen och de nya butiksbilderna (`asc/asc-ny-version.mjs`,
     nytt bygge med version 1.1 via byggkön). Bilderna finns i `app/store/skarmbilder/` (15 språk × 5). De visar julgranen:
     kör om `node tools/storebilder.cjs alla` (knappt 2 minuter) om 1.1 skickas in efter julen. Spelversionen i
     `spel/js/config.js` ska vara 1.1.0, så att 1.1 inte hämtar ett äldre paket.
  3. Appen går ut av sig själv. Kontrollera att köpen är APPROVED (`node asc/asc-iap.mjs lista`), skriv en rad
  i BESLUT.md och kör `klart.mjs --typ slappt`.
- **1.1 (senare):**
  - fler hotell (fjällen, öknen, isen), som rutan för femte stjärnan lovar;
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
