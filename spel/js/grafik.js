// Hotel Tycoon: Pixel Resort – all grafik, ritad i kod i Drömgården-stilen (rules/pixelstil.md). Omritad 2026-12-22.
// Varje motiv ritas i en ARK.Pix-buffert i bildpunkter (1 bildpunkt = 2×2 CSS-pixlar på skärmen): platta ytor i ramper,
// ljus uppifrån vänster, sel-out-kontur, och cachas som en liten canvas. spel.js ritar dem ×2 utan utjämning.
// Möbler läggs in i rummet med lagg(), så att varje sak får en egen kontur. Figurerna ligger i gast.js.
const A = window.ARK, PAL = A.PAL;
const CACHE = new Map();
export function bild(key, w, h, rita, kontur = true){
  let c = CACHE.get(key); if(c) return c;
  const P = A.Pix(w, h); rita(P); if(kontur) P.kontur(); c = P.canvas(); CACHE.set(key, c); return c;
}
export const tomCache = () => CACHE.clear();   // alla bilder ritas om (spel.js: när telefonen tömt grafikminnet)
export const TEAL = [0x9ee0d4, 0x5cc0b4, 0x3fa7a0, 0x2a7a7a, 0x1e5658];
const VINROD = [0xe88a8a, 0xc04a52, 0x8c2e40, 0x5e1e30], MARIN = [0x8aa0d8, 0x4c64a8, 0x344880, 0x22305c], SMARAGD = [0x88d0a0, 0x3e9468, 0x286c4c, 0x1a4a38];
const GULD = PAL.gul, VIT = [0xfffaf0, 0xf6ead4, 0xdcc8a8, 0xb49c80], MORK = 0x2a1c1e, ROSA = [0xffd0d8, 0xf49cb0, 0xcc6c88, 0x944860], LOV = [0xb4dc62, 0x7cb848, 0x54943c, 0x38702f];
const PUTS = [0xfff2dc, 0xf6dfba, 0xdfbd90, 0xb88e64], TR = PAL.tra, ST = PAL.sten;

// ---------- hjälpare ----------
// en platt låda: ljus över- och vänsterkant, mörk under- och högerkant
function lada(P, x, y, w, h, r){
  P.rect(x, y, w, h, r[1]); P.rect(x, y, w, 1, r[0]); P.rect(x, y, 1, h, r[0]);
  P.rect(x, y + h - 1, w, 1, r[2]); P.rect(x + w - 1, y + 1, 1, h - 1, r[2]);
}
// en rund form i rampens toner (platta fält, ljuset uppe till vänster)
function boll(P, cx, cy, rx, ry, r){
  const n = r.length;
  for(let y = -ry; y <= ry; y++) for(let x = -rx; x <= rx; x++){
    if((x * x) / ((rx + 0.4) * (rx + 0.4)) + (y * y) / ((ry + 0.4) * (ry + 0.4)) > 1) continue;
    const t = (x / (rx + 0.5)) * 0.62 + (y / (ry + 0.5)) * 0.78;
    P.px(cx + x, cy + y, r[Math.min(n - 1, t < -0.42 ? 0 : t < 0.28 ? 1 : t < 0.72 ? 2 : 3)]);
  }
}
// en egen liten buffert med egen kontur ovanpå det som redan ritats
function lagg(P, x, y, w, h, rita, kontur = true){
  const Q = A.Pix(w, h); rita(Q); if(kontur) Q.kontur();
  for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ const c = Q.d[j * w + i]; if(c >= 0) P.px(x + i, y + j, c, Q.a[j * w + i] || 1); }
}
const rnd = (s) => A.rng(s);
const rader = (P, x, y, karta, pal) => karta.forEach((rad, j) => { for(let i = 0; i < rad.length; i++) if(pal[rad[i]] != null) P.px(x + i, y + j, pal[rad[i]]); });

// ---------- små bokstäver: 3×5 för rumsnummer, 5×7 för taket ----------
const F3 = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001011001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111' };
export function text3(P, s, x, y, c){ for(const ch of String(s)){ const g = F3[ch]; if(g) for(let i = 0; i < 15; i++) if(g[i] === '1') P.px(x + (i % 3), y + ((i / 3) | 0), c); x += 4; } }
export const text3Bredd = (s) => String(s).length * 4 - 1;
const F5 = {
  A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', C: '01111100001000010000100001000001111', D: '11110100011000110001100011000111110', E: '11111100001000011110100001000011111', F: '11111100001000011110100001000010000',
  G: '01111100001000010011100011000101111', H: '10001100011000111111100011000110001', I: '111010010010010010111', J: '00111000100001000010000101001001100', K: '10001100101010011000101001001010001', L: '10000100001000010000100001000011111',
  M: '10001110111010110001100011000110001', N: '10001110011010110011100011000110001', O: '01110100011000110001100011000101110', P: '11110100011000111110100001000010000', Q: '01110100011000110001101011001001101', R: '11110100011000111110101001001010001',
  S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100', U: '10001100011000110001100011000101110', V: '10001100011000110001100010101000100', W: '10001100011000110001101011101110001', X: '10001100010101000100010101000110001',
  Y: '10001100010101000100001000010000100', Z: '11111000010001000100010001000011111', L2: '01000010000110001000110000100001111',
};
const TECKEN = { 'Ä': ['A', 'pp'], 'Å': ['A', 'o'], 'Ö': ['O', 'pp'], 'Ü': ['U', 'pp'], 'Í': ['I', '/'], 'Ń': ['N', '/'], 'Ś': ['S', '/'], 'Ş': ['S', ','], 'Ł': ['L2', ''], 'Ø': ['O', 'pp'], 'É': ['E', '/'], 'İ': ['I', '.'] };
const b5 = (ch) => ch === ' ' ? 3 : (F5[(TECKEN[ch] || [ch])[0]] || '').length === 21 ? 3 : 5;
export const text5Bredd = (s) => [...String(s).toUpperCase()].reduce((n, ch) => n + b5(ch) + 1, -1);
function text5(P, s, x, y, c, c2){
  for(const ch of String(s).toUpperCase()){
    const [bas, acc] = TECKEN[ch] || [ch, ''], g = F5[bas], w = b5(ch);
    if(g) for(let i = 0; i < g.length; i++) if(g[i] === '1') P.px(x + (i % w), y + ((i / w) | 0), ((i / w) | 0) < 3 ? c : c2);
    const m = x + (w >> 1);
    if(acc === 'pp'){ P.px(m - 1, y - 2, c); P.px(m + 1, y - 2, c); } if(acc === 'o'){ P.px(m, y - 2, c); } if(acc === '/'){ P.px(m, y - 2, c); P.px(m + 1, y - 3, c); } if(acc === '.') P.px(m, y - 2, c); if(acc === ','){ P.px(m, y + 7, c2); P.px(m - 1, y + 8, c2); }
    x += w + 1;
  }
}

// ---------- geometrin (bildpunkter) ----------
// Hotellet står på marken (y = 0). x räknas från scenens vänsterkant (scenen är 195 bildpunkter bred).
export const GEO = {
  BX: 4, BB: 152, IN0: 7, IN1: 153, TRAPP: 7, TRAPPB: 14, SLOT: [23, 67, 111], SB: 42,
  LOBBY: 46, VAN: 42, BJALK: 3, TAK: 20, SKYLT: 18, TERR: 40,
  DORR: 150, KO0: 64, KOSTEG: 13,
};
export const vaningBotten = (k) => k === 0 ? 0 : -GEO.LOBBY - (k - 1) * GEO.VAN;
export const vaningTopp = (k) => k === 0 ? -GEO.LOBBY : vaningBotten(k) - GEO.VAN;
const RH = GEO.VAN - GEO.BJALK;                       // rummets höjd inne

// ---------- himmel, hav och strand ----------
const HIMMEL = [0x58b4d8, 0x70c4e0, 0x92d6e6, 0xbce4e2, 0xf6e6c4, 0xffd6a4, 0xffbe8c, 0xffa680];
function moln(P, cx, cy, s, R){
  const n = 3 + s, bol = []; for(let i = 0; i < n; i++){ const t = (i + 0.5) / n - 0.5, r = Math.round((1 - Math.abs(t) * 1.5) * (3 + s) + 1); bol.push([Math.round(cx + t * n * (4 + s)), cy - Math.round(r * 0.5), Math.round(r * 1.3), r]); }
  for(const [x, y, rx, ry] of bol) for(let j = -ry; j <= ry; j++) for(let i = -rx; i <= rx; i++) if((i * i) / ((rx + .4) * (rx + .4)) + (j * j) / ((ry + .4) * (ry + .4)) <= 1 && y + j <= cy) P.px(x + i, y + j, 0xfff0dc);
  for(const [x, y, rx, ry] of bol) for(let j = -ry; j <= 0; j++) for(let i = -rx; i <= rx; i++){ const q = (i * i) / ((rx + .4) * (rx + .4)) + (j * j) / ((ry + .4) * (ry + .4)); if(q <= 1 && y + j <= cy && i * 0.6 / rx + j / ry < -0.45) P.px(x + i, y + j, 0xfffcf4); }
  const x0 = bol[0][0] - bol[0][2], x1 = bol[n - 1][0] + bol[n - 1][2];
  for(let x = x0; x <= x1; x++){ if(P.get(x, cy) === 0xfff0dc) P.px(x, cy, 0xf8cdb0); if((x + cx) % 5 < 3 && P.get(x, cy - 1) === 0xfff0dc) P.px(x, cy - 1, 0xffdfc4); }
  P.rect(x0 - 2 - s, cy + 2, 6 + s, 1, 0xffeede); P.rect(x1 - 5, cy + 2, 8 + s, 1, 0xffeede);
}
export function himmel(w, h){
  return bild(`himmel${w}x${h}`, w, h, (P) => {
    const mark = h - 16, hor = mark - 32, R = rnd(11), n = HIMMEL.length;
    const grans = [0, 0.16, 0.34, 0.5, 0.63, 0.75, 0.86, 0.94].map(t => t * hor);
    for(let x = 0; x < w; x++) for(let y = 0; y < hor; y++){ let i = n - 1; while(i > 0 && y < grans[i] + Math.round(Math.sin(x / 17 + i * 2.1) * 2 + Math.sin(x / 7 + i) * 1)) i--; P.px(x, y, HIMMEL[i]); }
    // tunna strimmor vid varje övergång
    for(let i = 1; i < n; i++) for(let k = 0; k < 5; k++){ const x = (R() * w) | 0, y = Math.round(grans[i] + (R() - 0.5) * 12), l = 6 + ((R() * 16) | 0); P.rect(x, y, l, 1, HIMMEL[y < grans[i] ? i : i - 1]); }
    // solen över havet
    const sx = w - 24, sy = hor - 5; P.ellips(sx, sy, 13, 13, 0xffcc8c); P.ellips(sx, sy, 10, 10, 0xffe49a); P.ellips(sx, sy, 8, 8, 0xfff4b8); P.ellips(sx - 1, sy - 1, 5, 5, 0xfffbe0);
    for(let y = 40, i = 0; y < hor - 26; y += 46, i++){ moln(P, (i % 2 ? w * 0.2 : w * 0.8) + (R() * 24 - 12) | 0, y, 1 + (i % 3), R); if(i % 2 === 0) moln(P, (w * 0.32 + R() * 20) | 0, y + 20, 1, R); }
    // måsar
    for(const [x, y] of [[w - 34, hor - 64], [w - 22, hor - 58], [w - 12, hor - 70]]){ P.px(x - 2, y - 1, 0x7c6a78); P.px(x - 1, y - 2, 0x7c6a78); P.px(x, y - 1, 0x7c6a78); P.px(x + 1, y - 2, 0x7c6a78); P.px(x + 2, y - 1, 0x7c6a78); }
    // ön med fyren
    for(let x = 0; x < 40; x++){ const y = Math.round(7 * Math.sin(Math.PI * Math.min(1, (x + 2) / 42)) + Math.sin(x / 3)); P.rect(w - 40 + x, hor - y + 1, 1, y, 0x9a8cae); if(y > 3) P.rect(w - 40 + x, hor - y + 1, 1, 1, 0xc4a8b8); }
    // havet: ljust vid horisonten, djupt längre fram, vågor i rader
    const hav = [0xa8e0ea, 0x7cccde, 0x5cb8d2, 0x46a2c4, 0x3c90b4]; const hh = mark - 8 - hor;
    for(let y = 0; y < hh; y++) P.rect(0, hor + y, w, 1, hav[Math.min(4, (y / hh * 5) | 0)]);
    P.rect(0, hor, w, 1, 0xfff2c4);
    for(let y = 2; y < hh; y += 2) for(let x = ((y * 7) % 11); x < w; x += 9 + ((R() * 10) | 0)){ const l = 2 + (y / 6 | 0) + ((R() * 2) | 0), nara = Math.abs(x - sx) < 6 + y * 0.4; P.rect(x, hor + y, l, 1, nara ? 0xfff0b0 : hav[Math.max(0, ((y / hh * 5) | 0) - 1)]); if(!nara && y > 8) P.rect(x + 1, hor + y + 1, l, 1, hav[Math.min(4, ((y / hh * 5) | 0) + 1)]); }
    // segelbåten
    lagg(P, w - 14, hor - 5, 12, 14, (Q) => { for(let y = 0; y < 8; y++){ Q.rect(6, 1 + y, 1 + (y * 0.5 | 0), 1, 0xfffaf0); Q.rect(4 - (y * 0.3 | 0), 2 + y * 0.9, 1 + (y * 0.3 | 0), 1, 0xf6b090); } Q.rect(5, 1, 1, 9, TR[3]); Q.rect(2, 10, 8, 1, 0xfffaf0); Q.rect(3, 11, 6, 1, PAL.rod[1]); });
    // skum, våt sand, strand
    for(let x = 0; x < w; x++){ const v = Math.round(Math.sin(x / 6) * 1.2 + Math.sin(x / 2.3) * 0.6); P.rect(x, mark - 9 + v, 1, 10, 0xd8b47c); P.px(x, mark - 9 + v, 0xffffff); P.px(x, mark - 8 + v, 0xe8f6f4); P.px(x, mark - 11 + v, x % 4 < 2 ? 0xc8ecf0 : 0x5cb8d2); }
    for(let x = 0; x < w; x++){ const v = Math.round(Math.sin(x / 8) * 0.8); for(let y = mark - 5 + v; y < mark; y++) P.px(x, y, y === mark - 5 + v ? 0xfae8b8 : (x + y * 5) % 13 < 2 ? 0xdcb87a : 0xf0d498); }
    for(let i = 0; i < 9; i++){ const x = (R() * w) | 0; P.px(x, mark - 2, 0xfffaf0); P.px(x + 1, mark - 2, 0xf49cb0); }
    // promenaden i trä
    P.rect(0, mark, w, 1, TR[0]); P.rect(0, mark + 1, w, 2, TR[1]); P.rect(0, mark + 3, w, 1, TR[3]);
    for(let x = 3; x < w; x += 8){ P.rect(x, mark, 1, 3, TR[2]); P.px(x + 2, mark + 1, TR[3]); P.px(x + 5, mark + 2, TR[0]); }
    // kantsten och gata
    P.rect(0, mark + 4, w, 1, ST[0]); P.rect(0, mark + 5, w, 1, ST[1]); for(let x = 5; x < w; x += 12) P.rect(x, mark + 4, 1, 2, ST[2]);
    P.rect(0, mark + 6, w, 10, 0x7a6e74); P.rect(0, mark + 6, w, 1, 0x5e545c); P.rect(0, h - 1, w, 1, 0x685c64);
    for(let i = 0; i < 60; i++) P.rect((R() * w) | 0, mark + 7 + ((R() * 8) | 0), 1 + ((R() * 2) | 0), 1, i % 2 ? 0x867a80 : 0x6e626a);
    for(let x = 2; x < w; x += 14){ P.rect(x, mark + 10, 8, 1, 0xfff0cc); P.rect(x, mark + 11, 8, 1, 0xdcc8a8); }
  }, false);
}

