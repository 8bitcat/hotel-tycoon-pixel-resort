// Bilder till App Store Connect ur spelets egen grafik (bara heltalsförstoring, ingen utjämning):   node tools/ascbilder.cjs
//   app/store/gamecenter/<id>.png  prestationerna 1024×1024 · app/store/promo/<köp>.png  framhävda köp 1024×1024 · app/store/event/fest/{kort,sida}.jpg
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.resolve(__dirname, '..'), SPEL = path.join(ROT, 'spel'); setTimeout(() => process.exit(2), 90000).unref();
const srv = http.createServer((q, s) => { const f = path.join(SPEL, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.ttf': 'font/ttf' }[path.extname(f)] || 'application/octet-stream' }); s.end(b); }); }).listen(0, '127.0.0.1', async () => {
  const br = await chromium.launch({ channel: 'msedge' }), p = await br.newPage({ viewport: { width: 440, height: 956 } }); p.on('pageerror', (e) => { console.log('FEL', e.message); process.exitCode = 1; });
  await p.route((u) => u.hostname !== '127.0.0.1' && u.protocol.startsWith('http'), (r) => r.fulfill({ status: 503, body: '' })); await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?lang=en`); await p.waitForFunction(() => window.SPEL);
  const ut = await p.evaluate(async () => {
    const G = await import('./js/grafik.js'), FIG = await import('./js/gast.js'), ut = {};
    const duk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
    const slump = (n0) => { let n = (n0 + 1) * 7919 % 2147483647; for (let i = 0; i < 4; i++) n = n * 16807 % 2147483647; return () => { n = (n * 16807 + 11) % 2147483647; return n / 2147483647; }; };
    const gast = (typ, n, fest, anim = 'idle', dir = 0) => { const [c, g] = duk(80, 100), l = FIG.gast(typ, false, slump(n)); FIG.rita(g, fest ? FIG.fest(l, slump(n + 1)) : l, anim, dir, 0, 40, 94); return c; };   // figurerna ritas ×2
    const mitt = (g, c, x, y, s) => g.drawImage(c, Math.round(x - c.width * s / 2), Math.round(y - c.height * s / 2), c.width * s, c.height * s);
    // rutan bakom: strandhimmel i band, sol, hav och sand, i 8 punkters pixlar
    const botten = (g, n) => { const R = [['#58b4d8', '#70c4e0', '#92d6e6', '#bce4e2'], ['#f6cc50', '#fad878', '#fce4a0', '#fff0c8'], ['#5cc0b4', '#74ccc0', '#9ee0d4', '#c8f0e4'], ['#f08a5c', '#f8a074', '#ffbe8c', '#ffd6a4'], ['#8a6cc0', '#a484d0', '#c0a0e0', '#e0c8f0']][n % 5];
      g.fillStyle = R[0]; g.fillRect(0, 0, 1024, 1024); R.forEach((f, i) => { g.fillStyle = f; for (let y = -64; y <= 64; y++) { const r = [64, 52, 42, 32][i]; if (Math.abs(y) > r) continue; const b = Math.floor(Math.sqrt(r * r - y * y)); g.fillRect(512 - b * 8, 512 + y * 8, b * 16, 8); } });
      for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 300 + (i * 97) % 190, q = Math.round((512 + Math.cos(a) * r) / 8) * 8, w = Math.round((512 + Math.sin(a) * r) / 8) * 8; g.fillStyle = 'rgba(255,248,236,.75)'; g.fillRect(q - 8, w, 24, 8); g.fillRect(q, w - 8, 8, 24); } };
    const ik = (n) => G.ikon(n), M = {
      gast1: (g) => mitt(g, gast('ryggsack', 5), 512, 500, 9), gast100: (g) => { mitt(g, gast('familj', 9), 330, 520, 7); mitt(g, gast('familj', 21), 694, 520, 7); }, gast1000: (g) => { mitt(g, G.buss(0), 512, 540, 13); },
      gast5000: (g) => { mitt(g, gast('affar', 4), 290, 470, 6); mitt(g, gast('film', 8), 734, 470, 6); mitt(g, gast('kung', 3), 512, 560, 7); },
      stj3: (g) => { mitt(g, ik('stjarna'), 280, 600, 22); mitt(g, ik('stjarna'), 744, 600, 22); mitt(g, ik('stjarna'), 512, 430, 26); }, stj5: (g) => { [[230, 640], [794, 640], [320, 390], [704, 390]].forEach(([x, y]) => mitt(g, ik('stjarna'), x, y, 17)); mitt(g, ik('stjarna'), 512, 540, 28); },
      rum: (g) => { mitt(g, G.rumVagg(4, null, true, 0), 512, 500, 16); const s = G.sang(4, null, 0, 0); g.drawImage(s, 512 - 21 * 16, 500 + 19 * 16 - s.height * 16, s.width * 16, s.height * 16); }, lyx: (g) => mitt(g, ik('lyx'), 512, 520, 42),
      pool: (g) => mitt(g, G.poolhall(0), 512, 512, 16), vip: (g) => { mitt(g, gast('film', 12), 512, 560, 9); mitt(g, ik('kronor'), 512, 170, 14); }, bok: (g) => { [[290, 420, 0], [734, 420, 1], [512, 620, 2]].forEach(([x, y, f], i) => { mitt(g, G.frimarke(f), x, y, 14); mitt(g, ik(['hav', 'pool', 'mat'][i]), x, y, 12); }); },
      onskan: (g) => mitt(g, ik('hjarta'), 512, 520, 42) };
    const spara = (c, typ = 'image/png') => c.toDataURL(typ, 0.93);
    Object.entries(M).forEach(([k, f], i) => { const [c, g] = duk(1024, 1024); botten(g, i); f(g); ut['gamecenter/' + k + '.png'] = spara(c); });
    const KOP = { valkomst: (g) => { mitt(g, gast('ryggsack', 0), -900, 0, 1); const [c, q] = duk(80, 100); FIG.rita(q, FIG.PERSONAL.bo, 'wave', 0, 0, 40, 94); mitt(g, c, 390, 520, 8); mitt(g, ik('vaska'), 740, 640, 22); mitt(g, ik('mynt'), 700, 330, 14); mitt(g, ik('diamant'), 890, 420, 10); },
      guldnyckel: (g) => { mitt(g, ik('nyckel'), 512, 500, 40); mitt(g, ik('mynt'), 230, 780, 13); mitt(g, ik('mynt'), 800, 780, 13); }, femstjarne: (g) => { [[180, 330], [345, 235], [512, 200], [679, 235], [844, 330]].forEach(([x, y]) => mitt(g, ik('stjarna'), x, y, 11)); mitt(g, ik('nyckel'), 290, 640, 19); mitt(g, ik('kista'), 734, 640, 21); const [c, q] = duk(80, 100); FIG.rita(q, FIG.PERSONAL.rec, 'wave', 0, 0, 40, 94); mitt(g, c, 512, 620, 6); } };
    Object.entries(KOP).forEach(([k, f], i) => { const [c, g] = duk(1024, 1024); botten(g, [2, 1, 4][i]); f(g); ut['promo/' + k + '.png'] = spara(c); });
    // händelsen: strandfesten i skymningen, ritad i bildpunkter och förstorad 6 gånger
    const fest = (w, h, z) => { const B = Math.ceil(w / z), H = Math.ceil(h / z), [c, g] = duk(B, H), mark = Math.round(H * (h > w ? 0.62 : 0.84)), rit = (x, X, Y) => g.drawImage(x, Math.round(X), Math.round(Y));
      const him = ['#3c4a8c', '#5a5aa0', '#8464a8', '#b8709c', '#e88484', '#ffa878', '#ffc890']; him.forEach((f, i) => { g.fillStyle = f; g.fillRect(0, Math.floor(i * (mark - 16) / him.length), B, H); });
      const R = slump(77); for (let i = 0; i < 46; i++) { g.fillStyle = i % 4 ? '#e8e4ff' : '#fff4b8'; g.fillRect(Math.floor(R() * B), Math.floor(R() * mark * 0.45), 1, 1); }
      g.fillStyle = '#ffe070'; for (let y = -13; y <= 0; y++) { const b = Math.floor(Math.sqrt(169 - y * y)); g.fillRect(Math.round(B * 0.5) - b, mark - 17 + y, b * 2, 1); }
      g.fillStyle = '#2a7a9a'; g.fillRect(0, mark - 17, B, 20); for (let i = 0; i < 60; i++) { g.fillStyle = i % 3 ? '#5cb8d0' : '#ffd890'; g.fillRect((i * 37) % B, mark - 16 + (i * 5) % 14, 3 + i % 4, 1); }
      g.fillStyle = '#e8b87c'; g.fillRect(0, mark, B, H); g.fillStyle = '#f8d49c'; g.fillRect(0, mark, B, 2); for (let i = 0; i < 160; i++) { g.fillStyle = i % 2 ? '#d49c64' : '#f8d49c'; g.fillRect((i * 53) % B, mark + 4 + (i * 29) % Math.max(4, H - mark - 4), 2, 1); }
      rit(G.palm(0), -4, mark - 44); rit(G.palm(1), B - 32, mark - 44); if (h < w) { rit(G.palm(1), 34, mark - 47); rit(G.palm(0), B - 72, mark - 47); }
      const n = h > w ? 4 : 2; for (let i = 0; i < n; i++) rit(G.girlang(B, i, 9), 0, (h > w ? mark * 0.36 : 8) + i * (h > w ? 22 : 24));
      const T = ['familj', 'film', 'ryggsack', 'kung', 'affar', 'familj', 'film', 'ryggsack', 'familj'], antal = h > w ? 5 : 9, [f, q] = duk(B * 2, H * 2);
      for (const [rad, dy, sk] of h > w ? [[0, 22, 0], [1, 54, 14]] : [[0, 12, 0]]) for (let i = 0; i < antal; i++) FIG.rita(q, FIG.fest(FIG.gast(T[(i + rad * 3) % 9], false, slump(i * 13 + 5 + rad * 71)), slump(i + 3 + rad)), i % 2 ? 'wave' : 'walk', i % 3 === 0 ? 3 : i % 3 === 1 ? 0 : 2, i, Math.round((B * (i + 1) / (antal + 1) + (rad ? sk - 7 : 0))) * 2, (mark + dy) * 2);
      rit(G.balbord(), B / 2 - 15, mark - (h > w ? 14 : 20)); rit(G.fackla(0), h > w ? 14 : 78, mark - 26); rit(G.fackla(1), B - (h > w ? 25 : 90), mark - 26);
      const [d, e] = duk(B, H); e.drawImage(f, 0, 0, B, H); g.drawImage(d, 0, 0); for (let i = 0; i < 9; i++) rit(G.not(i), B * (0.12 + i * 0.095), mark - 52 - (i * 17) % 20); for (let i = 0; i < 50; i++) rit(G.konfetti(i), R() * B, R() * mark);
      const [S, s] = duk(w, h); s.drawImage(c, 0, 0, B * z, H * z); return S; };
    ut['event/fest/kort.jpg'] = spara(fest(1920, 1080, 8), 'image/jpeg'); ut['event/fest/sida.jpg'] = spara(fest(1080, 1920, 8), 'image/jpeg'); return ut;
  });
  for (const [f, u] of Object.entries(ut)) { const x = path.join(ROT, 'app', 'store', f); fs.mkdirSync(path.dirname(x), { recursive: true }); fs.writeFileSync(x, Buffer.from(u.split(',')[1], 'base64')); }
  // Game Center-koden mot ett låtsastillägg
  const gc = await p.evaluate(async () => { const l = []; window.__gcTest = { login: async () => ({ authenticated: true }), reportAchievement: async (o) => { l.push(o.achievementId.split('.').pop() + ':' + o.percent); return { ok: true }; }, submitScore: async (o) => { l.push(o.leaderboardId.split('.').pop() + '=' + o.value); return { ok: true }; }, show: async () => ({ shown: true }) };
    const GC = await import('./js/gamecenter.js'), lage = { gaster: 250, stj: 4, rum: 9, niva: 4, pool: true, vip: 2, sida: 6, nojda: 100, vecka: 40, stjarnor: 4 }; await GC.synka(lage); const a = l.length; await GC.synka(lage); return { l, igen: l.length - a, finns: GC.finns(), visa: await GC.visa(), v: GC.vecka(Date.UTC(2026, 11, 27, 23)), lage: JSON.stringify(SPEL.gcLage()) }; });
  console.log(Object.keys(ut).length, 'bilder', JSON.stringify(gc)); process.exit();
});
