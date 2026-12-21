// Hotel Tycoon: Pixel Resort – all grafik, ritad i kod i Drömgården-stilen (rules/pixelstil.md).
// Varje motiv ritas i en ARK.Pix-buffert i bildpunkter (1 bildpunkt = 2×2 CSS-pixlar på skärmen), får ljus uppifrån
// vänster, platta ytor och sel-out-kontur (P.kontur), och cachas som en liten canvas. spel.js ritar dem ×2 utan utjämning.
// Inga bildfiler, inga bildmodeller. Paletten är ARK.PAL plus konceptets havsgröna #3fa7a0.
const A = window.ARK, PAL = A.PAL;
const CACHE = new Map();
export function bild(key, w, h, rita, kontur = true){
  let c = CACHE.get(key); if(c) return c;
  const P = A.Pix(w, h); rita(P); if(kontur) P.kontur(); c = P.canvas(); CACHE.set(key, c); return c;
}
// havsgrönt (konceptets palett) som ramp
export const TEAL = [0x9ee0d4, 0x5cc0b4, 0x3fa7a0, 0x2a7a7a, 0x1e5658];
const VINROD = [0xe88a8a, 0xc04a52, 0x8c2e40, 0x5e1e30];
const GULD = PAL.gul;
const MORK = 0x2a1c1e;

// ---------- hjälpare ----------
// låda med ljus överkant/vänsterkant och mörk underkant/högerkant
function lada(P, x, y, w, h, r, o = {}){
  P.rect(x, y, w, h, r[1]);
  if(!o.ingenLjus){ P.rect(x, y, w, 1, r[0]); P.rect(x, y, 1, h, r[0]); }
  P.rect(x, y + h - 1, w, 1, r[2]); P.rect(x + w - 1, y + 1, 1, h - 1, r[2]);
}
const rnd = (s) => A.rng(s);

// ---------- liten pixelstil för skylt och rumsnummer (3×5) ----------
const F3 = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100',
  G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
  M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101',
  S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
  Y: '101101010010010', Z: '111001010100111', 'Å': '010000111101101', 'Ä': '101000111101101', 'Ö': '101000111101111', ' ': '000000000000000',
  'Ł': '100100110100111', 'Ń': '001110101101101', 'Ş': '011100010001110', 'Í': '001010010010111', 'Ü': '101000101101111', 'Ø': '011101111101110',
  0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110',
  6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110', '-': '000000111000000', ':': '000010000010000',
};
export function text3(P, s, x, y, c){
  for(const ch of String(s).toUpperCase()){
    const g = F3[ch] || F3[' '];
    for(let i = 0; i < 15; i++) if(g[i] === '1') P.px(x + (i % 3), y + ((i / 3) | 0), c);
    x += 4;
  }
}
export const text3Bredd = (s) => String(s).length * 4 - 1;

// ---------- geometrin (bildpunkter) ----------
// Hotellet står på marken (y = 0). x räknas från scenens vänsterkant (scenen är 195 bildpunkter bred).
export const GEO = {
  BX: 4, BB: 152,              // fasadens vänsterkant och bredd
  IN0: 7, IN1: 153,            // innerväggarna
  TRAPP: 7, TRAPPB: 14,        // trapphuset längst till vänster
  SLOT: [23, 67, 111], SB: 42, // rummens vänsterkant och bredd (inne)
  LOBBY: 46, VAN: 42, BJALK: 3, TAK: 18,
  DORR: 150,                   // där gästerna går in och ut
  KO0: 64, KOSTEG: 11,         // kön framför disken
};
export const vaningBotten = (k) => k === 0 ? 0 : -GEO.LOBBY - (k - 1) * GEO.VAN;   // golvet på våning k (0 = lobbyn)
export const vaningTopp = (k) => k === 0 ? -GEO.LOBBY : vaningBotten(k) - GEO.VAN;

// ---------- himmel, hav och strand (bakom allt) ----------
// w×h bildpunkter, horisonten hy bildpunkter upp från marken (mark = rad h-16)
export function himmel(w, h){
  return bild(`himmel${w}x${h}`, w, h, (P) => {
    const mark = h - 16, hor = mark - 30;
    const band = [[0x5cb8d8, 0], [0x7ccce0, 0.3], [0xa8e0e8, 0.52], [0xffe0b4, 0.74], [0xffc890, 0.88], [0xffb07a, 1]];
    for(let y = 0; y < hor; y++){
      const t = y / Math.max(1, hor - 1);
      let i = 0; while(i < band.length - 2 && t > band[i + 1][1]) i++;
      const a = band[i], b = band[i + 1], u = (t - a[1]) / (b[1] - a[1]);
      P.rect(0, y, w, 1, u < 0.5 ? a[0] : b[0]);
    }
    // sol som går ner i havet
    const sx = w - 46, sy = hor - 2;
    P.ellips(sx, sy, 11, 11, 0xfff0a0); P.ellips(sx, sy, 9, 9, 0xffe070);
    for(let x = sx - 6; x <= sx + 4; x++) P.px(x, sy - 7, 0xfffae0);
    // moln
    const moln = (cx, cy, n) => { for(let i = 0; i < n; i++){ P.ellips(cx + i * 7, cy - (i % 2) * 2, 6, 3, 0xfff4e8); } P.rect(cx - 5, cy + 1, n * 7 + 3, 2, 0xffd8c0); };
    moln(14, 22, 3); moln(w - 70, 12, 2); moln(w * 0.45 | 0, 40, 2);
    // havet
    for(let y = hor; y < mark - 7; y++){
      const t = (y - hor) / 23;
      P.rect(0, y, w, 1, t < 0.3 ? 0x8ad4ea : t < 0.7 ? 0x5cc0d4 : 0x3fa7b8);
    }
    // solens glitter i vattnet
    const R = rnd(7);
    for(let i = 0; i < 40; i++){ const x = (R() * w) | 0, y = hor + 2 + ((R() * 18) | 0); P.rect(x, y, 2 + ((R() * 3) | 0), 1, Math.abs(x - sx) < 14 ? 0xfff0a0 : 0xc8f0f4); }
    // skum och strand
    for(let x = 0; x < w; x++){ const v = (Math.sin(x * 0.4) > 0.3) ? 1 : 0; P.px(x, mark - 7 - v, 0xfff8ec); P.px(x, mark - 6, 0xf0e4cc); }
    for(let y = mark - 5; y < mark; y++) for(let x = 0; x < w; x++) P.px(x, y, y === mark - 5 ? PAL.sand[1] : (A.hash(x, y) < 0.08 ? PAL.sand[2] : PAL.sand[0]));
    // strandpromenaden (trä) och vägen
    for(let x = 0; x < w; x++){ P.px(x, mark, PAL.tra[0]); P.px(x, mark + 1, PAL.tra[1]); P.px(x, mark + 2, PAL.tra[1]); P.px(x, mark + 3, PAL.tra[2]); if(x % 9 === 0) { P.px(x, mark + 1, PAL.tra[2]); P.px(x, mark + 2, PAL.tra[2]); } }
    for(let y = mark + 4; y < h; y++) for(let x = 0; x < w; x++) P.px(x, y, y === mark + 4 ? PAL.sten[3] : (y === h - 6 && (x % 10) < 5 ? 0xf0e4cc : PAL.sten[y < mark + 6 ? 2 : 3]));
  }, false);
}

// ---------- palm, busshållplats, solstol, parasoll ----------
export const palm = (v = 0) => bild('palm' + v, 30, 44, (P) => {
  // stam som lutar
  for(let y = 14; y < 42; y++){ const x = 14 + Math.round(Math.sin((y - 14) / 9) * 2) + (v ? 1 : 0); P.rect(x, y, 3, 1, y % 3 === 0 ? PAL.tra[3] : PAL.tra[2]); P.px(x, y, PAL.tra[1]); }
  const blad = (dx, dy, l) => { for(let i = 0; i < l; i++){ const x = 15 + dx * i, y = 13 + dy * i + (i * i) / 9; P.rect(Math.round(x), Math.round(y), 2, 2, PAL.gras[i < 3 ? 1 : 2]); P.px(Math.round(x), Math.round(y) + 2, PAL.gras[3]); } };
  blad(1.4, -0.5, 10); blad(-1.4, -0.5, 10); blad(1.1, -1.2, 7); blad(-1.1, -1.2, 7); blad(0.4, -1.4, 6); blad(1.6, 0.2, 8); blad(-1.6, 0.2, 8);
  P.ellips(15, 15, 2, 2, PAL.tra[3]); P.px(13, 16, PAL.tra[4]); P.px(17, 16, PAL.tra[4]);
  P.skugga(16, 42, 7, 1);
});
export const hallplats = () => bild('hallplats', 14, 30, (P) => {
  P.rect(6, 8, 2, 21, PAL.sten[2]); P.rect(6, 8, 1, 21, PAL.sten[1]);
  P.ellips(7, 6, 5, 5, TEAL[2]); P.ellips(7, 6, 4, 4, TEAL[1]);
  // liten buss på skylten
  P.rect(4, 4, 6, 4, 0xfff8ec); P.rect(5, 5, 4, 1, TEAL[3]); P.px(5, 8, MORK); P.px(8, 8, MORK);
  P.skugga(7, 29, 4, 1);
});
export const parasoll = (farg = 0) => bild('parasoll' + farg, 24, 26, (P) => {
  const r = [PAL.rod, TEAL, PAL.gul][farg];
  for(let y = 0; y < 8; y++){ const hw = 2 + y * 1.3 | 0; for(let x = -hw; x <= hw; x++) P.px(12 + x, 2 + y, ((x + 20) >> 2) % 2 ? 0xfff8ec : r[y < 2 ? 0 : 1]); }
  P.rect(11, 10, 1, 14, PAL.tra[2]); P.px(11, 1, PAL.tra[3]);
  P.skugga(12, 24, 6, 1);
});
export const solstol = () => bild('solstol', 22, 10, (P) => {
  P.rect(2, 5, 14, 2, TEAL[1]); P.rect(2, 5, 14, 1, TEAL[0]); P.linje(15, 5, 19, 1, TEAL[1]); P.linje(16, 6, 20, 2, TEAL[2]);
  P.rect(3, 7, 1, 2, PAL.tra[3]); P.rect(14, 7, 1, 2, PAL.tra[3]); P.skugga(11, 9, 9, 1);
});

