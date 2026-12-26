// Fjällstugan, hotell två: samma mått och delar som Solgläntan (grafik.js), men timmer, sten, snö och fjäll. Drömgården-stilen.
// spel.js väljer härifrån när S.hotell är 2; det som saknas här (sängar, hiss, disk, buss) är gemensamt.
import { bild, GEO, vaningTopp, lada, boll, lagg, rnd, text5, text5Bredd, tavla, rumVagg as rumVagg1, laggTillIkoner, moln } from './grafik.js';
const A = window.ARK, PAL = A.PAL, TR = PAL.tra, ST = PAL.sten, GULD = PAL.gul, RH = GEO.VAN - GEO.BJALK;
const TIM = [0xd8a068, 0xb87c48, 0x945c34, 0x6c4028, 0x4c2c20], SNO = [0xffffff, 0xf0f4fa, 0xd4e0ee, 0xaec2da], BARR = [0x7cac74, 0x4c8460, 0x34644e, 0x244a40], VIT = [0xfffaf0, 0xf6ead4, 0xdcc8a8, 0xb49c80];
const BERG = [0xc4c4dc, 0x9ca0c4, 0x7c82ac, 0x646a94], PLAD = [0xf08a70, 0xc84440, 0x962e38, 0x661e30], IS = [0xecfafe, 0xb8e4f4, 0x84c4e4, 0x549cc8], MORK = 0x2a1c1e;

// ---------- hjälpare ----------
// liggande timmer: runda stockar med ljus ovansida och mörk fog
const timmer = (P, x, y, w, h, r = TIM, s = 5) => { for(let j = 0; j < h; j++){ const d = j % s; P.rect(x, y + j, w, 1, d === 0 ? r[0] : d === s - 1 ? r[3] : d === s - 2 ? r[2] : r[1]); }
  for(let j = 0, i = 0; j < h; j += s, i++) for(let q = (i * 13 + 5) % 19; q < w - 4; q += 19 + (i * 7) % 6){ P.rect(x + q, y + j + 2, 4, 1, r[2]); if(i % 2) P.px(x + q + 7, y + j + 1, r[0]); } };
// huggen sten i förskjutna rader
const sten = (P, x, y, w, h, r = ST) => { for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ const rad = (j / 5) | 0, k = (i + rad * 5) % 11, d = j % 5; P.px(x + i, y + j, d === 4 || k === 10 ? r[3] : d === 0 || k === 0 ? r[0] : (rad * 3 + ((i + rad * 5) / 11 | 0)) % 4 === 0 ? r[2] : r[1]); } };
const sno = (P, x, y, w, d = 2) => { for(let i = 0; i < w; i++){ const b = d + Math.round(Math.sin(i / 3.1 + x) * 0.8); P.rect(x + i, y, 1, b, SNO[0]); P.px(x + i, y + b, SNO[2]); } };
const istapp = (P, x, y, l) => { P.rect(x, y, 2, 1, IS[1]); P.rect(x, y + 1, 1, l, IS[0]); if(l > 2) P.rect(x + 1, y + 1, 1, l - 2, IS[2]); };
// en gran i snö med foten i (x, y)
function granI(P, x, y, h, snoig = 1){ const n = Math.max(2, Math.round(h / 8)), b0 = h * 0.34; P.rect(x - 1, y - 2, 2, 3, TR[3]);
  for(let i = 0; i < n; i++){ const y1 = y - 2 - i * (h - 2) / (n + 0.6), hh = (h - 2) / n * 1.35, b = b0 * (1 - i / (n + 0.4)); for(let j = 0; j < hh; j++){ const hw = Math.round(b * (1 - j / hh)), Y = Math.round(y1 - j); for(let q = -hw; q <= hw; q++) P.px(x + q, Y, j < 1 ? BARR[3] : q < -hw * 0.25 ? BARR[1] : q < hw * 0.5 ? BARR[2] : BARR[3]);
    if(snoig && j > hh * 0.35 && j < hh * 0.75 && hw > 1) P.rect(x - hw, Y, Math.max(1, hw), 1, j < hh * 0.5 ? SNO[2] : SNO[0]); } }
  if(snoig){ P.px(x, Math.round(y - h), SNO[0]); P.px(x - 1, Math.round(y - h + 1), SNO[0]); } }
