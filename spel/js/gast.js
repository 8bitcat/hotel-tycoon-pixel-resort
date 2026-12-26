// Hotellets folk: gästerna och personalen, ritade i kod i Drömgården-stilen (1 bildpunkt = 2×2 punkter på skärmen).
// Figuren är ca 27 bildpunkter hög. Varje del läggs som en yta med en ramp [ljus, bas, skugga]; ljuset (uppe till
// vänster) och sel-out-konturen läggs på efteråt, så att det stämmer åt båda hållen.
// Utseende: { hud, kon, har, hf, hatt, htf, topp, tf, byx, bf, extra } · anim: idle, walk, wave, pet, sleep · dir: 0 fram, 1 bak, 2 vänster, 3 höger
const A = window.ARK;
const W = 34, H = 44, FOT = 41, MX = 12;     // MX = huvudets vänsterkant (huvudet är 10 brett), FOT = nedersta raden
export const HUD = [[0xfff0dc, 0xfbd8b8, 0xe4a888], [0xffe6c4, 0xf4c298, 0xd4946a], [0xf0c494, 0xd89e6c, 0xae7046], [0xcc9264, 0xaa7044, 0x7e4c2c], [0x9c6844, 0x7c4c30, 0x583420]];
export const HARF = [[0xffc470, 0xe08a34, 0xac5820], [0xfff0ac, 0xf0c85c, 0xc08c34], [0xb07c50, 0x84522e, 0x5a341c], [0x6e6480, 0x443c58, 0x2a2438], [0xff9a84, 0xd8543e, 0x9a2e30], [0xf8f4ec, 0xd4ccc8, 0xa098a4], [0x9a6a44, 0x6a4028, 0x442818]];
export const TYG = [[0xfffaf0, 0xf0e6d4, 0xc8b8a4], [0xff9a84, 0xe8604c, 0xb83a3c], [0x9ee0d4, 0x3fa7a0, 0x2a7a7a], [0xfff0a0, 0xf6cc50, 0xcc9434], [0xb8d8ff, 0x5a90dc, 0x3a64ac], [0xe0b8f0, 0xa874d0, 0x7448a0], [0xffc4d4, 0xf08cac, 0xc05c84], [0xb4e078, 0x74b048, 0x4c8236],
  [0x7c88b4, 0x4c5684, 0x323a60], [0x786a78, 0x4e4252, 0x342a3a], [0xffcc88, 0xf09a44, 0xc0682a], [0xe8d0a8, 0xc8a47a, 0x987450]];
const SKO = [0xa87048, 0x744628, 0x4c2c1c], VIT = [0xfffaf0, 0xf4ead8, 0xccbca8], GULD = [0xfff0a0, 0xf6d050, 0xc08a2c], HALM = [0xfff4b4, 0xf0d070, 0xc49a44], MORK = 0x2e1c24, ROD = [0xff8a74, 0xd84440, 0x98283a];
const K = (r) => r.slice();                  // en egen kopia av rampen ger en skarv mellan två delar i samma färg

