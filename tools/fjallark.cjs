// Ark med Fjällstugans grafik (utan spelet): node tools/fjallark.cjs → tools/out/fjallark.png
const http = require('http'), fs = require('fs'), path = require('path'), PW = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.join(__dirname, '..', 'spel');
const HTML = `<body style="margin:0;background:#789"><canvas id=c width=1500 height=1500></canvas><script src="/js/kit.js"></script><script type=module>
import * as G from '/js/grafik.js'; import * as F from '/js/fjall.js'; const g=c.getContext('2d'); g.imageSmoothingEnabled=false; g.fillStyle='#8a9ab0'; g.fillRect(0,0,1500,1500);
const r=(i,x,y,z=3)=>g.drawImage(i,x,y,i.width*z,i.height*z);
r(F.himmel(195,300),0,0,2); r(F.tak('FJÄLLSTUGAN',0),400,0); r(F.lobbyVagg(true,0),400,130); r(F.terrass(0,true),400,270); r(F.terrass(0,false),900,270,2);
let x=400; for(const f of [F.restaurang(0),F.poolhall(0),F.spa(0),F.poolhall(1)]){ r(f,x,400); x+=135; }
x=400; for(let n=1;n<5;n++) for(let v=0;v<2;v++){ r(F.rumVagg(n,null,v===1,v),x,530); r(G.sang(n,null,0,v),x,530+(39-G.sang(n,null,0,v).height)*3); x+=134; }
r(F.palm(0),0,620); r(F.palm(1),110,620); r(F.liftstolpe(),220,620); r(F.liftstol(0),280,640); r(F.liftstol(1),330,640); r(F.liftstol(2),380,640); for(let i=0;i<3;i++) r(F.blomlada(i),440+i*40,660);
r(F.vykort(1),560,670); r(F.vykort(2),800,670); r(F.fasad(120,1),0,790); x=500; for(const k of ['fjall','krog','tunna','bastu','lift']){ r(G.ikon(k),x,840); r(G.onske(k),x,910); x+=70; } window.klar=1;</script>`;
(async () => { const srv = http.createServer((q, s) => { if (q.url === '/') { s.writeHead(200, { 'content-type': 'text/html' }); return s.end(HTML); } fs.readFile(path.join(ROT, q.url), (e, b) => { s.writeHead(e ? 404 : 200, { 'content-type': 'text/javascript; charset=utf-8' }); s.end(b || ''); }); }); await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const b = await PW.chromium.launch({ channel: 'msedge', args: ['--disable-gpu'] }), p = await b.newPage({ viewport: { width: 1500, height: 1150 } }); p.on('pageerror', (e) => console.log('FEL', e.message)); await p.goto(`http://127.0.0.1:${srv.address().port}/`);
  await p.waitForFunction('window.klar', null, { timeout: 15000 }).catch(() => console.log('inte klar')); fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true }); await p.screenshot({ path: path.join(__dirname, 'out', 'fjallark.png') }); process.exit(0); })();