// det som rör sig: moln, måsar och månen, och dammet när något byggs
export const molnbit = (s = 0) => bild('molnbit' + s, 60, 22, (P) => moln(P, 30, 15, s, rnd(3 + s)), false);
export const mas = (fi = 0) => bild('mas' + fi, 9, 5, (P) => { const c = 0x6c5c6c, u = fi ? 1 : 3; P.px(4, 2, c); P.px(3, fi ? 1 : 2, c); P.px(5, fi ? 1 : 2, c); P.px(2, u - (fi ? 0 : 1), c); P.px(6, u - (fi ? 0 : 1), c); P.px(1, fi ? 0 : 3, c); P.px(7, fi ? 0 : 3, c); P.px(4, 3, 0xfff8ec); }, false);
// frimärket i Gästboken: tandad kant och en färg per märke (-1 = tomt)
export const frimarke = (f = 0) => bild('frim' + f, 24, 30, (P) => { const r = f < 0 ? [0xf6ead4, 0xe8d8b8, 0xd4c09c] : [TEAL, PAL.rod, GULD, PAL.lila, PAL.bla, LOV][f % 6]; P.rect(1, 1, 21, 27, f < 0 ? 0xf0e2c4 : 0xfffaf0);
  for(let x = 2; x < 22; x += 3){ P.px(x, 1, 0xd8c09a); P.px(x, 27, 0xd8c09a); } for(let y = 2; y < 27; y += 3){ P.px(1, y, 0xd8c09a); P.px(21, y, 0xd8c09a); }
  P.rect(3, 3, 17, 23, r[2]); P.rect(3, 3, 17, 1, r[1]); P.rect(4, 4, 15, 21, r[0]); }, f >= 0);
export const mane = () => bild('mane', 24, 24, (P) => { P.ellips(12, 12, 10, 10, 0xb8b0d8); P.ellips(12, 12, 8, 8, 0xf6ead4); P.ellips(11, 11, 7, 7, 0xfff8ec); P.rect(8, 8, 3, 2, 0xe4d4c0); P.rect(14, 12, 2, 2, 0xe4d4c0); P.rect(9, 15, 4, 1, 0xe4d4c0); }, false);
export const damm = (i = 0) => bild('damm' + i, 12, 12, (P) => { const r = 3 + i; P.ellips(6, 6, r, r, 0xdcc8a8); P.ellips(5, 5, r - 1, r - 1, 0xf6ead4); P.rect(4, 3, 2, 1, 0xfffaf0); }, false);

// ---------- palm, hållplats, dörr och blomlådor ----------
export const palm = (v = 0) => bild('palm' + v, 34, 48, (P) => {
  const fot = 45, tx = (y) => 15 + Math.round(Math.sin((fot - y) / 15) * (v ? -3 : 3));
  P.skugga(17, fot, 9, 1);
  for(let y = 17; y <= fot; y++){ const x = tx(y), b = y > fot - 3 ? 5 : 4; P.rect(x, y, b, 1, TR[2]); P.px(x, y, TR[0]); P.px(x + 1, y, TR[1]); P.px(x + b - 1, y, TR[3]); if(y % 4 === 0) P.rect(x, y, b, 1, TR[3]); if(y % 4 === 1) P.rect(x, y, 2, 1, TR[0]); }
  const cx = tx(17) + 2, cy = 15;
  const blad = (vx, vy, l, mork) => { let x = cx, y = cy, fall = vy; for(let i = 0; i < l; i++){ x += vx; y += fall; fall += 0.13; const b = Math.max(1, Math.round(Math.sin(Math.PI * Math.min(1, (i + 2) / (l + 1))) * 3)); const X = Math.round(x), Y = Math.round(y);
    P.rect(X, Y, 2, 1, mork ? LOV[2] : LOV[0]); P.rect(X, Y + 1, 2, b, mork ? LOV[3] : i % 3 === 2 ? LOV[2] : LOV[1]); if(i % 2) P.px(X, Y + 1 + b, mork ? LOV[3] : LOV[2]); } };
  blad(1.1, -0.9, 13, 1); blad(-1.1, -0.9, 13, 1); blad(1.3, -0.1, 11, 1); blad(-1.3, -0.1, 11, 1);
  blad(0.5, -1.4, 14, 0); blad(-0.5, -1.4, 14, 0); blad(1.35, -0.55, 11, 0); blad(-1.35, -0.55, 11, 0);
  for(const [x, y] of [[-3, 1], [1, 2], [-1, 3]]) boll(P, cx + x, cy + y, 1, 1, [TR[1], TR[2], TR[3]]);
});
export const hallplats = () => bild('hallplats', 14, 34, (P) => {
  P.skugga(7, 32, 4, 1); P.rect(6, 11, 2, 21, TEAL[3]); P.rect(6, 11, 1, 21, TEAL[1]); lada(P, 4, 30, 6, 2, ST);
  boll(P, 7, 6, 5, 5, [TEAL[1], TEAL[2], TEAL[3]]); P.rect(3, 4, 8, 4, 0xfffaf0); P.rect(4, 5, 2, 1, TEAL[1]); P.rect(7, 5, 3, 1, TEAL[1]); P.rect(3, 7, 8, 1, PAL.rod[1]); P.px(4, 8, MORK); P.px(9, 8, MORK);
  lada(P, 3, 14, 8, 6, VIT); P.rect(4, 16, 6, 1, 0xb49c80); P.rect(4, 18, 4, 1, 0xb49c80);
});
export const dorr = () => bild('dorr', 20, 42, (P) => {
  // öppningen i väggen, glasdörren uppställd och den randiga markisen över gästerna
  lada(P, 1, 11, 6, 30, TR); P.rect(2, 13, 4, 28, 0xffe6b4); P.rect(2, 13, 4, 6, 0xfff4d0); P.rect(2, 19, 4, 1, TR[2]);
  lada(P, 7, 14, 3, 27, TEAL); P.rect(8, 16, 1, 14, 0xc8f0f4); P.px(8, 32, GULD[1]);
  for(let y = 0; y < 6; y++) for(let x = 0; x < 8 + y * 1.6; x++) P.px(2 + x, 5 + y, (x >> 2) % 2 ? VIT[y > 3 ? 2 : 0] : PAL.rod[y < 1 ? 0 : y > 3 ? 2 : 1]);
  for(let x = 0; x < 16; x++) if(x % 4 < 3) P.px(2 + x, 11, (x >> 2) % 2 ? VIT[2] : PAL.rod[2]);
  P.rect(1, 3, 6, 2, GULD[1]); P.rect(1, 3, 6, 1, GULD[0]);
});
export const lykta = () => bild('lykta', 9, 14, (P) => { P.rect(1, 1, 5, 1, TR[3]); P.rect(5, 1, 1, 2, TR[3]); lada(P, 3, 3, 5, 2, [ST[2], ST[3], ST[4]]); P.rect(3, 5, 5, 5, 0xffe070); P.rect(4, 5, 2, 4, 0xfffbd8); P.rect(3, 10, 5, 1, ST[3]); });
export const blomlada = (v = 0) => bild('blomlada' + (v % 3), 12, 12, (P) => {
  const b = [PAL.rod, ROSA, GULD][v % 3]; for(let i = 0; i < 5; i++) boll(P, 2 + i * 2, 5 + (i % 2), 1, 2, LOV);
  for(const [x, y] of [[1, 3], [4, 2], [7, 3], [9, 5], [3, 5], [6, 5]]){ P.rect(x, y, 2, 2, b[1]); P.px(x, y, b[0]); }
  P.px(9, 8, LOV[1]); P.px(10, 9, LOV[2]); lada(P, 0, 7, 9, 3, TR); P.rect(0, 10, 3, 1, TR[3]);
});

// ---------- bussen ----------
export const buss = (fi = 0) => bild('buss' + fi, 62, 30, (P) => {
  P.skugga(31, 28, 28, 1);
  // karossen i två färger med rundad front
  P.rect(3, 4, 55, 20, TEAL[2]); P.rect(5, 2, 51, 2, 0xfffaf0); P.rect(4, 3, 53, 1, 0xf6ead4); P.rect(2, 7, 1, 15, TEAL[2]); P.rect(58, 6, 1, 17, TEAL[3]);
  P.rect(3, 4, 55, 2, TEAL[1]); P.rect(3, 4, 55, 1, TEAL[0]); P.rect(2, 14, 57, 3, 0xfffaf0); P.rect(2, 16, 57, 1, 0xdcc8a8); P.rect(2, 21, 57, 3, TEAL[3]); P.rect(3, 17, 40, 1, TEAL[1]);
  // bagage på taket
  lagg(P, 26, -1, 26, 5, (Q) => { lada(Q, 1, 1, 7, 3, PAL.rod); lada(Q, 9, 2, 6, 2, GULD); lada(Q, 16, 1, 8, 3, PAL.lila); });
  // fönster med passagerare
  for(let i = 0; i < 5; i++){ const x = 12 + i * 8; P.rect(x - 1, 6, 8, 8, TEAL[3]); P.rect(x, 7, 6, 6, 0xffe6b4); P.rect(x, 7, 6, 2, 0xfff6dc); if(i !== 2){ const hf = [0x84522e, 0xf0c85c, 0, 0x443c58, 0xd8543e][i]; P.rect(x + 1, 9, 4, 4, [0xf4c298, 0xaa7044, 0, 0xfbd8b8, 0x7c4c30][i]); P.rect(x + 1, 9, 4, 1, hf); P.px(x + 1, 11, MORK); P.px(x + 3, 11, MORK); } }
  P.rect(2, 7, 8, 7, TEAL[3]); P.rect(3, 7, 6, 6, 0xb8e8f4); P.rect(3, 7, 2, 6, 0xe4f8fc); P.px(6, 8, 0xe4f8fc);
  P.rect(51, 6, 7, 16, TEAL[4]); P.rect(52, 7, 2, 13, 0xffe6b4); P.rect(55, 7, 2, 13, 0xffe6b4); P.rect(52, 7, 2, 3, 0xfff6dc); P.rect(55, 7, 2, 3, 0xfff6dc);
  // ljus, kofångare, hjul
  P.rect(2, 18, 2, 2, fi % 2 ? 0xfffbd8 : 0xfff0a0); P.rect(57, 18, 2, 2, PAL.rod[1]); P.rect(1, 22, 4, 2, ST[1]); P.rect(56, 22, 4, 2, ST[1]);
  for(const x of [13, 45]){ P.ellips(x, 24, 5, 4, TEAL[4]); P.ellips(x, 24, 4, 4, 0x3c3242); P.ellips(x, 24, 2, 2, ST[0]); P.px(x, 24, ST[3]); P.px(x + (fi % 2 ? 1 : -1), 23, 0xfffaf0); P.px(x + (fi % 2 ? -1 : 1), 25, ST[2]); }
});

// ---------- resväskor, städvagn ----------
export const vaska = (f = 0) => bild('vaska' + f, 10, 12, (P) => {
  const r = [PAL.rod, TEAL, GULD, PAL.lila, PAL.bla][f % 5]; P.rect(3, 1, 4, 1, ST[3]); P.px(3, 2, ST[3]); P.px(6, 2, ST[3]);
  lada(P, 1, 3, 8, 7, r); P.rect(2, 3, 1, 7, r[2]); P.rect(7, 3, 1, 7, r[2]); P.px(4, 5, 0xfffaf0); P.px(5, 5, 0xfffaf0); P.px(4, 6, GULD[1]); P.px(5, 7, 0xfffaf0); P.px(2, 10, MORK); P.px(7, 10, MORK);
});
export const stadvagn = () => bild('stadvagn', 16, 19, (P) => {
  P.rect(12, 1, 1, 8, TR[1]); P.rect(11, 1, 3, 2, ROSA[1]); P.rect(11, 1, 3, 1, ROSA[0]);
  for(let i = 0; i < 3; i++) P.rect(2, 4 + i * 2, 5, 2, [VIT[0], TEAL[0], ROSA[0]][i]); P.rect(2, 5, 5, 1, VIT[2]); P.rect(2, 7, 5, 1, TEAL[1]);
  P.rect(8, 5, 2, 4, 0x6cc4e4); P.px(8, 4, 0xfffaf0); lada(P, 1, 9, 13, 2, ST); lada(P, 2, 11, 11, 5, PAL.bla); P.rect(4, 13, 3, 1, 0xfffaf0); P.rect(2, 17, 2, 1, MORK); P.rect(11, 17, 2, 1, MORK);
});

// ---------- önskebubblan ----------
const MINI = {
  hav(P, x, y){ P.rect(x, y, 10, 4, 0xffd8a8); boll(P, x + 6, y + 3, 2, 2, [0xfffbd8, 0xffe070, 0xffc860]); P.rect(x, y + 4, 10, 4, 0x4cacc8); P.rect(x, y + 4, 10, 1, 0xfff4c4); P.rect(x + 1, y + 6, 3, 1, 0xc8f0f4); P.rect(x + 6, y + 7, 3, 1, 0xc8f0f4); },
  lyx(P, x, y){ P.rect(x, y, 10, 1, GULD[1]); P.rect(x, y, 1, 8, GULD[2]); P.rect(x + 9, y, 1, 8, GULD[2]); P.rect(x + 1, y + 4, 3, 2, 0xfffaf0); P.rect(x + 1, y + 5, 3, 1, VIT[2]); P.rect(x + 4, y + 4, 5, 2, VINROD[1]); P.rect(x + 4, y + 4, 5, 1, VINROD[0]); P.rect(x + 1, y + 6, 8, 1, GULD[3]); P.px(x + 4, y + 1, VINROD[1]); P.px(x + 5, y + 1, VINROD[1]); },
  mat(P, x, y){ boll(P, x + 5, y + 3, 3, 3, [ST[0], ST[1], ST[2]]); P.rect(x, y + 5, 11, 3, 0xfffaf0); P.rect(x + 1, y + 5, 9, 1, ST[2]); P.rect(x + 1, y + 6, 9, 1, VIT[2]); P.rect(x, y + 7, 11, 1, 0xfffaf0); P.px(x + 5, y, GULD[2]); P.px(x + 3, y + 2, 0xffffff); },
  pool(P, x, y){ P.rect(x, y + 4, 10, 4, 0x5cb8e0); P.rect(x, y + 4, 10, 1, 0xc8f0f8); P.rect(x + 1, y + 6, 3, 1, 0xa8e4f0); P.ellips(x + 3, y + 3, 2, 1, PAL.rod[1]); P.px(x + 3, y + 3, 0xfffaf0); P.rect(x + 6, y, 1, 7, ST[2]); P.rect(x + 9, y, 1, 7, ST[2]); P.rect(x + 7, y + 1, 2, 1, ST[1]); P.rect(x + 7, y + 3, 2, 1, ST[1]); },
  klocka(P, x, y){ boll(P, x + 5, y + 4, 4, 3, GULD); P.rect(x, y + 7, 10, 1, TR[3]); P.rect(x + 1, y + 6, 9, 1, GULD[2]); P.px(x + 5, y, GULD[3]); },
  spa(P, x, y){ P.ellips(x + 5, y + 5, 4, 2, TR[1]); P.rect(x + 1, y + 4, 9, 1, 0x8cd8ec); P.rect(x + 2, y + 7, 7, 1, TR[3]); for(const [a, b] of [[2, 2], [5, 0], [7, 2], [4, 3]]) P.px(x + a, y + b, 0x8cc8e0); P.px(x + 5, y + 1, 0xb8e0ec); },
};
export const onske = (namn) => bild('onske' + namn, 16, 16, (P) => {
  P.rect(2, 1, 12, 12, 0xfffaf0); P.rect(1, 2, 14, 10, 0xfffaf0); P.rect(2, 12, 12, 1, VIT[2]); P.rect(5, 13, 3, 1, 0xfffaf0); P.px(5, 14, 0xfffaf0);
  (MINI[namn] || MINI.hav)(P, 3, 3);
});