// fjället genom rutan: himmel i tre toner, två toppar med snö och granar längst ner
function utsikt(P, x, y, w, h, stor){
  P.rect(x, y, w, h, 0xffd8b4); P.rect(x, y, w, Math.round(h * 0.3), 0xa8d8ec); P.rect(x, y + Math.round(h * 0.3), w, 2, 0xd8e8ea);
  const topp = (cx, ty, br) => { for(let i = 0; i < h; i++){ const Y = y + ty + i; if(Y >= y + h) break; const hw = Math.round(i * br); for(let q = -hw; q <= hw; q++){ const X = cx + q; if(X < x || X >= x + w) continue; P.px(X, Y, i < 3 + ((X * 7) % 3) ? (q > 0 ? SNO[2] : SNO[0]) : q > hw * 0.1 ? BERG[2] : BERG[1]); } } };
  if(stor){ topp(x + Math.round(w * 0.74), 3, 1); topp(x + Math.round(w * 0.3), 1, 1.1); boll(P, x + w - 3, y + 2, 1, 1, [0xfffbd8, 0xffe88c, 0xffd070]); } else topp(x + (w >> 1), 2, 1);
  for(let i = 0; i < w; i++){ const b = 2 + (i % 3 === 1 ? 1 : 0); P.rect(x + i, y + h - b, 1, b, i % 3 === 1 ? BARR[1] : BARR[2]); } P.rect(x, y + h - 1, w, 1, SNO[1]);
}
function fonster(P, x, y, w, h, o = {}){
  const k = o.karm || [TIM[0], TIM[1], TIM[3]]; P.rect(x - 2, y - 2, w + 4, h + 4, k[2]); P.rect(x - 2, y - 2, w + 3, h + 3, k[0]); P.rect(x - 1, y - 1, w + 2, h + 2, k[1]); utsikt(P, x, y, w, h, o.stor);
  if(!o.stor){ P.rect(x + (w >> 1), y, 1, h, k[1]); P.rect(x, y + (h >> 1), w, 1, k[1]); } else P.rect(x + (w >> 1), y, 1, h, k[1]); P.rect(x, y, w, 1, k[2]); P.px(x + 1, y + 1, 0xffffff);
  P.rect(x - 3, y + h + 1, w + 6, 1, k[0]); P.rect(x - 3, y + h + 2, w + 6, 1, k[2]);
  if(o.gardin){ const g = o.gardin; for(let j = 0; j < h + 4; j++) for(let i = 0; i < 4 - (j > h * 0.55 ? 1 : 0); i++){ const ruta = (j >> 1) % 2 && i % 2; P.px(x - 3 + i, y - 2 + j, ruta ? g[2] : g[i ? 1 : 0]); P.px(x + w + 2 - i, y - 2 + j, ruta ? g[0] : g[i ? 1 : 2]); } P.rect(x - 5, y - 4, w + 10, 2, TR[3]); P.rect(x - 5, y - 4, w + 10, 1, TR[1]); }
}
const golv = (P, w, h, r = [TIM[0], TIM[1], TIM[2]]) => { const y = h - 5; P.rect(0, y, w, 5, r[1]); P.rect(0, y, w, 1, r[0]); P.rect(0, y + 2, w, 1, r[2]); P.rect(0, y + 4, w, 1, r[2]); for(let x = 6; x < w; x += 13){ P.px(x, y + 1, r[2]); P.px(x + 6, y + 3, r[2]); } };
// eldstaden i sten: fi växlar lågan
const brasa = (P, x, y, w, h, fi) => lagg(P, x, y, w, h, (Q) => { sten(Q, 1, 1, w - 2, h - 1); const bx = 4, bw = w - 8, by = h - 11; lada(Q, 0, by - 5, w, 3, TIM); Q.rect(bx, by, bw, 11, 0x38242a); Q.rect(bx + 1, by + 1, bw - 2, 10, 0x5a2c28);
  const m = bx + (bw >> 1); for(let j = 0; j < 7; j++){ const hw = Math.round((bw / 2 - 1.5) * Math.sin(Math.PI * (0.25 + j / 11))) - (j < 2 ? 1 : 0), d = j < 3 ? (fi % 2 ? 1 : -1) : 0; Q.rect(m - hw + d, by + 3 + j, Math.max(1, hw * 2), 1, j < 2 ? 0xe8604c : 0xf49a3c); if(hw > 1 && j > 1) Q.rect(m - hw + 1 + d, by + 3 + j, hw * 2 - 2, 1, j > 3 ? 0xfff0a0 : 0xffc850); }
  Q.rect(bx + 1, h - 2, bw - 2, 1, TIM[3]); Q.rect(bx + 2, h - 3, bw - 4, 1, TIM[1]); });
const skidor = (P, x, y, h, r) => { P.linje(x, y + h, x + 3, y, r[1]); P.linje(x + 4, y + h, x + 1, y, r[2]); P.px(x + 3, y, r[0]); P.px(x + 1, y, r[0]); };

// ---------- fjällen, backen och den plogade vägen ----------
const HIMMEL = [0x6cacd8, 0x88c0e4, 0xa8d4ec, 0xc8e4ec, 0xe8e8e4, 0xffe0c4, 0xffd0a8];
export const himmel = (w, h) => bild(`fhimmel${w}x${h}`, w, h, (P) => {
  const mark = h - 16, hor = mark - 30, R = rnd(23), n = HIMMEL.length;
  for(let x = 0; x < w; x++) for(let y = 0; y < mark; y++){ let i = n - 1; while(i > 0 && y < i / n * hor * 1.02 + Math.round(Math.sin(x / 17 + i * 2.1) * 2 + Math.sin(x / 7 + i))) i--; P.px(x, y, HIMMEL[i]); }
  for(let i = 1; i < n; i++) for(let k = 0; k < 5; k++) P.rect((R() * w) | 0, Math.round(i / n * hor + (R() - 0.5) * 12), 6 + ((R() * 16) | 0), 1, HIMMEL[R() < 0.5 ? i : i - 1]);
  for(let y = 40, i = 0; y < hor - 90; y += 46, i++){ moln(P, (i % 2 ? w * 0.2 : w * 0.8) + (R() * 24 - 12) | 0, y, 1 + (i % 3), R); }
  // solen bakom topparna
  P.ellips(w - 40, hor - 66, 12, 12, 0xffe0b0); P.ellips(w - 40, hor - 66, 9, 9, 0xfff0c0); P.ellips(w - 40, hor - 66, 7, 7, 0xfffbe0);
  // två led av fjäll med snötäckta toppar
  const led = (bas, tal, r, kant) => { for(let x = 0; x < w; x++){ let ty = 999, sid = 0; for(const [cx, hh, br] of tal){ const y = bas - hh + Math.abs(x - cx) * br + Math.round(Math.sin(x / 3.7 + cx) * 1.6); if(y < ty){ ty = y; sid = x > cx ? 1 : 0; } } ty = Math.round(ty); for(let y = Math.max(0, ty); y < bas + 6; y++){ const d = y - ty; P.px(x, y, d < kant + ((x * 5) % 7) + (x % 3) * 2 ? (sid ? SNO[2] : d < 1 ? SNO[0] : SNO[1]) : (sid ? r[1] : r[0])); } } };
  led(hor + 4, [[w * 0.12, 62, 0.95], [w * 0.5, 50, 0.8], [w * 0.86, 78, 1.05]], [0xb0b4d4, 0x9ca0c4], 12);
  led(hor + 8, [[-6, 40, 0.7], [w * 0.34, 34, 0.75], [w * 0.7, 42, 0.8], [w + 4, 52, 0.75]], [0x8a90b8, 0x747aa4], 8);
  // skogsbrynet och backen
  for(let x = 2; x < w; x += 5) granI(P, x + ((R() * 3) | 0), hor + 13 + ((R() * 3) | 0), 11 + ((R() * 8) | 0), R() < 0.6);
  for(let x = 0; x < w; x++){ const v = hor + 11 + Math.round(Math.sin(x / 23) * 2); for(let y = v; y < mark; y++) P.px(x, y, y === v ? SNO[0] : (x * 3 + y * 7) % 31 === 0 ? SNO[0] : y > mark - 5 ? SNO[2] : SNO[1]); }
  // skidspår i snön
  for(let i = 0; i < 3; i++) for(let y = 0; y < 14; y++){ const X = Math.round(w - 22 - i * 9 + Math.sin(y / 3 + i) * 4); P.rect(X, hor + 14 + y, 1, 1, SNO[3]); P.px(X + 2, hor + 14 + y, SNO[3]); }
  for(let i = 0; i < 5; i++) granI(P, [4, w - 6, w - 34, 30, w - 18][i], mark - [5, 9, 13, 14, 3][i], [26, 30, 17, 16, 21][i]);
  // vägen: plogvall, asfalt med is
  P.rect(0, mark, w, 4, SNO[1]); P.rect(0, mark, w, 1, SNO[0]); P.rect(0, mark + 3, w, 1, SNO[2]); for(let x = 0; x < w; x++) if(x % 9 < 6) P.rect(x, mark + 4, 1, 2, x % 9 < 2 ? SNO[2] : SNO[1]); else P.rect(x, mark + 4, 1, 2, SNO[3]);
  P.rect(0, mark + 6, w, 10, 0x747484); P.rect(0, mark + 6, w, 1, 0x5c5c70); for(let i = 0; i < 46; i++) P.rect((R() * w) | 0, mark + 7 + ((R() * 8) | 0), 2 + ((R() * 4) | 0), 1, i % 3 ? 0x86889a : 0xc4d4e4);
  for(let x = 2; x < w; x += 14){ P.rect(x, mark + 10, 8, 1, 0xfff0cc); P.rect(x, mark + 11, 8, 1, 0xdcc8a8); }
}, false);
export const palm = (v = 0) => bild('fgran' + v, 34, 48, (P) => { P.skugga(17, 45, 9, 1); granI(P, 17, 45, v ? 38 : 43); });
// liftens stolpe och stol (stolen går på en vajer som spel.js ritar)
export const liftstolpe = () => bild('liftst', 16, 50, (P) => { P.rect(7, 4, 3, 44, ST[2]); P.rect(7, 4, 1, 44, ST[0]); P.rect(9, 4, 1, 44, ST[3]); lada(P, 1, 3, 14, 3, PLAD); for(const x of [2, 12]) boll(P, x, 7, 1, 1, ST); for(let y = 14; y < 46; y += 7) P.rect(6, y, 5, 1, ST[3]); sno(P, 1, 2, 14, 1); });
export const liftstol = (v = 0) => bild('liftstol' + v, 15, 22, (P) => { P.rect(7, 0, 1, 11, ST[3]); P.rect(2, 11, 11, 1, ST[1]); P.rect(2, 11, 1, 5, ST[2]); P.rect(12, 11, 1, 5, ST[3]); lada(P, 2, 16, 11, 2, PLAD); P.rect(3, 12, 9, 1, TR[2]);
  if(v){ const j = [null, [0x9ee0d4, 0x3fa7a0, 0x2a7a7a], [0xfff0a0, 0xf6cc50, 0xcc9434]][v]; P.rect(5, 7, 5, 4, 0xf4c298); P.rect(4, 5, 7, 3, j[1]); P.rect(4, 5, 5, 1, j[0]); P.px(7, 4, 0xffffff); P.rect(4, 11, 7, 5, j[1]); P.rect(4, 11, 1, 5, j[0]); P.rect(10, 11, 1, 5, j[2]); P.px(6, 9, MORK); P.px(9, 9, MORK); P.rect(5, 18, 2, 2, 0x3c3242); P.rect(9, 18, 2, 2, 0x3c3242); P.rect(1, 20, 13, 1, PLAD[1]); } });