function bygg(L, anim, dir, fi){
  const M = new Array(W * H).fill(null), skugg = new Set();
  const p = (x, y, m) => { x |= 0; y |= 0; if(x >= 0 && y >= 0 && x < W && y < H) M[y * W + x] = m; };
  const r = (x, y, w, h, m) => { for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) p(x + i, y + j, m); };
  const rad = (y, x0, x1, m) => { for(let x = x0; x <= x1; x++) p(x, y, m); };
  const hud = HUD[L.hud], har = HARF[L.hf], tyg = TYG[L.tf], byx = TYG[L.bf], hatt = TYG[L.htf || 0];
  const prof = dir >= 2, bak = dir === 1, gar = anim === 'walk', s = gar ? Math.sin(fi / 8 * Math.PI * 2) : 0;
  const ner = gar ? (Math.abs(s) > 0.8 ? 0 : -1) + 1 : (fi % 6 > 2 ? 1 : 0);          // kroppen guppar en punkt
  const blink = anim === 'sleep' || (!gar && fi % 15 === 9);
  const KL = L.topp === 'klanning' || L.topp === 'glitter' || L.topp === 'forklade' || L.topp === 'mantel';
  const HY = 17 + ner - 1, TY = HY + 10, cx = MX + 5;                                 // huvudets och bålens översta rad
  const lang = !['tee', 'hawaii', 'klanning', 'glitter'].includes(L.topp);             // långärmat
  const arm = { vast: VIT, kockrock: VIT, forklade: tyg, mantel: GULD }[L.topp] || tyg;
  const benY = TY + 8;

  // ---------- baksidan av håret, ryggsäcken och manteln ----------
  const bakre = () => {
    if(L.topp === 'mantel'){ const m = K(ROD); for(let y = TY; y <= FOT - 1; y++){ const e = (y - TY) >> 2; if(prof) r(MX + 1 - e, y, 5 + e, 1, m); else r(MX - 1 - (e >> 1), y, 12 + (e >> 1) * 2, 1, m); } const v = prof ? [MX - 2, 7] : [MX - 2, 14]; rad(FOT - 1, v[0], v[0] + v[1] - 1, VIT); for(let x = v[0]; x < v[0] + v[1]; x += 3) p(x, FOT - 1, MORK); }
    if(L.extra === 'ryggsack' && prof){ const m = [0xf0a868, 0xc87838, 0x8e4c26]; r(MX - 1, TY, 5, 8, m); r(MX - 2, TY + 1, 1, 6, m); r(MX - 1, TY - 2, 5, 2, K(TYG[2])); p(MX, TY + 4, GULD[1]); r(MX - 1, TY + 3, 5, 1, m[2]); }
    if(L.extra === 'skidor'){ const m = K(TYG[L.htf || 1]), x = prof ? MX - 1 : MX - 2; r(x, HY - 6, 2, 26, m); r(prof ? x + 3 : MX + 10, HY - 6, 2, 26, m); p(x, HY - 7, 0xfffaf0); p((prof ? x + 3 : MX + 10) + 1, HY - 7, 0xfffaf0); }
    if(L.har === 'lang'){ const h = K(har); if(prof) r(MX - 1, HY + 3, 5, 13, h); else r(MX - 1, HY + 3, 12, bak ? 10 : 13, h); }
    if(L.har === 'lock'){ const h = K(har); for(let y = -7; y <= 7; y++) for(let x = -8; x <= 7; x++) if((x + 0.5) * (x + 0.5) / 60 + y * y / 52 <= 1 && !((x + y * 3) % 7 === 0 && Math.abs(x) > 5)) p(cx + x - (prof ? 1 : 0), HY + 4 + y, h); }
    if(L.har === 'svans'){ const h = K(har), v = gar ? Math.round(s) : 0; if(prof){ r(MX - 2, HY + 2, 3, 3, h); r(MX - 3 + (v < 0 ? -1 : 0), HY + 4, 3, 7, h); p(MX - 2, HY + 11, h); p(MX - 1, HY + 3, ROD[1]); } else if(!bak){ r(MX + 10, HY + 2, 2, 8, h); } }
    if(L.har === 'tofsar'){ const h = K(har), h2 = K(har); if(prof) r(MX - 1, HY + 5, 4, 7, h); else { r(MX - 3, HY + 4, 3, 7, h); r(MX + 10, HY + 4, 3, 7, h2); p(MX - 1, HY + 4, ROD[1]); p(MX + 10, HY + 4, ROD[1]); } }
    if(L.har === 'knut'){ const h = K(har); r(prof ? MX : cx - 3, HY - 4, 6, 4, h); r((prof ? MX : cx - 3) + 1, HY - 5, 4, 1, h); }
  };
  // ---------- ben och skor ----------
  const benFarg = L.byx === 'shorts' ? hud : byx;
  const ben = (x, lyft, m, sk) => { const y1 = FOT - 1 - lyft; for(let y = benY; y < y1; y++) r(x, y, 3, 1, KL ? (L.topp === 'klanning' || L.topp === 'glitter' ? hud : TYG[8]) : L.byx === 'shorts' && y < benY + 3 ? K(byx) === null ? byx : m.b : m.u); r(x, y1, 3, 2, sk); };
  const benen = () => {
    const A1 = { b: K(byx), u: K(benFarg) }, B1 = { b: K(byx), u: K(benFarg) };
    if(!prof){ ben(MX + 2, Math.max(0, Math.round(s * 2)), A1, K(SKO)); ben(MX + 5, Math.max(0, Math.round(-s * 2)), B1, K(SKO)); return; }
    for(const [t, m, bort] of [[-s, B1, 1], [s, A1, 0]]){
      const dx = Math.round(t * 3), lyft = gar && Math.cos(fi / 8 * Math.PI * 2) * (bort ? -1 : 1) > 0.3 ? 1 : 0, y1 = FOT - 1 - lyft, sk = K(SKO);
      for(let y = benY; y < y1; y++){ const x = MX + 3 + Math.round(dx * (y - benY) / (y1 - benY)); for(let i = 0; i < 3; i++){ p(x + i, y, KL ? (L.topp === 'forklade' || L.topp === 'mantel' ? TYG[8] : hud) : L.byx === 'shorts' && y < benY + 3 ? m.b : m.u); if(bort) skugg.add((y) * W + x + i); } }
      r(MX + 3 + dx, y1, 4, 2, sk); p(MX + 6 + dx, y1, null); if(bort) for(let i = 0; i < 4; i++) for(let j = 0; j < 2; j++) skugg.add((y1 + j) * W + MX + 3 + dx + i);
    }
  };
  // ---------- bålen ----------
  const balen = () => {
    const x0 = prof ? MX + 2 : MX + 1, w = prof ? 6 : 8, t = K(L.topp === 'vast' ? tyg : L.topp === 'kockrock' ? VIT : L.topp === 'mantel' ? GULD : tyg), mitt = prof ? x0 + 4 : cx - 1;
    for(let y = 0; y < 8; y++){ const midja = L.kon && !prof && y > 2 && y < 6 ? 1 : 0; r(x0 + midja, TY + y, w - midja * 2, 1, t); }
    if(!KL){ r(x0, TY + 7, w, 1, K(byx)); r(x0, TY + 8, w, 1, K(byx)); r(x0, TY + 6, w, 1, L.byx === 'shorts' ? byx[2] : 0x5c3a26); if(!bak) p(mitt, TY + 6, GULD[1]); }
    if(L.topp === 'hawaii') for(let y = 0; y < 6; y++) for(let x = 0; x < w; x++){ const q = (x * 5 + y * 7) % 9; if(q === 0) p(x0 + x, TY + y, 0xfffaf0); if(q === 4) p(x0 + x, TY + y, GULD[1]); }
    if(L.topp === 'tee' && !bak){ if(prof) p(x0 + 5, TY + 2, 0xfffaf0); else { r(cx - 1, TY + 2, 2, 2, 0xfffaf0); } }
    if(L.topp === 'skjorta' && !bak){ for(let y = 1; y < 6; y += 2) p(mitt, TY + y, tyg[2]); p(mitt, TY, 0xfffaf0); p(mitt + (prof ? -1 : 1), TY, 0xfffaf0); }
    if((L.topp === 'kostym' || L.topp === 'blazer') && !bak){ const slips = L.topp === 'blazer' ? GULD[1] : [ROD[1], TYG[3][1], TYG[2][1]][L.htf % 3 || 0];
      if(prof){ r(x0 + 4, TY, 2, 3, VIT[0]); r(x0 + 5, TY, 1, 4, slips); } else { r(cx - 2, TY, 4, 1, VIT[0]); r(cx - 1, TY + 1, 2, 3, VIT[0]); r(cx - 1, TY, 1, 5, slips); p(cx, TY, slips); p(cx - 3, TY + 1, tyg[0]); p(cx + 2, TY + 1, tyg[2]); p(cx + 2, TY + 3, VIT[0]); } }
    if(L.topp === 'vast'){ if(prof){ r(x0, TY, 2, 2, VIT); p(x0 + 5, TY, VIT[0]); } else { r(x0, TY, 1, 5, VIT); r(x0 + 7, TY, 1, 5, VIT); if(!bak){ r(cx - 1, TY, 2, 3, VIT[0]); p(cx - 1, TY + 1, ROD[1]); p(cx, TY + 1, ROD[2]); p(cx - 2, TY + 1, ROD[0]); p(cx + 1, TY + 1, ROD[1]); r(cx + 1, TY + 3, 2, 1, GULD[0]); p(cx - 1, TY + 4, GULD[1]); } } }
    if(L.topp === 'uniform'){ if(prof){ r(x0, TY, 6, 1, GULD[1]); p(x0 + 4, TY + 2, GULD[0]); p(x0 + 4, TY + 4, GULD[0]); } else { rad(TY, x0, x0 + 7, GULD[1]); if(!bak){ for(const y of [2, 4]) { p(cx - 2, TY + y, GULD[0]); p(cx + 1, TY + y, GULD[0]); } for(let y = 1; y < 6; y++) p(cx - 1, TY + y, tyg[2]); } } }
    if(L.topp === 'kockrock' && !bak){ if(prof){ p(x0 + 4, TY + 2, 0x8a8278); p(x0 + 4, TY + 4, 0x8a8278); r(x0 + 3, TY, 3, 1, ROD[1]); } else { for(const y of [2, 4]){ p(cx - 2, TY + y, 0x8a8278); p(cx + 1, TY + y, 0x8a8278); } r(cx - 2, TY, 4, 1, ROD); p(cx - 1, TY + 1, ROD[1]); } }
    if(KL){ // kjolen
      const kj = L.topp === 'mantel' ? K(GULD) : K(tyg), n = L.topp === 'glitter' ? 6 : L.topp === 'forklade' ? 4 : 3;
      for(let y = 0; y < n; y++){ const e = y > 1 ? 1 : 0; r(x0 - e, TY + 7 + y, w + e * 2, 1, kj); } if(!bak && L.topp !== 'mantel') for(let y = 1; y < n; y++) for(const q of [1, 4]) p(x0 + q + (y > 1 ? 1 : 0), TY + 7 + y, tyg[2]);
      if(L.topp === 'forklade'){ const f = K(VIT); if(prof) r(x0 + 4, TY + 2, 3, 8, f); else if(!bak){ r(cx - 2, TY + 1, 4, 4, f); r(cx - 3, TY + 5, 6, 5, f); p(cx - 1, TY + 7, VIT[2]); p(cx, TY + 7, VIT[2]); } else { r(cx - 1, TY + 4, 2, 2, VIT[0]); } if(!prof) rad(TY, x0 + 1, x0 + 6, VIT[0]); }
      if(L.topp === 'glitter') for(let i = 0; i < 9; i++){ const y = (i * 5 + fi) % 12, x = (i * 3) % w; p(x0 + x, TY + 1 + y, 0xfffaf0); }
      if(L.topp === 'klanning' && !bak){ p(mitt, TY, hud[1]); if(!prof) p(mitt + 1, TY, hud[1]); r(x0 + (prof ? 0 : 1), TY + 5, w - (prof ? 0 : 2), 1, tyg[2]); }
      if(L.topp === 'mantel'){ r(x0 - 1, TY, w + 2, 2, VIT); for(let x = x0; x < x0 + w; x += 3) p(x, TY + 1, MORK); if(!bak){ p(mitt, TY + 3, ROD[1]); r(x0, TY + 5, w, 1, GULD[2]); } }
    }
    if(L.extra === 'ryggsack' && !prof){ if(bak){ r(cx - 3, TY, 6, 7, [0xf0a868, 0xc87838, 0x8e4c26]); r(cx - 2, TY + 3, 4, 3, [0xffc488, 0xd88848, 0x9e5a2e]); } else { r(MX + 1, TY, 1, 5, 0x8e4c26); r(MX + 8, TY, 1, 5, 0x8e4c26); } }
    if(L.extra === 'parlor' && !bak){ if(prof) p(x0 + 5, TY, 0xffffff); else for(const [a, b] of [[-2, 0], [-1, 1], [0, 1], [1, 0]]) p(cx + a, TY + b, 0xffffff); }
    if(L.halsduk){ const f = K(TYG[L.halsduk]); r(x0 - (prof ? 0 : 1), TY - 1, prof ? w : w + 2, 2, f); if(!bak) r(prof ? x0 + 3 : cx + 1, TY + 1, 2, 4, f); if(!bak) r(prof ? x0 + 3 : cx + 1, TY + 4, 2, 1, 0xfffaf0); }
    if(L.krans && !bak){ const B = [TYG[6], TYG[3], TYG[0], TYG[1]]; for(const [i, [a, b]] of (prof ? [[2, 0], [3, 1], [4, 2], [5, 2]] : [[1, 0], [1, 1], [2, 2], [3, 3], [4, 3], [5, 2], [6, 1], [6, 0]]).entries()){ const f = B[i % 4]; p(x0 + a, TY + b, f[1]); p(x0 + a, TY + b + 1, f[2]); } }
    if(L.extra === 'kamera' && !bak){ const x = prof ? x0 + 4 : cx - 2; r(x, TY + 3, 4, 3, [0x8a8278, 0x4e4252, 0x342a3a]); p(x + 1, TY + 4, 0xa8e4f0); if(!prof){ p(cx - 3, TY + 1, 0x4e4252); p(cx + 2, TY + 1, 0x4e4252); } }
  };
  // ---------- armar ----------
  const armen = (x, y, dx, dy, bort) => { const m = K(arm), h = K(hud), n = 7; for(let i = 0; i < n; i++){ const X = Math.round(x + dx * i / (n - 1)), Y = Math.round(y + dy * i / (n - 1)); r(X, Y, 2, 1 + (Math.abs(dx) > 4 ? 1 : 0), i >= n - 2 || (!lang && i > 2) ? h : m); if(bort){ skugg.add(Y * W + X); skugg.add(Y * W + X + 1); } } if(L.topp === 'uniform' || L.topp === 'mantel') { const X = Math.round(x + dx * 4 / 6), Y = Math.round(y + dy * 4 / 6); r(X, Y, 2, 1, L.topp === 'mantel' ? VIT[0] : GULD[1]); } };
  const armarna = (fore) => {
    if(prof){
      if(fore){ if(anim === 'pet'){ const u = fi % 4 < 2 ? 0 : 3; r(MX + 11, TY - 1 + u, 1, 5, 0x9a6a44); for(const [a, b, w] of [[-1, -5, 3], [-2, -4, 5], [-2, -3, 5], [-1, -2, 3]]) r(MX + 11 + a, TY + b + u, w, 1, TYG[6]); armen(MX + 4, TY + 1, 7, 2 + u, 0); }
        else armen(MX + 4, TY + 1, Math.round(-s * 4), 6 - Math.abs(Math.round(s)), 0); if(L.extra === 'handvaska') r(MX + 2 + Math.round(-s * 4), TY + 8, 5, 4, K(TYG[1])); }
      else if(anim !== 'pet') armen(MX + 4, TY + 1, Math.round(s * 4), 6 - Math.abs(Math.round(s)), 1);
      return;
    }
    if(!fore) return; const sv = Math.round(s);
    armen(MX - 1, TY + 1, 0, 6 + (gar ? sv : 0), 0);
    if(anim === 'wave'){ const v = fi % 4 < 2 ? 0 : 2; armen(MX + 9, TY + 1, 2 + v, -7, 0); } else armen(MX + 9, TY + 1, 0, 6 - (gar ? sv : 0), 0);
    if(L.extra === 'handvaska'){ r(MX - 2, TY + 8, 4, 4, K(TYG[1])); p(MX - 1, TY + 9, GULD[1]); }
  };
  // ---------- huvudet ----------
  const huvudet = () => {
    const h = K(hud); rad(HY, MX + 2, MX + 7, h); rad(HY + 1, MX + 1, MX + 8, h); r(MX, HY + 2, 10, 6, h); rad(HY + 8, MX + 1, MX + 8, h); rad(HY + 9, MX + 2, MX + 7, h);
    const kind = A.mix(hud[1], 0xf07868, 0.5), oga = (x) => { if(blink){ r(x, HY + 6, 2, 1, hud[2]); } else { r(x, HY + 5, 2, 2, MORK); p(x, HY + 5, 0xffffff); } };
    if(!bak && !prof){ oga(MX + 2); oga(MX + 6); r(MX + 1, HY + 7, 1, 1, kind); p(MX + 8, HY + 7, kind); p(MX + 4, HY + 8, anim === 'wave' ? 0xa83240 : hud[2]); p(MX + 5, HY + 8, anim === 'wave' ? 0xa83240 : hud[2]);
      if(L.extra === 'skagg'){ const b = K(har); rad(HY + 7, MX, MX + 9, b); r(MX + 4, HY + 7, 2, 1, h); rad(HY + 8, MX, MX + 9, b); rad(HY + 9, MX + 1, MX + 8, b); rad(HY + 10, MX + 3, MX + 6, b); r(MX + 4, HY + 8, 2, 1, 0xa83240); }
      if(L.extra === 'mustasch'){ rad(HY + 7, MX + 3, MX + 6, har[1]); p(MX + 2, HY + 8, har[1]); p(MX + 7, HY + 8, har[2]); }
      if(L.extra === 'glas'){ for(const x of [MX + 1, MX + 6]){ r(x, HY + 4, 3, 1, 0x4e4252); p(x === MX + 1 ? x : x + 2, HY + 5, 0x4e4252); } p(MX + 4, HY + 5, 0x4e4252); p(MX + 5, HY + 5, 0x4e4252); }
      if(L.extra === 'sol' || L.extra === 'parlor'){ r(MX, HY + 5, 10, 1, 0x3a3044); r(MX + 1, HY + 5, 4, 2, 0x3a3044); r(MX + 5, HY + 5, 4, 2, 0x3a3044); p(MX + 2, HY + 5, 0xb8a8d8); p(MX + 6, HY + 5, 0xb8a8d8); }
      if(L.kon && L.extra !== 'skagg' && L.extra !== 'sol'){ p(MX + 4, HY + 8, 0xc8404c); p(MX + 5, HY + 8, 0xc8404c); } }
    if(prof){ p(MX + 10, HY + 6, h); if(blink) r(MX + 7, HY + 6, 2, 1, hud[2]); else { r(MX + 7, HY + 5, 2, 2, MORK); p(MX + 7, HY + 5, 0xffffff); } p(MX + 7, HY + 7, kind); p(MX + 8, HY + 8, L.kon ? 0xc8404c : hud[2]); p(MX + 3, HY + 6, hud[2]); p(MX + 4, HY + 6, hud[0]);
      if(L.extra === 'skagg'){ const b = K(har); r(MX + 4, HY + 7, 6, 3, b); r(MX + 5, HY + 10, 4, 1, b); p(MX + 8, HY + 8, 0xa83240); }
      if(L.extra === 'mustasch') r(MX + 7, HY + 7, 3, 1, har[1]);
      if(L.extra === 'glas'){ r(MX + 4, HY + 4, 6, 1, 0x4e4252); p(MX + 9, HY + 5, 0x4e4252); }
      if(L.extra === 'sol' || L.extra === 'parlor'){ r(MX + 3, HY + 5, 7, 1, 0x3a3044); r(MX + 6, HY + 5, 4, 2, 0x3a3044); p(MX + 7, HY + 5, 0xb8a8d8); } }
    // håret
    const c = K(har), F = L.har;
    if(F === 'flint'){ if(bak) r(MX, HY + 4, 10, 4, c); else if(prof) r(MX, HY + 4, 3, 4, c); else { r(MX, HY + 4, 1, 3, c); r(MX + 9, HY + 4, 1, 3, c); } p(MX + 3, HY + 1, 0xffffff); }
    else if(bak){ rad(HY - 1, MX + 2, MX + 7, c); rad(HY, MX + 1, MX + 8, c); r(MX, HY + 1, 10, F === 'snagg' ? 5 : 7, c); if(F !== 'snagg') rad(HY + 8, MX + 1, MX + 8, c); if(F === 'lang' || F === 'page') r(MX - 1, HY + 3, 12, F === 'lang' ? 12 : 7, c); if(F === 'svans'){ r(cx - 2, HY + 4, 4, 9, K(har)); r(cx - 2, HY + 3, 4, 1, ROD[1]); } }
    else if(prof){ rad(HY - 1, MX + 2, MX + 7, c); rad(HY, MX, MX + 8, c); rad(HY + 1, MX, MX + 9, c); r(MX, HY + 2, F === 'snagg' ? 4 : 9, 1, c); if(F !== 'snagg'){ r(MX, HY + 3, 5, 2, c); r(MX, HY + 5, 3, 3, c); r(MX + 7, HY + 3, 2, 1, c); } else r(MX, HY + 3, 3, 2, c);
      if(F === 'page' || F === 'lang') r(MX - 1, HY + 3, 4, F === 'lang' ? 11 : 7, c); if(F === 'lugg' || F === 'page') r(MX + 5, HY + 3, 5, 1, c); }
    else { rad(HY - 1, MX + 2, MX + 7, c); rad(HY, MX + 1, MX + 8, c); r(MX, HY + 1, 10, F === 'snagg' ? 1 : 2, c);
      if(F !== 'snagg'){ p(MX, HY + 3, c); p(MX, HY + 4, c); p(MX + 9, HY + 3, c); p(MX + 9, HY + 4, c); }
      if(F === 'kort'){ r(MX + 1, HY + 3, 5, 1, c); r(MX + 1, HY + 4, 2, 1, c); rad(HY - 2, MX + 4, MX + 7, c); }
      if(F === 'lugg' || F === 'page' || F === 'tofsar'){ r(MX, HY + 3, 10, 1, c); for(const x of [1, 4, 5, 8]) p(MX + x, HY + 4, c); }
      if(F === 'page' || F === 'lang'){ r(MX - 1, HY + 3, 2, F === 'lang' ? 11 : 6, c); r(MX + 9, HY + 3, 2, F === 'lang' ? 11 : 6, c); }
      if(F === 'lang' || F === 'svans' || F === 'knut'){ r(MX + 5, HY + 3, 4, 1, c); p(MX + 8, HY + 4, c); p(MX + 1, HY + 3, c); }
      if(F === 'lock'){ for(const x of [0, 2, 3, 6, 8, 9]) p(MX + x, HY + 3, c); } }
    if(F !== 'flint' && !bak){ p(MX + 3, HY + 1, har[0]); p(MX + 4, HY, har[0]); p(MX + 2, HY + 2, har[0]); }
    // hatten
    const T = L.hatt, a = K(hatt);
    if(T === 'solhatt'){ const m = K(HALM); r(MX - 3, HY + 2, 16, 2, m); r(MX + 1, HY - 3, 8, 5, m); r(MX + 2, HY - 4, 6, 1, m); r(MX + 1, HY, 8, 2, hatt[1]); r(MX + 1, HY, 8, 1, hatt[0]); for(let x = -1; x < 12; x += 4) p(MX + x, HY + 3, HALM[2]); }
    if(T === 'keps'){ r(MX, HY - 1, 10, 3, a); r(MX + 1, HY - 3, 8, 2, a); if(prof){ r(MX + 8, HY + 2, 6, 1, a); r(MX + 9, HY + 1, 4, 1, a); } else if(!bak){ r(MX + 1, HY + 2, 8, 2, K(hatt)); } if(!bak) r(prof ? MX + 6 : cx - 1, HY - 1, 2, 2, 0xfffaf0); }
    if(T === 'luva'){ r(MX - 1, HY, 12, 3, K(hatt)); r(MX, HY - 3, 10, 3, a); r(MX + 1, HY - 4, 8, 1, a); for(let x = 0; x < 12; x += 2) p(MX - 1 + x, HY + 1, hatt[0]); r(MX, HY - 2, 10, 1, 0xfffaf0); r(cx - 2, HY - 7, 4, 3, K(VIT)); }
    if(T === 'basker'){ r(MX - 1, HY - 1, 12, 3, a); r(MX, HY - 3, 10, 2, a); p(cx, HY - 4, hatt[2]); }
    if(T === 'krona'){ const m = K(GULD); r(MX, HY - 1, 10, 3, m); for(const x of [0, 4, 5, 9]) r(MX + x, HY - 4, 1, 3, m); for(const x of [1, 3, 6, 8]) p(MX + x, HY - 2, m); p(MX, HY - 5, ROD[1]); p(MX + 9, HY - 5, ROD[1]); p(MX + 4, HY - 5, TYG[2][0]); p(MX + 5, HY - 5, TYG[2][1]); p(MX + 2, HY, ROD[1]); p(MX + 7, HY, ROD[1]); r(MX + 4, HY, 2, 1, TYG[2][1]); }
    if(T === 'kock'){ const m = K(VIT); r(MX, HY - 1, 10, 3, m); r(MX - 1, HY - 6, 12, 5, m); r(MX + 1, HY - 7, 8, 1, m); for(const x of [2, 5, 8]) r(MX + x, HY - 5, 1, 4, VIT[2]); r(MX, HY + 1, 10, 1, VIT[2]); }
    if(T === 'pillbox'){ r(MX + 1, HY - 3, 8, 4, a); r(MX + 1, HY, 8, 1, GULD[1]); r(MX + 2, HY - 4, 6, 1, a); p(MX + 4, HY - 2, GULD[0]); p(MX + 5, HY - 2, GULD[1]); if(!bak) p(MX + 9, HY + 1, GULD[2]); }
    if(T === 'huckle'){ r(MX, HY, 10, 2, a); r(MX + 1, HY - 1, 8, 1, a); r(MX + (prof ? 0 : 7), HY - 3, 2, 2, a); r(MX + (prof ? 3 : 4), HY - 3, 2, 2, a); p(MX + 2, HY + 1, 0xfffaf0); p(MX + 5, HY, 0xfffaf0); p(MX + 8, HY + 1, 0xfffaf0); }
    if(T === 'rosett'){ const y = HY - 2; r(MX + 5, y, 2, 3, a); r(MX + 9, y, 2, 3, a); r(MX + 7, y + 1, 2, 1, hatt[2]); }
    if(T === 'blomma' && !bak){ const x = MX + 7, y = HY + 1; p(x, y - 1, TYG[6][0]); p(x - 1, y, TYG[6][1]); p(x + 1, y, TYG[6][1]); p(x, y + 1, TYG[6][2]); p(x, y, GULD[1]); }
  };
  if(anim !== 'sleep'){ if(!bak) bakre(); armarna(false); benen(); balen(); if(bak) bakre(); huvudet(); armarna(true); }
  else huvudet();

  // spegla (vänster), vrid (sover) och lägg ljus och kontur
  let B = M, w = W, h = H;
  const S = [...skugg].reduce((o, i) => { o[i] = 1; return o; }, {}); let sk = (i) => S[i];
  if(dir === 2){ B = new Array(W * H).fill(null); for(let y = 0; y < H; y++) for(let x = 0; x < W; x++) B[y * W + (W - 1 - x)] = M[y * W + x]; sk = (i) => S[((i / W | 0) * W) + (W - 1 - i % W)]; }
  if(anim === 'sleep'){ // huvudet ligger på kudden: ett kvarts varv åt vänster (hjässan åt vänster)
    B = new Array(20 * 20).fill(null); w = h = 20; sk = () => 0;
    for(let y = 0; y < 20; y++) for(let x = 0; x < 20; x++) B[y * 20 + x] = M[(HY - 6 + x) * W + (MX - 5 + (19 - y))] ?? null; }
  const P = A.Pix(w, h), at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? null : B[y * w + x];
  for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const m = at(x, y); if(m == null) continue; if(typeof m === 'number'){ P.px(x, y, m); continue; }
    const lj = at(x - 1, y) !== m || at(x, y - 1) !== m, mk = at(x + 1, y) !== m || at(x, y + 1) !== m; let t = lj && !mk ? 0 : mk && !lj ? 2 : 1; if(sk(y * w + x)) t = 2; P.px(x, y, m[t]); }
  P.kontur(); return P.canvas();
}

