# Beslut – Hotel Tycoon: Pixel Resort

## 2026-12-21 – start (rekommenderade val, utan att fråga)
- Namnet reserverat i App Store Connect: «Hotel Tycoon: Pixel Resort», Apple ID **6850263794**, bundle-id
  `io.eightbitcat.hoteltycoonpixelresort`, SKU hoteltycoonpixelresort, primärspråk en-US. App Privacy satt till «samlar inget»
  (statistiken läggs till före inskick), DSA = false. `asc/ny-app.mjs` är en kopia av mobilfabrikens utan Codemagic-delen.
  App ID:ts namn får inte innehålla kolon, så skriptet tar bort tecken som Apple inte godtar.
- Byggkedjan (ios-linux/, asc/, app/, server/, tools/ljud/) och klientmodulerna stats8, flerspel8, vanner, plattform, ljud och
  i18n är kopierade från Museum Tycoon (som kom från Dawnkeep Heroes) och omdöpta. Själva spelet (grafik och spellogik) skrivs
  nytt, så att likhetskollen (APPLE-FEL 4.3) håller sig under 30 %. Konceptets förslag att utgå från Pixel Pizzas motor följs
  därför inte: Burger Tycoon fick 4.3-avslag för att den var gaffel från Pixel Pizza.
- Grafiken i Drömgården-stilen (Carls kommentar vid släppet): `kit.js` och `figur.js` kopierade från dromgarden-app
  oförändrade, typsnittet Pixelify Sans som där. 1 bildpunkt = 2×2 CSS-pixlar överallt. Bara iPhone (UIDeviceFamily 1).
- Servern: `hotel.8bitcat.io` (ledig, inget svar 21 dec).

## 21 dec – rekommenderade val på vägen till inskick
- Poolen ligger inne i hotellet (poolhall på våning 4) i stället för ute på gården, som hamnade utanför skärmen.
- Himlen och havet är platta färgband: den ditrade himlen bröt mot stilens regel om platta ytor utan brus.
- Köpen följer betalplanen och G1–G7: Dricksburken $0.99 (förbrukas), Välkomstpaketet $1.99, Diamantpåsen $2.99 (förbrukas),
  Lyxsviten $3.99, Guldnyckeln $5.99 (märkt «Populärast»), Femstjärnepaketet $11.99 (märkt «Bäst värde»),
  Diamantkistan $19.99 (förbrukas). Inga slumplådor.
- Repot `8bitcat/hotel-tycoon-pixel-resort` är publikt, eftersom GitHub Pages bär integritetssidan, supportsidan och
  självuppdateringen.
- Ljudkedjan väntar på 6,0 GB ledigt grafikminne i stället för 7,0 GB: skrivbordsprogrammen höll ~5,7 GB och ACE-Step
  klarade sig med 6,0.
- Ljudvalet: ht_valj.py hade effektlistan från förlagan kvar, så bara 5 av 13 effekter kom med. Listan är rättad och alla
  13 är med. Receptionsklockan har tagning 3, eftersom den bästa tagningen enligt måtten (2) klippte efter AAC.
- Skärmbilderna är bara 6,9" (1320×2868), 5 per språk. Apple skalar ner dem till 6,5". Femte stjärnan visas inte, eftersom
  den rutan nämner hotell som kommer i en uppdatering. Välkommen-tillbaka-rutan visas i stället.
- Den svenska nyckelordsraden var 102 tecken. «resort» är borttaget, eftersom ordet redan står i namnet.
- Likhetskoll 21 dec: Drömgården 28 % (stilkoden kit.js och figur.js, som stilen kräver), Heroes 5 %, Car Wash 4 %, Café 1 %.
  Allt är under 30 %.
- 21 dec 17:48: 1.0 (1) inskickad till App Review, id 4ab76025-8d2e-496f-bbfd-dd8237bcc2d2, AFTER_APPROVAL, 7 köp i samma
  inskick. Namnet behålls (hotellet står inte i NAMNVAL.md). TestFlight: IN_BETA_TESTING och Carl INSTALLED.

## Omritningen 22 dec (rekommenderade val)
- Trappan blev en gammaldags hiss med en korg som åker med gästen. Trappan gick inte att läsa som en trappa i den storleken.
- Rummen har tre färgvarianter per nivå, så att våningarna inte ser likadana ut.
- Eget typsnitt (Pix Resort, ur Pixelify Sans, OFL): 2, 3, 5, 6, 7, 9 och B, C, G, S, Z, c, j är omritade, eftersom «Dag 7» lästes
  som «Dag 1» och $2.99 som $8.99.