export const flinga = (s = 0) => bild('flinga' + s, 3, 3, (P) => { if(s){ P.rect(1, 0, 1, 3, 0xffffff); P.rect(0, 1, 3, 1, 0xffffff); } else P.rect(0, 0, 1, 1, 0xffffff); }, false);
export const blomlada = (v = 0) => bild('flykta' + (v % 3), 12, 12, (P) => { P.rect(0, 1, 7, 1, TR[3]); P.rect(6, 1, 1, 2, TR[3]); lada(P, 4, 3, 6, 2, [ST[2], ST[3], ST[4]]); P.rect(4, 5, 6, 5, 0xffc860); P.rect(5, 5, 3, 4, 0xfff4b8); P.rect(4, 10, 6, 1, ST[3]); P.rect(4, 2, 6, 1, SNO[0]); });

// ---------- huset ----------
export const fasad = (h, antal) => bild('ffasad' + h, GEO.BB, h, (P) => {
  timmer(P, 0, 0, GEO.BB, h);
  // knutarna i hörnen: stockändar
  for(let y = 0; y < h; y += 5) for(const x of [0, GEO.BB - 3]){ P.rect(x, y, 3, 4, (y / 5) % 2 ? TIM[0] : TIM[1]); P.px(x + 1, y + 1, TIM[3]); P.rect(x, y + 4, 3, 1, TIM[4]); }
  for(const x of [GEO.TRAPP + GEO.TRAPPB - 4, GEO.SLOT[0] + 38, GEO.SLOT[1] + 38]){ P.rect(x, 0, 2, h, TIM[2]); P.rect(x, 0, 1, h, TIM[0]); P.rect(x + 1, 0, 1, h, TIM[3]); }
  for(let k = 0; k <= antal; k++){ const y = h + vaningTopp(k); if(y < 0) continue; P.rect(0, y, GEO.BB, 3, TIM[2]); P.rect(0, y, GEO.BB, 1, SNO[1]); P.rect(0, y + 2, GEO.BB, 1, TIM[4]); for(let x = 3; x < GEO.BB; x += 6) P.px(x, y + 1, TIM[0]); }
}, false);
export const tak = (namn, fi) => bild('ftak' + namn + (fi % 2), GEO.BB + 8, GEO.TAK + GEO.SKYLT, (P) => {
  const w = P.w, y0 = GEO.SKYLT, th = GEO.TAK - 6;
  // skorstenen i sten med snö
  lagg(P, w - 36, y0 - 9, 13, 16, (Q) => { sten(Q, 1, 2, 11, 14); sno(Q, 0, 0, 13, 1); });
  // det branta taket: snötäcke med spån som tittar fram i underkanten
  for(let y = 0; y < th; y++){ const ins = Math.round((th - y) * 0.9); for(let x = ins; x < w - ins; x++){ const grans = 8 + Math.round(Math.sin(x / 6) * 1.6 + Math.sin(x / 2.7) * 0.7); P.px(x, y0 + y, y < grans ? (y < 1 ? SNO[0] : y === grans - 1 ? SNO[3] : (x + y * 5) % 23 === 0 ? SNO[2] : x > w * 0.62 ? SNO[1] : SNO[0]) : (y % 3 === 2 ? TIM[4] : (x + (y / 3 | 0) * 3) % 6 === 0 ? TIM[3] : TIM[2])); } }
  for(const x of [20, w - 60]) lagg(P, x, y0, 20, 15, (Q) => { for(let y = 0; y < 5; y++) Q.rect(9 - y * 1.8, 1 + y, 2 + y * 3.6, 1, y < 4 ? SNO[y ? 1 : 0] : SNO[3]); Q.rect(1, 6, 18, 1, TIM[4]); timmer(Q, 3, 7, 14, 7); Q.rect(5, 8, 10, 5, TIM[4]); Q.rect(6, 8, 4, 4, 0xffe89c); Q.rect(11, 8, 3, 4, 0xffe89c); Q.rect(6, 8, 3, 1, 0xfff8d0); });
  // takfoten: snidad bräda, istappar och en rad varma lampor
  const m = y0 + th; P.rect(0, m, w, 1, SNO[0]); P.rect(0, m + 1, w, 1, SNO[2]); P.rect(0, m + 2, w, 2, TIM[2]); P.rect(0, m + 3, w, 1, TIM[4]);
  for(let x = 2; x < w - 3; x += 7) istapp(P, x, m + 4, 1 + (x * 3) % 4 > 2 ? 2 : 1); for(let x = 5; x < w - 3; x += 7) P.rect(x, m + 4, 2, 1, ((x / 7 | 0) + fi) % 2 ? 0xfff4b0 : 0xffb46c);
  // skylten: snidat timmer med snö på
  const tw = text5Bredd(namn) + 14, sx = (w - tw) >> 1; for(const x of [sx + 8, sx + tw - 10]) P.rect(x, y0 - 4, 2, 6, TIM[3]);
  lagg(P, sx - 1, 0, tw + 2, y0 - 2, (Q) => { const h = Q.h - 2; lada(Q, 1, 2, tw, h - 1, TIM); Q.rect(3, 4, tw - 4, h - 5, 0x3c2824); text5(Q, namn, 8, 6, 0xfffbd8, 0xffd86c); sno(Q, 1, 0, tw, 1); for(const x of [3, tw - 2]) Q.px(x, h >> 1, fi % 2 ? 0xfffbd8 : 0xffb46c); });
});