const CACHE = new Map();
export const tomCache = () => CACHE.clear();
const RUTOR = { walk: 8, wave: 12, pet: 4, sleep: 1, idle: 30 };
export function rita(g, L, anim, dir, fi, x, y){
  if(anim === 'sleep') dir = 0; fi = ((fi % RUTOR[anim]) + RUTOR[anim]) % RUTOR[anim];
  if(anim === 'idle'){ fi = fi % 15 === 9 ? 9 : fi % 6 > 2 ? 3 : 0; } else if(anim === 'wave') fi = fi % 4;
  const k = L.k + anim + dir + '_' + fi; let c = CACHE.get(k);
  if(!c){ if(CACHE.size > 900) CACHE.clear(); c = bygg(L, anim, dir, fi); CACHE.set(k, c); }
  const j = (v) => Math.round(v / 2) * 2;
  if(anim === 'sleep') g.drawImage(c, j(x) - 14, j(y) - 20, 40, 40);
  else g.drawImage(c, j(x) - 34 + (dir === 2 ? 2 : 0), j(y) - (FOT + 1) * 2, W * 2, H * 2);
}
export const norm = (L) => { const o = Object.assign({ hud: 1, kon: 0, har: 'kort', hf: 2, hatt: '', htf: 0, topp: 'tee', tf: 2, byx: 'byxor', bf: 8, extra: '', krans: 0, halsduk: 0 }, L); o.k = [o.hud, o.kon, o.har, o.hf, o.hatt, o.htf, o.topp, o.tf, o.byx, o.bf, o.extra, o.krans, o.halsduk].join(','); return o; };

