// En bild av en sida i repot: node tools/ta.cjs tools/figurark.html ut.png 1400 760
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const [sida, ut, w, h] = process.argv.slice(2), ROT = path.resolve(__dirname, '..'); setTimeout(() => process.exit(2), 40000);
http.createServer((q, s) => { const f = path.join(ROT, q.url.split('?')[0]); if(!fs.existsSync(f)){ s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' }[path.extname(f)] || '' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async function(){
  const b = await chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('pageerror', e => console.log('FEL', e.stack)); p.on('console', m => console.log(m.text()));
  await p.goto(`http://127.0.0.1:${this.address().port}/${sida}`); await p.waitForFunction(() => window.klar, null, { timeout: 15000 }).catch(() => console.log('inte klar')); await p.screenshot({ path: ut }); process.exit(0); });