// lobbyn: timmer, öppen spis, skidor, kohorn och fjällfönster. Golvet i sten med rutig löpare
export const lobbyVagg = (jul, fi = 0) => bild('flobby' + (jul ? 'j' : '') + (fi % 2), GEO.IN1 - GEO.TRAPP - GEO.TRAPPB - 2, GEO.LOBBY - 3, (P) => {
  const w = P.w, h = P.h, g = h - 5; timmer(P, 0, 0, w, g); P.rect(0, 0, w, 2, TIM[3]); P.rect(0, 0, w, 1, TIM[0]);
  for(let y = 0; y < 5; y++) for(let x = 0; x < w; x++) P.px(x, g + y, (x + (y > 2 ? 6 : 0)) % 13 === 0 || y === 2 ? ST[2] : y === 0 ? ST[0] : ST[1]); P.rect(0, g, w, 1, ST[3]);
  for(let y = 2; y < 5; y++) for(let x = 40; x < w; x++) P.px(x, g + y, (x >> 2) % 2 ? PLAD[y === 2 ? 0 : 1] : PLAD[2]);
  // nyckeltavlan bakom disken
  lagg(P, 4, 6, 28, 17, (Q) => { lada(Q, 1, 1, 26, 15, TR); for(let i = 0; i < 10; i++){ const x = 3 + (i % 5) * 5, y = 3 + (i / 5 | 0) * 6; Q.rect(x, y, 4, 5, TR[3]); Q.rect(x, y, 4, 1, TR[4]); if(i !== 2 && i !== 7){ Q.px(x + 1, y + 1, GULD[0]); Q.rect(x + 1, y + 2, 1, 2, GULD[1]); Q.px(x + 2, y + 3, [PLAD[1], BARR[0], GULD[0]][i % 3]); } } });
  // skidorna i kors och älghornen
  lagg(P, 35, 6, 14, 20, (Q) => { Q.linje(2, 18, 10, 1, PLAD[1]); Q.linje(3, 18, 11, 1, PLAD[2]); Q.linje(11, 18, 3, 1, IS[2]); Q.linje(10, 18, 2, 1, IS[3]); Q.rect(4, 9, 2, 1, MORK); Q.rect(8, 9, 2, 1, MORK); });
  brasa(P, 52, 6, 22, g - 6, fi);
  lagg(P, 55, 2, 17, 9, (Q) => { Q.rect(7, 4, 3, 4, TR[2]); Q.px(7, 4, TR[1]); for(const s of [-1, 1]){ for(let i = 1; i < 7; i++) Q.px(8 + s * i, 5 - Math.round(i * 0.35), VIT[1]); for(const i of [3, 5, 7]) Q.rect(8 + s * i, 1 + (i === 7 ? 1 : 0), 1, 3, VIT[i === 5 ? 0 : 2]); } });
  for(const x of [81, 107]) fonster(P, x, 8, 16, 14, { gardin: PLAD, stor: x > 90 });
  lagg(P, 99, 9, 7, 9, (Q) => { Q.rect(2, 1, 3, 3, 0xfff0a0); Q.rect(3, 1, 1, 2, 0xfffbe0); Q.rect(3, 4, 1, 3, TR[3]); });
  if(jul){ for(let x = 0; x < w; x++){ const y = 3 + Math.round(Math.abs(Math.sin(x / 9)) * 3); P.px(x, y, BARR[2]); P.px(x, y + 1, BARR[x % 3 ? 1 : 0]); } for(let x = 5; x < w; x += 7){ const y = 5 + Math.round(Math.abs(Math.sin(x / 9)) * 3); P.rect(x, y, 2, 2, [PAL.rod[1], GULD[1], IS[1]][(x / 7 | 0) % 3]); P.px(x, y, 0xfffaf0); } }
}, false);

