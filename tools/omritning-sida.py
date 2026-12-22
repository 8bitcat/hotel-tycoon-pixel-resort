# Tornsidan med före och efter: python tools/omritning-sida.py (bilderna från tools/omritning.cjs)
import os, sys, subprocess, io
from PIL import Image
ROT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); UT=r'D:/GamesProjects/kontrolltorn/app/rapporter/hotel-tycoon-pixel-resort-omritning'
SLAPP=sys.argv[1] if len(sys.argv)>1 else ''
D=[('hotell','Hotellet',[('hotell-2','Två stjärnor'),('hotell-4','Fyra stjärnor'),('hotell-4-uppe','Fyra stjärnor, högst upp'),('hotell-5','Fem stjärnor med takterrass'),('lobbyn-2','Lobbyn i början'),('lobbyn-4','Lobbyn med all personal'),('rummen','Rummen på nära håll'),('stokigt','Ett rum som ska städas'),('taket','Skylten och takterrassen'),('guiden-start','Guiden, start'),('guiden-gast','Guiden, första gästen')]),
('rutor','Rutorna',[('ruta-bygg','Bygg'),('ruta-personal','Personal'),('ruta-butik','Butik: Erbjudanden'),('ruta-diamanter','Butik: Diamanter'),('ruta-guiden','Hotellguiden'),('ruta-gava','Dagens gåva'),('ruta-meny','Meny'),('ruta-kompisar','Kompisar'),('ruta-fler','Fler spel'),('ruta-sprak','Språk'),('ruta-rum','Ett rum'),('ruta-kopRum','Nytt rum'),('ruta-anl','Restaurangen byggs'),('ruta-valkommen','Välkommen tillbaka'),('ruta-erbj','Välkomstväskan'),('ruta-stjarna','En ny stjärna'),('ruta-belon','Gåvan hämtad'),('ruta-notis','Notiser')])]
def spara(im,namn): im.convert('RGB').save(f'{UT}/b/{namn}.jpg',quality=88)
def par(n,t): return f'<h3>{t}</h3><div class="par"><figure><img loading="lazy" src="b/{n}-fore.jpg" alt="Före: {t}"><figcaption>Före</figcaption></figure><figure><img loading="lazy" src="b/{n}-efter.jpg" alt="Efter: {t}"><figcaption class="e">Efter</figcaption></figure></div>'
os.makedirs(UT+'/b',exist_ok=True)
h=''; antal=1
for sid,rub,l in D:
    h+=f'<section id="{sid}"><h2>{rub} <span>{len(l)} vyer</span></h2>'
    for n,t in l:
        antal+=1
        for v in ('fore','efter'): spara(Image.open(f'{ROT}/tools/out/omritning/{n}-{v}.png'),f'{n}-{v}')
        h+=par(n,t)
    h+='</section>'
gammal=subprocess.run(['git','show','master:spel/assets/ui/appicon.png'],cwd=ROT,capture_output=True).stdout
spara(Image.open(io.BytesIO(gammal)).resize((512,512),0),'ikon-fore'); spara(Image.open(f'{ROT}/spel/assets/ui/appicon.png').resize((512,512),0),'ikon-efter')
spara(Image.open(f'{ROT}/tools/out/omritning/hissen-efter.png'),'hissen-efter')
h+='<section id="hiss"><h2>Hissen <span>ny</span></h2><div class="par" style="grid-template-columns:1fr"><figure><img loading="lazy" src="b/hissen-efter.jpg" alt="En gäst åker hiss"><figcaption class="e">En gäst åker hiss</figcaption></figure></div></section>'
h+='<section id="ikon"><h2>Appikonen</h2>'+par('ikon','Appikonen')+'</section>'
css='''body{margin:0;background:#241a2a;color:#fff8ec;font:16px/1.5 system-ui,sans-serif}header{background:#3a2a3e;padding:18px 20px;border-bottom:6px solid #3fa7a0}h1{margin:0 0 4px;font-size:22px}header p{margin:0 0 6px;color:#e0d0d8;max-width:70ch}
nav{position:sticky;top:0;background:#241a2aee;padding:4px 12px;overflow-x:auto;white-space:nowrap;z-index:2;border-bottom:1px solid #54485a}nav a{color:#f8d450;text-decoration:none;margin-right:16px;display:inline-block;padding:10px 0}
main{max-width:1000px;margin:0 auto;padding:12px}h2{font-size:20px;border-bottom:2px solid #54485a;padding-bottom:4px}h2 span{font-size:13px;color:#b8a8b4;font-weight:normal}h3{margin:18px 0 6px;font-size:16px}
.par{display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#33273a;padding:8px;border-radius:8px}figure{margin:0}img{width:100%;height:auto;border-radius:4px;display:block}figcaption{font-size:13px;color:#b8a8b4}figcaption.e{color:#8ae89a;font-weight:600}'''
open(f'{UT}/index.html','w',encoding='utf8').write(f'<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hotel Tycoon: Pixel Resort – omritningen, före och efter</title><style>{css}</style></head><body><header><h1>Hotel Tycoon: Pixel Resort – omritningen</h1><p>{antal} vyer, före till vänster och efter till höger. Allt är omritat i spelets egen stil: gästerna, personalen, rummen, lobbyn, restaurangen, poolen, spat, takterrassen, fasaden, stranden, ikonerna, rutorna och appikonen. Trappan är nu en hiss med en korg som åker med gästen. Siffrorna 2, 5 och 7 och flera bokstäver är också omritade, eftersom de gick att läsa fel.</p><p>{SLAPP}</p></header><nav><a href="#hotell">Hotellet</a> <a href="#rutor">Rutorna</a> <a href="#ikon">Appikonen</a></nav><main>{h}</main></body></html>')
print(antal,'vyer')