// ---------- bussen ----------
export const buss = (fi = 0) => bild('buss' + fi, 62, 30, (P) => {
  const y0 = 3;
  lada(P, 2, y0 + 2, 57, 19, TEAL);
  P.rect(3, y0 + 1, 55, 2, TEAL[0]);
  P.rect(2, y0 + 15, 57, 3, 0xfff8ec); P.rect(2, y0 + 18, 57, 2, TEAL[3]);
  // fönster med kvällsljus
  for(let i = 0; i < 6; i++){ const x = 9 + i * 8; P.rect(x, y0 + 5, 6, 7, 0xffe0b4); P.rect(x, y0 + 5, 6, 1, 0xfff4dc); P.px(x + 4, y0 + 7, 0xfff8ec); }
  // förarfönster och dörr (fram = vänster)
  P.rect(3, y0 + 5, 4, 9, 0xa8e4f0); P.rect(3, y0 + 5, 1, 9, 0xd8f4fa);
  P.rect(52, y0 + 5, 5, 12, TEAL[3]); P.rect(53, y0 + 6, 3, 10, 0xffe0b4);
  // destinationsskylt
  P.rect(14, y0 - 1, 22, 3, MORK); for(let i = 0; i < 8; i++) P.px(16 + i * 2, y0, fi % 2 ? 0xf6d050 : 0xd8a030);
  // lampor
  P.rect(2, y0 + 16, 2, 2, 0xfff0a0); P.rect(57, y0 + 16, 2, 2, PAL.rod[1]);
  // hjul
  for(const x of [12, 46]){ P.ellips(x, y0 + 21, 4, 4, 0x3c3242); P.ellips(x, y0 + 21, 2, 2, PAL.sten[1]); P.px(x - 1 + (fi % 2), y0 + 20, 0xfff8ec); }
  P.skugga(30, 28, 28, 2);
});

// ---------- resväska, städvagn, mynt ----------
export const vaska = (f = 0) => bild('vaska' + f, 8, 10, (P) => {
  const r = [PAL.rod, TEAL, PAL.gul, PAL.lila, PAL.bla][f % 5];
  P.rect(3, 0, 2, 1, PAL.sten[3]); P.px(2, 1, PAL.sten[3]); P.px(5, 1, PAL.sten[3]);
  lada(P, 1, 2, 6, 6, r); P.rect(1, 5, 6, 1, r[2]); P.px(2, 3, 0xfff8ec);
  P.px(2, 8, MORK); P.px(5, 8, MORK);
});
export const stadvagn = () => bild('stadvagn', 14, 16, (P) => {
  P.rect(2, 2, 10, 1, PAL.sten[2]); P.rect(2, 2, 1, 11, PAL.sten[2]); P.rect(11, 2, 1, 11, PAL.sten[2]);
  lada(P, 3, 5, 8, 4, PAL.bla); P.rect(3, 10, 8, 2, 0xfff8ec); P.rect(4, 3, 2, 2, PAL.gul[1]); P.rect(7, 3, 3, 2, TEAL[1]);
  P.px(3, 13, MORK); P.px(10, 13, MORK); P.rect(12, 0, 1, 6, PAL.tra[2]); P.rect(11, 0, 3, 1, PAL.gul[2]);
});

// ---------- önskebubblan över gästen i kön (20 × 17) med ett litet motiv (10 × 8) ----------
const MINI = {
  hav(P, x, y){ P.rect(x, y, 10, 4, 0xffd8a8); P.ellips(x + 5, y + 4, 2, 2, 0xffe070); P.rect(x, y + 4, 10, 4, 0x5cc0d4); P.rect(x, y + 4, 10, 1, 0xfff0a0); P.rect(x + 2, y + 6, 2, 1, 0xc8f0f4); P.rect(x + 6, y + 7, 2, 1, 0xc8f0f4); },
  lyx(P, x, y){ P.rect(x, y + 1, 1, 7, GULD[2]); P.rect(x, y + 1, 3, 1, GULD[1]); P.rect(x + 1, y + 4, 9, 2, 0xfff8ec); P.rect(x + 4, y + 3, 6, 2, VINROD[1]); P.rect(x + 1, y + 6, 9, 1, PAL.tra[2]); P.px(x + 1, y + 7, PAL.tra[3]); P.px(x + 9, y + 7, PAL.tra[3]); P.px(x + 8, y, GULD[1]); },
  mat(P, x, y){ P.ellips(x + 5, y + 5, 4, 2, 0xfff8ec); P.ellips(x + 5, y + 4, 2, 1, PAL.rod[1]); P.px(x + 4, y + 3, PAL.rod[0]); P.rect(x + 5, y + 1, 1, 2, 0xd8c8ac); P.px(x + 7, y + 1, 0xd8c8ac); },
  pool(P, x, y){ P.rect(x, y + 4, 10, 4, 0x6cc4e4); P.rect(x, y + 4, 10, 1, 0x3e9ad0); P.rect(x + 2, y + 6, 2, 1, 0xa8e4f0); P.rect(x + 7, y, 1, 5, PAL.sten[2]); P.rect(x + 9, y, 1, 5, PAL.sten[2]); P.px(x + 8, y + 1, PAL.sten[2]); P.px(x + 8, y + 3, PAL.sten[2]); },
  klocka(P, x, y){ P.ellips(x + 5, y + 5, 3, 2, GULD[1]); P.rect(x + 1, y + 6, 9, 1, GULD[2]); P.px(x + 5, y + 2, GULD[2]); P.px(x + 4, y + 4, 0xfff0a0); P.px(x + 1, y + 1, GULD[0]); P.px(x + 9, y + 1, GULD[0]); },
  spa(P, x, y){ P.ellips(x + 5, y + 6, 4, 1, 0xfff8ec); P.rect(x + 2, y + 5, 7, 1, 0x6cc4e4); P.px(x + 3, y + 2, 0xa8e4f0); P.px(x + 6, y + 1, 0xa8e4f0); P.px(x + 8, y + 3, 0xa8e4f0); P.px(x + 5, y + 3, 0xd8f4fa); },
};
export const onske = (namn) => bild('onske' + namn, 16, 15, (P) => {
  lada(P, 1, 1, 14, 11, [0xfff8ec, 0xfff8ec, 0xd8c8ac]); P.rect(4, 12, 3, 1, 0xfff8ec); P.px(4, 13, 0xfff8ec);
  (MINI[namn] || MINI.hav)(P, 3, 2);
});

// ---------- fasaden, trapphuset och lobbyn ----------
// tegelväggens bit runt hela huset (ritas bakom rummen): w = GEO.BB, h = höjd
export function fasad(h, antal){
  return bild('fasad' + h, GEO.BB, h, (P) => {
    // ytterväggen: varm puts med tegelhörn
    lada(P, 0, 0, GEO.BB, h, [0xfff0d8, 0xf2d8b0, 0xd8b488]);
    for(let y = 2; y < h - 2; y += 4){ P.rect(0, y, 3, 2, PAL.tak[(y >> 2) % 2 ? 1 : 2]); P.rect(GEO.BB - 3, y, 3, 2, PAL.tak[(y >> 2) % 2 ? 2 : 1]); }
    // golvbjälkar mellan våningarna
    for(let k = 0; k <= antal; k++){ const y = h + vaningTopp(k); if(y >= 0) { P.rect(0, y, GEO.BB, GEO.BJALK, PAL.tra[2]); P.rect(0, y, GEO.BB, 1, PAL.tra[1]); P.rect(0, y + GEO.BJALK - 1, GEO.BB, 1, PAL.tra[3]); } }
  }, false);
}
// trapphuset för en våning (14 × 39), med trappa som går upp åt höger
export const trapphus = (k) => bild('trapp' + k, GEO.TRAPPB, k === 0 ? GEO.LOBBY - GEO.BJALK : GEO.VAN - GEO.BJALK, (P) => {
  const h = P.h;
  P.rect(0, 0, 14, h, 0xe8d0a8); P.rect(0, 0, 14, 1, 0xd8b488);
  for(let y = 3; y < h; y += 6) P.rect(0, y, 14, 1, 0xf2dcb8);
  // trappan
  for(let i = 0; i < 7; i++){ const y = h - 1 - i * (h / 7) | 0; P.rect(0, y - 2, 4 + i * 1.5 | 0, 3, PAL.tra[i % 2 ? 1 : 2]); P.rect(0, y - 2, 4 + i * 1.5 | 0, 1, PAL.tra[0]); }
  // räcke
  P.linje(0, h - 10, 12, 2, PAL.tra[3]); P.linje(0, h - 9, 12, 3, PAL.tra[2]);
  // våningsskylt
  P.rect(8, 3, 5, 6, 0x3c3242); text3(P, String(k), 9, 4, 0xfff0a0);
}, false);

