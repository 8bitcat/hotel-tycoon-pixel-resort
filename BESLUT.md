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
