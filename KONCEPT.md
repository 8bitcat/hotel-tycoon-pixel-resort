# Hotel Tycoon: Pixel Resort

*Tycoon (hotell och semesterort)* · koncept k-202612202030-1 från Studions konceptfabrik, släppt i produktion av Carl 2026-12-21 15:34:36

**Carls kommentar vid släppet:** Börja med detta spelet gör det i drömgården stilen

> Bygg ut ett slitet strandpensionat, rum för rum, till ett femstjärnigt pixelhotell där varje gäst har egna önskemål.

Du ärver mosters lilla pensionat Solgläntan vid havet, med tre rum och en knarrig reception. Våning för våning bygger du ut det med spa, pool, restaurang och takterrass och anställer piccolon, städare och kockar. Målet är att få femte stjärnan i strandens hotellguide.

## Namn och sökord
Undertitel: **Idle Hotel Manager & Resort**. «Hotel Tycoon: Pixel Resort» innehåller sökordet «hotel tycoon»: de tio första träffarna i App Store har 882 k betyg tillsammans, och 1 av dem har över 100 000. Det ger 57 poäng, mot 57 för «Idle Hotel: Seaside Tycoon».

Sökord: hotel tycoon, hotel, idle hotel, hotel manager, resort tycoon, tycoon games, idle tycoon

## Grafikstilen (jämförelse, 1–5)
- pixel: genre 5, målgrupp 4, sticker ut 3, bygga 5 = **17** – Hotellet i genomskärning med många små gäster, piccolon och städvagnar passar 2×2-pixlarna och kit.js mycket bra, och Tiny Tower visar att pixelstilen säljer i genren, men just därför sticker den bara ut måttligt.
- handmålad: genre 3, målgrupp 4, sticker ut 3, bygga 2 = **12** – Varmt kvällsljus vid stranden blir vackert målat, men Hotel Legacy använder redan stilen, och många små animerade figurer är svåra att hålla enhetliga med bild-AI.
- low poly: genre 4, målgrupp 4, sticker ut 1, bygga 2 = **11** – Idle-hotellen i topp 10 (My Perfect Hotel, Idle Hotel Empire, My Hotel Tycoon 3D) ser redan ut så, och varje rum, möbel och figur kräver en egen Blender-modell.

## Så spelas det
- Gästerna kliver av bussen och ställer sig i kö vid receptionen
- Tryck på receptionen för att checka in en gäst, som går till ett ledigt rum
- Gästen sover, badar och äter, och mynten ramlar ner i kassan
- Städaren gör rummet klart, och en tom säng blinkar tills den är städad
- Köp ett nytt rum eller uppgradera sängen från «Enkel» till «Lyx»
- Stjärnmätaren fylls, och hotellet får en ny stjärna och en ny våning

## Kärnloop
- Gästen checkar in i receptionen
- Gästen använder rummet och betalar
- Personalen städar och gör rummet klart
- Uppgradera rum eller anställ personal för mynten
- Fler stjärnor ger nya gästtyper och nya våningar

## Huvudskärmen (skiss)
```
*** 3.4   $12 450   D 35  [=]
+----------------------------+
|  TAKTERRASS  (las upp *4)  |
|----------------------------|
| [201]  [202]  [203]  [ + ] |
|  zzz   stadas  ledig       |
|----------------------------|
| [101]  [102]  [SPA  lost]  |
|  $$     zzz                |
|----------------------------|
| RECEPTION   o o o  <- buss |
+----------------------------+
| Mal: 10 rum  #######.. 7/10|
| [Bygg] [Personal] [Butik]  |
```

## Progression
Stjärnorna (1–5) styr allt: varje ny stjärna öppnar en våning, en ny gästtyp (ryggsäckare, familj, filmstjärna) och en ny anläggning (pool, spa, restaurang, takterrass). Målet syns alltid i listen längst ner (”10 rum: 7/10”, ”Spa: få 4 stjärnor”). Efter femte stjärnan öppnas nästa hotell på kartan: fjällstuga, ökenoas och isslott.

## Skäl att komma tillbaka
- Hotellet tjänar pengar medan du är borta (upp till 8 timmar), och kassan står full när du kommer tillbaka
- Dagens VIP-gäst kommer en gång per dag med en egen önskan och ett stort dricks
- Hotellguidens veckobetyg och en veckohändelse med tema (midsommar, jul) med en egen dekor att samla

## Notiser
- Lokal: «Kassan på Solgläntan är full, 8 timmar intäkter väntar»
- Lokal: «Dagens VIP-gäst står i receptionen och vill ha havsutsikt»
- Server: «Din kompis Moa fick precis sin fjärde stjärna, ta en titt på hennes hotell»

## Pengar och drivkrafter
**Kroken** (de första 30 sekunderna: vad får spelaren att börja och fastna): Första skärmen visar en buss som stannar vid ett litet pensionat och tre gäster som vinkar. Ett tryck på receptionen checkar in den första, mynten klirrar och det första rummet får en ny säng efter 20 sekunder. Kön växer direkt, så man vill trycka igen.

**Loopen** (kärnloopen och varför man spelar en runda till): Checka in, få betalt, städa, uppgradera. Stjärnmätaren och målet ”10 rum: 7/10” syns hela tiden, och nästa anläggning (poolen) står inplastad och väntar. Det finns alltid en uppgradering som nästan är betald.