// lobbyn: vägg, mattor, receptionsdisk, nyckeltavla, växt, soffa. b = bredd inne (rummen + dörren)
export const lobbyVagg = (jul) => bild('lobby' + (jul ? 'j' : ''), GEO.IN1 - GEO.TRAPP - GEO.TRAPPB - 2, GEO.LOBBY - GEO.BJALK, (P) => {
  const w = P.w, h = P.h;
  // tapet: gräddvita ränder och en bröstpanel i trä
  for(let x = 0; x < w; x++) for(let y = 0; y < h; y++) P.px(x, y, (x >> 2) % 2 ? 0xfff0d4 : 0xf8e4c0);
  P.rect(0, 0, w, 2, PAL.tra[2]); P.rect(0, 2, w, 1, PAL.tra[3]);
  P.rect(0, h - 16, w, 13, PAL.tra[1]); P.rect(0, h - 16, w, 1, PAL.tra[0]); P.rect(0, h - 4, w, 1, PAL.tra[3]);
  for(let x = 4; x < w; x += 12) P.ram(x, h - 14, 9, 9, PAL.tra[2]);
  // golv: schackrutigt
  for(let x = 0; x < w; x++) for(let y = h - 3; y < h; y++) P.px(x, y, ((x >> 2) + (y > h - 2 ? 1 : 0)) % 2 ? 0xfff8ec : PAL.sten[1]);
  // fönster mot havet (bakom kön)
  for(const fx of [76, 104]){ P.rect(fx, 8, 18, 14, PAL.tra[3]); P.rect(fx + 1, 9, 16, 12, 0xffd8a8); P.rect(fx + 1, 15, 16, 6, 0x5cc0d4); P.rect(fx + 1, 15, 16, 1, 0xfff0a0); P.rect(fx + 8, 9, 1, 12, PAL.tra[3]); P.rect(fx + 1, 14, 16, 1, PAL.tra[3]); P.px(fx + 3, 10, 0xfff8ec); }
  // nyckeltavla
  P.rect(6, 7, 22, 12, PAL.tra[2]); P.rect(7, 8, 20, 10, PAL.tra[1]);
  for(let i = 0; i < 6; i++){ const x = 8 + (i % 3) * 6, y = 9 + ((i / 3) | 0) * 5; P.px(x + 1, y, PAL.tra[4]); P.rect(x + 1, y + 1, 1, 2, 0xf6d050); P.px(x + 2, y + 3, 0xd8a030); }
  // tavla med en sol
  P.rect(40, 8, 16, 11, PAL.gul[2]); P.rect(41, 9, 14, 9, 0xffd8a8); P.ellips(48, 15, 3, 3, 0xffb07a); P.rect(41, 15, 14, 3, 0x5cc0d4);
  if(jul){ // girlang med lampor
    for(let x = 0; x < w; x += 1){ const y = 5 + Math.round(Math.abs(Math.sin(x / 7)) * 3); P.px(x, y, PAL.gras[3]); if(x % 7 === 3) P.px(x, y + 1, [PAL.rod[1], 0xf6d050, TEAL[1]][(x / 7 | 0) % 3]); }
  }
}, false);
export const disk = () => bild('disk', 34, 20, (P) => {
  lada(P, 1, 6, 32, 13, PAL.tra); P.rect(1, 5, 32, 2, 0xc8503e); P.rect(1, 5, 32, 1, 0xe8705a);
  for(let x = 5; x < 32; x += 9) P.rect(x, 9, 6, 7, PAL.tra[2]);
  P.rect(14, 10, 6, 4, PAL.gul[1]); text3(P, '', 0, 0, 0);
  // klockan på disken
  P.ellips(27, 3, 3, 2, PAL.gul[1]); P.rect(24, 4, 7, 1, PAL.gul[2]); P.px(27, 0, PAL.gul[2]); P.px(26, 2, 0xfff0a0);
  // gästbok
  P.rect(5, 3, 8, 2, 0xfff8ec); P.rect(5, 3, 8, 1, 0xf0e4cc); P.px(9, 3, PAL.rod[1]);
}, true);
export const vaxt = (v = 0) => bild('vaxt' + v, 14, 20, (P) => {
  lada(P, 3, 13, 8, 6, v ? TEAL : PAL.jord);
  const R = rnd(31 + v);
  for(let i = 0; i < 9; i++){ const a = -Math.PI / 2 + (i - 4) * 0.33, l = 6 + R() * 5; for(let t = 0; t < l; t++) P.px(7 + Math.cos(a) * t, 13 + Math.sin(a) * t, PAL.gras[t < 3 ? 3 : t < 6 ? 2 : 1]); }
  P.skugga(7, 19, 5, 1);
});
export const soffa = () => bild('soffa', 24, 12, (P) => {
  lada(P, 1, 2, 22, 5, TEAL); lada(P, 1, 6, 22, 4, TEAL); P.rect(1, 2, 3, 8, TEAL[2]); P.rect(20, 2, 3, 8, TEAL[2]);
  P.rect(6, 6, 5, 1, TEAL[0]); P.rect(13, 6, 5, 1, TEAL[0]); P.px(3, 10, MORK); P.px(20, 10, MORK); P.skugga(12, 11, 11, 1);
});
export const julgran = () => bild('gran', 16, 24, (P) => {
  for(let y = 0; y < 18; y++){ const hw = 1 + (y % 6) * 0.6 + y * 0.25 | 0; P.rect(8 - hw, 2 + y, hw * 2 + 1, 1, PAL.gras[y % 6 < 2 ? 2 : 3]); }
  P.px(8, 1, 0xfff0a0); P.px(7, 2, 0xf6d050); P.px(9, 2, 0xf6d050); P.px(8, 0, 0xfff0a0);
  for(const [x, y, c] of [[6, 7, 0xe8604c], [10, 10, 0xf6d050], [5, 13, TEAL[1]], [11, 15, 0xe8604c], [8, 17, 0xf6d050]]) P.px(x, y, c);
  P.rect(7, 20, 3, 3, PAL.tra[3]); P.skugga(8, 23, 6, 1);
});

