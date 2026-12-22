# Kontaktark: python tools/ark-bilder.py ut.png bredd bild1 bild2 …
import sys
from PIL import Image
ut,b=sys.argv[1],int(sys.argv[2]); im=[Image.open(f).convert('RGB') for f in sys.argv[3:]]
im=[i.resize((b,i.height*b//i.width),0 if b>=i.width else 1) for i in im]
a=Image.new('RGB',(sum(i.width+6 for i in im),max(i.height for i in im)),'#222'); x=0
for i in im: a.paste(i,(x,0)); x+=i.width+6
a.save(ut)