// ---------- byggnadsdelar ----------
// ett fönster med havsutsikt, spröjs, karm och ev. gardiner
function fonster(P, x, y, w, h, o = {}){
  const k = o.karm || [0xfffaf0, 0xf0dfc4, 0xc8a884], v = Math.round(h * 0.56);
  P.rect(x - 2, y - 2, w + 4, h + 4, k[2]); P.rect(x - 2, y - 2, w + 3, h + 3, k[0]); P.rect(x - 1, y - 1, w + 2, h + 2, k[1]);
  P.rect(x, y, w, h, 0xffdcae); P.rect(x, y, w, Math.round(h * 0.28), 0xb4e4ea); P.rect(x, y + Math.round(h * 0.28), w, 1, 0xffeccc);
  if(o.hav) boll(P, x + w - 5, y + v - 1, 3, 3, [0xfffbd8, 0xffe88c, 0xffd070]);
  P.rect(x, y + v, w, h - v, 0x54b4cc); P.rect(x, y + v, w, 1, 0xfff4c4); P.rect(x, y + h - 2, w, 2, 0x3c98b8);
  for(let i = 1; i < w - 2; i += 5) P.rect(x + i, y + v + 2 + (i % 2), 2, 1, 0xb8ecf2);
  P.rect(x + (w >> 1), y, 1, h, k[1]); if(!o.hav) P.rect(x, y + (h >> 1) - 1, w, 1, k[1]); P.rect(x, y, w, 1, k[2]);
  P.px(x + 1, y + 2, 0xffffff); P.px(x + 2, y + 1, 0xffffff);
  P.rect(x - 3, y + h + 1, w + 6, 1, k[0]); P.rect(x - 3, y + h + 2, w + 6, 1, k[2]);
  if(o.gardin){ const g = o.gardin, b = 4; for(let j = 0; j < h + 4; j++){ const in1 = j > h * 0.55 ? 1 : 0; for(let i = 0; i < b - in1; i++){ const c = g[i === 0 ? 0 : i === 2 ? 2 : 1]; P.px(x - 3 + i, y - 2 + j, c); P.px(x + w + 2 - i, y - 2 + j, g[i === 0 ? 2 : i === 2 ? 0 : 1]); } }
    P.rect(x - 3, y + Math.round(h * 0.55) - 2, 3, 1, GULD[1]); P.rect(x + w, y + Math.round(h * 0.55) - 2, 3, 1, GULD[1]);
    P.rect(x - 5, y - 4, w + 10, 2, o.stang ? o.stang[1] : TR[2]); P.rect(x - 5, y - 4, w + 10, 1, o.stang ? o.stang[0] : TR[1]); P.px(x - 6, y - 4, GULD[1]); P.px(x + w + 5, y - 4, GULD[1]); }
}
function tavla(P, x, y, w, h, motiv, r = GULD){ lagg(P, x - 1, y - 1, w + 2, h + 2, (Q) => { lada(Q, 1, 1, w, h, r); Q.rect(2, 2, w - 2, h - 2, 0xffe0b4);
  if(motiv === 0){ Q.rect(2, h - 3, w - 2, 3, 0x4cacc8); Q.rect(2, h - 3, w - 2, 1, 0xfff4c4); Q.rect(w >> 1, 3, 1, h - 5, TR[3]); Q.rect((w >> 1) + 1, 4, 2, h - 6, 0xfffaf0); }
  if(motiv === 1){ Q.rect(2, 2, w - 2, h - 2, 0xc8ece4); boll(Q, (w >> 1) + 1, (h >> 1) + 1, 2, 2, ROSA); Q.px((w >> 1) + 1, h - 2, LOV[2]); }
  if(motiv === 2){ Q.rect(2, 2, w - 2, h - 2, 0xb4e4ea); for(let i = 0; i < 4; i++) Q.rect(3 + i, h - 2 - i, w - 4 - i * 2, 1, i > 2 ? 0xfffaf0 : LOV[2]); } }); }
function vaxtI(Q, x, y, r, stor = 0){ // y = krukans fot
  for(const [dx, l, m] of [[-4, 8, 2], [4, 8, 2], [-3, 11, 1], [3, 11, 1], [-1, 13, 0], [1, 12, 1]]) for(let i = 0; i < l + stor; i++){ const t = i / (l + stor), X = x + Math.round(dx * t * t * 1.3), Y = y - 5 - i + Math.round(t * t * Math.abs(dx)); Q.rect(X, Y, i > 2 && i < l - 2 ? 2 : 1, 1, LOV[m]); }
  lada(Q, x - 3, y - 6, 7, 2, r); lada(Q, x - 2, y - 4, 5, 4, r);
}

// fasaden: ytterväggar med hörnstenar, putsade mellanväggar och bjälklag
export function fasad(h, antal){
  return bild('fasad' + h, GEO.BB, h, (P) => {
    P.rect(0, 0, GEO.BB, h, PUTS[1]);
    for(let y = 0; y < h; y += 6) for(const x of [0, GEO.BB - 3]){ const st = (y / 6) % 2 ? PAL.tak : PUTS; P.rect(x, y, 3, 6, st[1]); P.rect(x, y, 3, 1, st[0]); P.rect(x, y + 5, 3, 1, st[2]); P.px(x + 2, y + 2, st[2]); }
    for(const x of [GEO.TRAPP + GEO.TRAPPB - 4, GEO.SLOT[0] + 38, GEO.SLOT[1] + 38]){ P.rect(x, 0, 2, h, TR[1]); P.rect(x, 0, 1, h, TR[0]); P.rect(x + 1, 0, 1, h, TR[2]); }
    for(let k = 0; k <= antal; k++){ const y = h + vaningTopp(k); if(y < 0) continue; P.rect(0, y, GEO.BB, 3, TR[2]); P.rect(0, y, GEO.BB, 1, TR[0]); P.rect(0, y + 2, GEO.BB, 1, TR[4]); for(let x = 2; x < GEO.BB; x += 4) P.px(x, y + 1, TR[1]); }
  }, false);
}
// hisschaktet med skenor, vajer och våningsskylt, och hisskorgen i mässing
export const trapphus = (k) => bild('trapp' + k, GEO.TRAPPB, k === 0 ? GEO.LOBBY - 3 : RH, (P) => {
  const h = P.h, w = 14; P.rect(0, 0, w, h, 0x7a5c58); for(let y = 0; y < h; y += 4){ P.rect(0, y + 3, w, 1, 0x68494a); for(let x = (y / 4) % 2 ? 1 : 4; x < w; x += 6) P.rect(x, y, 1, 3, 0x68494a); }
  P.rect(0, 0, w, 2, 0x573a3e); for(const x of [1, 11]){ P.rect(x, 0, 2, h, ST[2]); P.rect(x, 0, 1, h, ST[0]); } P.rect(6, 0, 1, h, 0x4a3438); P.rect(8, 0, 1, h, 0x4a3438);
  P.rect(0, h - 2, w, 2, TR[2]); P.rect(0, h - 2, w, 1, GULD[1]);
  if(k) lagg(P, 2, 1, 11, 11, (Q) => { lada(Q, 1, 1, 9, 9, GULD); Q.rect(2, 2, 7, 7, 0x35304e); text3(Q, String(k), 4, 3, 0xfff0a0); });
}, false);
export const hiss = () => bild('hiss', 18, 38, (P) => {
  P.rect(3, 6, 12, 28, 0xf2d49c); P.rect(3, 6, 12, 2, 0xfff4c8); for(const x of [6, 9, 12]) P.rect(x, 8, 1, 17, 0xe0bc80); P.rect(3, 25, 12, 1, GULD[2]); P.rect(3, 26, 12, 8, VINROD[1]); P.rect(3, 26, 12, 1, VINROD[0]);
  P.rect(7, 4, 4, 2, 0xfff8d0); for(const x of [1, 15]){ P.rect(x, 4, 2, 31, GULD[1]); P.rect(x, 4, 1, 31, GULD[0]); }
  lada(P, 1, 2, 16, 3, GULD); P.rect(8, 0, 2, 2, ST[2]); lada(P, 1, 34, 16, 3, GULD);
});

// lobbyn: tapet, bröstpanel, nyckeltavla, klocka, fönster, ljuskronor och marmorgolv med röd löpare
export const lobbyVagg = (jul) => bild('lobby' + (jul ? 'j' : ''), GEO.IN1 - GEO.TRAPP - GEO.TRAPPB - 2, GEO.LOBBY - 3, (P) => {
  const w = P.w, h = P.h, g = h - 5, pan = g - 15;
  for(let x = 0; x < w; x++) for(let y = 0; y < pan; y++) P.px(x, y, (x % 12) < 6 ? 0xffeccc : 0xfde2b8);
  for(let x = 3; x < w; x += 12) for(let y = 7; y < pan - 2; y += 7){ P.px(x, y, 0xf0c890); P.rect(x - 1, y + 1, 3, 1, 0xf0c890); P.px(x, y + 2, 0xf0c890); }
  // taklist och bröstpanel i havsgrönt
  P.rect(0, 0, w, 3, 0xfffaf0); P.rect(0, 2, w, 1, 0xdcc8a8); for(let x = 1; x < w; x += 4) P.px(x, 1, 0xdcc8a8); P.rect(0, 3, w, 1, 0xe8cc9c);
  P.rect(0, pan, w, 15, TEAL[2]); P.rect(0, pan, w, 1, GULD[0]); P.rect(0, pan + 1, w, 1, GULD[2]); P.rect(0, g - 2, w, 2, TEAL[3]);
  for(let x = 3; x < w - 8; x += 14){ P.ram(x, pan + 4, 11, 8, TEAL[3]); P.rect(x, pan + 4, 11, 1, TEAL[3]); P.rect(x + 1, pan + 11, 10, 1, TEAL[1]); P.rect(x + 10, pan + 5, 1, 7, TEAL[1]); }
  // marmorgolvet och löparen
  for(let y = 0; y < 5; y++) for(let x = 0; x < w; x++) P.px(x, g + y, ((x + y * 2) >> 3) % 2 ? 0xfff4e0 : 0xd8c4b0); P.rect(0, g, w, 1, 0xb49c80);
  P.rect(38, g + 2, w - 38, 3, VINROD[1]); P.rect(38, g + 2, w - 38, 1, GULD[1]); for(let x = 40; x < w; x += 6) P.px(x, g + 4, VINROD[0]);
  // nyckeltavlan bakom disken
  lagg(P, 4, 6, 28, 17, (Q) => { lada(Q, 1, 1, 26, 15, TR); for(let i = 0; i < 10; i++){ const x = 3 + (i % 5) * 5, y = 3 + (i / 5 | 0) * 6; Q.rect(x, y, 4, 5, TR[3]); Q.rect(x, y, 4, 1, TR[4]); if(i !== 3 && i !== 6){ Q.px(x + 1, y + 1, GULD[0]); Q.rect(x + 1, y + 2, 1, 2, GULD[1]); Q.px(x + 2, y + 3, [PAL.rod[1], TEAL[1], GULD[0]][i % 3]); } } });
  // klockan och tavlan
  lagg(P, 35, 7, 13, 13, (Q) => { boll(Q, 6, 6, 5, 5, GULD); Q.ellips(6, 6, 4, 4, 0xfffaf0); Q.rect(6, 3, 1, 4, MORK); Q.rect(6, 6, 3, 1, PAL.rod[1]); Q.px(6, 2, TR[3]); Q.px(6, 10, TR[3]); Q.px(2, 6, TR[3]); Q.px(10, 6, TR[3]); });
  tavla(P, 52, 8, 15, 11, 0);
  for(const x of [77, 105]) fonster(P, x, 8, 15, 14, { gardin: PAL.rod, hav: x > 90 });
  // vägglampetter
  for(const x of [71, 99]) lagg(P, x - 2, 9, 7, 9, (Q) => { Q.rect(2, 1, 3, 3, 0xfff0a0); Q.rect(3, 1, 1, 2, 0xfffbe0); Q.rect(3, 4, 1, 3, GULD[2]); Q.px(2, 6, GULD[1]); });
  if(jul){ for(let x = 0; x < w; x++){ const y = 4 + Math.round(Math.abs(Math.sin(x / 9)) * 3); P.px(x, y, LOV[3]); P.px(x, y + 1, LOV[x % 3 ? 2 : 1]); } for(let x = 5; x < w; x += 7){ const y = 6 + Math.round(Math.abs(Math.sin(x / 9)) * 3); P.rect(x, y, 2, 2, [PAL.rod[1], GULD[1], TEAL[1]][(x / 7 | 0) % 3]); P.px(x, y, 0xfffaf0); } }
}, false);
export const disk = () => bild('disk', 36, 24, (P) => {
  lada(P, 2, 9, 31, 14, TR); P.rect(2, 21, 31, 2, TR[3]);
  for(const x of [4, 24]){ P.rect(x, 12, 7, 8, TR[3]); P.rect(x + 1, 13, 6, 7, TR[2]); P.rect(x + 1, 19, 6, 1, TR[1]); }
  // guldsnäckan
  boll(P, 17, 16, 4, 3, GULD); for(const x of [14, 16, 18, 20]) P.px(x, 15, GULD[3]); P.rect(15, 19, 5, 1, GULD[2]);
  // skivan i marmor
  P.rect(0, 7, 35, 2, 0xfffaf0); P.rect(0, 8, 35, 1, 0xdcc8a8); P.px(6, 7, 0xd8c4b0); P.px(21, 7, 0xd8c4b0);
  // ringklocka, gästbok och blommor
  boll(P, 29, 5, 3, 2, GULD); P.rect(26, 6, 7, 1, GULD[3]); P.px(29, 2, GULD[2]); P.px(28, 4, 0xfffbe0);
  P.rect(18, 5, 6, 2, 0xfffaf0); P.rect(18, 6, 6, 1, VIT[2]); P.px(21, 5, PAL.rod[1]);
  lada(P, 3, 4, 4, 3, PAL.bla); P.px(3, 3, LOV[2]); P.px(5, 3, LOV[1]); P.rect(2, 1, 2, 2, ROSA[1]); P.rect(5, 1, 2, 2, GULD[1]); P.px(4, 2, ROSA[0]);
});
export const vaxt = (v = 0) => bild('vaxt' + v, 16, 24, (P) => { P.skugga(8, 22, 5, 1); vaxtI(P, 8, 22, v ? TEAL : PAL.tak, 2); });
export const soffa = () => bild('soffa', 28, 16, (P) => {
  P.skugga(14, 14, 12, 1); P.rect(4, 1, 20, 7, VINROD[1]); P.rect(4, 1, 20, 1, VINROD[0]); for(const x of [9, 14, 19]) P.px(x, 4, GULD[1]);
  lada(P, 1, 4, 4, 9, VINROD); lada(P, 23, 4, 4, 9, VINROD); lada(P, 5, 7, 9, 3, VINROD); lada(P, 14, 7, 9, 3, VINROD); P.rect(5, 10, 18, 3, VINROD[2]);
  lagg(P, 15, 3, 8, 7, (Q) => lada(Q, 1, 1, 5, 5, GULD)); P.rect(2, 13, 2, 2, TR[3]); P.rect(24, 13, 2, 2, TR[3]);
});
export const julgran = () => bild('gran', 22, 34, (P) => {
  P.skugga(11, 32, 7, 1); P.rect(9, 27, 4, 3, TR[3]); lada(P, 7, 29, 8, 3, PAL.rod);
  for(const [y0, b, n] of [[17, 9, 10], [10, 7, 9], [4, 5, 8]]) for(let y = 0; y < n; y++){ const hw = Math.round(1 + (b - 1) * y / (n - 1)); for(let x = -hw; x <= hw; x++) P.px(11 + x, y0 + y, y === n - 1 ? LOV[3] : x < -hw * 0.3 ? LOV[1] : x < hw * 0.5 ? LOV[2] : LOV[3]); }
  for(const [x, y, r] of [[8, 9, PAL.rod], [13, 11, GULD], [7, 16, TEAL], [12, 17, PAL.rod], [16, 18, ROSA], [5, 23, GULD], [10, 24, TEAL], [15, 24, PAL.rod], [18, 26, GULD]]){ P.rect(x, y, 2, 2, r[1]); P.px(x, y, r[0]); }
  for(let x = -5; x <= 5; x++) P.px(11 + x, 14 + Math.round(x * 0.3), GULD[0]); for(let x = -7; x <= 7; x++) P.px(11 + x, 21 + Math.round(x * 0.3), GULD[0]);
  P.rect(10, 1, 3, 3, GULD[1]); P.px(11, 0, GULD[0]); P.px(9, 2, GULD[1]); P.px(13, 2, GULD[2]); P.px(11, 2, 0xfffbe0);
});