// ---------- rummen ----------
// niva 1 Enkel · 2 Standard · 3 Komfort · 4 Lyx; tema 'strand' | 'disco' (Lyxsviten, bara utseende)
const TAPET = {
  1: (x, y) => (y % 8 === 0 ? 0xf2dcb8 : 0xfff0d8),
  2: (x, y) => ((x >> 1) % 3 === 0 ? 0xf6d8a4 : 0xfff0d0),
  3: (x, y) => (((x + y * 3) % 10 === 0 || (x * 3 - y) % 10 === 0) && (x % 2 === 0) ? 0x9ee0d4 : 0x5cc0b4),
  4: (x, y) => (((x % 8) === 4 && (y % 8) === 4) || ((x % 8) === 0 && (y % 8) === 0) ? 0xe88a8a : (y % 8 === 2 && x % 2 ? 0xa8404c : 0xc04a52)),
  strand: (x, y) => ((y >> 2) % 2 ? 0xd8f0f8 : 0xb8e0f0),
  disco: (x, y) => (((x >> 2) + (y >> 2)) % 2 ? 0x7a4ca8 : 0x52307c),
};
const GOLV = {
  1: (x, y) => (x % 9 === 0 ? PAL.tra[3] : y === 0 ? PAL.tra[1] : PAL.tra[2]),
  2: (x, y) => (x % 7 === 0 ? PAL.tra[2] : y === 0 ? PAL.tra[0] : PAL.tra[1]),
  3: (x, y) => (y === 0 ? 0xe8b878 : (x + y) % 4 === 0 ? 0xa46a3a : 0xc98e52),
  4: (x, y) => (((x >> 2) + y) % 2 ? 0xfff8ec : 0xd8d0c0),
  strand: (x, y) => (A.hash(x, y, 3) < 0.15 ? PAL.sand[2] : y === 0 ? PAL.sand[0] : PAL.sand[1]),
  disco: (x, y) => (((x >> 2) + y) % 2 ? 0xff5cc0 : 0x40c8c0),
};
export function rumVagg(niva, tema, hav, natt){
  const nyckel = 'rv' + niva + (tema || '') + (hav ? 'h' : '');
  return bild(nyckel, GEO.SB, GEO.VAN - GEO.BJALK, (P) => {
    const w = P.w, h = P.h, t = TAPET[tema || niva];
    for(let y = 0; y < h - 3; y++) for(let x = 0; x < w; x++) P.px(x, y, t(x, y));
    const g = GOLV[tema || niva]; for(let y = h - 3; y < h; y++) for(let x = 0; x < w; x++) P.px(x, y, g(x, y - (h - 3)));
    P.rect(0, h - 4, w, 1, niva >= 4 && !tema ? GULD[2] : PAL.tra[3]);
    // listen i taket
    P.rect(0, 0, w, 1, niva >= 4 && !tema ? GULD[1] : 0xd8b488);
    // fönstret (havsutsikt i rummen längst till höger är större)
    const fx = hav ? 20 : 24, fw = hav ? 18 : 13, fy = 6, fh = hav ? 14 : 12;
    P.rect(fx - 1, fy - 1, fw + 2, fh + 2, tema === 'disco' ? PAL.lila[3] : PAL.tra[3]);
    P.rect(fx, fy, fw, fh, 0xffd8a8); P.rect(fx, fy, fw, 3, 0xffe8c4);
    P.rect(fx, fy + (fh * 0.55 | 0), fw, fh - (fh * 0.55 | 0), 0x5cc0d4); P.rect(fx, fy + (fh * 0.55 | 0), fw, 1, 0xfff0a0);
    if(hav){ P.ellips(fx + fw - 5, fy + (fh * 0.55 | 0), 3, 2, 0xffe070); for(let i = 0; i < 4; i++) P.rect(fx + 2 + i * 4, fy + fh - 3 + (i % 2), 2, 1, 0xc8f0f4); }
    P.rect(fx + (fw >> 1), fy, 1, fh, tema === 'disco' ? PAL.lila[3] : PAL.tra[3]); P.px(fx + 1, fy + 1, 0xfff8ec);
    // gardiner från Standard
    if(niva >= 2 || tema){ const gc = tema === 'disco' ? PAL.lila : tema === 'strand' ? PAL.bla : niva >= 4 ? GULD : niva === 3 ? PAL.rod : TEAL;
      for(let y = fy - 2; y < fy + fh + 2; y++){ P.rect(fx - 4, y, 3, 1, gc[y % 3 === 0 ? 0 : 1]); P.rect(fx + fw + 1, y, 3, 1, gc[y % 3 === 0 ? 1 : 2]); } P.rect(fx - 5, fy - 3, fw + 10, 1, PAL.tra[3]); }
    // tavla
    if(niva >= 2 && !tema){ P.rect(4, 8, 10, 8, niva >= 4 ? GULD[2] : PAL.tra[2]); P.rect(5, 9, 8, 6, 0xffe0b4); P.rect(5, 12, 8, 3, 0x5cc0d4); P.ellips(9, 12, 2, 1, 0xffb07a); }
    // ljuskrona i Lyx, discokula i disco, surfbräda i strand
    if(niva >= 4 && !tema){ P.rect(30, 0, 1, 2, GULD[2]); P.rect(27, 2, 7, 1, GULD[1]); for(const x of [27, 30, 33]){ P.px(x, 1, 0xfff0a0); P.px(x, 3, GULD[2]); } }
    if(tema === 'disco'){ P.rect(10, 0, 1, 3, PAL.sten[3]); P.ellips(10, 5, 3, 3, PAL.sten[1]); P.px(9, 4, 0xfff8ec); P.px(11, 6, PAL.sten[3]); P.px(8, 6, 0xff5cc0); P.px(12, 4, 0x40c8c0); }
    if(tema === 'strand'){ P.ellips(7, 13, 3, 9, 0xf6a04a); P.ellips(7, 13, 1, 8, 0xfff8ec); P.rect(4, 5, 7, 1, 0xd07428); }
  }, false);
}
// sängen: 0 = bäddad, 1 = stökig (smutsig), 2 = någon sover
export function sang(niva, tema, lage){
  const W = [0, 20, 22, 26, 28][niva], H = niva >= 4 ? 22 : 13;
  return bild(`sang${niva}${tema || ''}${lage}`, W + 2, H + 2, (P) => {
    const y0 = H - 9, tr = tema === 'disco' ? PAL.lila : tema === 'strand' ? PAL.sand : niva >= 4 ? GULD : PAL.tra;
    const tacke = tema === 'disco' ? [0xffc0e8, 0xff5cc0, 0xd42c94] : tema === 'strand' ? TEAL : [0, PAL.bla, PAL.bla, PAL.rod, VINROD][niva];
    // sänggavel
    const gh = niva >= 3 ? 9 : 6; lada(P, 1, y0 - gh + 4, 3, gh + 4, tr);
    if(niva >= 4){ // himmelssäng
      P.rect(1, 1, 2, H - 2, GULD[2]); P.rect(W - 2, 1, 2, H - 2, GULD[2]); P.rect(1, 1, W, 2, GULD[1]); P.rect(1, 1, W, 1, GULD[0]);
      for(let y = 3; y < y0; y++){ P.rect(3, y, 2, 1, tacke[1]); P.rect(W - 4, y, 2, 1, tacke[2]); }
    }
    // madrass och ram
    lada(P, 2, y0 + 3, W - 1, 4, tr); P.rect(3, y0 + 7, 1, 2, tr[3]); P.rect(W - 1, y0 + 7, 1, 2, tr[3]);
    P.rect(3, y0 + 1, W - 3, 3, 0xfff8ec); P.rect(3, y0 + 1, W - 3, 1, 0xffffff);
    // kudde(ar)
    P.rect(4, y0 - 1, 5, 3, 0xfff8ec); P.rect(4, y0 - 1, 5, 1, 0xffffff);
    if(niva >= 3){ P.rect(4, y0 - 3, 5, 2, 0xf0e4cc); }
    // täcket
    if(lage === 1){ // stökigt: täcket i en klump och lakanet skrynkligt
      P.rect(10, y0, W - 12, 3, tacke[1]); P.rect(12, y0 - 2, 6, 3, tacke[1]); P.rect(12, y0 - 2, 6, 1, tacke[0] || tacke[1]); P.px(15, y0 + 1, tacke[2]);
      P.px(6, y0 + 2, 0xd8c8ac); P.px(9, y0 + 2, 0xd8c8ac); P.rect(W - 5, y0 + 3, 4, 1, tacke[2]);
    } else {
      P.rect(9, y0, W - 9, 4, tacke[1]); P.rect(9, y0, W - 9, 1, tacke[0] || 0xfff8ec); P.rect(9, y0 + 3, W - 9, 1, tacke[2]);
      if(niva >= 2) for(let x = 12; x < W; x += 5) P.px(x, y0 + 2, tacke[0] || 0xfff8ec);
      if(lage === 2){ P.rect(9, y0 - 1, W - 10, 2, tacke[1]); P.rect(9, y0 - 1, W - 10, 1, tacke[0] || 0xfff8ec); }
    }
    P.skugga(W / 2 + 1, H + 1, W / 2, 1);
  });
}
export function tacke(niva, tema){
  const W = [0, 20, 22, 26, 28][niva], H = niva >= 4 ? 22 : 13;
  return bild(`tacke${niva}${tema || ''}`, W + 2, H + 2, (P) => {
    const y0 = H - 9, tk = tema === 'disco' ? [0xffc0e8, 0xff5cc0, 0xd42c94] : tema === 'strand' ? TEAL : [0, PAL.bla, PAL.bla, PAL.rod, VINROD][niva];
    P.rect(11, y0 - 1, W - 12, 5, tk[1]); P.rect(11, y0 - 1, W - 12, 1, tk[0] || 0xfff8ec); P.rect(11, y0 + 3, W - 12, 1, tk[2]); P.rect(10, y0, 1, 4, tk[2]);
  }, false);
}
export const nattduksbord = (niva) => bild('nb' + niva, 9, 14, (P) => {
  lada(P, 1, 7, 7, 6, niva >= 4 ? GULD : PAL.tra); P.px(4, 9, PAL.tra[4]);
  // lampa
  P.rect(4, 3, 1, 4, PAL.sten[3]); P.rect(2, 0, 5, 3, niva >= 3 ? 0xfff0a0 : 0xfff8ec); P.rect(2, 2, 5, 1, PAL.gul[1]);
});
export const matta = (niva) => bild('matta' + niva, 24, 3, (P) => {
  const r = niva >= 4 ? VINROD : niva === 3 ? PAL.lila : TEAL;
  P.rect(1, 0, 22, 2, r[1]); P.rect(1, 0, 22, 1, r[0]); for(let x = 3; x < 22; x += 3) P.px(x, 1, r[2]);
}, false);
export const fatolj = () => bild('fatolj', 12, 12, (P) => { lada(P, 1, 3, 10, 6, VINROD); P.rect(1, 1, 3, 8, VINROD[2]); P.rect(3, 5, 7, 1, VINROD[0]); P.px(2, 10, GULD[2]); P.px(9, 10, GULD[2]); P.skugga(6, 11, 5, 1); });

