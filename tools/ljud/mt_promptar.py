"""Hotel Tycoon: Pixel Resort: promptarna till effekterna (Stable Audio Open). Används av gen_mt_sfx.py och mt_valj.py."""
NEG_SFX = "low quality, music, melody, speech, voice, talking, singing, distorted, muffled, noise hiss, reverb tail"
NEG_MUS = "low quality, speech, voice, talking, singing, vocals, choir, distorted, muffled, out of tune"
NEG_FOLEY = "low quality, music, melody, speech, voice, talking, singing, distorted, muffled"
# vrålet och «ooh» ÄR röster: inget speech/voice i negativlistan
NEG_DJUR = "low quality, music, melody, singing, words, distorted, muffled, noise hiss, scary, horror"
NEG_ROST = "low quality, music, melody, singing, distorted, muffled, noise hiss, scream, crying, crowd"
NEG_MAGI = "low quality, speech, voice, talking, singing, vocals, distorted, muffled, scary, horror, dark"

# namn: (prompt, sekunder att generera, negativ)
LJUD = {
    # ---- grävandet ----
    "grav": ("A metal shovel digging into soft dry earth, one short scoop of soil and gravel being lifted, crunchy dirt, "
             "close up foley, isolated", 2, NEG_FOLEY),
    "borste": ("A soft paint brush sweeping fine dust and sand off a stone, light quick dry brushing strokes, gentle "
               "swish, close up foley, isolated", 2, NEG_FOLEY),
    "klonk": ("A metal shovel hitting a hard rock, one short dull metallic clonk with a little ring, close up foley, "
              "isolated", 1, NEG_FOLEY),
    "krasch": ("A pickaxe smashing a rock apart, stone cracking and breaking into pieces with small rubble falling, "
               "short, close up foley", 2, NEG_FOLEY),
    "hacka": ("A pickaxe striking solid rock, one sharp metallic chink and a few tiny stone chips, the rock does not "
              "break, close up foley, isolated", 1, NEG_FOLEY),
    "spricka": ("An old dry bone cracking, a short brittle snap and crackle, close up foley, isolated",
                1, NEG_FOLEY),
    "hitta": ("A bright magical discovery sparkle, twinkling glockenspiel and shimmering chimes rising quickly, "
              "treasure found, video game, isolated", 2, NEG_MAGI),
    "trasig": ("A wooden tool handle snapping in two with a metal head clattering onto stones, short, close up foley",
               2, NEG_FOLEY),
    # ---- museet och pengarna ----
    "mynt": ("A single gold coin dropped onto a small pile of coins, bright metallic clink and short jingle, "
             "close up foley", 1, NEG_FOLEY),
    "kassa": ("An old cash register ringing: a bright bell ding and the drawer sliding open with a pile of coins "
              "jingling, close up foley", 2, NEG_FOLEY),
    "kop": ("Short happy purchase chime, two bright rising marimba notes with a light coin sparkle, cheerful, "
            "video game, isolated", 2, NEG_MUS),
    "klick": ("A single soft short wooden tap, a fingertip clicking a small wooden button, crisp tiny click, "
              "close up, isolated", 1, NEG_SFX),
    "pussla": ("A small bone piece snapping into place in a wooden display stand, one short satisfying hollow "
               "click and a soft knock, close up foley, isolated", 1, NEG_FOLEY),
    "vral": ("A huge friendly cartoon dinosaur giving one mighty majestic roar, deep warm powerful rumble that rises "
             "and fades, proud and awe-inspiring, not scary, video game creature", 3, NEG_DJUR),
    "oh": ("A delighted museum visitor saying a short soft amazed ooh, one warm happy gasp of wonder, single person, "
           "close up", 2, NEG_ROST),
    "fanfar": ("Short cheerful fanfare jingle, bright trumpet and marimba playing a quick rising happy melody ending "
               "on a major chord, new place unlocked, adventure video game", 3, NEG_MUS),
}