- Ny appikon: piccolon med receptionsklockan. Den syns i TestFlight nu och i App Store från 1.1.
- 1.0 granskas, så det nya bygget är 1.0 (2) bara i TestFlight. Inskicket är orört.
- Likhetskoll 22 dec: högst 18 % mot de andra spelen utan de gemensamma hjälpfilerna (gränsen är 30 %).

## 23 dec
- AI-ljudet är avstängt tills Carl har godkänt det. Inget godkännande finns nedskrivet. 1.0 (1), 1.0.1 och TestFlight 1.0 (2) hade det med.
- Självuppdateringen utan AI-ljud får nummer 1.1.0, samma spelversion som i appversion 1.1.
- Butiksbilderna till 1.1 är utan julgran, eftersom de ligger ute i flera månader.
- 23 dec 10:10: 1.1 (3) inskickad, id eb37d9a4-dde9-4219-aa1b-4c47fec565c8, AFTER_APPROVAL. Inskickskoll 0 fel, likhetskoll högst 18 %.

## 23 dec – balansen (grenen balans, inte släppt)
- Alla siffror ligger i `spel/js/balans.js`. Mät om efter varje ändring: `node agent.mjs hoteltycoonpixelresort` i balansagenten.
- Nya hotell (`S.v` = 2) får nya priser och mål. Sparfiler från 1.0–1.1.0 (`S.v` = 1) behåller sina, så att inget blir dyrare eller låst.
- Något att köpa hela vägen: detaljer i rummen (+8 % per styck, 4 per nivå, 40 i Lyx) och två utbyggnader per anläggning (+10 % var).
- Tiden borta: en timme ger 1,7 minuters intäkter, högst dubbla det bästa av de tre senaste passen. Den som köpt Guldnyckeln
  eller Femstjärnepaketet före uppdateringen behåller hela intäkten borta (`S.helBorta`).
- Välkomstväskan ligger alltid i butiken, utan nedräkning. «Populärast» är borta. Högst ett erbjudande per pass.
- Gåvans bonus räknas på antalet hämtade gåvor och går aldrig ner.
- Tiden borta räknas även när appen kommer fram igen utan omstart. Förut gav det ingenting.

## 26 dec – apprapporten
- Rapport på 1.1.2: https://kingensdator.taildec823.ts.net/rapport/hotel-tycoon-pixel-resort/ (33 förslag, alla sex flikar). Verktygen ligger i
  `D:/GamesProjects/kontrolltorn/app/rapporter/_verktyg/hotel/` (ux.cjs, film.cjs, efter.cjs, belagg.cjs, sida.py).
- Balansen mätt om på 1.1.2: `krav.mjs` svarar I BALANS, 20 av 20 mål. `kalla` i balansagenten pekar nu på det här repot i stället för grenen `_balans`.
- Störst: 5 av 10 telefoner har aldrig checkat in en gäst («Hoppa över» ger ingen ledtråd), och rum 6–12 ger nästan inga fler gäster (bussen är gränsen).
- Carl 17 dec: «genomför allt den kommer fram till». Alla förslag byggs utan att vänta på kryss.

## 26 dec – 1.1.3, första omgången ur rapporten (självuppdatering)
- u1 vägvisaren, u2 fliken Rummen med «köp alla detaljer», u3 rummet som stor bild, u4 kön, u5 «Du saknar …», u6 alla mål i målraden och ord på ikonerna,
  u7 sifferplattan, u8 fliken Mynt, u9 notisfrågan vid första bygget och notisen när det öppnat, u10 stora belöningar, u11 bilderna ritas om när grafikminnet tömts.
- m1 önskningarna, m3 tips om städaren och Rut. a1 mynten flyger, a2 bygget på plats, a3 våningen byggs, a4 rutor glider (0,3 s spärr), a6 gästerna i huset, a7 himlen och natten.
- p1 mätningen (guide_steg_N, guide_hoppad, pengar_racker_inte, spelkop), p2 och p3 innehållet i paketen som bilder.
- «coins» och «diamonds» var engelska på 13 språk. Rättat i texter.mjs.
- Inga priser, tider eller belöningar ändrade. Mätt ändå: 19 av 20 mål. «Något nytt varje dag i 14 dagar» gav 13 av 14 (slumpen: tre omgångar gav 12, 13 och 14).
  Uppdragen och Gästboken i nästa omgång ger något nytt varje dag.