// ---------- anläggningarna (en rumsruta var, utom poolen och takterrassen) ----------
export const restaurang = (fi = 0) => bild('rest' + (fi % 2), GEO.SB, GEO.VAN - GEO.BJALK, (P) => {
  const w = P.w, h = P.h;
  for(let y = 0; y < h - 3; y++) for(let x = 0; x < w; x++) P.px(x, y, y > h - 14 ? (x % 6 === 0 ? PAL.tra[2] : PAL.tra[1]) : ((x >> 2) % 2 ? 0xffe0b4 : 0xfff0d0));
  P.rect(0, h - 14, w, 1, PAL.tra[0]);
  for(let y = h - 3; y < h; y++) for(let x = 0; x < w; x++) P.px(x, y, ((x >> 2) + y) % 2 ? 0xfff8ec : PAL.rod[2]);
  // menytavla och spis
  P.rect(3, 5, 12, 9, 0x3c3242); P.rect(4, 6, 10, 7, 0x2a4038); for(let i = 0; i < 3; i++) P.rect(5, 7 + i * 2, 4 + (i % 2) * 3, 1, 0xfff8ec);
  lada(P, 26, 14, 14, 8, PAL.sten); P.rect(27, 13, 12, 1, 0x3c3242);
  P.rect(29, 9, 7, 4, PAL.sten[1]); P.rect(29, 9, 7, 1, PAL.sten[0]);
  // ånga
  for(let i = 0; i < 3; i++) P.px(31 + i + (fi % 2), 6 - i * 2, 0xfff8ec);
  // bord med rutig duk
  for(const bx of [4, 16]){ P.rect(bx, h - 12, 11, 2, 0xfff8ec); for(let x = 0; x < 11; x += 2) P.px(bx + x, h - 11, PAL.rod[1]); P.rect(bx + 5, h - 10, 1, 6, PAL.tra[3]); P.rect(bx + 3, h - 5, 5, 1, PAL.tra[3]);
    P.rect(bx + 2, h - 14, 2, 2, 0xfff8ec); P.px(bx + 8, h - 14, PAL.rod[1]); P.px(bx + 8, h - 13, PAL.gras[2]); }
}, false);
export const spa = (fi = 0) => bild('spa' + (fi % 3), GEO.SB, GEO.VAN - GEO.BJALK, (P) => {
  const w = P.w, h = P.h;
  for(let y = 0; y < h - 3; y++) for(let x = 0; x < w; x++) P.px(x, y, (x % 6 === 0 || y % 6 === 0) ? 0xc8ece4 : 0xe4f6f0);
  for(let y = h - 3; y < h; y++) for(let x = 0; x < w; x++) P.px(x, y, (x % 5 === 0) ? PAL.sten[2] : PAL.sten[1]);
  // badkar med bubblor
  lada(P, 6, h - 12, 26, 9, [0xfff8ec, 0xf0e4cc, 0xd8c8ac]); P.rect(8, h - 12, 22, 3, 0x6cc4e4); P.rect(8, h - 12, 22, 1, 0xa8e4f0);
  const R = rnd(fi + 3); for(let i = 0; i < 7; i++){ const x = 9 + ((R() * 20) | 0), y = h - 15 - ((R() * 4) | 0); P.px(x, y, 0xffffff); }
  P.rect(8, h - 3, 2, 2, GULD[2]); P.rect(28, h - 3, 2, 2, GULD[2]);
  // handdukar och ljus
  for(let i = 0; i < 3; i++){ P.rect(33, 7 + i * 4, 6, 3, [PAL.rod[0], TEAL[0], 0xfff8ec][i]); P.rect(33, 9 + i * 4, 6, 1, [PAL.rod[1], TEAL[1], 0xf0e4cc][i]); }
  P.rect(4, 8, 2, 4, 0xfff8ec); P.px(4, 7, (fi % 2) ? 0xffe070 : 0xff9a84); P.rect(8, 9, 2, 3, 0xfff8ec); P.px(8, 8, (fi % 2) ? 0xff9a84 : 0xffe070);
  // växt
  for(let i = 0; i < 5; i++) P.linje(18, 10, 14 + i * 2, 3, PAL.gras[2 + (i % 2)]); P.rect(16, 10, 5, 4, PAL.jord[2]);
}, false);
// poolhallen på våning 4 (en rumsruta): kakel, fönster mot havet, bassäng med stege, solstol och palm i kruka
export const poolhall = (fi = 0) => bild('poolhall' + (fi % 2), GEO.SB, GEO.VAN - GEO.BJALK, (P) => {
  const w = P.w, h = P.h;
  for(let y = 0; y < h; y++) for(let x = 0; x < w; x++) P.px(x, y, (x % 5 === 0 || y % 5 === 0) ? 0xb8e4dc : 0xdcf4ee);
  // stort fönster mot havet
  P.rect(4, 3, 34, 15, 0xfff8ec); P.rect(5, 4, 32, 13, 0xffd8a8); P.rect(5, 4, 32, 4, 0xffe8c4);
  P.ellips(28, 12, 3, 3, 0xffe070); P.rect(5, 12, 32, 5, 0x5cc0d4); P.rect(5, 12, 32, 1, 0xfff0a0);
  for(let i = 0; i < 4; i++) P.rect(7 + i * 8 + (fi % 2) * 2, 14 + (i % 2), 3, 1, 0xc8f0f4);
  P.rect(20, 4, 1, 13, 0xfff8ec); P.rect(5, 4, 1, 1, 0xffffff);
  // golvkant och bassäng
  P.rect(0, h - 16, w, 2, 0xfff8ec); P.rect(0, h - 14, w, 1, 0xd8c8ac);
  P.rect(0, h - 13, w, 10, 0x3e9ad0); P.rect(1, h - 12, w - 2, 8, 0x6cc4e4); P.rect(1, h - 12, w - 2, 1, 0xa8e4f0);
  for(let i = 0; i < 5; i++) P.rect(3 + i * 8 + (fi % 2) * 3, h - 9 + (i % 2) * 2, 4, 1, 0xa8e4f0);
  // linjer på botten
  P.rect(2, h - 5, w - 4, 1, 0x3e9ad0);
  for(let y = h - 3; y < h; y++) for(let x = 0; x < w; x++) P.px(x, y, (x % 5 === 0) ? PAL.sten[2] : PAL.sten[1]);
  // stege
  P.rect(33, h - 20, 1, 12, PAL.sten[0]); P.rect(36, h - 20, 1, 12, PAL.sten[0]); P.rect(33, h - 20, 4, 1, PAL.sten[0]); for(let y = h - 17; y < h - 8; y += 3) P.rect(33, y, 4, 1, PAL.sten[1]);
  // solstol och palm i kruka
  P.rect(5, h - 19, 12, 2, TEAL[1]); P.rect(5, h - 19, 12, 1, TEAL[0]); P.linje(16, h - 19, 19, h - 22, TEAL[1]); P.rect(6, h - 17, 1, 1, PAL.tra[3]); P.rect(15, h - 17, 1, 1, PAL.tra[3]);
  P.rect(24, h - 19, 5, 3, PAL.jord[1]); P.rect(24, h - 19, 5, 1, PAL.jord[0]);
  for(let i = 0; i < 5; i++) P.linje(26, h - 20, 22 + i * 2, h - 26 + (i % 2) * 2, PAL.gras[1 + (i % 2)]);
}, false);
export const terrass = (fi = 0) => bild('terrass' + (fi % 2), GEO.BB - 4, 26, (P) => {
  const w = P.w, h = P.h;
  // trädäck och räcke
  for(let x = 0; x < w; x++){ P.px(x, h - 3, PAL.tra[0]); P.px(x, h - 2, x % 8 === 0 ? PAL.tra[3] : PAL.tra[1]); P.px(x, h - 1, PAL.tra[2]); }
  for(let x = 0; x < w; x += 6) P.rect(x, h - 11, 1, 8, 0xfff8ec); P.rect(0, h - 12, w, 1, 0xfff8ec); P.rect(0, h - 11, w, 1, 0xd8c8ac);
  // ljusslinga
  for(let x = 0; x < w; x++){ const y = 2 + Math.round(Math.abs(Math.sin(x / 9)) * 4); P.px(x, y, 0x3c3242); if(x % 9 === 4) P.px(x, y + 1, (x / 9 + fi) % 2 ? 0xfff0a0 : 0xffb07a); }
  P.rect(0, 0, 1, h - 3, PAL.sten[3]); P.rect(w - 1, 0, 1, h - 3, PAL.sten[3]);
  // bar och krukor
  lada(P, w - 30, h - 13, 22, 10, PAL.tra); P.rect(w - 30, h - 14, 22, 2, TEAL[1]);
  for(let i = 0; i < 3; i++) P.rect(w - 27 + i * 6, h - 17, 2, 3, [0xff9a84, 0xfff0a0, 0x9ee0d4][i]);
}, false);

// låst rumsruta (rummet är inte byggt) och bygget (inplastat med ställning)
export const tomRuta = () => bild('tom', GEO.SB, GEO.VAN - GEO.BJALK, (P) => {
  const w = P.w, h = P.h;
  for(let y = 0; y < h; y++) for(let x = 0; x < w; x++) P.px(x, y, y > h - 4 ? PAL.tra[3] : ((x + y) % 7 === 0 ? 0xc8a87c : 0xd8bc90));
  for(let x = 2; x < w; x += 10) P.rect(x, 0, 2, h - 3, 0xc8a07a);
}, false);
export const plast = (fi = 0) => bild('plast' + (fi % 2), GEO.SB, GEO.VAN - GEO.BJALK, (P) => {
  const w = P.w, h = P.h;
  // ställning
  for(const x of [2, w - 4]) P.rect(x, 0, 2, h, PAL.sten[2]);
  for(let y = 4; y < h; y += 11){ P.rect(0, y, w, 2, PAL.sten[2]); P.rect(0, y, w, 1, PAL.sten[1]); }
  // plasten
  for(let y = 1; y < h - 2; y++) for(let x = 4; x < w - 4; x++) if((x + y + fi) % 5 === 0 || (x - y) % 11 === 0) P.px(x, y, 0xf0f8fa, 0.55);
}, false);

// takets kant och skylten. lampor: 0/1 blinkar
export const tak = (namn, fi) => bild('tak' + namn + (fi % 2), GEO.BB + 8, GEO.TAK + 14, (P) => {
  const w = P.w, h = P.h, y0 = 14;
  // takfot och tegel
  for(let y = 0; y < GEO.TAK - 4; y++){ const ins = (GEO.TAK - 4 - y) * 0.8 | 0; for(let x = ins; x < w - ins; x++) P.px(x, y0 + y, ((x + (y % 4 < 2 ? 0 : 3)) % 6 === 0) || y % 4 === 3 ? PAL.tak[2] : PAL.tak[y < 3 ? 0 : 1]); }
  P.rect(0, y0 + GEO.TAK - 4, w, 3, PAL.tra[1]); P.rect(0, y0 + GEO.TAK - 4, w, 1, PAL.tra[0]); P.rect(0, y0 + GEO.TAK - 2, w, 1, PAL.tra[3]);
  // markis i ränder under takfoten
  for(let x = 0; x < w; x++){ P.px(x, y0 + GEO.TAK - 1, ((x >> 2) % 2) ? 0xfff8ec : PAL.rod[1]); if(x % 8 < 4) P.px(x, y0 + GEO.TAK, ((x >> 2) % 2) ? 0xfff8ec : PAL.rod[2]); }
  // skylten på taket
  const tw = text3Bredd(namn) + 10, sx = (w - tw) >> 1;
  P.rect(sx + 3, y0 - 2, 1, 4, PAL.sten[3]); P.rect(sx + tw - 4, y0 - 2, 1, 4, PAL.sten[3]);
  P.rect(sx, 0, tw, 12, PAL.tra[3]); P.rect(sx + 1, 1, tw - 2, 10, 0x3c3242);
  text3(P, namn, sx + 5, 4, 0xfff0a0);
  for(let x = sx + 2; x < sx + tw - 2; x += 3) { P.px(x, 2, (x + fi) % 2 ? 0xfff0a0 : 0xa87020); P.px(x, 9, (x + fi + 1) % 2 ? 0xfff0a0 : 0xa87020); }
  // skorsten
  lada(P, w - 30, y0 - 4, 7, 10, PAL.tak);
});
// rumsnumret över dörren
export const skylt = (txt) => bild('skylt' + txt, text3Bredd(txt) + 4, 8, (P) => { P.rect(0, 0, P.w, 7, PAL.gul[2]); P.rect(1, 1, P.w - 2, 5, 0x3c3242); text3(P, txt, 2, 1, 0xfff0a0); }, false);