**Återkomsten** (varför man kommer tillbaka i morgon): Kassan fylls medan man är borta, och dagens VIP-gäst kommer med en egen önskan och stor dricks. Veckohändelser ger tema-dekor att samla, och en kompis hotellstjärnor syns på kartan.

**Så tjänar vi pengar** (köpen, priserna och modellen): Köp i appen utan annonser: Välkomstväskan 19 kr, Diamantpåse 29 kr, Lyxsviten 39 kr, Guldnyckeln 59 kr och Femstjärnepaketet 119 kr. Guldnyckeln är det viktigaste köpet, och Välkomstväskan sänker tröskeln för första köpet.

**Varför man köper** (vad som får spelaren att vilja köpa, och i vilket ögonblick köpet erbjuds): Välkomstväskan visas just när kön blir lång efter första stjärnan, och piccolon Bo löser det. Guldnyckeln visas när man kommer tillbaka till en full kassa och ser ”förlorade intäkter”. Diamanterna erbjuds när en efterlängtad anläggning har lång byggtid.

**Längre fram med köp** (hur köpen tar spelaren längre fram utan att det blir orättvist): Köpen ger tempo (dubbla intäkter, kortare byggtid, automatiska anställda) och kosmetik (tema-rum), aldrig något som bara går att få för pengar. Alla stjärnor, våningar och hotell nås genom att spela, det tar bara längre tid.

## Så får vi folk att betala
Spelet är gratis att ladda ner och tjänar pengar på köp som snabbar på bygget, utan annonser. Spelaren betalar för att hotellet ska växa fortare och för vackra rum, aldrig för att få spela.

- Välkomstväskan (19 kr): 5 000 mynt, 50 diamanter och piccolon Bo, som checkar in gäster själv – erbjuds: En gång efter första stjärnan, från session 3, i 72 timmar
- Diamantpåse (29 kr): 150 diamanter för att bygga klart direkt – erbjuds: I butiken och när ett bygge har mer än 30 minuter kvar
- Guldnyckeln (59 kr): Dubbla intäkter för alltid och 24 timmar intäkt när du är borta i stället för 8 – erbjuds: I butiken med märket «Bäst värde», och när kassan stått full
- Lyxsviten (39 kr): Kosmetiska tema-rum (strandvilla, retro-disco), bara utseende – erbjuds: När första rummet uppgraderas till Lyx
- Femstjärnepaketet (119 kr): Guldnyckeln, 1 000 diamanter, alla tema-rum och chefsassistenten, som uppgraderar själv – erbjuds: Står sist i butiken som jämförelse («Populärast» på Guldnyckeln)

Första erbjudandet: Efter första stjärnan i session 3, som Välkomstväskan. Inga annonser och ingen spårning, och allt går att bygga gratis. Köpen gör det bara snabbare eller vackrare.

## Stil
Grafikstil: **pixel** – Pixel får högst summa (17 mot 12 och 11): dockhuset i genomskärning med många små figurer är det pixelstilen gör bäst, och vi bygger den snabbast med kit.js i Drömgården-stilen. Nästan hela topp 10 är 3D-idle eller merge, så ett varmt och detaljerat pixelhotell sticker ut mot dem, samtidigt som Tiny Tower visar att stilen fungerar för målgruppen. (pixelstilen: C:\Users\palss\.claude\rules\pixelstil.md)

Hotellet i genomskärning (som ett dockhus) med våningar staplade uppåt, små gäster med resväskor, piccolon i röd mössa, städare med vagn, palmer och hav till höger. Varmt kvällsljus, randiga markiser, solstolar vid poolen och en blinkande skylt «SOLGLÄNTAN».

Palett: #2a1c1e, #a8573a, #fff8ec, #3fa7a0, #f2b441

## Ljud
Lugn loungejazz med vibrafon och ukulele från ACE-Step, ett hotellpling vid incheckning, mynt som klirrar, vågor och måsar i bakgrunden (Stable Audio). Vid ny stjärna spelar en liten mässingsfanfar.

## Motor
Tycoonmotorn i Pixel Pizza (D:\GamesProjects\pizzeria), med kö, personal och uppgraderingar, plus kit.js och figurerna från Drömgården

## Konkurrensen i App Store (App Store-data)
- My Perfect Hotel (SayGames LTD): 718172 betyg, 4.7★, Free
- Idle Hotel Empire Tycoon－Game (Codigames SL): 92177 betyg, 4.6★, Free
- Grand Hotel Mania・ My Manager (DCGamePub Limited): 58958 betyg, 4.6★, Free
- Hotel Legacy: Merge Game (Century Games Innovation Pte. Ltd.): 12860 betyg, 4.6★, Free
- Idle Inn Empire: Hotel Tycoon (SayGames LTD): 7903 betyg, 4.8★, Free

## Risker
- Liknar många befintliga hotellspel, så gästönskemålen och stjärnguiden måste kännas som spelets egna
- Hotellet i genomskärning kan bli trångt på små skärmar när det har många våningar, och då behövs bra rullning och zoom

## Varför
Hotell är ett av de mest sökta tycoon-temana i App Store och vi saknar det. Det följer receptet Carl gillar (tycoon i pixelstil) och bygger på en beprövad motor som kan bli klar på tre dagar.

Konceptsidan med bilder: tornet → Studio → Öppna sidan