// ---------- strandfesten (fredag–söndag): lyktorna, facklan, bålbordet och noterna ----------
export const girlang = (w, fi = 0, sag = 5) => bild(`girl${w}_${fi % 2}_${sag}`, w, sag + 11, (P) => {
  const n = Math.max(2, Math.round(w / 15)), y = (x) => { const s = (x / (w - 1) * 2) % 1; return Math.round(1 + sag * 4 * s * (1 - s)); };
  for(let x = 0; x < w; x++) P.px(x, y(x), 0x7c4a2a);
  const F = [PAL.rod, GULD, TEAL, ROSA, LOV];
  for(let i = 0; i < n; i++){ const x = Math.round((i + 0.5) * w / n), t = y(x) + 1, r = F[i % 5], lj = (i + fi) % 2;
    lagg(P, x - 4, t - 1, 9, 10, (Q) => { Q.rect(3, 1, 3, 1, TR[2]); Q.rect(2, 2, 5, 5, r[1]); Q.rect(1, 3, 7, 3, r[1]); Q.rect(1, 3, 1, 3, r[0]); Q.rect(2, 2, 3, 1, r[0]); Q.rect(2, 6, 5, 1, r[2]); Q.rect(7, 3, 1, 3, r[2]); if(lj) Q.rect(3, 3, 3, 3, 0xfff4b8); else Q.rect(3, 4, 2, 1, r[0]); Q.rect(3, 7, 3, 1, TR[2]); }); }
}, false);
export const fackla = (fi = 0) => bild('fackla' + (fi % 3), 11, 34, (P) => {
  P.skugga(5, 32, 3, 1); P.rect(4, 13, 3, 19, TR[2]); P.rect(4, 13, 1, 19, TR[1]); P.rect(6, 13, 1, 19, TR[3]); for(const y of [17, 23, 29]) P.rect(4, y, 3, 1, TR[3]);
  lada(P, 2, 10, 7, 4, TR); P.rect(3, 12, 5, 1, TR[3]);
  const h = [8, 7, 9][fi % 3], d = [0, 1, -1][fi % 3];
  for(let y = 0; y < h; y++){ const b = Math.min(3, Math.round(y * 0.62)), m = 5 + Math.round(d * (1 - y / h)); P.rect(m - b, 10 - h + y, b * 2 + 1, 1, y > h - 3 ? 0xffc850 : 0xf08a34); if(b > 1) P.rect(m - b + 1, 10 - h + y, b * 2 - 1, 1, 0xffe070); }
  P.rect(4, 8, 3, 2, 0xfffbd8);
});
export const balbord = () => bild('balbord', 30, 26, (P) => {
  P.skugga(15, 24, 13, 1); lada(P, 3, 16, 3, 8, TR); lada(P, 24, 16, 3, 8, TR);
  P.rect(1, 12, 28, 7, 0xe8c890); for(let x = 1; x < 29; x++){ const s = x % 3; P.rect(x, 13, 1, 5 + (x * 5) % 3, s === 0 ? 0xf6dfa4 : s === 1 ? 0xdcb878 : 0xb88e54); } P.rect(1, 12, 28, 1, 0xfff2c8);
  for(let x = 2; x < 28; x += 5){ P.px(x + 1, 12, ROSA[1]); P.px(x, 13, ROSA[0]); P.px(x + 2, 13, ROSA[2]); P.px(x + 1, 13, GULD[1]); }
  lagg(P, 8, 2, 13, 11, (Q) => { Q.rect(1, 4, 11, 4, 0xf08a5c); Q.rect(1, 4, 11, 1, 0xffb884); Q.rect(1, 5, 1, 2, 0xc8f0f4); Q.rect(2, 8, 9, 1, 0xd0603c); Q.rect(4, 9, 5, 1, 0xa8e4f0); Q.rect(3, 2, 3, 3, GULD[1]); Q.px(4, 3, GULD[0]); Q.rect(7, 3, 3, 2, PAL.rod[1]); Q.rect(9, 0, 1, 5, PAL.rod[1]); Q.px(9, 2, 0xfffaf0); });
  for(const [x, r] of [[2, TEAL], [22, ROSA]]) lagg(P, x, 5, 7, 8, (Q) => { Q.rect(1, 2, 4, 5, r[1]); Q.rect(1, 2, 1, 5, r[0]); Q.rect(1, 6, 4, 1, r[2]); Q.rect(4, 0, 1, 3, 0xfffaf0); Q.px(1, 1, GULD[1]); });
});
export const not = (i = 0) => bild('not' + (i % 3), 9, 11, (P) => { const r = [TEAL, ROSA, GULD][i % 3]; P.rect(5, 1, 1, 7, r[1]); P.rect(5, 1, 3, 2, r[1]); P.rect(2, 6, 4, 3, r[1]); P.px(2, 6, r[0]); P.px(3, 6, r[0]); P.rect(3, 8, 3, 1, r[2]); });

// ---------- rummen ----------
// niva 1 Enkel · 2 Standard · 3 Komfort · 4 Lyx; v = färgställning 0–2; tema 'strand' | 'disco' (bara utseende)
const PLANK = [[0xfff2da, 0xf4dfba, 0xe2c496], [0xe4f2e0, 0xd0e6d2, 0xaccbb2], [0xffe8dc, 0xf8d4c4, 0xdcae9c]];
const RAND = [[0xffeebc, 0xfadc98], [0xffe2dc, 0xf8c8c4], [0xdcf0f4, 0xc0e0ec]];
const MONSTER = [[0x54b4aa, 0x46a298, 0x9ee0d4], [0x9468b0, 0x84589e, 0xd0a8e0], [0x84ac68, 0x74985a, 0xc4dc98]];
const DAMAST = [[0xb0404c, 0x9c3444, 0xd86c70], [0x445c9c, 0x3a4e88, 0x7890cc], [0x348460, 0x2c7252, 0x68b48c]];
const SANG = { 1: [PAL.bla, TEAL, ROSA], 2: [PAL.bla, ROSA, TEAL], 3: [PAL.rod, GULD, PAL.rod], 4: [VINROD, MARIN, SMARAGD] };
const GARD = { 2: [TEAL, PAL.rod, PAL.bla], 3: [PAL.rod, GULD, [0xfffaf0, 0xf6ead4, 0xdcc8a8]], 4: [GULD, GULD, GULD] };
function golv(P, w, h, stil){
  const y = h - 5;
  if(stil === 'marmor') for(let j = 0; j < 5; j++) for(let x = 0; x < w; x++) P.px(x, y + j, ((x + j * 2) >> 3) % 2 ? 0xfff4e0 : 0xd8c4b0);
  else if(stil === 'sand'){ P.rect(0, y, w, 5, 0xf0d498); for(let x = 0; x < w; x += 5){ P.rect(x, y + 1 + (x % 3), 3, 1, 0xdcb87a); P.px(x + 2, y + 3, 0xfae8b8); } }
  else if(stil === 'disco') for(let j = 0; j < 5; j++) for(let x = 0; x < w; x++) P.px(x, y + j, [0xff7ccc, 0x5cd8d0, 0xf6d050, 0xa874d0][(((x + j) / 6 | 0) + (j > 2 ? 2 : 0)) % 4]);
  else { const t = stil === 'fin' ? [0xe0a468, 0xc88848, 0xa86834] : [TR[1], TR[2], TR[3]]; P.rect(0, y, w, 5, t[1]); P.rect(0, y, w, 1, t[0]); P.rect(0, y + 2, w, 1, t[2]); P.rect(0, y + 4, w, 1, t[2]); for(let x = 4; x < w; x += 11){ P.px(x, y + 1, t[2]); P.px(x + 5, y + 3, t[2]); P.rect(x + 2, y + 1, 3, 1, t[0]); } }
}
export function rumVagg(niva, tema, hav, v = 0){
  return bild(`rv${niva}${tema || ''}${hav ? 'h' : ''}${v}`, GEO.SB, RH, (P) => {
    const w = P.w, h = P.h, g = h - 5;
    // väggen
    if(tema === 'strand'){ for(let y = 0; y < g; y++) P.rect(0, y, w, 1, (y % 6) === 0 ? 0xa8d4e4 : (y % 6) === 1 ? 0xe8f8fc : 0xcceaf4); }
    else if(tema === 'disco'){ for(let y = 0; y < g; y++) for(let x = 0; x < w; x++) P.px(x, y, ((x + y) >> 3) % 2 ? 0x6a3c94 : 0x5c3084); const R = rnd(5); for(let i = 0; i < 22; i++) P.rect((R() * w) | 0, (R() * g) | 0, 2, 1, [0xff7ccc, 0x5cd8d0, 0xf6d050][i % 3]); }
    else if(niva === 1){ const p = PLANK[v]; for(let y = 0; y < g; y++) P.rect(0, y, w, 1, y % 7 === 6 ? p[2] : y % 7 === 0 ? p[0] : p[1]); for(let y = 0, i = 0; y < g; y += 7, i++) P.rect((i * 17 + 9) % w, y, 1, 6, p[2]); }
    else if(niva === 2){ const p = RAND[v]; for(let x = 0; x < w; x++) P.rect(x, 0, 1, g, (x % 8) < 4 ? p[0] : p[1]); }
    else if(niva === 3){ const p = MONSTER[v]; for(let x = 0; x < w; x++) P.rect(x, 0, 1, g, (x % 10) < 5 ? p[0] : p[1]); for(let y = 4, i = 0; y < g - 12; y += 6, i++) for(let x = 2 + (i % 2) * 5; x < w; x += 10){ P.px(x, y, p[2]); P.px(x - 1, y + 1, p[2]); P.px(x + 1, y + 1, p[2]); P.px(x, y + 2, p[2]); } }
    else { const p = DAMAST[v]; for(let x = 0; x < w; x++) P.rect(x, 0, 1, g, (x % 14) < 7 ? p[0] : p[1]); for(let y = 5, i = 0; y < g - 10; y += 8, i++) for(let x = 3 + (i % 2) * 7; x < w; x += 14) rader(P, x - 2, y - 2, ['..o..', '.ooo.', 'oo.oo', '.ooo.', '..o..'], { o: p[2] }); }
    // bröstpanel från Komfort
    if(niva >= 3 && !tema){ const b = niva === 3 ? VIT : GULD, y = g - 9; P.rect(0, y, w, 9, niva === 3 ? VIT[1] : 0xf6ead4); P.rect(0, y, w, 1, b[0]); P.rect(0, y + 1, w, 1, b[2]); for(let x = 2; x < w; x += 10){ P.ram(x, y + 3, 8, 5, VIT[2]); } }
    // taklist och golvlist
    const lk = tema === 'disco' ? PAL.lila : tema === 'strand' ? VIT : niva >= 4 ? GULD : niva === 1 ? [TR[1], TR[2], TR[3]] : VIT;
    P.rect(0, 0, w, 1, lk[0]); P.rect(0, 1, w, 1, lk[2]); if(niva >= 4 && !tema) for(let x = 1; x < w; x += 4) P.px(x, 2, GULD[1]);
    P.rect(0, g - 1, w, 1, lk[2]); golv(P, w, h, tema === 'strand' ? 'sand' : tema === 'disco' ? 'disco' : niva >= 4 ? 'marmor' : niva === 3 ? 'fin' : 'plank');
    // fönstret; plats 3 har stort fönster mot havet
    const gard = tema === 'disco' ? PAL.lila : tema === 'strand' ? PAL.bla : (GARD[niva] || [])[v];
    fonster(P, hav ? 20 : 25, 11, hav ? 16 : 10, 11, { hav, gardin: gard, karm: tema === 'disco' ? [PAL.lila[1], PAL.lila[2], PAL.lila[3]] : niva === 1 ? [TR[0], TR[1], TR[3]] : niva >= 4 ? [GULD[0], GULD[1], GULD[3]] : null });
    // mattan
    const m = tema === 'disco' ? null : tema === 'strand' ? TEAL : niva === 1 ? null : niva === 2 ? [PAL.rod, TEAL, GULD][v] : niva === 3 ? [VINROD, TEAL, PAL.rod][v] : SANG[4][v];
    if(m){ P.rect(7, h - 3, 28, 2, m[1]); P.rect(7, h - 3, 28, 1, m[0]); for(let x = 9; x < 34; x += 4) P.px(x, h - 2, GULD[1]); P.px(6, h - 2, VIT[1]); P.px(35, h - 2, VIT[1]); }
    // tavlan över sängen
    if(!tema){ if(niva === 1){ tavla(P, 6, 10, 9, 7, v, TR); } else if(niva < 4) tavla(P, 5, 9, 11, 8, (v + niva) % 3, niva === 3 ? GULD : TR); }
    // möblerna till höger om sängen
    const lampa = (Q, x, y, sk) => { Q.rect(x + 1, y + 4, 1, 3, GULD[2]); Q.rect(x, y + 6, 3, 1, GULD[3]); Q.rect(x, y, 3, 1, sk[0]); Q.rect(x - 1, y + 1, 5, 3, sk[1]); Q.rect(x - 1, y + 1, 1, 3, sk[0]); Q.rect(x - 1, y + 3, 5, 1, sk[2]); };
    const nb = (x, r) => lagg(P, x, h - 21, 11, 20, (Q) => { lampa(Q, 4, 1, [0xfffbd8, 0xfff0a0, 0xf0c860]); lada(Q, 1, 8, 8, 9, r); Q.rect(2, 12, 6, 1, r[3]); Q.px(4, 10, GULD[0]); Q.px(4, 14, GULD[0]); Q.rect(1, 17, 1, 1, r[3]); Q.rect(8, 17, 1, 1, r[3]); });
    if(tema === 'strand'){
      lagg(P, 31, h - 32, 11, 31, (Q) => { boll(Q, 5, 15, 3, 14, [0xffd890, 0xf6a04a, 0xd07828]); Q.rect(5, 3, 1, 25, 0xfffaf0); Q.rect(3, 12, 5, 2, TEAL[1]); });
      lagg(P, 4, 7, 14, 9, (Q) => { for(let i = 0; i < 12; i++) Q.px(1 + i, 2 + Math.round(Math.sin(i / 11 * Math.PI) * 3), TR[2]); boll(Q, 3, 5, 1, 1, ROSA); boll(Q, 7, 6, 1, 1, VIT); boll(Q, 10, 5, 1, 1, GULD); });
    } else if(tema === 'disco'){
      lagg(P, 4, 1, 13, 15, (Q) => { Q.rect(6, 0, 1, 3, ST[2]); boll(Q, 6, 8, 5, 5, [0xffffff, 0xd8d0e8, 0xa894c4, 0x7a4ca8]); for(let y = 4; y < 13; y += 3) for(let x = 1; x < 12; x++) if(Q.get(x, y) >= 0) Q.px(x, y, A.mix(Q.get(x, y), 0x7a4ca8, 0.35)); Q.px(4, 6, 0xff7ccc); Q.px(8, 9, 0x5cd8d0); Q.px(5, 10, 0xf6d050); });
      lagg(P, 31, h - 17, 11, 16, (Q) => { lada(Q, 1, 1, 8, 14, [0x786a88, 0x4e4252, 0x342a3a]); boll(Q, 4, 4, 2, 2, [0xd8d0e8, 0x8a8098, 0x5a5068]); boll(Q, 4, 10, 3, 3, [0xd8d0e8, 0x8a8098, 0x5a5068]); Q.px(4, 10, 0xff7ccc); });
    } else if(niva === 1){ // en enkel stol med handduk
      lagg(P, 30, h - 15, 11, 14, (Q) => { Q.rect(7, 1, 2, 12, TR[2]); Q.rect(7, 1, 1, 12, TR[1]); Q.rect(1, 6, 8, 2, TR[1]); Q.rect(1, 6, 8, 1, TR[0]); Q.rect(1, 8, 1, 5, TR[2]); Q.rect(6, 2, 3, 3, [TEAL, PAL.rod, PAL.bla][v][1]); Q.rect(6, 4, 3, 1, [TEAL, PAL.rod, PAL.bla][v][2]); });
    } else if(niva === 2) nb(30, TR);
    else if(niva === 3){ nb(27, [TR[1], TR[2], TR[3], TR[4]]); lagg(P, 32, h - 25, 12, 24, (Q) => vaxtI(Q, 6, 22, [VIT[0], VIT[1], VIT[2]], 1)); }
    else { const f = SANG[4][v]; lagg(P, 35, h - 25, 7, 24, (Q) => { lampa(Q, 2, 1, [0xfffbd8, 0xfff0a0, 0xf0c860]); Q.rect(3, 5, 1, 17, GULD[2]); Q.rect(1, 22, 5, 1, GULD[3]); });
      lagg(P, 29, h - 15, 13, 14, (Q) => { lada(Q, 7, 1, 5, 9, f); lada(Q, 1, 6, 10, 4, f); Q.rect(1, 5, 3, 5, f[1]); Q.rect(1, 5, 3, 1, f[0]); lada(Q, 5, 3, 4, 3, GULD); Q.rect(2, 10, 1, 2, GULD[2]); Q.rect(10, 10, 1, 2, GULD[2]); }); }
  }, false);
}
// sängen: 0 = bäddad, 1 = stökig, 2 = bara täcket över den som sover
const SMATT = { 1: [25, 17], 2: [27, 18], 3: [28, 20], 4: [30, 31] };
export function sang(niva, tema, lage, v = 0){
  const [W, H] = SMATT[niva];
  return bild(`sang${niva}${tema || ''}${lage}${v}`, W, H, (P) => {
    const m = H - 8, r = tema === 'disco' ? PAL.lila : tema === 'strand' ? VIT : niva >= 4 ? GULD : niva === 3 ? VIT : TR, t = tema === 'disco' ? [0xffc0e8, 0xff7ccc, 0xd44ca0, 0x9a2c74] : tema === 'strand' ? TEAL : SANG[niva][v], b = W - 3;
    if(lage === 2){ // täcket med en kropp under
      P.rect(13, m - 4, b - 14, 9, t[1]); P.rect(14, m - 6, b - 18, 2, t[1]); P.rect(14, m - 6, b - 18, 1, t[0]); P.rect(b - 5, m - 5, 4, 1, t[0]); P.rect(13, m - 4, 1, 8, VIT[0]); P.rect(14, m - 4, 1, 8, VIT[2]); P.rect(15, m + 4, b - 16, 1, t[2]); for(let x = 18; x < b - 2; x += 5) P.rect(x, m - 2, 1, 5, t[2]); return; }
    P.skugga(W >> 1, H - 1, (W >> 1) - 1, 0, 0.3);
    if(niva >= 4){ // himmelssängen
      for(const x of [1, b - 1]){ P.rect(x, 4, 2, H - 6, r[2]); P.rect(x, 4, 1, H - 6, r[0]); }
      P.rect(3, 5, b - 4, m - 6, t[2]); for(let x = 4; x < b - 1; x += 3) P.rect(x, 5, 1, m - 6, t[3]);
      for(let y = 5; y < m - 1; y++){ const in1 = y > m - 9 ? 2 : y > m - 13 ? 3 : 4; P.rect(3, y, in1, 1, t[1]); P.px(3, y, t[0]); P.rect(b - 1 - in1, y, in1, 1, t[1]); P.px(b - 2, y, t[2]); } P.rect(3, m - 9, 3, 1, GULD[0]); P.rect(b - 4, m - 9, 3, 1, GULD[0]);
      lada(P, 1, 2, b, 3, r); for(let x = 2; x < b; x += 4){ P.rect(x, 5, 3, 1, t[1]); P.px(x + 1, 6, GULD[1]); } P.px(1, 1, GULD[0]); P.px(b, 1, GULD[1]); P.rect((b >> 1), 1, 2, 1, GULD[0]);
    } else { const gh = [0, 7, 9, 11][niva]; lada(P, 1, m - gh + 2, 3, gh + 4, r); if(niva === 3){ boll(P, 2, m - gh + 1, 1, 1, GULD); } if(niva === 2) P.rect(1, m - gh + 1, 2, 1, r[0]); }
    // ram, madrass, kudde
    lada(P, 2, m + 3, b - 1, 3, r); lada(P, b - 1, m - 1, 2, 7, r); P.rect(2, m + 6, 2, 1, r[3] ?? r[2]); P.rect(b - 1, m + 6, 2, 1, r[3] ?? r[2]);
    P.rect(4, m, b - 5, 3, VIT[0]); P.rect(4, m + 2, b - 5, 1, VIT[2]);
    P.rect(4, m - 3, 6, 3, 0xffffff); P.rect(4, m - 1, 7, 1, VIT[2]); P.px(10, m - 2, VIT[1]); if(niva >= 3){ P.rect(5, m - 5, 4, 2, t[0]); P.rect(5, m - 4, 4, 1, t[1]); }
    if(lage === 1){ // stökigt: skrynkligt lakan, täcket i en hög och kudden på sned
      boll(P, b - 9, m - 1, 5, 3, t); P.rect(b - 14, m + 1, 12, 3, t[1]); P.rect(b - 13, m + 3, 9, 2, t[2]); P.px(b - 11, m - 1, t[0]); P.rect(b - 7, m, 1, 4, t[2]); P.rect(5, m - 5, 4, 2, 0xffffff); P.rect(9, m - 3, 2, 2, VIT[1]); P.px(12, m + 1, VIT[2]); P.px(8, m + 1, VIT[2]);
    } else { P.rect(11, m - 1, b - 12, 5, t[1]); P.rect(11, m - 1, b - 12, 1, t[0]); P.rect(11, m + 3, b - 12, 1, t[2]); P.rect(11, m - 1, 2, 5, VIT[0]); P.rect(12, m, 1, 4, VIT[2]);
      if(niva === 1) P.rect(b - 5, m, 1, 3, t[2]); if(niva === 2) for(let x = 15; x < b - 1; x += 3) P.px(x, m + 1 + (x % 2), t[0]); if(niva === 3) for(let x = 15; x < b - 1; x += 4){ P.rect(x, m, 1, 3, t[2]); P.px(x + 1, m + 1, GULD[0]); } if(niva >= 4){ P.rect(b - 7, m - 1, 4, 4, GULD[1]); P.rect(b - 7, m - 1, 4, 1, GULD[0]); P.rect(b - 7, m + 2, 4, 1, GULD[2]); } }
  });
}