// ---------- ikoner (16×16, sel-out) ----------
const IK = {
  mynt(P){ P.ellips(8, 8, 6, 6, GULD[2]); P.ellips(7, 7, 5, 5, GULD[1]); P.ellips(6, 6, 2, 2, GULD[0]); P.rect(7, 5, 2, 6, GULD[3]); P.rect(8, 5, 1, 6, GULD[2]); },
  diamant(P){ const r = [0xd8f4fa, 0xa8e4f0, 0x6cc4e4, 0x3e9ad0]; P.rect(4, 4, 8, 2, r[1]); P.rect(5, 3, 6, 1, r[0]);
    for(let y = 0; y < 7; y++) P.rect(4 + y * 0.6 | 0, 6 + y, 8 - (y * 1.2 | 0), 1, y < 2 ? r[2] : r[3]); P.px(6, 4, 0xffffff); P.px(5, 6, r[0]); },
  stjarna(P){ const s = [[7, 1], [8, 1], [7, 2], [8, 2], [6, 3], [7, 3], [8, 3], [9, 3]]; for(let y = 4; y < 7; y++) P.rect(1 + (y - 4), y, 14 - (y - 4) * 2, 1, GULD[1]);
    s.forEach(([x, y]) => P.px(x, y, GULD[1])); P.rect(4, 7, 8, 2, GULD[1]); P.rect(3, 9, 4, 2, GULD[1]); P.rect(9, 9, 4, 2, GULD[1]); P.rect(2, 11, 3, 2, GULD[1]); P.rect(11, 11, 3, 2, GULD[1]);
    P.px(7, 2, GULD[0]); P.rect(5, 5, 2, 1, GULD[0]); P.rect(9, 9, 4, 1, GULD[2]); P.rect(11, 12, 3, 1, GULD[2]); P.rect(5, 8, 6, 1, GULD[2]); },
  stjarnaTom(P){ IK.stjarna(P); for(let y = 0; y < 16; y++) for(let x = 0; x < 16; x++){ const c = P.get(x, y); if(c >= 0) P.px(x, y, c === GULD[0] ? 0xe0d4c0 : c === GULD[2] ? 0xa09484 : 0xc8bca8); } },
  hjarta(P){ P.ellips(5, 6, 3, 3, PAL.rod[1]); P.ellips(10, 6, 3, 3, PAL.rod[1]); for(let y = 7; y < 14; y++) P.rect(2 + (y - 7), y, 12 - (y - 7) * 2, 1, PAL.rod[1]); P.px(4, 5, 0xff9a84); P.px(5, 4, 0xff9a84); },
  sang(P){ lada(P, 1, 8, 14, 4, PAL.tra); P.rect(2, 7, 12, 2, 0xfff8ec); P.rect(6, 6, 8, 3, PAL.bla[1]); P.rect(2, 5, 4, 3, 0xfff8ec); P.rect(1, 4, 2, 9, PAL.tra[2]); P.px(2, 13, PAL.tra[3]); P.px(13, 13, PAL.tra[3]); },
  kvast(P){ P.linje(12, 1, 6, 9, PAL.tra[2]); P.linje(13, 2, 7, 10, PAL.tra[1]); for(let i = 0; i < 6; i++) P.linje(5 + (i >> 1), 9, 1 + i, 14, PAL.gul[i % 2 ? 1 : 2]); P.rect(4, 9, 4, 2, PAL.rod[1]); },
  hammare(P){ P.linje(4, 13, 10, 5, PAL.tra[2]); P.linje(5, 13, 11, 5, PAL.tra[1]); P.rect(7, 2, 8, 4, PAL.sten[1]); P.rect(7, 2, 8, 1, PAL.sten[0]); P.rect(7, 5, 8, 1, PAL.sten[3]); },
  personal(P){ P.ellips(8, 5, 3, 3, 0xf4c098); P.rect(5, 1, 7, 2, PAL.rod[1]); P.rect(4, 3, 9, 1, PAL.rod[2]); P.rect(4, 9, 9, 6, PAL.rod[1]); P.rect(4, 9, 9, 1, PAL.rod[0]); P.rect(7, 9, 3, 6, GULD[1]); P.px(6, 5, MORK); P.px(10, 5, MORK); },
  butik(P){ lada(P, 2, 6, 12, 9, PAL.rod); P.rect(2, 6, 12, 2, 0xfff8ec); for(let x = 2; x < 14; x += 4) P.rect(x, 6, 2, 2, PAL.rod[1]); P.linje(5, 6, 5, 2, PAL.tra[3]); P.linje(11, 6, 11, 2, PAL.tra[3]); P.rect(5, 2, 7, 1, PAL.tra[3]); P.px(8, 10, GULD[1]); },
  meny(P){ for(let i = 0; i < 3; i++){ P.rect(2, 3 + i * 4, 12, 2, PAL.tra[2]); P.rect(2, 3 + i * 4, 12, 1, PAL.tra[1]); } },
  gava(P){ lada(P, 2, 7, 12, 8, PAL.rod); P.rect(2, 5, 12, 3, PAL.rod[0]); P.rect(7, 5, 2, 10, GULD[1]); P.ellips(6, 3, 2, 2, GULD[1]); P.ellips(10, 3, 2, 2, GULD[1]); P.px(8, 4, GULD[2]); },
  las(P){ P.ram(5, 2, 6, 7, PAL.sten[2]); P.ram(6, 3, 4, 6, PAL.sten[1]); lada(P, 3, 7, 10, 8, GULD); P.rect(7, 10, 2, 3, GULD[3]); },
  klocka(P){ P.ellips(8, 8, 6, 6, 0xfff8ec); P.ellips(8, 8, 6, 6, PAL.tra[2]); P.ellips(8, 8, 5, 5, 0xfff8ec); P.rect(8, 4, 1, 5, MORK); P.rect(8, 8, 3, 1, MORK); },
  buss(P){ lada(P, 1, 3, 14, 9, TEAL); P.rect(2, 5, 3, 3, 0xffe0b4); P.rect(6, 5, 3, 3, 0xffe0b4); P.rect(10, 5, 4, 3, 0xffe0b4); P.ellips(4, 13, 2, 2, 0x3c3242); P.ellips(12, 13, 2, 2, 0x3c3242); },
  hav(P){ P.rect(1, 9, 14, 6, 0x5cc0d4); P.ellips(8, 9, 4, 4, 0xffe070); P.rect(1, 9, 14, 1, 0xfff0a0); for(let x = 2; x < 15; x += 4) P.rect(x, 12, 2, 1, 0xc8f0f4); P.rect(1, 2, 14, 7, 0xffd8a8); P.ellips(8, 9, 4, 3, 0xffe070); P.rect(1, 10, 14, 5, 0x5cc0d4); P.rect(1, 10, 14, 1, 0xfff0a0); },
  pool(P){ P.rect(1, 8, 14, 7, 0x6cc4e4); P.rect(1, 8, 14, 1, 0x3e9ad0); P.rect(4, 11, 3, 1, 0xa8e4f0); P.rect(9, 13, 3, 1, 0xa8e4f0); P.rect(10, 2, 1, 7, PAL.sten[2]); P.rect(13, 2, 1, 7, PAL.sten[2]); P.rect(10, 4, 4, 1, PAL.sten[2]); P.rect(10, 6, 4, 1, PAL.sten[2]); },
  mat(P){ P.ellips(8, 10, 7, 4, 0xfff8ec); P.ellips(8, 10, 4, 2, 0xf0e4cc); P.ellips(8, 9, 3, 2, PAL.rod[1]); P.px(7, 8, PAL.rod[0]); P.rect(1, 2, 1, 6, PAL.sten[2]); P.rect(14, 2, 1, 6, PAL.sten[2]); },
  spa(P){ P.ellips(8, 11, 6, 3, 0xfff8ec); P.rect(3, 10, 10, 2, 0x6cc4e4); for(const [x, y] of [[5, 6], [8, 4], [11, 6], [7, 7]]) P.ellips(x, y, 1, 1, 0xd8f4fa); },
  lyx(P){ IK.sang(P); P.rect(1, 1, 14, 2, GULD[1]); P.rect(1, 1, 2, 12, GULD[2]); P.rect(13, 1, 2, 12, GULD[2]); P.rect(6, 6, 8, 3, VINROD[1]); },
  kock(P){ P.ellips(5, 4, 3, 3, 0xfff8ec); P.ellips(11, 4, 3, 3, 0xfff8ec); P.ellips(8, 3, 3, 3, 0xffffff); P.rect(4, 5, 9, 4, 0xfff8ec); P.rect(4, 9, 9, 3, 0xf0e4cc); P.rect(4, 12, 9, 2, 0xd8c8ac); },
  nyckel(P){ for(let a = 0; a < 6.3; a += 0.2){ P.px(5 + Math.cos(a) * 3.6, 6 + Math.sin(a) * 3.6, GULD[1]); P.px(5 + Math.cos(a) * 2.6, 6 + Math.sin(a) * 2.6, GULD[2]); } P.rect(8, 6, 7, 2, GULD[1]); P.rect(8, 6, 7, 1, GULD[0]); P.rect(12, 8, 1, 3, GULD[2]); P.rect(14, 8, 1, 2, GULD[2]); P.px(3, 3, GULD[0]); },
  vaska(P){ P.rect(6, 1, 4, 1, PAL.tra[3]); P.px(5, 2, PAL.tra[3]); P.px(10, 2, PAL.tra[3]); lada(P, 2, 3, 12, 11, TEAL); P.rect(2, 7, 12, 2, TEAL[3]); P.rect(7, 7, 2, 2, GULD[1]); P.px(4, 5, 0xfff8ec); },
  pase(P){ lada(P, 3, 5, 10, 10, PAL.lila); P.rect(5, 3, 6, 3, PAL.lila[1]); P.rect(5, 4, 6, 1, GULD[1]); P.ellips(8, 10, 2, 2, 0xa8e4f0); P.px(7, 9, 0xffffff); },
  kista(P){ lada(P, 1, 6, 14, 9, PAL.tra); P.rect(1, 3, 14, 4, PAL.tra[1]); P.rect(1, 3, 14, 1, PAL.tra[0]); P.rect(1, 6, 14, 1, GULD[2]); P.rect(7, 6, 2, 3, GULD[1]); P.rect(3, 3, 1, 12, GULD[2]); P.rect(12, 3, 1, 12, GULD[2]); },
  turbo(P){ P.linje(9, 1, 4, 9, GULD[1]); P.linje(10, 1, 5, 9, GULD[1]); P.rect(4, 8, 8, 2, GULD[1]); P.linje(11, 9, 6, 15, GULD[1]); P.linje(12, 9, 7, 15, GULD[2]); P.px(9, 2, GULD[0]); },
  karta(P){ lada(P, 1, 3, 14, 10, PAL.papper); P.rect(5, 3, 1, 10, PAL.papper[3]); P.rect(10, 3, 1, 10, PAL.papper[3]); P.px(3, 7, PAL.rod[1]); P.px(12, 6, PAL.rod[1]); P.linje(3, 7, 7, 9, PAL.papper[4]); P.linje(7, 9, 12, 6, PAL.papper[4]); },
  kompis(P){ P.ellips(5, 5, 3, 3, 0xf4c098); P.rect(2, 9, 7, 6, TEAL[1]); P.ellips(11, 6, 3, 3, 0xd8986e); P.rect(8, 10, 7, 5, PAL.rod[1]); },
  dela(P){ lada(P, 3, 6, 10, 9, PAL.bla); P.rect(5, 6, 6, 1, PAL.bla[0]); P.rect(7, 1, 2, 9, 0xfff8ec); P.rect(5, 3, 6, 1, 0xfff8ec); P.rect(6, 2, 4, 1, 0xfff8ec); },
  spel(P){ lada(P, 1, 4, 6, 6, PAL.rod); lada(P, 9, 4, 6, 6, TEAL); lada(P, 5, 9, 6, 6, PAL.gul); P.px(3, 6, 0xfff8ec); P.px(11, 6, 0xfff8ec); P.px(7, 11, 0xfff8ec); },
  musik(P){ P.rect(10, 2, 2, 10, MORK); P.rect(10, 2, 4, 2, MORK); P.ellips(8, 12, 3, 2, PAL.tra[3]); P.px(7, 11, PAL.tra[1]); },
  ljud(P){ P.rect(2, 6, 3, 5, PAL.sten[2]); for(let i = 0; i < 4; i++) P.rect(5 + i, 5 - i, 1, 7 + i * 2, PAL.sten[2]); P.rect(11, 6, 1, 5, PAL.sten[1]); P.rect(13, 4, 1, 9, PAL.sten[1]); },
  notis(P){ P.ellips(8, 7, 5, 5, GULD[1]); P.rect(3, 8, 11, 4, GULD[1]); P.rect(2, 12, 13, 1, GULD[2]); P.ellips(8, 14, 2, 1, GULD[2]); P.px(6, 4, GULD[0]); P.rect(7, 1, 2, 2, GULD[2]); },
  sprak(P){ P.ellips(8, 8, 6, 6, 0x5cc0d4); P.rect(5, 4, 4, 3, PAL.gras[1]); P.rect(9, 9, 3, 4, PAL.gras[1]); P.rect(3, 9, 2, 2, PAL.gras[1]); },
  guide(P){ lada(P, 2, 2, 12, 12, PAL.papper); P.rect(4, 5, 8, 1, PAL.tra[2]); P.rect(4, 8, 6, 1, PAL.tra[2]); P.rect(4, 11, 7, 1, PAL.tra[2]); },
  info(P){ P.ellips(8, 8, 6, 6, PAL.bla[1]); P.rect(7, 4, 2, 2, 0xfff8ec); P.rect(7, 7, 2, 5, 0xfff8ec); },
  betyg(P){ IK.stjarna(P); },
  aterstall(P){ for(let a = 0.6; a < 5.6; a += 0.25) P.px(8 + Math.cos(a) * 5, 8 + Math.sin(a) * 5, TEAL[2]); P.rect(11, 2, 4, 2, TEAL[2]); P.rect(13, 2, 2, 4, TEAL[2]); },
  stang(P){ P.linje(3, 3, 12, 12, PAL.rod[2]); P.linje(4, 3, 13, 12, PAL.rod[1]); P.linje(12, 3, 3, 12, PAL.rod[2]); P.linje(13, 3, 4, 12, PAL.rod[1]); },
  plus(P){ P.rect(6, 2, 4, 12, PAL.gras[2]); P.rect(2, 6, 12, 4, PAL.gras[2]); P.rect(6, 2, 4, 1, PAL.gras[0]); P.rect(2, 6, 4, 1, PAL.gras[0]); },
  bock(P){ P.linje(2, 8, 6, 12, PAL.gras[3]); P.linje(3, 8, 7, 12, PAL.gras[2]); P.linje(6, 12, 14, 3, PAL.gras[2]); P.linje(7, 12, 14, 4, PAL.gras[3]); },
  pil(P){ P.rect(6, 1, 4, 8, PAL.rod[1]); for(let i = 0; i < 6; i++) P.rect(2 + i, 9 + i, 12 - i * 2, 1, PAL.rod[1]); P.rect(6, 1, 1, 8, PAL.rod[0]); },
  zzz(P){ for(const [x, y, s] of [[2, 9, 4], [8, 4, 3]]){ P.rect(x, y, s, 1, 0xfff8ec); P.linje(x + s - 1, y, x, y + s - 1, 0xfff8ec); P.rect(x, y + s - 1, s, 1, 0xfff8ec); } },
  kronor(P){ P.rect(2, 7, 12, 6, GULD[1]); P.rect(2, 12, 12, 1, GULD[2]); for(const x of [2, 7, 12]) P.rect(x, 3, 2, 5, GULD[1]); P.px(3, 9, PAL.rod[1]); P.px(8, 9, TEAL[1]); P.px(12, 9, PAL.rod[1]); },
  krona(P){ IK.kronor(P); },
  ledsen(P){ P.ellips(8, 8, 6, 6, 0xf6d050); P.px(6, 6, MORK); P.px(10, 6, MORK); P.rect(6, 11, 5, 1, MORK); P.px(5, 12, MORK); P.px(11, 12, MORK); },
  glad(P){ P.ellips(8, 8, 6, 6, 0xf6d050); P.px(6, 6, MORK); P.px(10, 6, MORK); P.rect(6, 11, 5, 1, MORK); P.px(5, 10, MORK); P.px(11, 10, MORK); },
  pratbubbla(P){ lada(P, 1, 1, 14, 11, [0xfff8ec, 0xfff8ec, 0xd8c8ac]); P.rect(4, 12, 3, 1, 0xfff8ec); P.rect(4, 13, 2, 1, 0xfff8ec); P.px(4, 14, 0xfff8ec); },
};
export const ikon = (n) => bild('ik' + n, 16, 16, (P) => { (IK[n] || IK.info)(P); });
export const ikonNamn = Object.keys(IK);