## 26 dec – 1.1.4, andra omgången (självuppdatering)
- m2: guidens första rum är gratis på riktigt, en gång. (Förut gick det att få ett nytt gratisrum varje gång guiden visades igen.)
- a5: städarna går, åker hiss och har vagnen med sig. Fart 60, städtid 2,4 s på plats i stället för 5 s utan att gå.
- s1: gästerna stannar 12 s + 2,6 s per rum över fem. Bussen och notan är som förut.
- s2: tre uppdrag om dagen. Varje ger en minuts intäkter, alla tre ger 5 diamanter.
- s4: Gästboken under Gåva. Sex frimärken per gästsort och 14 kända gäster, en ny varje dag (dagens VIP). En full sida ger 15 diamanter.
- Mina egna nya siffror ställdes in med mätningen: uppdragen gav först för mycket (allt upplåst dag 20). Priserna på det som redan finns är orörda.
- Mätt på den slutliga koden: «I BALANS: Hotel Tycoon: Pixel Resort – 20 av 20 mål klaras (mätt 2026-12-26 05:08 UTC)».
- Provat: 59 skärmar på svenska och tyska (390×844) och på liten telefon (375×667), och hela genomspelningen. Inga fel.

## 26 dec – 1.1.5, Strandfesten (självuppdatering)
- s5: fredag–söndag och nyårsafton kommer festklädda gäster, huset får lyktor, facklor och bålbord. En festgåva om dagen: en minuts intäkter (fre), 3 diamanter (lör), en minuts intäkter och 5 diamanter (sön). Priserna och notorna är desamma.
- Mätt: «I BALANS: Hotel Tycoon: Pixel Resort – 20 av 20 mål klaras (mätt 2026-12-26 05:20 UTC)».
- s6 (besök hos en kompis) är byggt, översatt och provat, men avstängt (`BESOK_PA` i config.js). Servern med /hotell, /besok och /gava är testad lokalt: 99 av 99 egna kontroller klarade. Apples notiskoll går inte att köra lokalt.
  Driftsättningen (`bash tools/server-deploy.sh`) stoppades av auto-läget och väntar på mitt ja. Sedan: BESOK_PA på och ny självuppdatering.
- Kompisar utan namn hette «Curator» i listan och i notiserna. Den nya servern ger dem ett hotellnamn ur koden.

## 26 dec – 1.2.1, Fjällstugan (självuppdatering)
- s3: hotell två öppnar när Solgläntan har fem stjärnor. Eget hotell i snö med egna mynt, egen personal, bastu, badtunna, krog, takbar och skidlift (+10 % på notan per nivå). Fem nya gästsorter och fem egna sidor i Gästboken. Diamanter och köp följer med. Det hotell jag inte är i tjänar pengar under tiden, med samma tak som bortavaron.
- Man reser från hållplatsen, Hotellguiden, menyn eller raden längst ner. Kompisar ser alltid hotell ett.
- Priserna och målen är nya och ligger i `FJALL` i balans.js. Solgläntans siffror är orörda.
- Balansplan för 30 dagar: 2 stjärnor dag 3, 3 stjärnor dag 7, 4 stjärnor dag 12, 5 stjärnor dag 20, allt klart dag 28–29. Något nytt varje dag de första 14 dagarna. Första gissningen var för seg (allt klart först efter dag 34), så rum 11–12, bastun och takbaren blev billigare.
- Mätt från en sparfil där Solgläntan är klar: «I BALANS: Hotel Tycoon: Fjällstugan (hotell två) – 20 av 20 mål klaras (mätt 2026-12-26 05:52 UTC)».
- Solgläntan med samma kod: «I BALANS: Hotel Tycoon: Pixel Resort – 20 av 20 mål klaras (mätt 2026-12-26 05:52 UTC)».
- Mätningen körs med `node agent.mjs hoteltycoonfjall --fron 3` i balansagenten.

## 26 dec – 1.2 (4) inskickad till App Review
- Inskick 22c49c8e-2bee-4571-bb55-421a2b63abe8, AFTER_APPROVAL. Med: Game Center (topplistor och prestationer, 180 bilder på 15 språk) och framhävda köp för Femstjärnepaketet, Guldnyckeln och Välkomstväskan. Priserna är orörda.
- Avbockat före inskick: köpkollen, likhetskollen (högst 17 %, gränsen är 30), 75 av 75 butiksbilder klara, bygget VALID och i TestFlight, inga kraschrapporter. Inget riktigt testköp i TestFlight är gjort ännu.
- Nyårshändelsen (31 dec–4 jan) ligger i ett eget inskick, 66db50c2-125b-430e-a9aa-04c9c30fff8b, så att ett avslag på den inte håller kvar versionen. Risken är 2.3.13: strandfesten återkommer varje helg.
- Bildtestet (p4, 50 % av besökarna) är klart men inte inskickat: Apple tillåter två inskick samtidigt. När ett av dem är klart: `node asc/asc-ppo.mjs skicka`, och efter godkännandet `starta`.
- 1.2.1 med Fjällstugan släpptes som självuppdatering strax före inskicket. Bygge 4 hämtar den själv. Inga fler självuppdateringar förrän 1.2 är godkänd.