// ---------- anläggningarna ----------
export const restaurang = (fi = 0) => bild('rest' + (fi % 2), GEO.SB, RH, (P) => {
  const w = P.w, h = P.h, g = h - 5;
  for(let x = 0; x < w; x++) P.rect(x, 0, 1, g, (x % 8) < 4 ? 0xffe4c0 : 0xf8d0a4); P.rect(0, 0, w, 1, VIT[0]); P.rect(0, 1, w, 1, VIT[2]);
  // kaklet och spisen bakom kocken
  for(let y = 8; y < g; y++) for(let x = 22; x < w; x++) P.px(x, y, (y % 4 === 0 || (x + (y >> 2) * 2) % 5 === 0) ? 0xc8dcd8 : 0xf0f8f4);
  lagg(P, 22, 1, 20, 9, (Q) => { for(let y = 0; y < 5; y++) Q.rect(6 - y, 1 + y, 9 + y * 2, 1, ST[y < 1 ? 0 : 1]); lada(Q, 1, 6, 18, 2, [GULD[0], GULD[1], GULD[2]]); });
  lagg(P, 22, 14, 19, 5, (Q) => { Q.rect(1, 3, 17, 1, TR[1]); for(let i = 0; i < 4; i++) lada(Q, 2 + i * 4, 1, 3, 2, [PAL.rod, TEAL, VIT, GULD][i]); });
  // menytavlan
  lagg(P, 3, 4, 15, 13, (Q) => { lada(Q, 1, 1, 13, 11, TR); Q.rect(2, 2, 11, 9, 0x2e4a42); Q.rect(4, 3, 7, 1, GULD[0]); for(let i = 0; i < 3; i++){ Q.rect(3, 5 + i * 2, 5 - (i % 2), 1, 0xf0f8f4); Q.rect(10, 5 + i * 2, 2, 1, ROSA[0]); } });
  P.rect(0, g - 1, w, 1, TR[3]); for(let j = 0; j < 5; j++) for(let x = 0; x < w; x++) P.px(x, g + j, (((x + j) >> 2) + (j > 2 ? 1 : 0)) % 2 ? 0xfff4e0 : PAL.rod[2]);
  // bordet med rutig duk, stolar, ljus och vin
  lagg(P, 0, h - 22, 24, 22, (Q) => {
    for(const x of [1, 18]){ Q.rect(x === 1 ? 1 : 20, 5, 2, 15, TR[2]); Q.rect(x === 1 ? 1 : 20, 5, 1, 15, TR[0]); Q.rect(x, 13, 4, 2, PAL.rod[1]); Q.rect(x === 1 ? 4 : 18, 15, 1, 5, TR[2]); }
    Q.rect(4, 9, 14, 1, 0xfffaf0); for(let y = 10; y < 15; y++) for(let x = 4; x < 18; x++) Q.px(x, y, ((x >> 1) + (y >> 1)) % 2 ? 0xfffaf0 : PAL.rod[1]); Q.rect(4, 15, 3, 1, PAL.rod[2]); Q.rect(10, 15, 3, 1, PAL.rod[2]); Q.rect(10, 16, 2, 4, TR[3]); Q.rect(8, 20, 6, 1, TR[3]);
    Q.rect(10, 5, 2, 3, 0xfffaf0); Q.px(10 + (fi % 2), 4, 0xffd050); Q.px(10, 3, 0xfff0a0); Q.rect(6, 7, 3, 2, 0xf0f8f4); Q.px(7, 7, PAL.rod[1]); Q.rect(14, 5, 2, 4, SMARAGD[2]); Q.px(14, 4, SMARAGD[2]); Q.px(14, 6, SMARAGD[0]); });
}, false);
// disken framför kocken
export const restDisk = (fi = 0) => bild('restdisk' + (fi % 2), 22, 20, (P) => {
  lada(P, 1, 9, 20, 10, TR); P.rect(1, 17, 20, 2, TR[3]); for(const x of [3, 12]){ P.rect(x, 11, 7, 5, TR[3]); P.rect(x + 1, 12, 6, 4, TR[2]); } P.rect(0, 7, 22, 2, 0xfffaf0); P.rect(0, 8, 22, 1, VIT[2]);
  boll(P, 6, 5, 4, 2, [0xfffaf0, 0xf0f8f4, ST[1]]); P.rect(4, 3, 5, 2, PAL.rod[1]); P.px(5, 3, PAL.rod[0]); P.px(7, 3, LOV[1]);
  P.px(5 + (fi % 2), 1, 0xfffaf0); P.px(8 - (fi % 2), 0, 0xfffaf0); boll(P, 16, 5, 3, 2, GULD); P.px(16, 2, GULD[2]);
});
export const spa = (fi = 0) => bild('spa' + (fi % 3), GEO.SB, RH, (P) => {
  const w = P.w, h = P.h, g = h - 5, R = rnd(fi % 3 + 3);
  // skiffer och bambu
  for(let y = 0; y < g; y++) for(let x = 0; x < w; x++) P.px(x, y, y % 5 === 4 || (x + (y / 5 | 0) * 4) % 9 === 0 ? 0x7ab0a4 : (y % 5 === 0) ? 0xb4dcd0 : 0x9cccc0);
  P.rect(0, 0, w, 1, TR[0]); P.rect(0, 1, w, 1, TR[3]);
  for(const x of [1, 5]) lagg(P, x - 1, 2, 5, g - 2, (Q) => { Q.rect(1, 0, 3, Q.h, LOV[1]); Q.rect(1, 0, 1, Q.h, LOV[0]); Q.rect(3, 0, 1, Q.h, LOV[2]); for(let y = 5 + x; y < Q.h; y += 9) Q.rect(1, y, 3, 1, LOV[3]); });
  // det runda fönstret
  lagg(P, 11, 3, 19, 19, (Q) => { boll(Q, 9, 9, 8, 8, TR); Q.ellips(9, 9, 6, 6, 0xffdcae); for(let y = -6; y <= 6; y++) for(let x = -6; x <= 6; x++) if(x * x + y * y <= 36.5){ if(y < -2) Q.px(9 + x, 9 + y, 0xb4e4ea); if(y > 1) Q.px(9 + x, 9 + y, y === 2 ? 0xfff4c4 : 0x54b4cc); } boll(Q, 11, 9, 2, 2, [0xfffbd8, 0xffe88c, 0xffd070]); Q.rect(3, 11, 13, 1, 0xfff4c4); });
  // hyllan med handdukar
  lagg(P, 31, 5, 11, 15, (Q) => { for(let i = 0; i < 2; i++){ Q.rect(1, 6 + i * 7, 9, 1, TR[1]); Q.rect(1, 7 + i * 7, 9, 1, TR[3]); } lada(Q, 2, 3, 7, 3, ROSA); lada(Q, 3, 1, 5, 2, VIT); lada(Q, 2, 10, 4, 3, TEAL); Q.rect(7, 9, 2, 4, GULD[1]); Q.px(7, 9, GULD[0]); });
  P.rect(0, g - 1, w, 1, TR[3]); golv(P, w, h, 'plank');
  // badtunnan
  lagg(P, 7, h - 19, 30, 18, (Q) => { Q.rect(2, 4, 25, 12, TR[1]); for(let x = 2; x < 27; x += 4){ Q.rect(x, 4, 1, 12, TR[0]); Q.rect(x + 3, 4, 1, 12, TR[3]); } Q.rect(2, 7, 25, 1, GULD[2]); Q.rect(2, 13, 25, 1, GULD[2]); Q.rect(2, 7, 9, 1, GULD[0]); Q.rect(2, 13, 9, 1, GULD[0]);
    Q.rect(1, 2, 27, 3, TR[2]); Q.rect(2, 2, 25, 2, 0x5cb8e0); Q.rect(2, 2, 25, 1, 0xa8e4f0); for(let i = 0; i < 8; i++) boll(Q, 4 + i * 3, 1 + ((i + fi) % 3 === 0 ? 0 : 1), 1, 1, [0xffffff, 0xe8f8fc, 0xb8e0ec]); });
  for(let i = 0; i < 6; i++) P.rect(12 + ((R() * 20) | 0), h - 24 - ((R() * 8) | 0), 1, 2, 0xfffaf0);
  // ljus och stenar
  lagg(P, 0, h - 12, 8, 11, (Q) => { Q.rect(2, 4, 3, 6, 0xfffaf0); Q.rect(4, 4, 1, 6, VIT[2]); Q.px(3, 2 - (fi % 2) + 1, 0xffd050); Q.px(3, 3, 0xff9a50); });
  lagg(P, 35, h - 9, 7, 8, (Q) => { boll(Q, 3, 6, 3, 1, ST); boll(Q, 3, 4, 2, 1, ST); boll(Q, 3, 2, 1, 1, ST); });
}, false);
export const poolhall = (fi = 0) => bild('poolhall' + (fi % 2), GEO.SB, RH, (P) => {
  const w = P.w, h = P.h, v = h - 15;
  for(let y = 0; y < h; y++) for(let x = 0; x < w; x++) P.px(x, y, (x % 6 === 0 || y % 6 === 5) ? 0xb0dcd8 : (y % 6 === 0) ? 0xf0fcf8 : 0xdcf2ee);
  P.rect(0, 0, w, 1, VIT[0]); P.rect(0, 1, w, 1, TEAL[1]);
  for(const x of [3, 16, 29]) fonster(P, x, 4, 10, 12, { hav: x === 29 });
  // hängande växter
  for(const x of [14, 27]) lagg(P, x - 3, 1, 7, 12, (Q) => { Q.rect(3, 0, 1, 3, TR[3]); lada(Q, 1, 3, 5, 3, PAL.tak); for(let i = 0; i < 4; i++) Q.rect(1 + i, 6 + (i % 2), 1, 3 - (i % 2), LOV[1 + (i % 2)]); });
  // kanten, solstolen, badringen
  P.rect(0, v - 2, w, 2, 0xfffaf0); P.rect(0, v - 1, w, 1, VIT[2]);
  lagg(P, 2, v - 9, 18, 9, (Q) => { Q.rect(2, 5, 11, 2, 0xfffaf0); Q.rect(2, 6, 11, 1, VIT[2]); Q.linje(12, 5, 15, 1, 0xfffaf0); Q.linje(13, 5, 16, 1, VIT[2]); Q.rect(3, 5, 6, 1, PAL.rod[1]); Q.rect(3, 7, 1, 1, TR[2]); Q.rect(12, 7, 1, 1, TR[2]); });
  // vattnet i genomskärning
  P.rect(0, v, w, 12, 0x4cb0dc); P.rect(0, v, w, 2, 0x84d4ec); P.rect(0, v + 8, w, 4, 0x3c98cc); for(let i = 0; i < 6; i++) P.rect(2 + i * 7 + (fi % 2) * 2, v + 3 + (i % 3) * 2, 3, 1, 0xa8e4f4); for(let x = fi % 2 * 3; x < w; x += 6) P.rect(x, v, 3, 1, 0xe4f8fc);
  P.rect(0, h - 3, w, 3, TEAL[3]); for(let x = 0; x < w; x += 4) P.rect(x, h - 3, 3, 2, TEAL[x % 8 ? 1 : 2]);
  lagg(P, 19, v - 4 + (fi % 2), 11, 8, (Q) => { boll(Q, 5, 4, 4, 2, [PAL.rod[0], PAL.rod[1], PAL.rod[2]]); Q.rect(1, 3, 2, 2, 0xfffaf0); Q.rect(8, 3, 2, 2, 0xfffaf0); Q.rect(4, 2, 2, 1, 0xfffaf0); Q.rect(4, 4, 3, 1, 0x4cb0dc); });
  lagg(P, 32, v - 9, 9, 17, (Q) => { for(const x of [1, 6]){ Q.rect(x, 2, 1, 14, 0xf0f4f4); Q.px(x + 1, 1, 0xf0f4f4); } for(let y = 6; y < 16; y += 3) Q.rect(2, y, 4, 1, ST[1]); });
}, false);
// takterrassen under taket: tomt däck tills den är byggd
export const terrass = (fi = 0, byggd = true) => bild('terrass' + (fi % 2) + byggd, GEO.BB - 4, GEO.TERR, (P) => {
  const w = P.w, h = P.h, g = h - 4;
  for(const x of [0, 48, 98, w - 3]){ P.rect(x, 0, 3, g, 0xfffaf0); P.rect(x + 2, 0, 1, g, VIT[2]); P.rect(x, g - 3, 3, 3, VIT[2]); }
  for(let x = 0; x < w; x += 4){ P.rect(x, g - 9, 1, 9, 0xf6ead4); } P.rect(0, g - 11, w, 2, 0xfffaf0); P.rect(0, g - 9, w, 1, VIT[2]);
  P.rect(0, g, w, 1, TR[0]); P.rect(0, g + 1, w, 2, TR[1]); P.rect(0, g + 3, w, 1, TR[3]); for(let x = 5; x < w; x += 9) P.rect(x, g, 1, 3, TR[2]);
  if(!byggd) return;
  for(let x = 3; x < w - 3; x++){ const y = 12 + Math.round(Math.abs(Math.sin((x - 3) / 95 * Math.PI * 2)) * 4); P.px(x, y, 0x5c4a58); if(x % 8 === 4){ const c = ((x / 8 | 0) + fi) % 2 ? 0xfff4b0 : 0xffb46c; P.rect(x, y + 1, 2, 2, c); } }
  // bubbelpoolen
  lagg(P, 4, g - 14, 34, 15, (Q) => { lada(Q, 1, 5, 31, 9, TR); for(let x = 4; x < 31; x += 5) Q.rect(x, 6, 1, 7, TR[3]); Q.rect(1, 3, 32, 2, 0x5cb8e0); Q.rect(1, 3, 32, 1, 0xa8e4f0); for(let i = 0; i < 9; i++) boll(Q, 3 + i * 3 + (fi % 2), 2 + (i % 2), 1, 1, [0xffffff, 0xe8f8fc, 0xb8e0ec]); });
  // soffgruppen med parasoll
  lagg(P, 52, g - 27, 44, 28, (Q) => { for(let y = 0; y < 7; y++){ const hw = 4 + y * 2; for(let x = -hw; x <= hw; x++) Q.px(22 + x, 2 + y, ((x + 40) >> 2) % 2 ? VIT[y > 4 ? 2 : 0] : TEAL[y < 2 ? 0 : y > 4 ? 2 : 1]); } Q.rect(22, 9, 1, 17, TR[2]); Q.px(22, 1, GULD[1]);
    for(const x of [3, 28]){ lada(Q, x, 18, 13, 5, PAL.rod); lada(Q, x === 3 ? 1 : 39, 14, 4, 11, TR); Q.rect(x, 23, 13, 2, TR[2]); lada(Q, x + 4, 15, 4, 4, GULD); } lada(Q, 18, 19, 9, 2, TR); Q.rect(22, 21, 1, 5, TR[3]); Q.rect(20, 16, 1, 3, ROSA[1]); Q.rect(24, 16, 1, 3, GULD[1]); });
  // baren
  lagg(P, 103, g - 25, 40, 26, (Q) => { for(let x = 0; x < 36; x++) for(let y = 0; y < 5; y++) Q.px(2 + x, 1 + y, (x >> 2) % 2 ? VIT[y > 3 ? 2 : 0] : PAL.rod[y < 1 ? 0 : y > 3 ? 2 : 1]); Q.rect(4, 6, 1, 8, TR[3]); Q.rect(35, 6, 1, 8, TR[3]);
    Q.rect(6, 11, 28, 1, TR[1]); for(let i = 0; i < 7; i++){ const r = [PAL.rod, TEAL, GULD, PAL.lila, SMARAGD, ROSA, PAL.bla][i]; Q.rect(7 + i * 4, 8, 2, 3, r[1]); Q.px(7 + i * 4, 7, r[2]); Q.px(7 + i * 4, 8, r[0]); } lada(Q, 2, 15, 36, 10, TR); for(let x = 5; x < 36; x += 8){ Q.rect(x, 17, 6, 6, TR[3]); Q.rect(x + 1, 18, 5, 5, TR[2]); } Q.rect(1, 13, 38, 2, 0xfffaf0); Q.rect(1, 14, 38, 1, VIT[2]); });
}, false);

