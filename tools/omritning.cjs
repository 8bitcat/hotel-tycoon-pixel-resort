// Före- och efter-bilder till omritningen: node tools/omritning.cjs fore|efter [grupp]
// SPRAK=de MATT=430x932 ger provbilder i tools/out/prov i stället.
// Fyra sidor körs samtidigt med en egen klocka (100 ms per bildruta) och ett frö i Math.random, så att scenerna blir lika.
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.resolve(__dirname, '..'), SPEL = path.join(ROT, 'spel'), SPRAK = process.env.SPRAK || 'sv', [BR, HO] = (process.env.MATT || '390x844').split('x').map(Number), PROV = process.env.SPRAK || process.env.MATT, UT = path.join(__dirname, 'out', PROV ? 'prov' : 'omritning');
const LAGE = process.argv[2] || 'efter', BARA = process.argv[3];
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.ttf': 'font/ttf' };
setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 70000);
const T0 = Date.now();
const NU = new Date('2026-12-22T14:00:00').getTime();
const bas = (o) => Object.assign({ v: 1, mynt: 48250, dia: 85, stj: 4, rum: {}, anl: {}, pers: { rec: 0, stad: 0, stadfart: 0, kock: 0, bo: 0 }, gaster: 412, nojda: 380, ager: {}, tema: {}, guide: { steg: 9, klar: true },
  dag: { senast: '2026-12-22', index: 4, svit: 5, tagen: '2026-12-22' }, vip: { dag: '2026-12-22' }, sist: NU, takt: 0, sessioner: 30, erbj: { start: NU - 4e8, sedd: true }, turbo: 0, skapad: NU - 7e8, dagar: ['2026-12-22'], forsta: {}, tx: [], notisFragad: true, vipKlar: 3, gIdag: { d: '2026-12-22', n: 46 } }, o);
