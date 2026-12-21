// Spelar igenom spelet som en ny spelare i iPhone-storlek och tar bilder av alla skärmar: node spel/testa.cjs [--lang de]
// Bilderna hamnar i spel/bilder/ (git ignorerar dem). Skriver ut läget efter varje steg och alla fel i konsolen.
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = __dirname, UT = path.join(ROT, 'bilder');
const LANG = (process.argv.find((a, i) => process.argv[i - 1] === '--lang')) || 'sv';
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4' };
setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 300000);
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const port = srv.address().port; fs.mkdirSync(UT, { recursive: true });
  for(const f of fs.readdirSync(UT)) if(f.startsWith(LANG + '-')) fs.unlinkSync(path.join(UT, f));
  const b = await chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 }), fel = [];
  p.on('pageerror', e => fel.push(String(e))); p.on('console', m => { if(m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) fel.push(m.text()); });
  await p.goto(`http://127.0.0.1:${port}/index.html?lang=${LANG}&testkop=1&testnotis=1`);
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.SPEL, null, { timeout: 60000 });
  const box = await p.locator('#spel').boundingBox();
  const tap = async (x, y, vant = 120) => { await p.mouse.click(box.x + x * box.width / 234, box.y + y * box.height / 506); await p.waitForTimeout(vant); };
  let n = 0; const bild = async (namn) => { n++; await p.locator('#spel').screenshot({ path: path.join(UT, LANG + '-' + String(n).padStart(2, '0') + '-' + namn + '.png') }); };
  const cell = (k, r) => [9 + k * 24 + 12, 186 + r * 24 + 12];
  const verktyg = i => [4 + i * 57 + 27, 451];
  const nav = (i, n) => { const w = Math.floor(226 / n); return [4 + i * w + w / 2, 484]; };
  const S = () => p.evaluate(() => { const s = window.SPEL.S(), T = window.SPEL.T; return { steg: s.guide.steg, klar: s.guide.klar, mynt: s.mynt, spadar: s.spadar, vaska: s.vaska.length, nya: s.nya.length,
    ben: Object.fromEntries(Object.entries(s.museum.delar).map(([k, v]) => [k, Object.keys(v).length])), kassa: Math.floor(s.museum.kassa), hacka: s.hacka.hall, vy: s.vy, plats: s.platsId, modal: T.modal }; });
  await p.waitForTimeout(600); await bild('start');
  await tap(...cell(5, 5)); console.log('tryck utanför under guiden:', (await S()).steg === 0 ? 'ignorerat ✓' : 'FEL');
  await tap(...verktyg(2)); await bild('guide-2');
  for(const k of [2, 3, 4]) await tap(...cell(k, 2)); await p.waitForTimeout(400); await bild('guide-3');
  await tap(...verktyg(1)); await bild('guide-4');
  for(const k of [2, 3, 4]) for(let i = 0; i < 2; i++) await tap(...cell(k, 2)); await p.waitForTimeout(500); await bild('kaken-framme');
  await tap(...cell(3, 2)); await p.waitForTimeout(700);
  console.log('efter käken:', await S());
  const fynd = [[1, 4], [2, 4], [5, 4], [6, 4], [7, 4], [4, 6], [5, 6]];
  await tap(...verktyg(2)); for(const c of fynd) await tap(...cell(...c));
  await tap(...verktyg(1)); for(const c of fynd) for(let i = 0; i < 2; i++) await tap(...cell(...c));
  await p.waitForTimeout(400); await bild('tre-ben-framme');
  await tap(...verktyg(2)); await tap(...cell(5, 1), 200); await bild('klonk');
  await tap(...verktyg(0)); await tap(...cell(5, 1), 200);
  for(const c of [[1, 4], [5, 4], [4, 6]]) await tap(...cell(...c), 300);
  await p.waitForTimeout(500); console.log('i fält:', await S()); await bild('guide-5-hem');
  await tap(...nav(0, 3)); await p.waitForTimeout(600); await bild('museum-guide-6');
  await tap(60, 451); await p.waitForTimeout(5200); await bild('pusslat');
  console.log('i museet:', await S());
  // fyll kassan och töm den
  await p.evaluate(() => { window.SPEL.S().museum.kassa = 60; window.SPEL.T.tips = null; }); await p.waitForTimeout(300);
  let s = await S(); if(s.modal) { console.log('ruta i museet:', s.modal); await bild('ruta-' + s.modal); await p.evaluate(() => { window.SPEL.T.modal = null; }); }
  await tap(205, 366, 400); await bild('kassan-tommd'); console.log('efter kassan:', await S());
  // bygg ut
  await tap(...nav(2, 4), 300); await bild('bygg-ut'); await tap(189, 112 + 28, 300); await bild('bygg-kopt'); await tap(205, 88, 200);
  // butiken: verktyg och skatter
  await tap(...nav(3, 4), 300); await bild('butik-verktyg'); await tap(170, 85, 200); await bild('butik-skatter');
  await tap(192, 114 + 21, 400); console.log('efter testköp spadkorg:', await S()); await p.evaluate(() => { window.SPEL.T.modal = null; });
  // kartan
  await tap(...nav(1, 4), 300); await bild('karta');
  await p.evaluate(() => { window.SPEL.T.modal = null; });
  // menyn och fler spel
  await tap(220, 46, 300); await bild('meny'); await tap(117, 90 + 5 * 28 + 10, 400); await bild('fler-spel'); await p.evaluate(() => { window.SPEL.T.modal = null; });
  // T-rex hel → Röda öknen öppnas
  await p.evaluate(() => { const s = window.SPEL.S(); for(const d of ['skalle', 'armar', 'backen', 'svans']) s.nya.push({ typ: 'ben', djur: 'trex', del: d, sprickor: 0 }); s.vy = 'museum'; window.SPEL.T.modal = null; });
  await tap(60, 451); await p.waitForTimeout(4500); await bild('trex-hel'); s = await S(); console.log('trex hel:', s);
  await tap(117, 256, 400); await p.waitForTimeout(400); s = await S(); await bild('ny-plats-' + s.modal);
  await tap(162, 258, 800); await bild('roda-oknen'); console.log('öknen:', await S());
  await p.evaluate(() => { const s = window.SPEL.S(); s.museum.sal = 'trike'; for(const d of ['skalle', 'horn', 'krage', 'hals', 'revben', 'framben', 'bakben', 'svans']) s.museum.delar.trike[d] = { sprickor: 0 }; s.museum.hela.trike = true; s.vy = 'museum'; });
  await p.waitForTimeout(500); await bild('trike-hel');
  await p.evaluate(() => { const s = window.SPEL.S(); s.museum.sal = 'stego'; for(const d of ['skalle', 'plattor', 'hals', 'revben', 'framben', 'bakben', 'svans', 'taggar']) s.museum.delar.stego[d] = { sprickor: 0 }; s.museum.hela.stego = true; window.SPEL.T.modal = null; window.SPEL.T.nyPlats = null; });
  await p.waitForTimeout(500); await bild('stego-hel');
  await p.evaluate(() => { const s = window.SPEL.S(); s.museum.delar.stego = { skalle: {}, hals: {} }; s.museum.hela.stego = false; });
  await p.waitForTimeout(300); await bild('stego-halv');
  await p.evaluate(() => { const s = window.SPEL.S(); s.platsId = 'trask'; s.gravning.trask = null; window.SPEL.T.modal = null; window.SPEL.T.nyPlats = null; });
  await p.evaluate(() => { const s = window.SPEL.S(); s.oppnade.trask = true; });
  await tap(...nav(1, 4), 300); await bild('karta-alla'); await tap(173, 96 + 2 * 52 + 14, 800); await bild('trasket'); console.log('träsket:', await S());
  // slut på spadar
  await p.evaluate(() => { window.SPEL.S().spadar = 0; window.SPEL.S().verktyg = 'spade'; window.SPEL.T.modal = null; }); await tap(...cell(0, 0), 400); await bild('slut-pa-spadar');
  // dagens fynd och erbjudandet
  await p.evaluate(() => { const s = window.SPEL.S(), T = window.SPEL.T; T.modal = 'gava'; T.dagGava = { dag: 3, spadar: 25, mynt: 60 }; s.dag.svit = 3; }); await p.waitForTimeout(200); await bild('dagens-fynd');
  await p.evaluate(() => { window.SPEL.T.modal = 'erbj'; }); await p.waitForTimeout(200); await bild('startpaket');
  await p.evaluate(() => { window.SPEL.T.modal = 'notis'; }); await p.waitForTimeout(200); await bild('notisfragan');
  console.log('fel i konsolen:', fel.length ? fel : 'inga');
  await b.close(); srv.close(); process.exit(fel.length ? 1 : 0);
});