// en ruta som inte är byggd: rå puts, tegel som tittar fram, plankor, hink
export const tomRuta = () => bild('tom', GEO.SB, RH, (P) => {
  const w = P.w, h = P.h; P.rect(0, 0, w, h, 0xd6b68a); for(let i = 0; i < 12; i++) P.rect((i * 17 + 5) % (w - 6), (i * 11 + 3) % (h - 10), 4 + (i % 3), 1, i % 2 ? 0xdec096 : 0xcaa87a);
  const tegel = (x0, y0, bw, bh) => { for(let y = 0; y < bh; y++) for(let x = 0; x < bw; x++){ const kant = Math.sin((x0 + x) * 1.3) + Math.cos((y0 + y) * 1.7); if((x === 0 || x === bw - 1 || y === 0 || y === bh - 1) && kant > 0.1) continue; P.px(x0 + x, y0 + y, y % 3 === 2 || (x + (y / 3 | 0) * 3) % 6 === 0 ? 0xc89c74 : y % 3 === 0 ? 0xd88c6c : 0xc47858); } };
  tegel(0, 0, 13, 9); tegel(33, 12, 9, 12); tegel(1, 24, 8, 8);
  P.rect(0, 0, w, 1, 0xb08c60); P.rect(0, h - 5, w, 5, TR[2]); P.rect(0, h - 5, w, 1, TR[1]); P.rect(0, h - 3, w, 1, TR[3]); P.rect(0, h - 1, w, 1, TR[3]); for(let x = 6; x < w; x += 12) P.rect(x, h - 5, 1, 5, TR[3]);
}, false);
export const plast = (fi = 0) => bild('plast' + (fi % 2), GEO.SB, RH, (P) => {
  const w = P.w, h = P.h;
  P.rect(3, 2, w - 6, h - 6, 0xa8d4e4, 0.55); for(let x = 6; x < w - 4; x += 7) for(let y = 2; y < h - 4; y++){ const X = x + Math.round(Math.sin(y / 6 + x + fi) * 1); P.px(X, y, 0xf0fcff, 0.7); P.px(X + 1, y, 0x7cb4cc, 0.6); }
  lagg(P, 0, 0, w, h, (Q) => { for(const x of [1, w - 4]){ Q.rect(x, 0, 3, h - 1, ST[1]); Q.rect(x, 0, 1, h - 1, ST[0]); Q.rect(x + 2, 0, 1, h - 1, ST[3]); } Q.rect(0, 12, w, 2, TR[1]); Q.rect(0, 12, w, 1, TR[0]); Q.rect(0, 33, w, 2, TR[1]); Q.rect(0, 33, w, 1, TR[0]); });
  lagg(P, 5, 4, 9, 9, (Q) => { lada(Q, 1, 3, 6, 5, PAL.rod); Q.rect(1, 3, 6, 1, 0xfffaf0); Q.rect(2, 1, 4, 1, ST[2]); }); lagg(P, 27, 5, 11, 8, (Q) => { Q.rect(1, 5, 8, 2, TR[1]); Q.rect(2, 3, 7, 2, TR[2]); Q.rect(1, 1, 6, 2, TR[0]); });
}, false);

// taket: tegelpannor, takkupor, skorsten, hängränna, markis och den lysande skylten
export const tak = (namn, fi) => bild('tak' + namn + (fi % 2), GEO.BB + 8, GEO.TAK + GEO.SKYLT, (P) => {
  const w = P.w, y0 = GEO.SKYLT, th = GEO.TAK - 6;
  // skorstenen
  lada(P, w - 34, y0 - 7, 9, 14, PAL.tak); for(let y = y0 - 5; y < y0 + 6; y += 3) P.rect(w - 34, y, 9, 1, PAL.tak[2]); P.rect(w - 35, y0 - 8, 11, 2, 0xf6dfba); P.rect(w - 35, y0 - 7, 11, 1, 0xc8a47a);
  for(let y = 0; y < th; y++){ const ins = Math.round((th - y) * 0.9), rad = (y / 4) | 0, d = y % 4; for(let x = ins; x < w - ins; x++){ const k = (x + rad * 3) % 6; P.px(x, y0 + y, d === 3 ? PAL.tak[k === 0 ? 3 : 2] : k === 0 ? PAL.tak[2] : d === 0 || k === 1 ? PAL.tak[0] : PAL.tak[1]); } }
  P.rect(14, y0 - 1, w - 28, 2, 0xf0907c); P.rect(14, y0, w - 28, 1, PAL.tak[2]); for(let x = 18; x < w - 16; x += 6) P.px(x, y0 - 1, PAL.tak[2]);
  // takkuporna
  for(const x of [20, w - 58]) lagg(P, x, y0 + 1, 19, 14, (Q) => { for(let y = 0; y < 5; y++){ Q.rect(8 - y * 1.7, 1 + y, 3 + y * 3.4, 1, PAL.tak[y ? 1 : 0]); } Q.rect(1, 5, 17, 1, PAL.tak[2]); lada(Q, 3, 6, 13, 7, PUTS); Q.rect(5, 7, 9, 5, TR[3]); Q.rect(6, 7, 3, 4, 0xffe89c); Q.rect(10, 7, 3, 4, 0xffe89c); Q.rect(6, 7, 3, 1, 0xfffbd8); Q.rect(10, 7, 3, 1, 0xfffbd8); });
  // hängrännan och markisen
  const m = y0 + th; P.rect(0, m, w, 1, 0xfffaf0); P.rect(0, m + 1, w, 1, 0xe2c496); P.rect(0, m + 2, w, 1, TR[3]);
  for(let x = 1; x < w - 1; x++){ const v = ((x / 5) | 0) % 2, k = x % 5; P.px(x, m + 3, v ? 0xfffaf0 : PAL.rod[1]); P.px(x, m + 4, v ? 0xf6ead4 : PAL.rod[1]); if(k > 0 && k < 4) P.px(x, m + 5, v ? VIT[2] : PAL.rod[2]); }
  // skylten
  const tw = text5Bredd(namn) + 14, sx = (w - tw) >> 1; for(const x of [sx + 8, sx + tw - 10]){ P.rect(x, y0 - 4, 2, 5, ST[3]); P.px(x, y0 - 4, ST[1]); }
  lagg(P, sx - 1, 0, tw + 2, y0 - 2, (Q) => { const h = Q.h - 2; Q.rect(2, 1, tw - 2, h, GULD[1]); Q.rect(1, 2, tw, h - 2, GULD[1]); Q.rect(2, 1, tw - 2, 1, GULD[0]); Q.rect(2, h, tw - 2, 1, GULD[3]); Q.rect(3, 2, tw - 4, h - 2, 0x35304e); Q.rect(2, 3, tw - 2, h - 4, 0x35304e);
    text5(Q, namn, 8, 5, 0xfffbd8, 0xffd86c); for(let y = 4; y < h - 1; y += 3) for(const x of [4, tw - 3]) Q.px(x, y, (y + fi) % 2 ? 0xfffbd8 : 0xd8803c); });
});
export const skylt = (txt) => bild('skylt' + txt, text3Bredd(txt) + 4, 8, (P) => { const w = P.w; P.rect(0, 0, w, 8, 0x7c4a2a); P.rect(1, 0, w - 2, 7, GULD[1]); P.rect(0, 1, w, 5, GULD[1]); P.rect(1, 0, w - 2, 1, GULD[0]); P.rect(0, 6, w, 1, GULD[3]); text3(P, txt, 2, 1, 0x52301e); }, false);