// ---------- rummen ----------
// 1 Enkel: ljusa bräder · 2 Standard: timmer och rutiga gardiner · 3 Komfort: timmer över sten · 4 Lyx: mörk panel, guld och brasa
const BRAD = [0xecd0a0, 0xd8b480, 0xbc9460, 0x94703f], EK = [0x9c6048, 0x74402f, 0x5a2e28, 0x401e20];
export const rumVagg = (niva, tema, hav, v = 0) => tema ? rumVagg1(niva, tema, hav, v) : bild(`frv${niva}${hav ? 'h' : ''}${v}`, GEO.SB, RH, (P) => {
  const w = P.w, h = P.h, g = h - 5, G3 = [PLAD, [0x9cc88c, 0x4c8460, 0x34644e], [0xb8d8ff, 0x4c78b8, 0x34548c]][v];
  if(niva === 1){ for(let x = 0; x < w; x++) P.rect(x, 0, 1, g, x % 7 === 6 ? BRAD[2] : x % 7 === 0 ? BRAD[0] : BRAD[1]); for(let i = 0; i < 6; i++) P.rect(2 + i * 7, 5 + (i * 11) % 22, 2, 1, BRAD[2]); }
  else if(niva === 2) timmer(P, 0, 0, w, g, [0xe0b078, 0xc48c54, 0xa06c3c, 0x7c4c2c]);
  else if(niva === 3){ timmer(P, 0, 0, w, g - 12); sten(P, 0, g - 12, w, 12); P.rect(0, g - 13, w, 1, TIM[0]); P.rect(0, g - 12, w, 1, TIM[4]); }
  else { P.rect(0, 0, w, g, EK[1]); for(let x = 1; x < w; x += 10) for(const [y, b] of [[3, g - 17], [g - 11, 9]]){ P.ram(x, y, 9, b, EK[2]); P.rect(x + 1, y + b - 1, 8, 1, EK[0]); P.rect(x + 8, y + 1, 1, b - 1, EK[0]); } P.rect(0, g - 13, w, 1, GULD[1]); }
  P.rect(0, 0, w, 1, niva >= 4 ? GULD[0] : TIM[0]); P.rect(0, 1, w, 1, niva >= 4 ? GULD[2] : TIM[3]); P.rect(0, g - 1, w, 1, TIM[4]); golv(P, w, h, niva >= 4 ? [EK[0], EK[1], EK[2]] : niva === 1 ? BRAD : undefined);
  fonster(P, hav ? 20 : 25, 11, hav ? 16 : 10, 11, { stor: hav, gardin: niva === 1 ? null : G3, karm: niva >= 4 ? [GULD[0], GULD[1], GULD[3]] : null });
  // på väggen över sängen
  if(niva === 1) lagg(P, 5, 7, 12, 14, (Q) => skidor(Q, 3, 1, 11, G3)); else if(niva === 2) tavla(P, 5, 9, 11, 8, 2, TR); else if(niva === 3) lagg(P, 4, 6, 15, 12, (Q) => { boll(Q, 7, 7, 3, 3, TR); Q.rect(6, 5, 3, 5, TR[1]); for(const s of [-1, 1]){ for(let i = 1; i < 6; i++) Q.px(7 + s * i, 5 - Math.round(i * 0.5), VIT[1]); Q.rect(7 + s * 3, 1, 1, 3, VIT[0]); Q.rect(7 + s * 5, 1, 1, 2, VIT[2]); } });
  // mattan: fäll från Komfort
  if(niva === 2){ for(let x = 8; x < 34; x++) P.rect(x, h - 3, 1, 2, (x >> 1) % 2 ? G3[1] : G3[2]); } if(niva >= 3){ P.rect(7, h - 3, 28, 2, VIT[0]); for(let x = 7; x < 35; x += 3){ P.px(x, h - 2, VIT[2]); P.px(x + 1, h - 1, VIT[1]); } }
  // möblerna till höger
  const lykta = (Q, x, y) => { Q.rect(x + 1, y, 2, 1, ST[2]); lada(Q, x, y + 1, 4, 1, ST); Q.rect(x, y + 2, 4, 3, 0xffd870); Q.rect(x + 1, y + 2, 1, 2, 0xfffbd8); Q.rect(x, y + 5, 4, 1, ST[3]); };
  if(niva === 1) lagg(P, 30, h - 12, 11, 11, (Q) => { lada(Q, 1, 3, 8, 3, TR); Q.rect(2, 6, 1, 4, TR[2]); Q.rect(7, 6, 1, 4, TR[3]); Q.rect(3, 1, 4, 2, G3[1]); Q.rect(3, 1, 4, 1, G3[0]); });
  else if(niva === 2) lagg(P, 30, h - 19, 11, 18, (Q) => { lykta(Q, 3, 1); lada(Q, 1, 7, 8, 9, TR); Q.rect(2, 11, 6, 1, TR[3]); Q.px(4, 9, GULD[0]); Q.px(4, 13, GULD[0]); });
  else if(niva === 3){ lagg(P, 28, h - 19, 9, 18, (Q) => { lykta(Q, 2, 1); lada(Q, 1, 7, 6, 9, TR); Q.px(3, 10, GULD[0]); }); lagg(P, 34, h - 25, 9, 24, (Q) => granI(Q, 4, 22, 20, 0)); }
  else brasa(P, 28, h - 24, 14, 19, v);
}, false);

