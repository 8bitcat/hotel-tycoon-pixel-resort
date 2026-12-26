// Skärmbilder till App Store ur det riktiga spelet (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.cjs [en|sv|de…|alla]   → app/store/skarmbilder/<spelspråk>/iphone69-N.png (1320×2868)
//   node tools/storebilder.cjs iap                → app/store/iap/granskning.jpg (butiken med köpen, 1206×2622)
// Bara 6,9" behövs: Apple skalar ner till 6,5" (UIDeviceFamily [1], ingen iPad).
// Bilderna: 1 hotellet fullt med gäster, 2 byggmenyn, 3 personalen, 4 dagens gåva, 5 välkommen tillbaka med intjäningen.
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.resolve(__dirname, '..'), SPEL = path.join(ROT, 'spel');
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const PPO = process.argv[2] === 'ppo'; if (PPO) process.argv.splice(2, 1);   // ppo [språk|alla] → app/store/ppo/<spelspråk>/ (varianten i App Store-testet)
const IAP = process.argv[2] === 'iap';
const SPRAK = IAP ? ['en'] : process.argv[2] === 'alla' ? ALLA : process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const VP = IAP ? { w: 402, h: 874 } : { w: 440, h: 956 };   // × 3 = 1206×2622 / 1320×2868
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 1200000);

// en spelare som kommit långt: fyra stjärnor, nästan alla rum på olika nivåer, restaurang, pool och spa, personal
function spar() {
  const nu = Date.now(), d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const rum = {}; for (const [id, n] of Object.entries({ 101: 4, 102: 4, 201: 3, 202: 4, 203: 3, 301: 3, 302: 2, 401: 4, 402: 3, 501: 2, 502: 1 })) rum[id] = { niva: n };
  return { v: 1, mynt: 48250, dia: 85, stj: 4, rum, anl: { restaurang: { klar: true }, pool: { klar: true }, spa: { klar: true } },
    pers: { rec: 3, stad: 3, stadfart: 2, kock: 2, bo: 1 }, gaster: 412, nojda: 380, ager: {}, tema: {},
    guide: { steg: 9, klar: true }, dag: { senast: idag, index: 4, svit: 5, tagen: idag }, vip: { dag: idag }, sist: nu,
    takt: 0, sessioner: 30, erbj: { start: nu - 4e8, sedd: true }, turbo: 0, skapad: nu - 9 * 864e5, dagar: [idag], forsta: {}, tx: [],
    notisFragad: true, vipKlar: 3, gIdag: { d: idag, n: 46 } };
}

// varianten: fem stjärnor, alla rum byggda och takterrassen klar
function sparFull() {
  const s = spar(), rum = {}; for (const [i, id] of ['101', '102', '201', '202', '203', '301', '302', '401', '402', '501', '502', '503'].entries()) rum[id] = { niva: [4, 3, 4, 4, 3, 2, 4, 4, 3, 4, 3, 4][i], plus: 6 };
  const bok = {}; for (const v of ['besok', 'hav', 'fint', 'mat', 'pool', 'spa']) { bok['familj:' + v] = 1; if (v !== 'spa') bok['affar:' + v] = 1; } for (const v of ['besok', 'hav', 'mat']) bok['ryggsack:' + v] = 1; bok['film:besok'] = 1; for (const i of [0, 1, 2, 3, 4, 5, 6, 8]) bok['vip:' + i] = 1;
  return { ...s, v: 2, stj: 5, mynt: 1284500, dia: 145, gaster: 2610, nojda: 1480, rum, tema: { 401: 'strand', 402: 'disco' }, ager: { lyxsvit: true }, anl: { restaurang: { klar: true, niva: 2 }, pool: { klar: true, niva: 2 }, spa: { klar: true, niva: 1 }, takterrass: { klar: true, niva: 1 } }, pers: { rec: 4, stad: 3, stadfart: 4, kock: 3, bo: 1 }, bok, bokTagen: { familj: 1 }, tips: { stad: 1, rec: 1, onskan: 1 }, erbj: { valkomst: 1, lyx: 1, fem: 1 }, festTagen: s.dag.tagen, takt: 24000 };
}