// ---------- ikoner (16×16) ----------
const sangIk = (P, r, t) => { lada(P, 1, 4, 3, 10, r); lada(P, 3, 10, 12, 3, r); P.rect(13, 13, 2, 1, r[3]); P.rect(4, 8, 10, 2, 0xfffaf0); P.rect(4, 6, 4, 3, 0xffffff); P.rect(4, 8, 4, 1, VIT[2]); P.rect(8, 7, 7, 3, t[1]); P.rect(8, 7, 7, 1, t[0]); P.rect(8, 9, 7, 1, t[2]); P.rect(8, 7, 1, 3, VIT[0]); };
const stjarnaIk = (P, r) => { rader(P, 0, 1, ['.......##.......', '......l##o......', '......l##o......', '.....ll##oo.....', 'llllll####ooooo.', '.lll########oo..', '..ll#######oo...', '...l#######o....', '...l######oo....', '..ll###o##ooo...', '..l###o..o#oo...', '..l#oo....ooo...', '..oo........o...'], { l: r[0], '#': r[1], o: r[2] }); };
const person = (P, x, y, hud, har, r) => { P.rect(x + 1, y, 6, 2, har[1]); P.rect(x + 1, y, 4, 1, har[0]); P.rect(x, y + 1, 8, 2, har[1]); P.rect(x, y + 3, 8, 4, hud[1]); P.rect(x + 1, y + 7, 6, 1, hud[2]); P.px(x, y + 3, har[2]); P.px(x + 7, y + 3, har[2]); P.rect(x + 1, y + 4, 1, 2, MORK); P.rect(x + 5, y + 4, 1, 2, MORK); lada(P, x - 1, y + 8, 10, 6, r); };
const HY = [[0xfff0dc, 0xfbd8b8, 0xe4a888], [0xcc9264, 0xaa7044, 0x7e4c2c]], HR = [[0xb07c50, 0x84522e, 0x5a341c], [0x6e6480, 0x443c58, 0x2a2438]];
const nyansik = (P, r, a) => { P.ellips(8, 8, 6, 6, r[2]); boll(P, 7, 7, 6, 6, r); if(a) a(); };
const IK = {
  mynt(P){ boll(P, 8, 8, 6, 6, [GULD[0], GULD[1], GULD[2], GULD[3]]); P.ellips(8, 8, 4, 4, GULD[2]); P.ellips(8, 8, 3, 3, GULD[1]); P.rect(8, 6, 1, 5, GULD[3]); P.rect(7, 6, 1, 5, GULD[0]); P.px(4, 5, 0xfffbe0); P.px(5, 4, 0xfffbe0); },
  diamant(P){ rader(P, 1, 2, ['..aaabbbcc..', '.aawabbbccd.', 'aawaabbbcccd', 'bbbbbccccddd', '.abbbccccdd.', '..abbcccdd..', '...abbccd...', '....abcd....', '.....bc.....'], { w: 0xffffff, a: 0xd4f6fc, b: 0x8cdcf0, c: 0x4cb0dc, d: 0x2a78b4 }); },
  stjarna(P){ stjarnaIk(P, GULD); P.px(7, 5, 0xfffbe0); },
  stjarnaTom(P){ stjarnaIk(P, [0xe8d8bc, 0xd4bf9c, 0xb89e7c]); },
  hjarta(P){ rader(P, 1, 2, ['..ll...##..', '.lwl#.###o.', 'lwl#######o', 'll########o', 'l#########o', '.#########.', '.o#######o.', '..o#####o..', '...o###o...', '....o#o....', '.....o.....'], { w: 0xfff0e8, l: PAL.rod[0], '#': PAL.rod[1], o: PAL.rod[2] }); },
  sang(P){ sangIk(P, TR, PAL.bla); },
  kvast(P){ P.linje(14, 1, 7, 8, TR[1]); P.linje(14, 2, 8, 8, TR[3]); rader(P, 1, 7, ['.....rrr', '....rrrs', '...gyyg.', '..gyyyo.', '.gyygyo.', 'gyygyoo.', 'yygyoo..', '.gyo....'], { r: PAL.rod[1], s: PAL.rod[2], g: GULD[0], y: GULD[1], o: GULD[2] }); },
  hammare(P){ for(let i = 0; i < 9; i++){ P.rect(2 + i, 13 - i, 2, 1, TR[1]); P.px(3 + i, 14 - i, TR[3]); } rader(P, 5, 1, ['..wsss...', '.wsssss..', 'wsssssss.', '.odssssso', '..oddssso', '....oddo.'], { w: 0xf0ece0, s: ST[1], d: ST[2], o: ST[3] }); },
  personal(P){ person(P, 4, 2, HY[0], HR[0], PAL.rod); P.rect(4, 1, 8, 2, PAL.rod[1]); P.rect(5, 0, 6, 1, PAL.rod[0]); P.rect(4, 3, 8, 1, GULD[1]); P.rect(7, 10, 2, 5, GULD[1]); P.px(5, 12, GULD[0]); P.px(10, 12, GULD[0]); },
  butik(P){ P.rect(5, 1, 6, 1, TR[2]); P.rect(4, 2, 1, 4, TR[2]); P.rect(11, 2, 1, 4, TR[3]); lada(P, 1, 5, 14, 10, PAL.rod); for(let x = 1; x < 15; x++) P.rect(x, 5, 1, 3 + (x % 4 === 1 || x % 4 === 2 ? 1 : 0), (x - 1 >> 1) % 2 ? 0xfffaf0 : PAL.rod[0]); boll(P, 8, 11, 2, 2, GULD); },
  meny(P){ for(let i = 0; i < 3; i++){ P.rect(2, 2 + i * 5, 12, 2, 0xfffaf0); P.rect(2, 4 + i * 5, 12, 1, TR[4]); } },
  gava(P){ lada(P, 2, 8, 12, 7, PAL.rod); lada(P, 1, 5, 14, 3, PAL.rod); P.rect(1, 5, 14, 1, 0xffb8a4); P.rect(7, 5, 3, 10, GULD[1]); P.rect(7, 5, 1, 10, GULD[0]); P.rect(9, 5, 1, 10, GULD[2]); boll(P, 5, 3, 2, 1, GULD); boll(P, 11, 3, 2, 1, GULD); P.rect(7, 3, 3, 2, GULD[2]); },
  las(P){ P.rect(5, 1, 7, 2, ST[1]); P.rect(5, 1, 6, 1, ST[0]); P.rect(4, 2, 2, 6, ST[1]); P.rect(4, 2, 1, 6, ST[0]); P.rect(11, 2, 2, 6, ST[2]); lada(P, 2, 7, 13, 8, GULD); P.rect(8, 9, 2, 2, TR[4]); P.rect(8, 11, 1, 2, TR[4]); },
  klocka(P){ boll(P, 8, 8, 6, 6, GULD); P.ellips(8, 8, 4, 4, 0xfffaf0); P.rect(8, 5, 1, 4, MORK); P.rect(8, 8, 3, 1, PAL.rod[1]); },
  buss(P){ P.rect(2, 2, 12, 2, 0xfffaf0); lada(P, 1, 3, 14, 9, TEAL); for(const x of [2, 6, 10]){ P.rect(x, 5, 3, 3, 0xffe6b4); P.px(x, 5, 0xffffff); } P.rect(1, 9, 14, 1, 0xfffaf0); for(const x of [4, 12]){ P.ellips(x, 12, 2, 2, 0x3c3242); P.px(x, 12, ST[0]); } P.rect(1, 10, 1, 1, GULD[0]); },
  hav(P){ P.rect(1, 2, 14, 12, 0xffd8a8); P.rect(1, 2, 14, 3, 0xb4e4ea); boll(P, 10, 7, 3, 3, [0xfffbd8, 0xffe070, 0xffc860]); P.rect(1, 8, 14, 6, 0x54b4cc); P.rect(1, 8, 14, 1, 0xfff4c4); P.rect(1, 12, 14, 2, 0x3c90b4); P.rect(3, 10, 3, 1, 0xc8f0f4); P.rect(9, 11, 4, 1, 0xc8f0f4); },
  pool(P){ lada(P, 1, 7, 14, 8, [0x84d4ec, 0x4cb0dc, 0x3c90c4]); P.rect(1, 7, 14, 1, 0xe4f8fc); P.rect(2, 13, 5, 1, 0xa8e4f4); P.rect(3, 10, 0, 1, 0); boll(P, 5, 8, 3, 2, PAL.rod); P.rect(2, 8, 1, 1, 0xfffaf0); P.rect(8, 8, 1, 1, 0xfffaf0); P.rect(4, 8, 3, 1, 0x3c90c4); for(const x of [10, 13]) P.rect(x, 2, 1, 10, 0xf0f4f4); for(let y = 4; y < 12; y += 3) P.rect(11, y, 2, 1, ST[1]); },
  mat(P){ boll(P, 8, 8, 6, 5, [0xf4f4f0, ST[0], ST[1], ST[2]]); for(let y = 11; y < 14; y++) for(let x = 1; x < 16; x++) P.px(x, y, -1); P.rect(1, 11, 14, 2, 0xfffaf0); P.rect(1, 12, 14, 1, VIT[2]); P.rect(3, 13, 10, 1, VIT[3]); P.rect(7, 1, 2, 2, GULD[1]); P.px(5, 5, 0xffffff); P.px(4, 6, 0xffffff); P.px(4, 7, 0xffffff); },
  spa(P){ lada(P, 2, 8, 12, 7, TR); for(const x of [5, 8, 11]) P.rect(x, 9, 1, 5, TR[3]); P.rect(1, 7, 14, 2, 0x5cb8e0); P.rect(1, 7, 14, 1, 0xa8e4f0); P.rect(2, 11, 12, 1, GULD[1]); for(const [x, y, r] of [[4, 5, 1], [8, 4, 2], [12, 5, 1], [10, 1, 1]]) boll(P, x, y, r, r, [0xffffff, 0xd4f2fa, 0x9cd4ec]); },
  lyx(P){ P.rect(1, 4, 14, 6, VINROD[2]); for(const x of [1, 13]){ P.rect(x, 2, 2, 13, GULD[2]); P.rect(x, 2, 1, 13, GULD[0]); } lada(P, 1, 1, 14, 3, GULD); P.rect(3, 4, 2, 5, VINROD[1]); P.rect(11, 4, 2, 5, VINROD[1]); P.rect(3, 9, 10, 2, 0xfffaf0); P.rect(3, 7, 4, 2, 0xffffff); P.rect(7, 8, 6, 3, VINROD[1]); P.rect(7, 8, 6, 1, VINROD[0]); lada(P, 3, 11, 10, 2, GULD); },
  kock(P){ boll(P, 4, 5, 3, 3, VIT); boll(P, 12, 5, 3, 3, VIT); boll(P, 8, 4, 4, 3, VIT); P.rect(4, 6, 9, 5, VIT[1]); P.rect(4, 6, 1, 5, VIT[0]); for(const x of [6, 8, 10]) P.rect(x, 7, 1, 4, VIT[2]); lada(P, 3, 11, 11, 3, VIT); },
  nyckel(P){ boll(P, 5, 5, 4, 4, GULD); P.ellips(5, 5, 1, 1, TR[4]); for(let y = 4; y < 7; y++) for(let x = 4; x < 7; x++) P.d[y * P.w + x] = -1; for(let i = 0; i < 6; i++){ P.rect(8 + i, 7 + i, 2, 2, GULD[1]); P.px(8 + i, 9 + i, GULD[2]); P.px(9 + i, 7 + i, GULD[0]); } P.rect(9, 12, 2, 1, GULD[2]); P.rect(11, 14, 2, 1, GULD[2]); P.px(9, 11, GULD[1]); P.px(11, 13, GULD[1]); },
  vaska(P){ P.rect(5, 1, 6, 1, ST[3]); P.rect(5, 2, 1, 2, ST[3]); P.rect(10, 2, 1, 2, ST[3]); lada(P, 1, 4, 14, 10, TEAL); P.rect(3, 4, 2, 10, TR[2]); P.rect(11, 4, 2, 10, TR[2]); P.rect(3, 4, 1, 10, TR[1]); P.rect(11, 4, 1, 10, TR[1]); P.px(3, 7, GULD[0]); P.px(11, 7, GULD[0]); boll(P, 8, 9, 1, 1, GULD); P.px(4, 14, MORK); P.px(11, 14, MORK); },
  pase(P){ boll(P, 8, 10, 6, 5, PAL.lila); P.rect(5, 3, 6, 3, PAL.lila[1]); P.rect(4, 2, 2, 2, PAL.lila[0]); P.rect(7, 2, 2, 2, PAL.lila[1]); P.rect(10, 2, 2, 2, PAL.lila[2]); P.rect(5, 5, 6, 1, GULD[1]); rader(P, 5, 8, ['.abc.', 'aabcd', '.bcd.', '..c..'], { a: 0xe4fafe, b: 0x8cdcf0, c: 0x4cb0dc, d: 0x2a78b4 }); },
  kista(P){ lada(P, 1, 8, 14, 7, TR); rader(P, 1, 2, ['..aabbbccd....', '.wabbcaabbcd..'], { w: 0xffffff, a: 0xd4f6fc, b: 0x8cdcf0, c: 0x4cb0dc, d: 0x2a78b4 }); boll(P, 4, 6, 2, 2, [0xe4fafe, 0x8cdcf0, 0x4cb0dc]); boll(P, 8, 5, 2, 2, [0xe4fafe, 0x8cdcf0, 0x4cb0dc]); boll(P, 12, 6, 2, 2, [0xe4fafe, 0x8cdcf0, 0x4cb0dc]); P.rect(1, 8, 14, 1, GULD[1]); P.rect(3, 8, 1, 7, GULD[2]); P.rect(12, 8, 1, 7, GULD[2]); P.rect(7, 9, 2, 3, GULD[1]); P.px(7, 10, TR[4]); },
  turbo(P){ rader(P, 3, 1, ['.....lyy', '....lyy.', '...lyy..', '..lyyo..', '.lyyyyyy', 'lyyyyyo.', '...yyo..', '..yyo...', '..yo....', '.yo.....', '.o......'], { l: 0xfffbd8, y: GULD[1], o: GULD[2] }); },
  karta(P){ lada(P, 1, 3, 14, 11, PAL.papper); P.rect(5, 3, 1, 11, PAL.papper[3]); P.rect(10, 3, 1, 11, PAL.papper[3]); P.rect(2, 9, 3, 3, LOV[1]); P.rect(11, 4, 3, 3, 0x7cccde); for(const [x, y] of [[4, 6], [6, 7], [8, 9], [9, 10]]) P.px(x, y, PAL.papper[4]); P.linje(11, 9, 13, 11, PAL.rod[1]); P.linje(13, 9, 11, 11, PAL.rod[1]); },
  kompis(P){ person(P, 7, 1, HY[1], HR[1], PAL.rod); P.rect(0, 0, 0, 0, 0); lagg(P, 0, 2, 11, 14, (Q) => { Q.rect(2, 1, 6, 2, HR[0][1]); Q.rect(2, 1, 4, 1, HR[0][0]); Q.rect(1, 3, 8, 5, HY[0][1]); Q.rect(1, 3, 8, 1, HR[0][1]); Q.rect(3, 5, 1, 2, MORK); Q.rect(6, 5, 1, 2, MORK); lada(Q, 0, 9, 10, 5, TEAL); }); },
  dela(P){ lada(P, 2, 7, 12, 8, PAL.bla); P.rect(5, 7, 6, 2, PAL.bla[3]); P.rect(7, 3, 2, 8, 0xfffaf0); P.rect(8, 3, 1, 8, VIT[2]); P.rect(5, 4, 6, 1, 0xfffaf0); P.rect(6, 3, 4, 1, 0xfffaf0); P.rect(7, 2, 2, 1, 0xfffaf0); },
  spel(P){ P.rect(3, 4, 10, 9, PAL.lila[1]); boll(P, 4, 9, 3, 4, PAL.lila); boll(P, 12, 9, 3, 4, PAL.lila); P.rect(4, 4, 8, 1, PAL.lila[0]); P.rect(3, 7, 3, 1, 0xfffaf0); P.rect(4, 6, 1, 3, 0xfffaf0); P.px(11, 6, GULD[1]); P.px(12, 8, PAL.rod[1]); P.px(10, 8, TEAL[0]); },
  musik(P){ P.rect(6, 2, 8, 3, PAL.lila[2]); P.rect(6, 2, 8, 1, PAL.lila[1]); P.rect(6, 4, 1, 8, PAL.lila[2]); P.rect(13, 4, 1, 7, PAL.lila[2]); boll(P, 4, 12, 2, 2, PAL.lila); boll(P, 11, 11, 2, 2, PAL.lila); },
  ljud(P){ lada(P, 1, 6, 3, 5, ST); for(let i = 0; i < 5; i++) P.rect(4 + i, 5 - i + 1, 1, 5 + i * 2, i < 2 ? ST[1] : i < 4 ? ST[2] : ST[3]); P.rect(11, 6, 1, 5, TEAL[1]); P.rect(13, 4, 1, 9, TEAL[2]); },
  notis(P){ boll(P, 8, 7, 5, 5, GULD); P.rect(3, 7, 11, 4, GULD[1]); P.rect(3, 7, 2, 4, GULD[0]); P.rect(12, 7, 2, 4, GULD[2]); P.rect(2, 11, 13, 2, GULD[2]); P.rect(2, 11, 13, 1, GULD[1]); P.rect(7, 1, 3, 2, GULD[2]); P.rect(7, 13, 3, 2, TR[3]); P.px(5, 4, 0xfffbe0); },
  sprak(P){ boll(P, 8, 8, 6, 6, [0x8cdcf0, 0x4cb0dc, 0x2e88bc]); rader(P, 3, 3, ['.ggg..gg.', 'gggg.ggg.', 'ggg...gg.', '.g.......', '.gg..gg..', '..g..ggg.', '.....gg..', '.....g...'], { g: LOV[1] }); P.px(5, 4, LOV[0]); P.px(4, 5, LOV[0]); },
  guide(P){ P.rect(1, 3, 14, 11, PAL.tak[1]); P.rect(2, 2, 6, 11, PAL.papper[0]); P.rect(8, 2, 6, 11, PAL.papper[1]); P.rect(7, 2, 1, 11, PAL.papper[3]); P.rect(8, 2, 1, 11, PAL.papper[2]); for(let i = 0; i < 4; i++){ P.rect(3, 4 + i * 2, 3, 1, PAL.papper[4]); P.rect(10, 4 + i * 2, 3, 1, PAL.papper[4]); } P.rect(11, 2, 2, 4, PAL.rod[1]); },
  info(P){ boll(P, 8, 8, 6, 6, PAL.bla); P.rect(7, 4, 2, 2, 0xfffaf0); P.rect(7, 7, 2, 5, 0xfffaf0); },
  betyg(P){ IK.stjarna(P); },
  aterstall(P){ for(let a = 0.3; a < 5.4; a += 0.12) for(const r of [4, 5]) P.px(Math.round(8 + Math.cos(a) * r), Math.round(8 + Math.sin(a) * r), a > 3 ? TEAL[1] : TEAL[2]); rader(P, 9, 2, ['....#', '..###', '#####', '.####', '...##'], { '#': TEAL[1] }); },
  stang(P){ for(let i = 0; i < 10; i++){ P.rect(3 + i, 3 + i, 2, 1, PAL.rod[i < 5 ? 0 : 1]); P.rect(3 + i, 4 + i, 2, 1, PAL.rod[1]); P.rect(12 - i, 3 + i, 2, 1, PAL.rod[1]); P.rect(12 - i, 4 + i, 2, 1, PAL.rod[2]); } },
  plus(P){ lada(P, 6, 2, 5, 13, LOV); lada(P, 2, 6, 13, 5, LOV); P.rect(6, 7, 5, 3, LOV[1]); P.rect(6, 6, 1, 1, LOV[1]); P.rect(7, 10, 3, 1, LOV[1]); P.rect(6, 7, 1, 3, LOV[1]); P.px(3, 7, 0xe4f8b4); P.px(7, 3, 0xe4f8b4); },
  bock(P){ for(let i = 0; i < 4; i++){ P.rect(2 + i, 8 + i, 2, 2, LOV[1]); P.px(2 + i, 8 + i, LOV[0]); P.px(3 + i, 10 + i, LOV[2]); } for(let i = 0; i < 8; i++){ P.rect(6 + i, 11 - i, 2, 2, LOV[1]); P.px(6 + i, 10 - i + 1, LOV[0]); P.px(7 + i, 12 - i, LOV[2]); } },
  pil(P){ lada(P, 5, 1, 6, 8, GULD); for(let i = 0; i < 6; i++){ P.rect(2 + i, 8 + i, 12 - i * 2, 1, GULD[1]); P.px(2 + i, 8 + i, GULD[0]); P.px(13 - i, 8 + i, GULD[2]); } P.rect(6, 8, 4, 1, GULD[1]); },
  zzz(P){ for(const [x, y, s] of [[2, 8, 5], [9, 3, 4]]){ P.rect(x, y, s, 1, 0xfffaf0); P.linje(x + s - 1, y, x, y + s - 1, 0xfffaf0); P.rect(x, y + s - 1, s, 1, 0xfffaf0); } },
  kronor(P){ rader(P, 1, 2, ['r.....t.....r', 'l.....l.....o', 'l#...l#o...#o', 'l##..l#o..##o', 'l###l###o###o', 'l###########o', 'l#r###t###r#o', 'l###########o', 'ooooooooooooo'], { l: GULD[0], '#': GULD[1], o: GULD[2], r: PAL.rod[1], t: TEAL[1] }); },
  krona(P){ IK.kronor(P); },
  ledsen(P){ boll(P, 8, 8, 6, 6, GULD); P.rect(5, 6, 2, 2, MORK); P.rect(10, 6, 2, 2, MORK); P.rect(6, 11, 5, 1, MORK); P.px(5, 12, MORK); P.px(11, 12, MORK); P.rect(12, 8, 1, 2, 0x8cdcf0); },
  glad(P){ boll(P, 8, 8, 6, 6, GULD); P.rect(5, 6, 2, 2, MORK); P.rect(10, 6, 2, 2, MORK); P.rect(5, 10, 7, 1, MORK); P.rect(6, 11, 5, 1, PAL.rod[1]); },
  pratbubbla(P){ P.rect(1, 1, 14, 11, 0xfffaf0); P.px(1, 1, -1); P.rect(1, 11, 14, 1, VIT[2]); P.rect(4, 12, 4, 1, 0xfffaf0); P.rect(4, 13, 2, 1, 0xfffaf0); },
};
export const ikon = (n) => bild('ik' + n, 17, 17, (P) => { (IK[n] || IK.info)(P); }, n !== 'meny');
export const ikonNamn = Object.keys(IK);

