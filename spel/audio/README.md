# Ljud i Hotel Tycoon: Pixel Resort

Effekterna och musiken är gjorda med vår lokala AI på grafikkortet: **Stable Audio Open 1.0** för effekterna och **ACE-Step v1 3.5B** för musiken. Inget är köpt, stock eller från molnet.

Varje effekt genererades i tre varianter och varje låt i två. Den bästa valdes på mått (ingen tystnad, rätt längd, inga klipp, sömmen i slingan). Effekterna är trimmade, jämnade till ungefär samma ljudstyrka och kodade som mono AAC 96 kbit/s; musiken är stereo AAC 128 kbit/s, klippt där ackorden och takten liknar början och korsövertonad, så att den går att loopa. Inga toppar över -1 dBFS.

`manifest.json` listar filerna (relativa sökvägar).

## Musik (music/)

| Fil | Längd | Prompt |
|---|---|---|
| music/lounge.m4a | 78.7 s (slinga) | instrumental, original melody, no vocals, video game soundtrack for a cozy pixel art seaside hotel tycoon game, high quality, relaxed sunny beach lounge jazz, warm vibraphone melody with cheerful ukulele strumming, soft brushed drums, gentle upright bass walking line, light bossa groove, cozy seaside hotel lobby at golden hour, seamless loop, F major, 92 bpm |

## Effekter (sfx/)

| Fil | Längd | Prompt |
|---|---|---|
| sfx/mynt.m4a | 0.58 s | A single gold coin dropped onto a small pile of coins, bright metallic clink and short jingle, close up foley |
| sfx/kassa.m4a | 1.20 s | An old hotel cash register ringing: a bright bell ding and the drawer sliding open with coins jingling, close up foley |
| sfx/kop.m4a | 0.90 s | Short happy purchase chime, two bright rising vibraphone notes with a light coin sparkle, cheerful, video game, isolated |
| sfx/klick.m4a | 0.06 s | A single soft short wooden tap, a fingertip clicking a small wooden button, crisp tiny click, close up, isolated |
| sfx/fanfar.m4a | 2.00 s | Short cheerful brass fanfare jingle, bright trumpets and vibraphone playing a quick rising happy melody ending on a major chord, the hotel earns a new star, video game |

Skripten ligger i `tools/ljud/` (se `tools/ljud/README.md`).