const srv = http.createServer((q, s) => { const f = path.join(SPEL, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(SPEL) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const port = srv.address().port, fel = [];
  const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11'] });
  const ett = async (lang) => {
    const pg = await br.newPage({ viewport: { width: VP.w, height: VP.h }, deviceScaleFactor: 3 });
    pg.on('pageerror', (e) => fel.push(`${lang}: ${e.message}`));
    await pg.route(/stats\.8bitcat\.io|appar\.8bitcat\.io|hotel\.8bitcat\.io|github\.io/, (r) => r.fulfill({ status: 503, body: '' }));
    // bilderna ligger ute i månader: ingen julgran, även när de tas i december
    await pg.route(/\/js\/spel\.js/, (r) => { const k = fs.readFileSync(path.join(SPEL, 'js', 'spel.js'), 'utf8'), u = k.replace('new Date().getMonth() === 11', 'false'); if (u === k) fel.push('julvillkoret hittades inte'); return r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: u }); });
    await pg.addInitScript((s) => { if (!sessionStorage.getItem('lagd')) { localStorage.clear(); localStorage.setItem('pixelresort.spar', JSON.stringify(s)); sessionStorage.setItem('lagd', '1'); } }, PPO ? sparFull() : spar());
    await pg.goto(`http://127.0.0.1:${port}/index.html?lang=${lang}&notch=1${IAP ? '&testkop=1' : ''}${PPO ? '&timme=13' : ''}`);
    await pg.waitForFunction(() => window.SPEL, null, { timeout: 60000 });
    const ev = (f, a) => pg.evaluate(f, a);
    const stang = () => ev(() => { window.SPEL.T.modal = null; window.SPEL.T.mdata = null; });
    const tryck = async (re) => { const k = (await ev(() => window.SPEL.kn())).find((k) => re.test(k.id || '')); if (!k) { fel.push(`${lang}: ingen tryckyta ${re}`); return; } await pg.mouse.click(k.x + k.w / 2, k.y + k.h / 2); await pg.waitForTimeout(600); };
    await pg.waitForTimeout(1500); await stang(); await pg.waitForTimeout(400);
    if (IAP) {
      const mapp = path.join(ROT, 'app', 'store', 'iap'); fs.mkdirSync(mapp, { recursive: true });
      await tryck(/^navbutik$/); await pg.waitForTimeout(500);
      await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
      console.log('✓ app/store/iap/granskning.jpg'); await pg.close(); return;
    }
    const mapp = path.join(ROT, 'app', 'store', PPO ? 'ppo' : 'skarmbilder', lang); fs.mkdirSync(mapp, { recursive: true });
    for (const f of fs.readdirSync(mapp)) if (f.startsWith('iphone69-')) fs.unlinkSync(path.join(mapp, f));
    let n = 0; const bild = async (vanta) => { await pg.waitForTimeout(vanta); n++; await pg.screenshot({ path: path.join(mapp, `iphone69-${n}.png`) }); };
    if (PPO) {
      const full = async (ms) => { for (let i = 0; i < ms / 400; i++) { await ev(() => { const T = window.SPEL.T; if (T.buss.lage === 'borta' && T.ko.length < 5) T.nastaBuss = 0; T.modal = null; T.toast = null; T.cam = 0; T.tips = null; }); await pg.waitForTimeout(400); } };
      await ev(() => { Date.prototype.getDay = () => 2; }); await full(26000); await bild(50);                                   // 1 fullt hotell, kö och mynt
      await ev(() => { Date.prototype.getDay = () => 6; Date.prototype.getHours = () => 19; history.replaceState(0, '', location.href); window.SPEL.T.skymning = 1; }); await full(12000); await bild(50);   // 2 strandfesten
      await ev(() => { window.SPEL.T.modal = 'gava'; window.SPEL.T.gflik = 'bok'; window.SPEL.T.mscroll = 0; }); await bild(600); await stang();   // 3 Gästboken
      await pg.waitForTimeout(150); await tryck(/^navpersonal$/); await bild(300); await stang();                                 // 4 personalen
      await ev(() => { window.SPEL.T.modal = 'valkommen'; window.SPEL.T.mdata = { borta: 30600, fick: 184000, miste: 0, tak: 28800 }; }); await bild(600);   // 5 välkommen tillbaka
      console.log(`✓ ppo ${lang}: ${n} bilder`); await pg.close(); return;
    }
    // låt hotellet gå en stund så att bussen kommer, kön fylls och rummen får gäster
    await pg.waitForTimeout(14000); await stang();
    await bild(200);                                                          // 1 hotellet med gäster
    await stang(); await pg.waitForTimeout(150); await tryck(/^navbygg$/); await bild(300); await stang(); await pg.waitForTimeout(300);        // 2 byggmenyn
    await stang(); await pg.waitForTimeout(150); await tryck(/^navpersonal$/); await bild(300); await stang(); await pg.waitForTimeout(300);    // 3 personalen
    await ev(() => { window.SPEL.T.modal = 'gava'; window.SPEL.T.mscroll = 0; }); await bild(500); await stang();   // 4 dagens gåva
    await ev(() => { window.SPEL.T.modal = 'valkommen'; window.SPEL.T.mdata = { borta: 30600, fick: 18400, miste: 0, tak: 28800 }; }); await bild(600);   // 5 välkommen tillbaka
    console.log(`✓ ${lang}: ${n} bilder`);
    await pg.close();
  };
  // fem språk åt gången, så att alla 15 tar ungefär en minut
  const kvar = [...SPRAK]; await Promise.all(Array.from({ length: 5 }, async () => { while (kvar.length) { const l = kvar.shift(); await ett(l).catch((e) => fel.push(`${l}: ${e.message}`)); } }));
  await Promise.race([br.close(), new Promise((r) => setTimeout(r, 3000))]);
  if (fel.length) { console.log('FEL:\n' + [...new Set(fel)].join('\n')); process.exit(1); }
  process.exit(0);
});