// ---------- gästerna: varje sort känns igen på kläderna ----------
export function gast(typ, vip, R = Math.random){
  const v = (a) => a[(R() * a.length) | 0], n = (k) => (R() * k) | 0, kon = R() < 0.5 ? 1 : 0;
  const L = { kon, hud: n(5), hf: v([0, 1, 2, 2, 3, 3, 4, 5, 6]), har: kon ? v(['lang', 'page', 'svans', 'knut', 'lock', 'tofsar', 'lugg']) : v(['kort', 'lugg', 'snagg', 'lock', 'flint', 'kort']), htf: v([1, 2, 4, 5, 6, 7]), tf: v([1, 2, 3, 4, 5, 6, 7, 10]), bf: v([4, 8, 9, 11, 2]) };
  if(typ === 'ryggsack') Object.assign(L, { topp: v(['tee', 'tee', 'skjorta']), byx: v(['shorts', 'shorts', 'byxor']), hatt: v(['keps', '', '', 'huckle']), extra: 'ryggsack' });
  if(typ === 'familj') Object.assign(L, { topp: kon ? v(['klanning', 'hawaii', 'klanning']) : v(['hawaii', 'hawaii', 'tee']), byx: 'shorts', hatt: v(['solhatt', 'solhatt', kon ? 'blomma' : 'keps', '']), extra: v(['kamera', '', kon ? '' : 'skagg']) });
  if(typ === 'affar') Object.assign(L, { topp: 'kostym', tf: v([8, 9, 2, 11]), bf: v([8, 9]), byx: 'byxor', hatt: '', har: kon ? v(['knut', 'page', 'svans']) : v(['kort', 'snagg', 'flint']), extra: v(['glas', 'glas', kon ? '' : 'mustasch']), htf: n(3) });
  if(typ === 'film') Object.assign(L, kon ? { topp: 'glitter', tf: v([1, 5, 6, 3]), har: v(['lang', 'lock', 'page']), extra: 'sol', hatt: v(['', 'solhatt', 'blomma']) } : { topp: 'kostym', tf: v([0, 5, 1]), byx: 'byxor', bf: v([0, 9]), extra: 'sol', har: v(['kort', 'lock']), hatt: v(['', 'basker']) });
  if(typ === 'kung') Object.assign(L, { topp: 'mantel', hatt: 'krona', har: kon ? 'lang' : v(['kort', 'page']), extra: kon ? '' : 'skagg', hf: v([0, 1, 5, 2]) });
  if(vip) Object.assign(L, { topp: kon ? 'glitter' : 'kostym', tf: kon ? 3 : 0, extra: 'sol', byx: 'byxor', bf: 0 });
  return norm(L);
}
// Fjällstugans gäster: samma person i vinterkläder. Skidåkaren bär skidorna på ryggen, guiden har orange jacka
export const vinter = (L, typ) => { const h = (n) => (L.hud * 5 + L.hf * 3 + L.tf + L.bf) % n, duk = [1, 3, 5, 7][h(4)], hel = { topp: 'skjorta', byx: 'byxor', bf: [8, 9, 4][h(3)], hatt: 'luva', htf: [1, 2, 5, 4, 7][h(5)], halsduk: duk };
  if(typ === 'kung') return norm(Object.assign({}, L, { halsduk: 1 })); if(typ === 'film') return norm(Object.assign({}, L, hel, { topp: 'skjorta', tf: 3, bf: 9, htf: 1, extra: 'sol' }));
  if(typ === 'affar') return norm(Object.assign({}, L, hel, { tf: 10, htf: 2, bf: 8, extra: L.kon ? 'glas' : 'skagg' })); return norm(Object.assign({}, L, hel, { extra: typ === 'ryggsack' ? 'skidor' : L.extra === 'kamera' ? 'kamera' : '' })); };