// ---------- menyernas ramar (pergament, trä, knappar) – ritas i exakt storlek i bildpunkter ----------
// pergament: ljus överkant, mörk underkant, hörnprydnader
export const pergament = (w, h) => bild(`perg${w}x${h}`, w, h, (P) => {
  const r = PAL.papper;
  P.rect(1, 0, w - 2, h, r[4]); P.rect(0, 1, w, h - 2, r[4]);
  P.rect(1, 1, w - 2, h - 2, r[1]); P.rect(1, 1, w - 2, 1, r[0]); P.rect(1, 1, 1, h - 2, r[0]); P.rect(1, h - 3, w - 2, 2, r[2]); P.rect(w - 2, 2, 1, h - 4, r[2]);
  for(const [x, y] of [[3, 3], [w - 5, 3], [3, h - 6], [w - 5, h - 6]]){ P.px(x, y, r[3]); P.px(x + 1, y, r[3]); P.px(x, y + 1, r[3]); }
  P.rect(5, 3, w - 10, 1, r[2]); P.rect(5, h - 5, w - 10, 1, r[2]);
}, false);
// träband (rubriker, HUD-plattor)
export const tra = (w, h) => bild(`tra${w}x${h}`, w, h, (P) => {
  const r = PAL.tra;
  P.rect(1, 0, w - 2, h, r[4]); P.rect(0, 1, w, h - 2, r[4]);
  P.rect(1, 1, w - 2, h - 2, r[2]); P.rect(1, 1, w - 2, 1, r[1]); P.rect(1, h - 2, w - 2, 1, r[3]);
  for(let x = 6; x < w - 2; x += 17) P.rect(x, 2, 1, h - 4, r[3]);
  P.px(2, 2, r[0]); P.px(w - 3, 2, r[0]);
}, false);
// knapp med läpp. farg: 'gron' | 'gul' | 'rod' | 'tra' | 'gra' | 'teal' | 'lila'; nere = intryckt
const KF = { gron: PAL.gras, gul: [0xfff0a0, 0xf6d050, 0xd8a030, 0xa87020], rod: PAL.rod, tra: PAL.tra, gra: PAL.sten, teal: TEAL, lila: PAL.lila, bla: PAL.bla };
export const knapp = (w, h, farg = 'gron', nere = false) => bild(`kn${w}x${h}${farg}${nere ? 'n' : ''}`, w, h, (P) => {
  const r = KF[farg] || PAL.gras, lapp = nere ? 0 : 2, y0 = nere ? 2 : 0;
  P.rect(1, y0, w - 2, h - y0, MORK); P.rect(0, y0 + 1, w, h - y0 - 2, MORK);
  P.rect(1, y0 + 1, w - 2, h - y0 - 2, r[Math.min(r.length - 1, 2)]);
  P.rect(1, y0 + 1, w - 2, h - y0 - 2 - lapp, r[1]);
  P.rect(2, y0 + 1, w - 4, 1, r[0]); P.rect(1, y0 + 2, 1, Math.max(1, h - y0 - 5 - lapp), r[0]);
}, false);
// en liten röd prick (något väntar)
export const prick = () => bild('prick', 7, 7, (P) => { P.ellips(3, 3, 3, 3, PAL.rod[3]); P.ellips(3, 3, 2, 2, PAL.rod[1]); P.px(2, 2, 0xff9a84); }, false);
// fyllnadsmätare (w×h): andel 0–1
export function matare(g, x, y, w, h, andel, farg = 'gron'){
  const r = KF[farg] || PAL.gras, S = 2;
  g.fillStyle = '#2a1c1e'; g.fillRect(x, y, w * S, h * S);
  g.fillStyle = '#74482c'; g.fillRect(x + S, y + S, (w - 2) * S, (h - 2) * S);
  const f = Math.round((w - 2) * Math.max(0, Math.min(1, andel)));
  if(f > 0){ g.fillStyle = A.css(r[1]); g.fillRect(x + S, y + S, f * S, (h - 2) * S); g.fillStyle = A.css(r[0]); g.fillRect(x + S, y + S, f * S, S); }
}
// konfetti-bitar
export const konfetti = (i) => bild('konf' + (i % 6), 3, 3, (P) => { const c = [PAL.rod[1], 0xf6d050, TEAL[1], PAL.lila[1], PAL.bla[1], PAL.gras[1]][i % 6]; P.rect(0, 0, 3, 2, c); P.px(0, 0, 0xfff8ec); }, false);
// ett litet mynt som flyger (6×6)
export const smaMynt = (fi) => bild('sm' + (fi % 4), 7, 7, (P) => { const w = [3, 2, 1, 2][fi % 4]; P.ellips(3, 3, w, 3, GULD[1]); P.px(3, 2, GULD[0]); if(w > 1) P.rect(3, 1, 1, 5, GULD[2]); });