// ---------- menyernas ramar ----------
// pergament i en ram av mörkt trä med guldhörn (stora rutor) eller bara en tunn kant (rader)
export const pergament = (w, h) => bild(`perg${w}x${h}`, w, h, (P) => {
  const r = PAL.papper, stor = h > 90;
  if(stor){ P.rect(2, 0, w - 4, h, TR[4]); P.rect(0, 2, w, h - 4, TR[4]); P.rect(1, 1, w - 2, h - 2, TR[4]); P.rect(2, 1, w - 4, h - 2, TR[2]); P.rect(1, 2, w - 2, h - 4, TR[2]); P.rect(2, 1, w - 4, 1, TR[0]); P.rect(1, 2, 1, h - 4, TR[1]); P.rect(2, h - 2, w - 4, 1, TR[3]); P.rect(w - 2, 2, 1, h - 4, TR[3]);
    P.rect(3, 3, w - 6, h - 6, TR[4]); P.rect(4, 4, w - 8, h - 8, r[1]); P.rect(4, 4, w - 8, 1, r[2]); P.rect(4, 4, 1, h - 8, r[2]); P.rect(5, 5, w - 10, 1, r[0]); P.rect(4, h - 6, w - 8, 2, r[2]);
    for(const [x, y, sx, sy] of [[0, 0, 1, 1], [w - 1, 0, -1, 1], [0, h - 1, 1, -1], [w - 1, h - 1, -1, -1]]) ['.oooooo', 'oyyyyyo', 'oylyyo.', 'oyyyo..', 'oyyo...', 'oyo....', 'oo.....'].forEach((rad, j) => [...rad].forEach((c, i) => { if(c !== '.') P.px(x + i * sx, y + j * sy, c === 'o' ? GULD[3] : c === 'l' ? 0xfffbe0 : GULD[1]); })); return; }
  P.rect(2, 0, w - 4, h, r[4]); P.rect(0, 2, w, h - 4, r[4]); P.rect(1, 1, w - 2, h - 2, r[4]);
  P.rect(2, 1, w - 4, h - 3, r[0]); P.rect(1, 2, w - 2, h - 5, r[0]); P.rect(2, h - 3, w - 4, 2, r[2]); P.rect(1, h - 4, w - 2, 1, r[2]); P.rect(2, 1, w - 4, 1, 0xfffdf2);
}, false);
// trä: rubrikband och plattorna överst
export const tra = (w, h) => bild(`tra${w}x${h}`, w, h, (P) => {
  const r = TR; P.rect(2, 0, w - 4, h, r[4]); P.rect(0, 2, w, h - 4, r[4]); P.rect(1, 1, w - 2, h - 2, r[4]);
  P.rect(2, 1, w - 4, h - 2, r[2]); P.rect(1, 2, w - 2, h - 4, r[2]); P.rect(2, 1, w - 4, 1, r[0]); P.rect(1, 2, 1, h - 5, r[1]); P.rect(2, h - 3, w - 4, 2, r[3]);
  const m = h >> 1; P.rect(2, m, w - 4, 1, r[3]); P.rect(2, m + 1, w - 4, 1, r[1]); for(let x = 7; x < w - 6; x += 15){ P.rect(x, 4 + (x % 3), 6, 1, r[1]); P.rect(x + 5, m + 4 + (x % 2), 5, 1, r[3]); }
  for(const x of [3, w - 4]) for(const y of [3, h - 5]) P.px(x, y, GULD[1]);
}, false);
// knapp med läpp; kanten är en mörk ton av knappens egen färg
const KF = { gron: [0xb4e06a, 0x7cc048, 0x4c8e38, 0x2e5a2c], gul: [0xfff4a8, 0xf8cc48, 0xd09030, 0x7c4c1c], rod: [0xffa48c, 0xe8604c, 0xb03c3c, 0x661c2c], tra: [0xe8b878, 0xc48a50, 0x8c5a34, 0x4c2c1c], gra: [0xe4dccc, 0xc4b8a4, 0x948874, 0x5e5448], teal: [0x9ee8dc, 0x48b0a8, 0x2a7a7a, 0x1a4c50], lila: [0xe0b8f0, 0xa874d0, 0x7448a0, 0x42265e], bla: [0xb8d8ff, 0x5a90dc, 0x3a64ac, 0x223a6c] };
export const knapp = (w, h, farg = 'gron', nere = false) => bild(`kn${w}x${h}${farg}${nere ? 'n' : ''}`, w, h, (P) => {
  const r = KF[farg] || KF.gron, lapp = nere ? 1 : 3, y0 = nere ? 2 : 0, H = h - y0;
  P.rect(2, y0, w - 4, H, r[3]); P.rect(0, y0 + 2, w, H - 4, r[3]); P.rect(1, y0 + 1, w - 2, H - 2, r[3]);
  P.rect(2, y0 + 1, w - 4, H - 2, r[2]); P.rect(1, y0 + 2, w - 2, H - 4, r[2]);
  P.rect(2, y0 + 1, w - 4, H - 2 - lapp, r[1]); P.rect(1, y0 + 2, w - 2, H - 4 - lapp, r[1]);
  P.rect(2, y0 + 1, w - 4, 1, r[0]); P.rect(1, y0 + 2, 1, Math.max(1, H - 5 - lapp), r[0]); P.px(2, y0 + 2, r[0]); P.px(3, y0 + 2, 0xfffdf0); P.px(4, y0 + 2, 0xfffdf0); P.px(6, y0 + 2, 0xfffdf0);
}, false);
export const prick = () => bild('prick', 9, 9, (P) => { boll(P, 4, 4, 3, 3, PAL.rod); P.rect(4, 2, 1, 3, 0xfffaf0); P.px(4, 6, 0xfffaf0); });
// mätare (w×h bildpunkter): andel 0–1
export function matare(g, x, y, w, h, andel, farg = 'gron'){
  const r = KF[farg] || KF.gron, S = 2, f = Math.round((w - 2) * Math.max(0, Math.min(1, andel))), rk = (c, X, Y, W, H) => { g.fillStyle = A.css(c); g.fillRect(x + X * S, y + Y * S, W * S, H * S); };
  rk(TR[4], 1, 0, w - 2, h); rk(TR[4], 0, 1, w, h - 2); rk(0x8c6844, 1, 1, w - 2, h - 2);
  if(f > 0){ rk(r[1], 1, 1, f, h - 2); rk(r[0], 1, 1, f, 1); if(h > 5) rk(r[2], 1, h - 2, f, 1); }
}
export const konfetti = (i) => bild('konf' + (i % 6), 3, 3, (P) => { const r = [PAL.rod, GULD, TEAL, PAL.lila, PAL.bla, LOV][i % 6]; P.rect(0, 0, 3, 2, r[1]); P.px(0, 0, r[0]); P.px(2, 1, r[2]); }, false);

// ---------- appikonen (64×64 bildpunkter, ×16): piccolon med röd mössa och receptionsklockan framför hotellet ----------
export function appikon(){
  return bild('appikon', 64, 64, (P) => {
    const band = [[0, HIMMEL[1]], [9, HIMMEL[2]], [17, HIMMEL[3]], [24, HIMMEL[4]], [30, HIMMEL[5]], [36, HIMMEL[6]]];
    for(let y = 0; y < 64; y++) for(let x = 0; x < 64; x++){ let c = band[0][1]; for(const [b, f] of band) if(y >= b + Math.round(Math.sin(x / 9 + b) * 1.4)) c = f; P.px(x, y, c); }
    P.ellips(54, 34, 11, 11, 0xffe49a); P.ellips(54, 34, 8, 8, 0xfff8cc); moln(P, 50, 12, 1);
    P.rect(0, 42, 64, 22, 0x4cacc8); P.rect(0, 42, 64, 1, 0xfff4c4); for(const [x, y] of [[48, 45], [54, 47], [58, 50], [47, 50]]) P.rect(x, y, 5, 1, 0xfff0b0);
    // hotellet till vänster
    lagg(P, -6, 5, 34, 60, (Q) => { lada(Q, 2, 14, 29, 45, PUTS); for(let y = 0; y < 11; y++) for(let x = 0; x < 34; x++) if(x < 26 + y * 0.8) Q.px(x, 3 + y, y % 4 === 3 ? PAL.tak[2] : (x + (y >> 2) * 3) % 6 === 0 ? PAL.tak[2] : y % 4 === 0 ? PAL.tak[0] : PAL.tak[1]); Q.rect(0, 14, 34, 1, 0xfffaf0); for(let x = 0; x < 34; x++) Q.rect(x, 15, 1, 2 + (x % 4 < 3 ? 1 : 0), (x >> 2) % 2 ? 0xfffaf0 : PAL.rod[1]);
      for(const y of [22, 34]) for(const x of [9, 20]){ Q.rect(x - 1, y - 1, 8, 9, TR[3]); Q.rect(x, y, 6, 7, 0xffe89c); Q.rect(x, y, 6, 2, 0xfffbd8); Q.rect(x + 3, y, 1, 7, TR[3]); } });
    // piccolon: stort ansikte, röd mössa med guldband
    lagg(P, 14, 6, 44, 60, (Q) => {
      const sk = [0xffe8cc, 0xfbd0a8, 0xe4a27c], ha = [0xffb868, 0xdc8434, 0xa85a20], R2 = PAL.rod;
      // axlar och uniform
      Q.rect(5, 50, 32, 10, R2[1]); Q.rect(8, 48, 26, 2, R2[1]); Q.rect(5, 50, 2, 10, R2[0]); Q.rect(35, 50, 2, 10, R2[2]); Q.rect(4, 50, 7, 3, GULD[1]); Q.rect(31, 50, 7, 3, GULD[1]); Q.rect(4, 50, 7, 1, GULD[0]); Q.rect(31, 50, 7, 1, GULD[0]); Q.rect(14, 47, 14, 4, GULD[1]); Q.rect(14, 47, 14, 1, GULD[0]);
      // håret och öronen
      Q.rect(7, 20, 28, 14, ha[1]); Q.rect(7, 20, 3, 14, ha[0]); Q.rect(33, 20, 2, 14, ha[2]); boll(Q, 7, 34, 2, 3, sk); boll(Q, 34, 34, 2, 3, sk);
      // ansiktet
      Q.rect(9, 24, 24, 20, sk[1]); Q.rect(11, 44, 20, 3, sk[1]); Q.rect(14, 47, 14, 1, sk[2]); Q.rect(9, 24, 2, 18, sk[0]); Q.rect(31, 26, 2, 18, sk[2]); Q.rect(29, 44, 2, 3, sk[2]);
      Q.rect(9, 22, 24, 4, ha[1]); Q.rect(9, 26, 9, 2, ha[1]); Q.rect(9, 28, 4, 2, ha[1]); Q.rect(29, 26, 4, 3, ha[2]); Q.rect(11, 23, 8, 1, ha[0]); Q.rect(17, 26, 3, 1, ha[2]);
      for(const x of [13, 24]){ Q.rect(x, 32, 5, 7, 0x3a2430); Q.rect(x + 1, 31, 3, 1, 0x3a2430); Q.rect(x + 1, 32, 2, 3, 0xffffff); Q.px(x + 3, 37, 0x9a6a8c); Q.rect(x, 29, 5, 1, ha[2]); }
      Q.rect(10, 39, 4, 2, 0xf8a090); Q.rect(28, 39, 4, 2, 0xf8a090); Q.rect(20, 38, 2, 1, sk[2]);
      Q.rect(16, 41, 10, 1, 0x8c2a38); Q.rect(17, 42, 8, 2, 0x8c2a38); Q.rect(17, 42, 8, 1, 0xffffff); Q.rect(19, 44, 4, 1, 0xe8604c);
      // mössan
      Q.rect(9, 6, 24, 14, R2[1]); Q.rect(11, 4, 20, 2, R2[1]); Q.rect(11, 4, 18, 1, R2[0]); Q.rect(9, 6, 3, 12, R2[0]); Q.rect(30, 6, 3, 13, R2[2]); Q.rect(12, 5, 14, 2, 0xffb09c); Q.rect(8, 17, 26, 5, GULD[1]); Q.rect(8, 17, 26, 1, GULD[0]); Q.rect(8, 21, 26, 1, GULD[3]); Q.rect(8, 20, 26, 1, GULD[2]);
      rader(Q, 16, 7, ['....l....', '...lyo...', 'lllyyyooo', '.lyyyyyo.', '..lyyyo..', '..lyoyo..', '.lyo.oyo.', '.oo...oo.'], { l: 0xfff8c0, y: GULD[1], o: GULD[2] });
      Q.rect(17, 2, 8, 2, GULD[1]); Q.rect(17, 2, 8, 1, GULD[0]);
    });
    // receptionsklockan längst fram
    lagg(P, 36, 40, 28, 24, (Q) => { boll(Q, 13, 14, 11, 9, GULD); for(let y = 18; y < 24; y++) for(let x = 0; x < 28; x++) Q.d[y * 28 + x] = -1; Q.rect(1, 17, 25, 2, GULD[2]); Q.rect(1, 17, 25, 1, GULD[1]); Q.rect(0, 19, 27, 3, TR[2]); Q.rect(0, 19, 27, 1, TR[1]); Q.rect(11, 2, 5, 3, GULD[1]); Q.rect(11, 2, 5, 1, GULD[0]); Q.rect(12, 4, 3, 2, GULD[2]); Q.rect(6, 10, 2, 4, 0xfffbe0); Q.rect(8, 8, 3, 2, 0xfffbe0); });
  }, false);
}