// ---------- anläggningarna ----------
// krogen: fondue, granris och kopparhuv. Kocken och disken ritas av spelet på samma plats som i Solgläntan
export const restaurang = (fi = 0) => bild('frest' + (fi % 2), GEO.SB, RH, (P) => {
  const w = P.w, h = P.h, g = h - 5; timmer(P, 0, 0, w, g); P.rect(0, 0, w, 1, TIM[0]); P.rect(0, 1, w, 1, TIM[4]); sten(P, 22, 9, 20, g - 9);
  lagg(P, 22, 1, 20, 9, (Q) => { for(let y = 0; y < 5; y++) Q.rect(6 - y, 1 + y, 9 + y * 2, 1, y < 1 ? 0xf0a878 : 0xc87048); lada(Q, 1, 6, 18, 2, [GULD[0], GULD[1], GULD[2]]); });
  lagg(P, 23, 13, 18, 6, (Q) => { Q.rect(1, 1, 16, 1, TR[3]); for(let i = 0; i < 4; i++){ Q.rect(3 + i * 4, 2, 1, 1, ST[2]); boll(Q, 3 + i * 4, 3, 1, 1, [0xf0a878, 0xc87048, 0x8c4430]); } });
  lagg(P, 3, 3, 14, 14, (Q) => { boll(Q, 6, 6, 5, 5, BARR); Q.ellips(6, 6, 2, 2, TIM[1]); for(const [x, y] of [[2, 4], [9, 3], [3, 9], [9, 9]]) Q.rect(x, y, 2, 2, PLAD[1]); Q.rect(5, 10, 4, 2, PLAD[0]); });
  golv(P, w, h);
  lagg(P, 0, h - 22, 24, 22, (Q) => {
    for(const s of [0, 1]){ const x = s ? 19 : 1; Q.rect(s ? 21 : 1, 8, 2, 12, TIM[2]); Q.rect(s ? 21 : 1, 8, 1, 12, TIM[0]); lada(Q, x, 13, 4, 2, PLAD); Q.rect(s ? 19 : 4, 15, 1, 5, TIM[2]); }
    lada(Q, 4, 10, 15, 2, TIM); for(let x = 7; x < 16; x++) Q.rect(x, 10, 1, 4 + (x % 2), (x >> 1) % 2 ? VIT[0] : PLAD[1]); Q.rect(6, 12, 2, 8, TIM[3]); Q.rect(15, 12, 2, 8, TIM[3]);
    boll(Q, 11, 7, 3, 2, PLAD); Q.rect(8, 5, 7, 1, 0xffe88c); Q.rect(9, 5, 3, 1, 0xfffbd8); Q.linje(13, 5, 16, 1, TR[1]); Q.linje(9, 5, 7, 2, TR[1]); Q.px(11 + (fi % 2), 3, 0xfffaf0); Q.px(10 - (fi % 2), 2, 0xfffaf0); });
}, false);
// bastun: lavar, aggregat med glöd och ett runt fönster
export const spa = (fi = 0) => bild('fspa' + (fi % 3), GEO.SB, RH, (P) => {
  const w = P.w, h = P.h, g = h - 5, B = [0xf0b880, 0xd89458, 0xb8703c, 0x8c4c2c]; for(let y = 0; y < g; y++) P.rect(0, y, w, 1, y % 6 === 5 ? B[2] : y % 6 === 0 ? B[0] : B[1]); P.rect(0, 0, w, 1, B[0]); P.rect(0, 1, w, 1, B[3]);
  lagg(P, 14, 4, 13, 13, (Q) => { boll(Q, 6, 6, 5, 5, TR); for(let y = -4; y <= 4; y++) for(let x = -4; x <= 4; x++) if(x * x + y * y <= 17) Q.px(6 + x, 6 + y, y < -1 ? 0xa8d8ec : y > 2 ? SNO[1] : Math.abs(x) < y + 3 ? (y < 1 ? SNO[0] : BERG[1]) : 0xffd8b4); });
  // termometern, skopan och handdukarna
  lagg(P, 31, 5, 6, 12, (Q) => { lada(Q, 1, 1, 4, 10, VIT); Q.rect(2, 4, 1, 5, PAL.rod[1]); Q.rect(3, 3, 1, 6, VIT[2]); }); lagg(P, 1, 5, 11, 9, (Q) => { Q.rect(1, 2, 9, 1, B[3]); lada(Q, 2, 3, 3, 5, PLAD); lada(Q, 6, 3, 3, 4, VIT); });
  golv(P, w, h, [B[0], B[1], B[2]]);
  // lavarna i två steg
  lagg(P, 0, h - 21, 27, 20, (Q) => { for(const [y, l] of [[1, 17], [9, 26]]){ Q.rect(0, y, l, 3, B[1]); Q.rect(0, y, l, 1, B[0]); Q.rect(0, y + 2, l, 1, B[3]); } for(let x = 1; x < 26; x += 5) Q.rect(x, x < 17 ? 4 : 12, 2, x < 17 ? 5 : 7, B[2]); for(let x = 1; x < 26; x += 5) Q.rect(x, 12, 2, 7, B[2]); lada(Q, 19, 5, 5, 4, TR); Q.rect(20, 5, 3, 1, 0x8cd8ec); });
  // aggregatet
  lagg(P, 28, h - 20, 14, 19, (Q) => { for(let i = 0; i < 9; i++) boll(Q, 2 + (i % 4) * 3 + (i > 3 ? 1 : 0), 3 + (i > 3 ? 2 : 0), 1, 1, ST); lada(Q, 1, 7, 12, 11, [0x786a78, 0x4e4252, 0x342a3a]); Q.rect(3, 10, 8, 5, 0x5a2420); for(let x = 3; x < 11; x += 2) Q.rect(x, 11 + ((x + fi) % 3), 1, 4 - ((x + fi) % 3), (x + fi) % 2 ? 0xffc850 : 0xf07838); });
  const R = rnd(fi % 3 + 3); for(let i = 0; i < 7; i++) P.rect(27 + ((R() * 13) | 0), h - 24 - ((R() * 11) | 0), 2, 1, 0xfffaf0);
}, false);
// badtunnan under stjärnorna: vattenytan ligger 14 bildpunkter över golvet, precis som poolens
export const poolhall = (fi = 0) => bild('fpool' + (fi % 2), GEO.SB, RH, (P) => {
  const w = P.w, h = P.h, v = h - 14, N = [0x3c4c84, 0x50609c, 0x7474ac, 0xa48cb4]; for(let y = 0; y < h; y++) P.rect(0, y, w, 1, N[Math.min(3, (y / 8) | 0)]);
  for(let i = 0; i < 15; i++) if((i + fi) % 5) P.px((i * 17 + 3) % w, (i * 7) % 17, i % 3 ? 0xffffff : 0xfff4b8);
  // norrskenet
  for(let x = 0; x < w; x++){ const y = 7 + Math.round(Math.sin(x / 7 + fi * 0.5) * 3); P.rect(x, y, 1, 4, 0x7cd8b4, 0.55); P.rect(x, y + 4, 1, 3, 0x7cd8b4, 0.25); }
  for(let x = 0; x < w; x++){ const y = 21 - Math.round(Math.max(0, 9 - Math.abs(x - 11) * 0.9, 6 - Math.abs(x - 32) * 0.7)); P.rect(x, y, 1, h - y, y < 17 ? SNO[1] : SNO[2]); P.rect(x, Math.max(y + 3, 17), 1, 9, SNO[3]); }
  for(const [x, s] of [[3, 17], [38, 19], [31, 12]]) granI(P, x, v + 1, s);
  // lyktor på en vajer
  for(let x = 0; x < w; x++) P.px(x, 3 + Math.round(Math.sin(x / w * Math.PI) * 3), 0x35304e); for(let x = 4; x < w; x += 8) P.rect(x, 4 + Math.round(Math.sin(x / w * Math.PI) * 3), 2, 2, ((x / 8 | 0) + fi) % 2 ? 0xfff4b0 : 0xffb46c);
  // tunnan i genomskärning: vatten, sedan stavar och band
  P.rect(0, h - 4, w, 4, TIM[2]); P.rect(0, h - 4, w, 1, SNO[0]); for(let x = 0; x < w; x += 7) P.rect(x, h - 3, 1, 3, TIM[4]);
  lagg(P, 2, v - 2, 38, 16, (Q) => { Q.rect(1, 2, 36, 5, 0x4cb0dc); Q.rect(1, 2, 36, 1, 0xe4f8fc); Q.rect(1, 3, 36, 1, 0x84d4ec); for(let i = 0; i < 6; i++) Q.rect(3 + i * 6 + (fi % 2) * 2, 4 + (i % 2), 2, 1, 0xc8f0f8);
    for(let x = 1; x < 37; x++) Q.rect(x, 6, 1, 8, x % 5 === 0 ? TIM[3] : x % 5 === 1 ? TIM[0] : TIM[1]); Q.rect(1, 6, 36, 1, TIM[0]); Q.rect(1, 8, 36, 1, ST[1]); Q.rect(1, 12, 36, 1, ST[2]); Q.rect(1, 1, 2, 6, TIM[1]); Q.rect(35, 1, 2, 6, TIM[2]); });
  for(let i = 0; i < 6; i++) P.rect(6 + i * 6, v - 6 - ((i * 5 + fi * 2) % 5), 2, 1, 0xf0f4fa, 0.8);
}, false);
// skybaren på taket: glasräcke, värmelampor, isbar och stjärnkikare
export const terrass = (fi = 0, byggd = true) => bild('fterr' + (fi % 2) + byggd, GEO.BB - 4, GEO.TERR, (P) => {
  const w = P.w, h = P.h, g = h - 4; for(const x of [0, 48, 98, w - 3]){ P.rect(x, 0, 3, g, TIM[1]); P.rect(x, 0, 1, g, TIM[0]); P.rect(x + 2, 0, 1, g, TIM[3]); }
  P.rect(0, g - 10, w, 10, IS[1], 0.5); for(let x = 6; x < w; x += 12) P.linje(x, g - 2, x + 5, g - 8, 0xffffff); P.rect(0, g - 11, w, 2, TIM[1]); P.rect(0, g - 11, w, 1, SNO[0]);
  P.rect(0, g, w, 1, SNO[0]); P.rect(0, g + 1, w, 2, TIM[1]); P.rect(0, g + 3, w, 1, TIM[4]); for(let x = 5; x < w; x += 9) P.rect(x, g + 1, 1, 2, TIM[3]); if(!byggd) return;
  for(let x = 3; x < w - 3; x++){ const y = 12 + Math.round(Math.abs(Math.sin((x - 3) / 95 * Math.PI * 2)) * 4); P.px(x, y, 0x4c3c48); if(x % 8 === 4) P.rect(x, y + 1, 2, 2, ((x / 8 | 0) + fi) % 2 ? 0xfff4b0 : 0xffb46c); }
  // stjärnkikaren
  lagg(P, 6, g - 21, 18, 22, (Q) => { for(let i = 0; i < 10; i++) Q.rect(3 + i, 10 - Math.round(i * 0.8), 3, 3, i > 7 ? GULD[1] : i % 4 === 0 ? GULD[2] : 0x4c5684); Q.linje(8, 10, 4, 20, TR[2]); Q.linje(8, 10, 12, 20, TR[2]); Q.rect(8, 10, 1, 10, TR[3]); });
  // fällsofforna vid eldkorgen
  lagg(P, 50, g - 20, 46, 21, (Q) => { for(const x of [2, 31]){ lada(Q, x, 11, 13, 6, PLAD); lada(Q, x === 2 ? 1 : 42, 7, 3, 11, TIM); Q.rect(x, 16, 13, 2, TIM[3]); Q.rect(x + 2, 9, 8, 3, VIT[0]); Q.rect(x + 2, 11, 8, 1, VIT[2]); }
    lada(Q, 18, 13, 10, 6, [0x786a78, 0x4e4252, 0x342a3a]); for(let j = 0; j < 8; j++){ const hw = Math.min(4, Math.round(j * 0.6)), d = j < 4 ? (fi % 2 ? 1 : -1) : 0; Q.rect(23 - hw + d, 5 + j, hw * 2 + 1, 1, j < 3 ? 0xe8604c : 0xf49a3c); if(hw > 1) Q.rect(24 - hw + d, 5 + j, hw * 2 - 1, 1, j > 5 ? 0xfff0a0 : 0xffc850); } });
  // isbaren
  lagg(P, 103, g - 26, 40, 27, (Q) => { lada(Q, 2, 2, 36, 3, TIM); sno(Q, 1, 0, 38, 1); Q.rect(4, 5, 1, 9, TIM[3]); Q.rect(35, 5, 1, 9, TIM[3]); Q.rect(6, 12, 28, 1, IS[2]); for(let i = 0; i < 7; i++){ const r = [PAL.rod, IS, GULD, PAL.lila, BARR, PLAD, PAL.bla][i]; Q.rect(7 + i * 4, 9, 2, 3, r[1]); Q.px(7 + i * 4, 8, r[2]); Q.px(7 + i * 4, 9, r[0]); }
    lada(Q, 2, 16, 36, 10, IS); for(let x = 4; x < 36; x += 9){ Q.linje(x, 24, x + 5, 18, IS[0]); Q.rect(x + 7, 17, 1, 8, IS[2]); } Q.rect(1, 15, 38, 2, IS[0]); Q.rect(1, 16, 38, 1, IS[2]); });
}, false);