// ---------- appikonen (1024×1024, ritas i 64×64 bildpunkter och förstoras ×16) ----------
export function appikon(){
  // bakgrunden (platta band, ingen kontur) och hotellet med piccolon som eget lager med sel-out-kontur
  const bg = bild('appikonBg', 64, 64, (P) => {
    const band = [[0, 0x7ccce0], [10, 0xa8e0e8], [19, 0xffe0b4], [28, 0xffc890]];
    for(let y = 0; y < 64; y++){ let c = band[0][1]; for(const [b, f] of band) if(y >= b) c = f; P.rect(0, y, 64, 1, c); }
    P.rect(0, 34, 64, 20, 0x5cc0d4); P.rect(0, 34, 64, 1, 0xfff0a0); P.rect(0, 42, 64, 12, 0x3fa7b8);
    for(const [x, y] of [[44, 37], [52, 39], [58, 36], [48, 45], [56, 47]]) P.rect(x, y, 3, 1, 0xc8f0f4);
    P.rect(0, 53, 64, 1, 0xfff8ec); P.rect(0, 54, 64, 10, PAL.sand[0]); P.rect(0, 54, 64, 1, PAL.sand[1]);
    for(const [x, y] of [[6, 58], [30, 60], [50, 57], [60, 61]]) P.px(x, y, PAL.sand[2]);
    // moln
    P.rect(4, 6, 12, 3, 0xfff8ec); P.rect(7, 4, 6, 2, 0xfff8ec); P.rect(46, 9, 10, 2, 0xfff8ec); P.rect(49, 7, 5, 2, 0xfff8ec);
  }, false);
  const fg = bild('appikonFg', 64, 64, (P) => {
    // hotellet i genomskärning
    lada(P, 8, 19, 40, 36, [0xfff0d8, 0xf2d8b0, 0xd8b488]);
    for(let y = 0; y < 8; y++){ const ins = 8 - y; P.rect(4 + ins, 11 + y, 48 - ins * 2, 1, y % 3 === 2 ? PAL.tak[2] : y === 0 ? PAL.tak[0] : PAL.tak[1]); }
    P.rect(4, 19, 48, 2, PAL.tra[1]); P.rect(4, 19, 48, 1, PAL.tra[0]);
    for(let x = 4; x < 52; x++) P.px(x, 21, ((x >> 1) % 2) ? 0xfff8ec : PAL.rod[1]);
    const rum = (x, y, c, cm, tacke) => { P.rect(x, y, 17, 12, c); P.rect(x, y, 17, 1, cm); P.rect(x + 9, y + 2, 6, 5, 0xffd8a8); P.rect(x + 9, y + 5, 6, 2, 0x5cc0d4); P.rect(x + 9, y + 2, 6, 1, 0xfff8ec);
      lada(P, x + 1, y + 8, 11, 3, PAL.tra); P.rect(x + 1, y + 7, 3, 2, 0xfff8ec); P.rect(x + 4, y + 7, 8, 2, tacke); };
    rum(11, 23, 0x5cc0b4, 0x3fa7a0, PAL.rod[1]); rum(29, 23, 0xc04a52, 0x8c2e40, GULD[1]);
    P.rect(28, 23, 1, 12, 0xd8b488);
    P.rect(8, 35, 40, 2, PAL.tra[2]); P.rect(8, 35, 40, 1, PAL.tra[1]);
    P.rect(11, 37, 35, 17, 0xfff0d4); P.rect(11, 51, 35, 3, PAL.sten[1]);
    lada(P, 13, 45, 15, 9, PAL.tra); P.rect(13, 44, 15, 2, PAL.rod[1]); P.rect(13, 44, 15, 1, PAL.rod[0]);
    P.ellips(24, 42, 2, 1, GULD[1]); P.px(24, 40, GULD[2]); P.px(23, 41, 0xfff0a0);
    // piccolon med röd mössa och resväska
    P.rect(32, 41, 5, 5, 0xf4c098); P.rect(31, 39, 7, 2, PAL.rod[1]); P.rect(31, 39, 7, 1, PAL.rod[0]); P.px(33, 43, MORK); P.px(35, 43, MORK); P.px(34, 45, 0xd8986e);
    P.rect(31, 46, 7, 6, PAL.rod[1]); P.rect(31, 46, 1, 6, PAL.rod[0]); P.rect(34, 46, 1, 6, GULD[1]); P.rect(32, 52, 2, 2, 0x3c3242); P.rect(35, 52, 2, 2, 0x3c3242);
    lada(P, 39, 47, 6, 6, TEAL); P.rect(40, 46, 4, 1, PAL.sten[3]); P.px(40, 48, 0xfff8ec);
    // skylten med tre stjärnor
    P.rect(15, 2, 26, 9, PAL.tra[3]); P.rect(16, 3, 24, 7, 0x3c3242);
    const stj = (cx, cy) => { ['..X..', '.XXX.', 'XXXXX', '.XXX.', '.X.X.'].forEach((r, y) => [...r].forEach((ch, x) => { if(ch === 'X') P.px(cx - 2 + x, cy - 2 + y, y < 2 && x <= 2 ? 0xfff0a0 : y === 4 ? GULD[2] : GULD[1]); })); };
    stj(21, 6); stj(28, 6); stj(35, 6);
    // palm
    for(let y = 33; y < 55; y++) P.rect(56 + ((y - 33) / 11 | 0), y, 2, 1, y % 3 ? PAL.tra[2] : PAL.tra[3]);
    for(let i = 0; i < 6; i++){ P.rect(57 + i, 32 - (i >> 1), 2, 1, PAL.gras[1]); P.rect(55 - i, 32 - (i >> 1), 2, 1, PAL.gras[1]); P.rect(57 + i, 33 + (i >> 1), 2, 1, PAL.gras[2]); P.rect(54 - i, 33 + (i >> 1), 2, 1, PAL.gras[2]); }
    P.rect(56, 31, 2, 2, PAL.tra[3]);
  }, true);
  let c = CACHE.get('appikon'); if(c) return c;
  c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'); g.drawImage(bg, 0, 0); g.drawImage(fg, 0, 0); CACHE.set('appikon', c); return c;
}
