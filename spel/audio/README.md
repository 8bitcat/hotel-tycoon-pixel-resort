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
| sfx/pling.m4a | 1.20 s | A single small brass hotel reception desk bell being tapped once, bright clear ding with a short ring, close up foley, isolated |
| sfx/dorr.m4a | 0.48 s | A hotel room wooden door closing gently with a soft latch click, short, close up foley, isolated |
| sfx/buss.m4a | 2.00 s | A small old seaside bus arriving and stopping: short engine putter, soft air brake hiss and the doors opening, distant seagulls, short, foley |
| sfx/hjarta.m4a | 0.61 s | A short happy sparkle, two soft rising bell tones with a warm twinkle, a guest is delighted, cozy video game, isolated |
| sfx/oj.m4a | 0.25 s | A short soft wooden bonk and a gentle low descending two note marimba boop, not possible, cute cozy video game, isolated |
| sfx/stad.m4a | 0.47 s | Quick housekeeping: a pillow being fluffed and bed sheets shaken out with a fabric whoosh, short, close up foley, isolated |
| sfx/bygg.m4a | 0.44 s | A few quick hammer taps on wood and a short handsaw stroke, a small room being finished, cheerful carpentry, short, close up foley |
| sfx/mynt.m4a | 0.58 s | A single gold coin dropped onto a small pile of coins, bright metallic clink and short jingle, close up foley |
| sfx/kassa.m4a | 1.20 s | An old hotel cash register ringing: a bright bell ding and the drawer sliding open with coins jingling, close up foley |
| sfx/kop.m4a | 0.90 s | Short happy purchase chime, two bright rising vibraphone notes with a light coin sparkle, cheerful, video game, isolated |
| sfx/gava.m4a | 1.13 s | A small gift box being opened: paper rustle and a bright magical glockenspiel sparkle rising, present unwrapped, video game, isolated |
| sfx/klick.m4a | 0.06 s | A single soft short wooden tap, a fingertip clicking a small wooden button, crisp tiny click, close up, isolated |
| sfx/fanfar.m4a | 2.00 s | Short cheerful brass fanfare jingle, bright trumpets and vibraphone playing a quick rising happy melody ending on a major chord, the hotel earns a new star, video game |

Skripten ligger i `tools/ljud/` (se `tools/ljud/README.md`).