// ---------- ikoner: fjället, krogen, bastun, badtunnan, liften ----------
const topp = (P, x, y, b, r = BERG) => { for(let i = 0; i < b; i++) for(let q = -i; q <= i; q++) P.px(x + q, y + i, i < b * 0.4 + (q % 2 ? 1 : 0) ? (q > 0 ? SNO[2] : SNO[0]) : q > 0 ? r[2] : r[1]); };
laggTillIkoner({
  fjall(P){ P.rect(1, 2, 14, 12, 0xa8d8ec); P.rect(1, 7, 14, 7, 0xffd8b4); topp(P, 11, 6, 7); topp(P, 6, 3, 9); for(let y = 12; y < 14; y++) for(let x = 0; x < 16; x++) P.px(x, y, SNO[y - 11]); for(let y = 0; y < 17; y++) for(let x = 0; x < 17; x++) if(x < 1 || x > 14 || y > 13) P.d[y * P.w + x] = -1; },
  krog(P){ boll(P, 8, 10, 6, 4, PLAD); P.rect(2, 7, 13, 2, 0xffe88c); P.rect(3, 7, 6, 1, 0xfffbd8); P.rect(2, 9, 13, 1, PLAD[2]); P.linje(11, 7, 14, 1, TR[1]); P.linje(5, 7, 3, 2, TR[1]); P.rect(5, 14, 7, 1, ST[3]); P.px(8, 4, 0xfffaf0); P.px(9, 2, 0xfffaf0); },
  tunna(P){ lada(P, 1, 7, 14, 8, TIM); for(const x of [4, 8, 12]) P.rect(x, 8, 1, 6, TIM[3]); P.rect(1, 6, 14, 2, 0x5cb8e0); P.rect(1, 6, 14, 1, 0xe4f8fc); P.rect(1, 10, 14, 1, ST[1]); for(const [x, y] of [[4, 3], [8, 1], [11, 3]]){ P.px(x, y, 0xfffaf0); P.px(x + 1, y + 1, 0xfffaf0); } },
  bastu(P){ lada(P, 2, 8, 12, 7, [0x786a78, 0x4e4252, 0x342a3a]); P.rect(4, 10, 8, 3, 0xf07838); P.rect(5, 11, 6, 2, 0xffc850); for(const x of [3, 7, 11]) boll(P, x + 1, 6, 1, 1, ST); for(const [x, y] of [[4, 2], [8, 1], [12, 2]]){ P.px(x, y, 0xfffaf0); P.px(x - 1, y + 1, 0xfffaf0); P.px(x, y + 2, 0xfffaf0); } },
  lift(P){ P.linje(0, 1, 16, 4, ST[3]); P.rect(8, 2, 1, 6, ST[3]); P.rect(3, 8, 11, 1, ST[1]); P.rect(3, 8, 1, 5, ST[2]); P.rect(13, 8, 1, 5, ST[3]); lada(P, 3, 12, 11, 3, PLAD); P.rect(5, 9, 7, 1, TR[2]); },
}, {
  fjall(P, x, y){ P.rect(x, y, 10, 8, 0xa8d8ec); topp(P, x + 6, y + 2, 5); P.rect(x + 1, y + 6, 9, 2, SNO[0]); P.rect(x, y + 7, 10, 1, SNO[2]); },
  krog(P, x, y){ boll(P, x + 5, y + 5, 4, 2, PLAD); P.rect(x + 1, y + 3, 9, 1, 0xffe88c); P.linje(x + 6, y + 3, x + 9, y, TR[1]); P.rect(x + 3, y + 8, 5, 1, ST[3]); },
  tunna(P, x, y){ lada(P, x, y + 4, 10, 5, TIM); P.rect(x, y + 3, 10, 1, 0x5cb8e0); P.rect(x, y + 6, 10, 1, ST[1]); P.px(x + 3, y + 1, 0x8cc8e0); P.px(x + 6, y, 0x8cc8e0); },
  bastu(P, x, y){ lada(P, x + 1, y + 4, 8, 5, [0x786a78, 0x4e4252, 0x342a3a]); P.rect(x + 2, y + 6, 6, 2, 0xf49a3c); for(const a of [2, 5, 8]) P.px(x + a, y + 1 + a % 2, 0x8cc8e0); },
});