// festklädd: samma gäst med hawaiiskjorta eller klänning, blomsterkrans och solhatt eller blomma i håret
export const fest = (L, R = Math.random) => norm(Object.assign({}, L, { krans: 1 }, L.topp === 'mantel' || L.topp === 'glitter' ? {} : { topp: L.kon ? 'klanning' : 'hawaii', tf: [2, 3, 6, 7, 10, 5][(R() * 6) | 0], byx: 'shorts', hatt: L.kon ? (R() < 0.6 ? 'blomma' : 'solhatt') : (R() < 0.6 ? 'solhatt' : ''), extra: L.extra === 'ryggsack' || L.extra === 'glas' ? '' : L.extra }));
export const PERSONAL = {
  du: norm({ hud: 1, kon: 1, har: 'knut', hf: 2, topp: 'vast', tf: 2, bf: 8 }),
  rec: norm({ hud: 1, kon: 1, har: 'page', hf: 1, topp: 'blazer', tf: 2, bf: 8, hatt: 'blomma' }),
  bo: norm({ hud: 0, kon: 0, har: 'kort', hf: 0, topp: 'uniform', tf: 1, bf: 9, hatt: 'pillbox', htf: 1 }),
  stad: norm({ hud: 3, kon: 1, har: 'svans', hf: 3, topp: 'forklade', tf: 4, hatt: 'huckle', htf: 1 }),
  stad2: norm({ hud: 0, kon: 1, har: 'tofsar', hf: 0, topp: 'forklade', tf: 2, hatt: 'huckle', htf: 4 }),
  kock: norm({ hud: 1, kon: 0, har: 'kort', hf: 2, topp: 'kockrock', bf: 9, hatt: 'kock', extra: 'mustasch' }),
};
