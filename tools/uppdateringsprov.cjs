// Kör en byggd version av spelet (git-ref) med låtsad iPhone-brygga och låtsat släpp, och visar vad självuppdateringen gör.
//   node tools/uppdateringsprov.cjs f587361     (bygge 1). Inget skickas ut: alla adresser besvaras här.
const http = require('http'), path = require('path'); const { execFileSync } = require('child_process');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const REF = process.argv[2] || 'HEAD', ROT = path.resolve(__dirname, '..');
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.ttf': 'font/ttf' };
setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 50000);
const srv = http.createServer((q, s) => { const f = q.url.split('?')[0].slice(1) || 'index.html'; let d; try { d = execFileSync('git', ['show', `${REF}:spel/${f}`], { cwd: ROT, maxBuffer: 5e7, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); s.end(d); }).listen(0, '127.0.0.1', async () => {
  const br = await chromium.launch({ channel: 'msedge' }), sha = 'a'.repeat(64); let fel = 0;
  await Promise.all([['1.0.1', true], ['1.0.0', false]].map(async ([v, ska]) => {
    const p = await br.newPage(), hamtat = [];
    await p.route(/^https:/, (r) => { const u = r.request().url(); if (u.includes('version.json')) { hamtat.push(u.split('?')[0]); return r.fulfill({ json: { version: v, title: 'prov', zip: `app-paket/hotell-${v}.zip`, sha256: sha }, headers: { 'access-control-allow-origin': '*' } }); } return r.fulfill({ status: 503, body: '' }); });
    await p.addInitScript(() => { window.anrop = []; const U = {}; for (const n of ['notifyAppReady', 'list', 'download', 'next']) U[n] = async (a) => { window.anrop.push([n, a]); return n === 'list' ? { bundles: [] } : { id: 'p1' }; };
      const tom = new Proxy({}, { get: (_, n) => n === 'then' ? undefined : async () => ({}) });
      window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: new Proxy({ CapacitorUpdater: U }, { get: (o, n) => o[n] || tom }) }; });
    await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await p.waitForTimeout(6000);
    const a = await p.evaluate(() => window.anrop), d = a.find((x) => x[0] === 'download')?.[1];
    const ok = a.some((x) => x[0] === 'notifyAppReady') && hamtat.length > 0 && (ska ? d?.url.endsWith(`/app-paket/hotell-${v}.zip`) && d.checksum === sha && a.some((x) => x[0] === 'next' && x[1].id === 'p1') : !d);
    if (!ok) fel = 1; console.log(ok ? '✓' : 'FEL', `${REF}, version.json säger ${v}:`, hamtat[0], a.map((x) => x[0]).join(' → '), d?.url || '(hämtar inget)');
  }));
  process.exit(fel);
});