// bilden på hotellkortet: huset i miniatyr. n = 1 stranden, 2 fjället
export const vykort = (n) => bild('vykort' + n, 72, 46, (P) => {
  if(n === 1){ for(let y = 0; y < 32; y++) P.rect(0, y, 72, 1, [0x70c4e0, 0x92d6e6, 0xbce4e2, 0xf6e6c4, 0xffd6a4][Math.min(4, y / 6 | 0)]); boll(P, 60, 26, 5, 5, [0xfffbd8, 0xffe88c, 0xffd070]); P.rect(0, 28, 72, 11, 0x54b4cc); P.rect(0, 28, 72, 1, 0xfff4c4); for(let i = 0; i < 12; i++) P.rect((i * 13) % 70, 30 + (i * 3) % 8, 3, 1, 0xa8e4f0); P.rect(0, 39, 72, 7, 0xf0d498); P.rect(0, 39, 72, 1, 0xfae8b8); }
  else { for(let y = 0; y < 34; y++) P.rect(0, y, 72, 1, [0x88c0e4, 0xa8d4ec, 0xc8e4ec, 0xffe0c4, 0xffd0a8][Math.min(4, y / 6 | 0)]); topp(P, 58, 6, 30, [0, 0xa8aed0, 0x949abf]); topp(P, 10, 12, 26, [0, 0x9ca0c4, 0x848ab4]); P.rect(0, 36, 72, 10, SNO[1]); P.rect(0, 36, 72, 1, SNO[0]); for(const [x, s] of [[5, 18], [66, 21], [57, 13]]) granI(P, x, 41, s); }
  const V = n === 1 ? [0xfff2dc, 0xf6dfba, 0xdfbd90] : TIM, T = n === 1 ? PAL.tak : SNO;
  lagg(P, 18, 5, 36, 38, (Q) => { for(let y = 0; y < 7; y++) Q.rect(8 - y, 1 + y, 19 + y * 2, 1, T[y < 1 ? 0 : y > 5 ? 2 : 1]); if(n === 1) lada(Q, 3, 8, 30, 29, V); else timmer(Q, 3, 8, 30, 29, TIM, 4); for(let k = 0; k < 3; k++){ if(k) Q.rect(3, 8 + k * 8, 30, 1, TR[3]); for(let i = 0; i < 4; i++){ Q.rect(5 + i * 7, 10 + k * 8, 5, 5, TR[3]); Q.rect(6 + i * 7, 11 + k * 8, 3, 3, (i + k) % 3 ? 0xffe89c : 0xb4e4ea); } }
    Q.rect(15, 32, 6, 5, TR[4]); Q.rect(16, 33, 2, 4, 0xffe6b4); Q.rect(19, 33, 1, 4, 0xffe6b4); });
  if(n === 1) for(const x of [8, 63]){ for(let y = 24; y < 42; y++) P.rect(x + Math.round((42 - y) / 9), y, 2, 1, TR[y % 3 ? 1 : 2]); for(const [dx, dy] of [[-6, 2], [-4, -2], [0, -4], [4, -2], [7, 2]]) for(let i = 0; i <= 6; i++) P.rect(x + 3 + Math.round(dx * i / 6), 23 + Math.round(dy * i / 6 + i * i / 14), 2, 1, i % 2 ? 0x54943c : 0x7cb848); }
}, false);