const rum = (o) => Object.fromEntries(Object.entries(o).map(([k, n]) => [k, { niva: n }]));
const klar = { klar: true };
const SPAR = {
  ny: null,
  tidigt: bas({ stj: 2, mynt: 640, rum: rum({ 101: 1, 102: 2, 201: 1, 202: 2, 203: 1 }), anl: { restaurang: { klar: false, start: NU, slut: NU + 9e5 } } }),
  fyra: bas({ rum: rum({ 101: 1, 102: 2, 201: 3, 202: 4, 203: 4, 301: 3, 302: 2, 401: 4, 402: 3 }), anl: { restaurang: klar, pool: klar, spa: klar }, pers: { rec: 3, stad: 2, stadfart: 1, kock: 1, bo: 1 } }),
  fem: bas({ stj: 5, rum: rum({ 101: 4, 102: 4, 201: 3, 202: 4, 203: 3, 301: 4, 302: 4, 401: 4, 402: 3, 501: 4, 502: 2 }), tema: { 401: 'strand', 501: 'disco' }, ager: { lyxsvit: true }, anl: { restaurang: klar, pool: klar, spa: klar, takterrass: klar }, pers: { rec: 3, stad: 3, stadfart: 2, kock: 2, bo: 1 } }),
};
const srv = http.createServer((q, s) => { const f = path.join(SPEL, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(SPEL) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  fs.mkdirSync(UT, { recursive: true }); const fel = []; let antal = 0;
  const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11'] });
  const sida = async (spar) => {
    const p = await br.newPage({ viewport: { width: BR, height: HO }, deviceScaleFactor: 2 });
    p.on('pageerror', e => fel.push(spar + ': ' + (e.stack || e)));
    await p.route(/8bitcat\.io|github\.io|mzstatic/, r => r.fulfill({ status: 503, body: '' }));
    await p.addInitScript(([s, NU]) => { let n = 7, tid = 0, kvar = null;
      Date.now = () => NU + tid; performance.now = () => tid; window.requestAnimationFrame = (f) => { kvar = f; return 1; };
      window.__ga = (ms) => { for(const slut = tid + ms; tid < slut;){ tid += Math.min(100, slut - tid); const f = kvar; kvar = null; f && f(tid); } };
      Math.random = () => { n |= 0; n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
      localStorage.clear(); if(s) localStorage.setItem('pixelresort.spar', JSON.stringify(s)); }, [SPAR[spar], NU]);
    await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?lang=${SPRAK}&testkop=1&notch=1`);
    await p.waitForFunction(() => window.SPEL, null, { timeout: 20000, polling: 50 }); await p.evaluate(() => document.fonts.ready);
    const ga = (ms) => p.evaluate((ms) => window.__ga(ms), ms);
    const bild = async (namn, clip) => { await ga(100); await p.screenshot({ path: path.join(UT, `${namn}-${PROV ? SPRAK + BR : LAGE}.png`), clip }); antal++; };
    const ruta = async (m, d, namn) => { await p.evaluate(([m, d]) => { SPEL.T.modal = m; SPEL.T.mdata = d; SPEL.T.mscroll = 0; SPEL.T.toast = null; }, [m, d || null]); await bild(namn || 'ruta-' + m); };
    const stang = () => p.evaluate(() => { SPEL.T.modal = null; SPEL.T.mdata = null; SPEL.T.toast = null; });
    return { p, bild, ruta, stang, ga, cam: (c) => p.evaluate((c) => { SPEL.T.cam = c; }, c) };
  };
  const NEDRE = { x: 0, y: 440, width: 390, height: 270 }, MITT = { x: 0, y: 260, width: 390, height: 270 };
  const G = {
    async ny(){ const s = await sida('ny'); await s.ga(500); await s.bild('guiden-start');
      await s.p.evaluate(() => { SPEL.S().guide.steg = 1; }); await s.ga(6000); await s.bild('guiden-gast'); },
    async tidigt(){ const s = await sida('tidigt'); await s.ga(9000); await s.stang(); await s.bild('hotell-2'); await s.bild('lobbyn-2', NEDRE);
      await s.p.evaluate(() => { for(const id of ['101', '202']){ Object.assign(SPEL.rumLage(id), { lage: 'smutsig', t0: SPEL.T.t }); } }); await s.bild('stokigt', MITT); },
    async fyra(){ const s = await sida('fyra'); await s.ga(13000); await s.stang(); await s.bild('hotell-4'); await s.bild('lobbyn-4', NEDRE);
      await s.p.evaluate(() => { for(const id of ['101', '102', '201', '202', '203', '301', '302']) Object.assign(SPEL.rumLage(id), { lage: 'ledig' }); }); await s.bild('rummen', MITT);
      await s.cam(999); await s.bild('hotell-4-uppe'); },
    async hiss(){ if(LAGE === 'fore') return; const s = await sida('fyra'); await s.p.evaluate(() => { for(let i = 0; i < 400; i++){ window.__ga(100); if(SPEL.T.gaster.some(q => q.lage === 'tillrum' && q.gar && q.dir < 2 && q.y < -60)) break; } }); await s.stang(); await s.bild('hissen', NEDRE); },
    async fem(){ const s = await sida('fem'); await s.ga(12000); await s.stang(); await s.cam(999); await s.bild('hotell-5'); await s.bild('taket', { x: 0, y: 90, width: 390, height: 270 }); },
    async rutor1(){ const s = await sida('tidigt'); await s.ga(300);
      for(const m of ['bygg', 'personal', 'guiden', 'meny', 'fler', 'kompisar', 'sprak']) await s.ruta(m);
      await s.ruta('anl', { id: 'restaurang' }); await s.ruta('kopRum', { id: '103' }); await s.ruta('notis'); },
    async rutor2(){ const s = await sida('fem'); await s.ga(300);
      await s.ruta('butik'); await s.p.evaluate(() => { SPEL.T.mflik = 'dia'; }); await s.ruta('butik', null, 'ruta-diamanter');
      await s.ruta('valkommen', { borta: 36000, fick: 4200, miste: 1300, tak: 28800 }); await s.ruta('rum', { id: '401' });
      await s.ruta('erbj', { k: 'valkomst' }); await s.ruta('stjarna', { vaning: 5, nyAnl: null, nyTyp: null }); await s.ruta('belon', { ikon: 'gava', titel: 'Dag 5: gåvan hämtad!', text: '+500 mynt' });
      await s.p.evaluate(() => { SPEL.S().dag.tagen = ''; }); await s.ruta('gava'); },
  };
  await Promise.all(Object.entries(G).filter(([k]) => !BARA || k.startsWith(BARA)).map(([k, f]) => f().then(() => console.log(k, Date.now() - T0)).catch(e => fel.push(k + ': ' + e.message))));
  const t1 = Date.now(); await Promise.race([br.close(), new Promise(r => setTimeout(r, 3000))]); console.log('bilder', t1 - T0, 'ms, stängning', Date.now() - t1, 'ms');
  console.log(LAGE, antal, 'bilder'); if(fel.length){ console.log([...new Set(fel)].join('\n')); process.exit(1); } process.exit(0);
});
