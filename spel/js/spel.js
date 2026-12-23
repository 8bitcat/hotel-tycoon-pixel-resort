// Hotel Tycoon: Pixel Resort – spelet. Ett strandpensionat i genomskärning: gästerna kliver av bussen, ställer sig i kö,
// checkas in i receptionen, sover i sina rum och betalar när de checkar ut. Rummen städas, uppgraderas och byggs ut
// våning för våning. Stjärnorna (1–5) styr allt: varje ny stjärna ger en ny våning, en ny gästtyp och en ny anläggning.
// All grafik i grafik.js (Drömgården-stilen, 1 bildpunkt = 2×2 CSS-pixlar). Allt mot telefonen i plattform.js.
import { L, LANG, LANGS, setLang, langName } from './i18n.js';
import * as G from './grafik.js';
import * as FIG from './gast.js';
import { ljud, ljudStart, musik, installning, satt as sattLjud } from './ljud.js';
import * as PF from './plattform.js';
import { VERSION, AI_LJUD } from './config.js';
import { regler, DETALJ_PLUS, detaljTak, detaljPris, rumFaktor, ANL_MIN, UTB, UTB_BONUS, hoppPris, BORTA_MIN, BORTA_TAK } from './balans.js';

const cv = document.getElementById('spel'), g = cv.getContext('2d');
const GEO = G.GEO;
const Q = new URLSearchParams(location.search);
const SPAR = 'pixelresort.spar';
const NU = () => Date.now();
const dagNyckel = (t = NU()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// ================= regler och tal =================
const HOTELL = () => L(['Sunny Cove', 'Solgläntan']);
const SKYLTNAMN = () => LANG === 'tr' ? HOTELL().replace(/i/g, 'İ') : HOTELL();   // skylten har versaler, och turkiskans i blir İ
// rumsrutorna: våning k (1–5), plats p (0–2). Plats 2 har havsutsikt.
const RUTOR = [
  { id: '101', k: 1, p: 0 }, { id: '102', k: 1, p: 1 }, { anl: 'restaurang', k: 1, p: 2 },
  { id: '201', k: 2, p: 0 }, { id: '202', k: 2, p: 1 }, { id: '203', k: 2, p: 2 },
  { id: '301', k: 3, p: 0 }, { id: '302', k: 3, p: 1 }, { anl: 'spa', k: 3, p: 2 },
  { id: '401', k: 4, p: 0 }, { id: '402', k: 4, p: 1 }, { anl: 'pool', k: 4, p: 2 },
  { id: '501', k: 5, p: 0 }, { id: '502', k: 5, p: 1 }, { id: '503', k: 5, p: 2 },
];
const RUM_IDS = RUTOR.filter(r => r.id).map(r => r.id);
const rutaFor = (id) => RUTOR.find(r => r.id === id || r.anl === id);
const VANING_STJ = [0, 1, 1, 2, 3, 4];          // våning k öppnas vid stjärna …
const ANL = {
  restaurang: { stj: 2, bonus: 0.2, ikon: 'mat', namn: ['Restaurant', 'Restaurang'] },
  pool: { stj: 3, bonus: 0.25, ikon: 'pool', namn: ['Pool', 'Pool'] },
  spa: { stj: 4, bonus: 0.3, ikon: 'spa', namn: ['Spa', 'Spa'] },
  takterrass: { stj: 5, bonus: 0.5, ikon: 'stjarna', namn: ['Roof terrace', 'Takterrass'] },
};
const NIVA = [null, { namn: ['Simple', 'Enkel'], bas: 12 }, { namn: ['Standard', 'Standard'], bas: 28 }, { namn: ['Comfort', 'Komfort'], bas: 60 }, { namn: ['Luxury', 'Lyx'], bas: 130 }];
const DETALJER = [['softer pillows', 'mjukare kuddar'], ['fresh flowers', 'färska blommor'], ['better mattress', 'skönare madrass'], ['breakfast in bed', 'frukost på sängen']];
const VISTELSE = 12;                             // sekunder i rummet
const TYPER = {
  ryggsack: { stj: 1, mult: 1, namn: ['Backpacker', 'Ryggsäckare'] },
  familj: { stj: 2, mult: 1.3, namn: ['Family', 'Familj'] },
  affar: { stj: 3, mult: 1.7, namn: ['Business guest', 'Affärsresenär'] },
  film: { stj: 4, mult: 2.5, namn: ['Film star', 'Filmstjärna'] },
  kung: { stj: 5, mult: 4, namn: ['Royal guest', 'Kunglig gäst'] },
};
const ONSKAN = {
  hav: { stj: 1, ikon: 'hav', namn: ['a sea view', 'havsutsikt'] },
  fint: { stj: 1, ikon: 'lyx', namn: ['a Comfort room or better', 'ett Komfortrum eller finare'] },
  mat: { stj: 2, ikon: 'mat', namn: ['the restaurant', 'restaurangen'] },
  pool: { stj: 3, ikon: 'pool', namn: ['the pool', 'poolen'] },
  spa: { stj: 4, ikon: 'spa', namn: ['the spa', 'spaet'] },
};
const PERS = {
  rec: { max: 5, namn: ['Receptionist Rut', 'Receptionisten Rut'], ikon: 'personal' },
  stad: { max: 4, namn: ['Housekeepers', 'Städare'], ikon: 'kvast' },
  stadfart: { max: 4, namn: ['Faster cleaning', 'Snabbare städning'], ikon: 'turbo' },
  kock: { max: 4, namn: ['Chef Pierre', 'Kocken Pierre'], ikon: 'kock' },
  bo: { max: 1, namn: ['Bellhop Bo', 'Piccolon Bo'], ikon: 'vaska' },
};
const REC_TAKT = [0, 5, 4, 3.2, 2.5, 2];
const DAGKORT = [{ m: 200 }, { d: 5 }, { m: 400 }, { d: 10 }, { m: 600, d: 15, mys: 1 }, { m: 900 }, { m: 2000, d: 40, stor: 1 }];
const KO_MAX = 7;

// ================= sparfilen =================
function nytt(){
  return { v: 2, mynt: 30, dia: 10, stj: 1, rum: { 101: { niva: 1 }, 102: { niva: 1 }, 201: { niva: 1 } }, anl: {}, pers: { rec: 0, stad: 0, stadfart: 0, kock: 0, bo: 0 },
    gaster: 0, nojda: 0, ager: {}, tema: {}, guide: { steg: 0, klar: false }, dag: { senast: '', index: 0, svit: 0, tagen: '' }, vip: { dag: '' }, sist: NU(),
    takt: 0, sessioner: 0, erbj: {}, turbo: 0, skapad: NU(), dagar: [], forsta: {}, tx: [], notisFragad: false, vipKlar: 0 };
}
let S;
function ladda(){
  let s = null; try { s = JSON.parse(localStorage.getItem(SPAR) || 'null'); } catch { /* ok */ }
  const ny = !s;
  S = Object.assign(nytt(), s || {});
  S.pers = Object.assign(nytt().pers, S.pers || {}); S.guide = Object.assign({ steg: 0, klar: false }, S.guide || {});
  // sparfiler från 1.0–1.1.0 har v = 1 och behåller sina priser och mål. Den som redan köpt Guldnyckeln behåller hela intäkten borta.
  if(s && !(s.v >= 2)) S.v = 1;
  if(s && !s.pass){ S.pass = []; if(S.v < 2 && (S.ager?.guldnyckel || S.ager?.femstjarne)) S.helBorta = true; }
  S.pass = S.pass || []; S.passNu = S.passNu || 0;
  S.dag = Object.assign(nytt().dag, S.dag || {}); S.forsta = S.forsta || {}; S.erbj = S.erbj || {};
  return ny;
}
let sparT = 0;
function spara(){ S.sist = NU(); try { localStorage.setItem(SPAR, JSON.stringify(S)); } catch { /* fullt */ } }

// ================= körtid =================
const T = { t: 0, gaster: [], ko: [], rum: {}, buss: { x: 400, lage: 'borta', t: 0 }, nastaBuss: 1.5, flyt: [], konf: [], modal: null, mdata: null, mscroll: 0,
  toast: null, cam: 0, recT: 0, boT: 0, assT: 0, idag: 0, intaktMin: [], erbjVisat: false, tryck: null, missade: 0, vipVantar: false, lastTakt: NU(), guideVantar: 0 };
let nid = 1;
const rumLage = (id) => T.rum[id] || (T.rum[id] = { lage: 'ledig' });

// ================= hjälpfunktioner =================
const fmt = (n) => { n = Math.floor(n); if(n < 10000) return n.toLocaleString(LANG === 'en' ? 'en-US' : 'sv-SE').replace(/[\u00a0\u202f,]/g, ' ');
  if(n < 1e6) return (n / 1e3).toFixed(n < 1e5 ? 1 : 0).replace('.0', '') + 'K'; return (n / 1e6).toFixed(1).replace('.0', '') + 'M'; };
const tidText = (s) => { s = Math.max(0, Math.ceil(s)); if(s < 60) return s + ' s'; const m = Math.ceil(s / 60); if(m < 60) return m + ' min'; return Math.floor(m / 60) + ' h ' + (m % 60) + ' min'; };
const agda = () => RUM_IDS.filter(id => S.rum[id]);
const vaningar = () => { let k = 0; for(let i = 1; i <= 5; i++) if(S.stj >= VANING_STJ[i]) k = i; return k; };
const anlKlar = (id) => !!(S.anl[id] && S.anl[id].klar);
const anlByggs = (id) => S.anl[id] && !S.anl[id].klar ? S.anl[id] : null;
const anlNiva = (id) => anlKlar(id) ? S.anl[id].niva || 1 : 0;
const bonus = () => { let b = 0; for(const id in ANL) if(anlKlar(id)) b += ANL[id].bonus + UTB_BONUS * (anlNiva(id) - 1); if(anlKlar('restaurang')) b += 0.1 * S.pers.kock; return b; };
const harBo = () => S.pers.bo > 0 || S.ager.valkomst;
const turbo = () => S.turbo > NU();
const ordning = (id) => RUM_IDS.indexOf(id);
const uppgPris = (id) => { const n = S.rum[id]?.niva || 1; return n >= 4 ? 0 : Math.round(regler(S.v).uppg[n] * rumFaktor(ordning(id))); };
const detaljer = (id) => S.rum[id]?.plus || 0;
const detPris = (id) => detaljer(id) < detaljTak(S.rum[id]?.niva || 1) ? detaljPris(detaljer(id), ordning(id)) : 0;   // 0 = inget kvar på den här nivån
const rumBas = (id, niva = S.rum[id]?.niva || 1, plus = detaljer(id)) => Math.round(NIVA[niva].bas * (1 + DETALJ_PLUS * plus));
const anlPris = (id) => regler(S.v).anl[id], persPris = (k) => regler(S.v).pers[k][S.pers[k] + 1];
const nastaUtb = (id) => anlKlar(id) && !S.anl[id].utb ? UTB[id][anlNiva(id)] || null : null;   // utbyggnaden som går att köpa härnäst
const rumPris = () => regler(S.v).rum[agda().length] || 999999;
const ledigaRutor = () => RUTOR.filter(r => r.id && !S.rum[r.id] && S.stj >= VANING_STJ[r.k]);
const speldagar = () => (S.dagar || []).length;
function malVarde(m){
  if(m.t === 'rum') return [agda().length, m.n];
  if(m.t === 'gaster') return [S.gaster, m.n];
  if(m.t === 'nojda') return [S.nojda, m.n];
  if(m.t === 'stad') return [S.pers.stad, m.n];
  if(m.t === 'anl') return [anlKlar(m.id) ? 1 : 0, 1];
  if(m.t === 'niva') return [agda().filter(id => S.rum[id].niva >= m.n).length, m.a];
  return [0, 1];
}
function malText(m){
  const [v, n] = malVarde(m);
  if(m.t === 'rum') return L(['{0} rooms', '{0} rum'], n);
  if(m.t === 'gaster') return L(['Check in {0} guests', 'Checka in {0} gäster'], n);
  if(m.t === 'nojda') return L(['{0} guests with their wish met', '{0} gäster som fått sin önskan'], n);
  if(m.t === 'stad') return L(['Hire {0} housekeepers', 'Anställ {0} städare'], n);
  if(m.t === 'anl') return L(['Build the {0}', 'Bygg {0}'], gemen(L(ANL[m.id].namn)));
  if(m.t === 'niva') return n === 1 ? L(['A {0} room', 'Ett rum i {0}'], L(NIVA[m.n].namn)) : L(['{0} rooms at {1}', '{0} rum i {1}'], n, L(NIVA[m.n].namn));
  return '';
}
const malIkon = (m) => ({ rum: 'sang', gaster: 'buss', nojda: 'hjarta', stad: 'kvast', anl: ANL[m.id]?.ikon, niva: m.n >= 4 ? 'lyx' : 'sang' })[m.t] || 'stjarna';
const malKlart = (m) => { const [v, n] = malVarde(m); return v >= n; };
const aktuellaMal = () => regler(S.v).mal[Math.min(5, S.stj)] || [];
const betyg = () => { const m = aktuellaMal(); if(S.stj >= 5 && m.every(malKlart)) return 5; return Math.min(4.9, S.stj + 0.9 * m.filter(malKlart).length / Math.max(1, m.length)); };
function rakna(m){ S.mynt += m; T.idag += m; S.passNu += m; T.intaktMin.push([NU(), turbo() ? m / 2 : m]); }

// ================= ritning: storlek, typsnitt och grundfunktioner =================
let W = 390, H = 844, DPR = 2, ST = 47, SB = 34, WB = 195, OX = 0, VY0 = 100, VY1 = 700, GY = 650, NAVY = 760, MALY = 720;
const saDiv = document.createElement('div');
saDiv.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);pointer-events:none;visibility:hidden';
document.body.appendChild(saDiv);
function storlek(){
  W = window.innerWidth; H = window.innerHeight; DPR = Math.max(1, Math.min(3, Math.round(window.devicePixelRatio || 1)));
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const cs = getComputedStyle(saDiv); ST = Math.max(parseFloat(cs.paddingTop) || 0, Q.has('notch') ? 47 : 0) | 0; SB = Math.max(parseFloat(cs.paddingBottom) || 0, Q.has('notch') ? 34 : 0) | 0;
  WB = Math.ceil(W / 2); OX = Math.max(0, Math.floor((WB - 195) / 2));
  VY0 = jamn(ST + 6 + 46);
  NAVY = jamn(H - SB - 8 - 52); MALY = NAVY - 36; VY1 = MALY - 4; GY = VY1 - 32;
}
const jamn = (v) => Math.round(v / 2) * 2;
function rit(c, x, y, a = 1){ if(!c) return; if(a < 1){ g.globalAlpha = a; } g.drawImage(c, jamn(x), jamn(y), c.width * 2, c.height * 2); if(a < 1) g.globalAlpha = 1; }
const sx = (xb) => (OX + xb) * 2, sy = (yb) => GY + (yb + T.cam) * 2;
let FONT = '"Pix", ui-rounded, system-ui, sans-serif';
function txt(s, x, y, o = {}){
  const size = o.size || 14; g.font = `${o.bold ? 700 : 400} ${size}px ${FONT}`; g.textAlign = o.align || 'left'; g.textBaseline = 'middle';
  s = String(s);
  if(o.max){ while(s.length > 2 && g.measureText(s).width > o.max) s = s.slice(0, -2) + '…'; }
  if(o.kant){ g.fillStyle = o.kant; for(const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) g.fillText(s, Math.round(x + dx), Math.round(y + dy)); }
  g.fillStyle = o.farg || '#52301e'; g.fillText(s, Math.round(x), Math.round(y));
  return g.measureText(s).width;
}
// radbrytning: returnerar höjden
function txtBryt(s, x, y, max, o = {}){
  const size = o.size || 13, rad = o.rad || size + 4; g.font = `${o.bold ? 700 : 400} ${size}px ${FONT}`;
  const ord = String(s).split(' '); let r = '', yy = y; const rader = [];
  for(const w of ord){ const t = r ? r + ' ' + w : w; if(g.measureText(t).width > max && r){ rader.push(r); r = w; } else r = t; }
  if(r) rader.push(r);
  for(const rr of rader){ txt(rr, x, yy, o); yy += rad; }
  return rader.length * rad;
}
function antalRader(s, max, size){ g.font = `400 ${size}px ${FONT}`; let r = '', n = 0; for(const w of String(s).split(' ')){ const t = r ? r + ' ' + w : w; if(g.measureText(t).width > max && r){ n++; r = w; } else r = t; } return n + (r ? 1 : 0); }
// namn mitt i en mening: gemener, utom på tyska där substantiv har stor bokstav
const gemen = (s) => LANG === 'de' ? s : s.toLowerCase();
const textBredd = (s, size = 14, bold) => { g.font = `${bold ? 700 : 400} ${size}px ${FONT}`; return g.measureText(String(s)).width; };

// ================= tryckytor =================
let KN = [];
function yta(x, y, w, h, fn, id){ KN.push({ x, y, w, h, fn, id }); }
// knapp med läpp; w,h i CSS-px (jämna). Returnerar ytan.
function knapp(x, y, w, h, text, fn, o = {}){
  const id = o.id || text; const nere = T.tryck && T.tryck.id === id && T.tryck.inne;
  const farg = o.av ? 'gra' : (o.farg || 'gron');
  rit(G.knapp(w >> 1, h >> 1, farg, nere), x, y);
  const dy = nere ? 4 : 0, cy = y + (h >> 1) - 2 + dy;
  let tx = x + (w >> 1);
  if(o.ikon){ const iw = 32, tw = text ? textBredd(text, o.size || 15, true) : 0, tot = iw + (text ? 4 + tw : 0); const ix = x + (w - tot) / 2; rit(G.ikon(o.ikon), ix, cy - 16); tx = ix + iw + 4 + tw / 2; }
  if(text) txt(text, tx, cy, { size: o.size || 15, bold: true, align: 'center', farg: o.av ? '#645e58' : (farg === 'gul' || farg === 'gra' ? '#52301e' : '#fff8ec'), kant: farg === 'gul' || farg === 'gra' || o.av ? null : 'rgba(42,28,30,.55)', max: w - 8 });
  // tryckytan är minst 44 punkter, även när knappen ser mindre ut
  const py = Math.max(0, Math.ceil((44 - h) / 2)), px = Math.max(0, Math.ceil((44 - w) / 2));
  if(!o.av || o.alltid) yta(x - px, y - py, w + px * 2, h + py * 2, fn, id); else yta(x - px, y - py, w + px * 2, h + py * 2, () => { ljud('oj'); if(o.varfor) visaToast(o.varfor); }, id);
  return { x, y, w, h };
}
function visaToast(text, ikon){ T.toast = { text, t: T.t, ikon }; }
function flyt(xb, yb, text, farg = '#fff0a0', ikon = 'mynt'){ T.flyt.push({ x: xb, y: yb, text, farg, ikon, t: T.t }); }
function konfetti(n = 60){ for(let i = 0; i < n; i++) T.konf.push({ x: W / 2 + (Math.random() - 0.5) * 120, y: H * 0.35, vx: (Math.random() - 0.5) * 320, vy: -Math.random() * 380 - 120, i, t: T.t }); }

// ================= gästerna =================
const TRAPPX = GEO.TRAPP + 7;
const rumMitt = (id) => { const r = rutaFor(id); return GEO.SLOT[r.p] + 26; };
function valjTyp(){
  const m = Object.entries(TYPER).filter(([, t]) => S.stj >= t.stj);
  const vikt = m.map(([, t], i) => 1 + i * 1.5); let r = Math.random() * vikt.reduce((a, b) => a + b, 0);
  for(let i = 0; i < m.length; i++){ r -= vikt[i]; if(r <= 0) return m[i][0]; } return m[m.length - 1][0];
}
function valjOnskan(vip){
  if(!vip && Math.random() > 0.38) return null;
  const m = Object.entries(ONSKAN).filter(([, o]) => S.stj >= o.stj).map(([k]) => k);
  return vip ? (Math.random() < 0.5 ? 'hav' : 'fint') : m[(Math.random() * m.length) | 0];
}
function nyGast(x, vip){
  const typ = vip ? 'film' : valjTyp();
  const gs = { id: nid++, typ, vip: !!vip, onskan: valjOnskan(vip), look: FIG.gast(typ, vip), x, y: 0, mal: [], lage: 'tillko', dir: 2, fart: 22, vaska: (Math.random() * 5) | 0, t0: T.t };
  T.gaster.push(gs); return gs;
}
const koX = (i) => GEO.KO0 + i * GEO.KOSTEG;
function stallIKo(gs){
  if(T.ko.length >= KO_MAX){ gs.lage = 'ledsen'; gs.mal = [[WB + 30 - OX, 0]]; gs.ikon = 'ledsen'; T.missade++; return false; }
  T.ko.push(gs.id); gs.lage = 'ko'; gs.mal = [[koX(T.ko.length - 1), 0]]; return true;
}
function ordnaKo(){ T.ko.forEach((id, i) => { const gs = T.gaster.find(x => x.id === id); if(gs) gs.mal = [[koX(i), 0]]; }); }
function onskanUppfylld(gs, id){
  const o = gs.onskan; if(!o) return false;
  if(o === 'hav') return rutaFor(id).p === 2;
  if(o === 'fint') return (S.rum[id]?.niva || 1) >= 3;
  if(o === 'mat') return anlKlar('restaurang');
  if(o === 'pool') return anlKlar('pool');
  if(o === 'spa') return anlKlar('spa');
  return false;
}
function valjRum(gs){
  const lediga = agda().filter(id => rumLage(id).lage === 'ledig');
  if(!lediga.length) return null;
  lediga.sort((a, b) => (onskanUppfylld(gs, b) * 100 + S.rum[b].niva * 10 - ordning(b) * 0.1) - (onskanUppfylld(gs, a) * 100 + S.rum[a].niva * 10 - ordning(a) * 0.1));
  return lediga[0];
}
// checkar in första gästen i kön. av: 'du' | 'rec' | 'bo'
function checkaIn(av = 'du'){
  if(!T.ko.length){ if(av === 'du'){ visaToast(L(['No guests in the queue. The next bus is on its way.', 'Ingen gäst i kön. Nästa buss är på väg.']), 'buss'); ljud('klick'); } return false; }
  const gs = T.gaster.find(x => x.id === T.ko[0]); if(!gs) { T.ko.shift(); return false; }
  if(Math.abs(gs.x - koX(0)) > 3){ return false; }
  const id = valjRum(gs);
  if(!id){ if(av === 'du'){ const smuts = agda().some(r => rumLage(r).lage === 'smutsig'); visaToast(smuts ? L(['All rooms are taken. Tap a messy room to clean it!', 'Alla rum är upptagna. Tryck på ett stökigt rum för att städa!']) : L(['All rooms are taken. Build more rooms!', 'Alla rum är upptagna. Bygg fler rum!']), 'sang'); ljud('oj'); } return false; }
  T.ko.shift(); ordnaKo();
  const r = rutaFor(id); rumLage(id).lage = 'bokad'; rumLage(id).gast = gs.id;
  gs.rum = id; gs.lage = 'tillrum'; gs.uppfylld = onskanUppfylld(gs, id);
  gs.mal = [[TRAPPX, 0], [TRAPPX, G.vaningBotten(r.k)], [rumMitt(id), G.vaningBotten(r.k)]];
  gs.fart = harBo() ? 34 : 22;
  ljud('pling');
  if(!S.forsta.incheck){ S.forsta.incheck = 1; PF.h('forsta_incheckning'); }
  if(gs.uppfylld){ flyt(gs.x, -30, '', '#ff9a84', 'hjarta'); ljud('hjarta'); }
  S.gaster++; if(!S.gIdag || S.gIdag.d !== dagNyckel()) S.gIdag = { d: dagNyckel(), n: 0 }; S.gIdag.n++;
  if(S.guide.steg === 1 && !S.guide.klar) guideNasta();
  return true;
}
function betalning(gs, id){
  let p = rumBas(id) * TYPER[gs.typ].mult * (1 + bonus());
  if(gs.uppfylld) p *= 1.5;
  if(gs.vip) p *= gs.uppfylld ? 5 : 3;
  if(S.ager.guldnyckel || S.ager.femstjarne) p *= 2;
  if(turbo()) p *= 2;
  if(harBo()) p *= 1.1;
  return Math.max(1, Math.round(p));
}
function checkaUt(id){
  const rl = rumLage(id), gs = T.gaster.find(x => x.id === rl.gast); const r = rutaFor(id);
  rl.lage = 'smutsig'; rl.gast = null; rl.t0 = T.t;
  if(!gs) return;
  const p = betalning(gs, id); rakna(p);
  flyt(rumMitt(id) - 6, G.vaningBotten(r.k) - 30, '+' + fmt(p));
  ljud(p > 200 ? 'kassa' : 'mynt');
  if(gs.uppfylld){ S.nojda++; }
  if(gs.vip && gs.uppfylld){ S.dia += 10; flyt(rumMitt(id) + 6, G.vaningBotten(r.k) - 44, '+10', '#a8e4f0', 'diamant'); S.vipKlar++; }
  if(!S.forsta.betalt){ S.forsta.betalt = 1; PF.h('forsta_vinst'); }
  gs.lage = 'ut'; gs.x = rumMitt(id); gs.y = G.vaningBotten(r.k); gs.fart = harBo() ? 34 : 22;
  gs.mal = [[TRAPPX, gs.y], [TRAPPX, 0], [GEO.DORR + 4, 0], [WB + 40 - OX, 0]];
  if(S.guide.steg === 2 && !S.guide.klar) guideNasta();
}
function stada(id, av){
  const rl = rumLage(id); if(rl.lage !== 'smutsig') return false;
  rl.lage = 'stadas'; rl.av = av; rl.t0 = T.t; rl.dur = av === 'du' ? 1.4 : 5 / (1 + 0.35 * S.pers.stadfart);
  if(av === 'du') ljud('stad');
  if(!S.forsta.stad){ S.forsta.stad = 1; PF.h('forsta_stadning'); }
  if(S.guide.steg === 3 && !S.guide.klar) guideNasta();
  return true;
}

// ================= uppdatering (varje bildruta) =================
function uppdatera(dt){
  T.t += dt; window.balans8?.tick(dt);
  // bussen
  const B = T.buss;
  if(B.lage === 'borta'){ T.nastaBuss -= dt; if(T.nastaBuss <= 0 && (!S.guide.klar ? T.ko.length + T.gaster.filter(x => x.lage === 'tillko').length < 3 : true)){ B.lage = 'kommer'; B.x = WB - OX + 10; ljud('buss'); } }
  else if(B.lage === 'kommer'){ B.x -= 70 * dt; if(B.x <= 150){ B.x = 150; B.lage = 'star'; B.t = T.t;
      const nyGuide = !S.guide.klar && !S.forsta.buss;
      let n = nyGuide ? 3 : 1 + ((Math.random() * (1.6 + S.stj * 0.45)) | 0);
      const vip = S.guide.klar && S.vip.dag !== dagNyckel();
      if(vip){ S.vip.dag = dagNyckel(); }
      for(let i = 0; i < n; i++){ const gs = nyGast(158 + i * 6, vip && i === 0); gs.vantar = i * 0.45; }
      if(vip) visaToast(L(['Today\'s VIP guest has arrived! Give them what they wish for.', 'Dagens VIP-gäst har kommit! Ge hen det hen önskar.']), 'krona');
      S.forsta.buss = 1; } }
  else if(B.lage === 'star'){ if(T.t - B.t > 2.2){ B.lage = 'aker'; } }
  else if(B.lage === 'aker'){ B.x += 80 * dt; if(B.x > WB - OX + 70){ B.lage = 'borta'; T.nastaBuss = Math.max(5, 12 - S.stj * 1.2) * (S.guide.klar ? 1 : 0.6); } }
  // gästerna går
  for(const gs of T.gaster){
    if(gs.vantar > 0){ gs.vantar -= dt; continue; }
    if(gs.lage === 'tillko'){ stallIKo(gs); }
    if(gs.lage === 'irum') continue;
    const m = gs.mal[0]; if(!m){ gs.gar = false; continue; }
    const dx = m[0] - gs.x, dy = m[1] - gs.y, d = Math.hypot(dx, dy), steg = gs.fart * dt;
    gs.gar = true;
    if(Math.abs(dy) > 0.5){ gs.dir = dy < 0 ? 1 : 0; } else if(Math.abs(dx) > 0.5) gs.dir = dx < 0 ? 2 : 3;
    if(d <= steg){ gs.x = m[0]; gs.y = m[1]; gs.mal.shift();
      if(!gs.mal.length){ gs.gar = false;
        if(gs.lage === 'tillrum'){ gs.lage = 'irum'; const rl = rumLage(gs.rum); rl.lage = 'upptagen'; rl.t0 = T.t; rl.dur = (!S.guide.klar && S.gaster <= 1) ? 4 : VISTELSE; ljud('dorr'); }
        else if(gs.lage === 'ko'){ gs.dir = 2; }
        else if(gs.lage === 'ut' || gs.lage === 'ledsen'){ gs.bort = true; } } }
    else { gs.x += dx / d * steg; gs.y += dy / d * steg; }
  }
  T.gaster = T.gaster.filter(x => !x.bort);
  // rummen
  for(const id of agda()){
    const rl = rumLage(id);
    if(rl.lage === 'upptagen' && T.t - rl.t0 >= rl.dur) checkaUt(id);
    if(rl.lage === 'stadas' && T.t - rl.t0 >= rl.dur){ rl.lage = 'ledig'; rl.av = null; if(rl.vem) rl.vem = null; }
  }
  // städarna tar de stökiga rummen (äldst först)
  const iArbete = agda().filter(id => rumLage(id).lage === 'stadas' && rumLage(id).av === 'stadare').length;
  if(S.pers.stad > iArbete){ const sm = agda().filter(id => rumLage(id).lage === 'smutsig').sort((a, b) => rumLage(a).t0 - rumLage(b).t0); for(let i = 0; i < Math.min(sm.length, S.pers.stad - iArbete); i++) stada(sm[i], 'stadare'); }
  // receptionisten och Bo checkar in
  if(S.pers.rec > 0){ T.recT += dt; if(T.recT >= REC_TAKT[S.pers.rec]){ if(checkaIn('rec')) T.recT = 0; else T.recT = REC_TAKT[S.pers.rec] * 0.7; } }
  if(harBo()){ T.boT += dt; if(T.boT >= 3){ if(checkaIn('bo')) T.boT = 0; else T.boT = 2; } }
  // chefsassistenten Vera uppgraderar själv
  if(S.ager.femstjarne && S.guide.klar){ T.assT += dt; if(T.assT > 20){ T.assT = 0; const b = agda().filter(id => S.rum[id].niva < 4).sort((a, b) => uppgPris(a) - uppgPris(b))[0]; if(b && S.mynt >= uppgPris(b) * 2){ S.mynt -= uppgPris(b); S.rum[b].niva++; visaToast(L(['Vera upgraded room {0}.', 'Vera uppgraderade rum {0}.'], b), 'personal'); } } }
  // byggen som blir klara
  for(const id in S.anl){ const a = S.anl[id]; if(!a.klar && NU() >= a.slut){ a.klar = true; oppnadAnl(id); } else if(a.utb && NU() >= a.utb.slut){ utbKlar(id); oppnadAnl(id, true); } }
  // intäkt per minut (för tiden borta)
  const nu = NU(); T.intaktMin = T.intaktMin.filter(([t]) => nu - t < 300000);
  if(nu - T.lastTakt > 30000){ T.lastTakt = nu; const sum = T.intaktMin.reduce((a, [, m]) => a + m, 0), min = Math.min(5, (nu - (T.startTid || nu)) / 60000); if(min > 0.5) S.takt = Math.round(S.takt * 0.6 + (sum / Math.max(1, min)) * 0.4); }
  // stjärnan
  if(S.guide.klar && !T.modal && aktuellaMal().length && aktuellaMal().every(malKlart) && !(S.stj >= 5 && S.femKlar)) nyStjarna();
  // flytande texter och konfetti
  T.flyt = T.flyt.filter(f => T.t - f.t < 1.4);
  for(const k of T.konf){ k.vy += 600 * dt; k.x += k.vx * dt; k.y += k.vy * dt; }
  T.konf = T.konf.filter(k => k.y < H + 20);
  if(T.toast && T.t - T.toast.t > 3) T.toast = null;
  // erbjudanden
  kollaErbjudanden();
  sparT += dt; if(sparT > 5){ sparT = 0; spara(); }
}
function utbKlar(id){ const a = S.anl[id]; a.niva = (a.niva || 1) + 1; delete a.utb; }
function oppnadAnl(id, utb){
  ljud('fanfar'); konfetti(50);
  T.modal = 'belon'; T.mdata = { ikon: ANL[id].ikon, titel: utb ? L(['{0}: size {1}', '{0}: storlek {1}'], L(ANL[id].namn), anlNiva(id)) : L(['{0} is open!', '{0} har öppnat!'], L(ANL[id].namn)), text: L(['All guests now pay {0}% more.', 'Alla gäster betalar nu {0} % mer.'], Math.round((utb ? UTB_BONUS : ANL[id].bonus) * 100)) };
  PF.gladtOgonblick('anlaggning', speldagar());
  spara();
}
function nyStjarna(){
  if(S.stj >= 5){ S.femKlar = true; T.modal = 'belon'; T.mdata = { ikon: 'kronor', titel: L(['A five-star hotel!', 'Ett femstjärnigt hotell!']), text: L(['The hotel guide gives {0} its highest rating. New hotels by the mountains, in the desert and on the ice are coming in an update.', 'Hotellguiden ger {0} sitt högsta betyg. Nya hotell i fjällen, i öknen och på isen kommer i en uppdatering.'], HOTELL()) };
    ljud('fanfar'); konfetti(120); PF.h('fem_stjarnor'); PF.gladtOgonblick('femstjarnor', speldagar()); spara(); return; }
  S.stj++; ljud('fanfar'); konfetti(100);
  const nyTyp = Object.values(TYPER).find(t => t.stj === S.stj), nyAnl = Object.values(ANL).find(a => a.stj === S.stj);
  T.modal = 'stjarna'; T.mdata = { nyTyp, nyAnl, vaning: VANING_STJ.indexOf(S.stj) };
  PF.h('stjarna_' + S.stj); window.balans8?.niva(S.stj);
  PF.gladtOgonblick('stjarna', speldagar());
  S.dia += 10;
  spara();
}

// ================= köp i spelet (mynt och diamanter) =================
function kopRum(id){
  const p = rumPris(); if(S.mynt < p){ ingaMynt(); return; }
  S.mynt -= p; S.rum[id] = { niva: 1 }; ljud('bygg'); konfetti(30);
  const r = rutaFor(id); flyt(rumMitt(id) - 6, G.vaningBotten(r.k) - 30, L(['New room!', 'Nytt rum!']), '#fff8ec', 'sang');
  if(!S.forsta.rum){ S.forsta.rum = 1; PF.h('forsta_rum'); }
  if(S.guide.steg === 5 && !S.guide.klar){ guideNasta(); T.modal = null; }
  spara();
}
function uppgradera(id){
  const p = uppgPris(id); if(!p) return; if(S.mynt < p){ ingaMynt(); return; }
  S.mynt -= p; S.rum[id].niva++; ljud('bygg');
  const r = rutaFor(id); flyt(rumMitt(id) - 6, G.vaningBotten(r.k) - 30, L(NIVA[S.rum[id].niva].namn), '#fff8ec', 'sang');
  if(S.rum[id].niva === 4 && !S.erbj.lyx && !T.erbjVisat && (S.erbj.valkomst || S.ager.valkomst) && !S.ager.lyxsvit && !S.ager.femstjarne){ S.erbj.lyx = NU(); setTimeout(() => { if(!T.modal && !T.erbjVisat) visaErbj('lyxsvit'); }, 900); }
  spara();
}
function kopDetalj(id){
  const p = detPris(id); if(!p) return; if(S.mynt < p){ ingaMynt(); return; }
  S.mynt -= p; S.rum[id].plus = detaljer(id) + 1; ljud('bygg');
  const r = rutaFor(id); flyt(rumMitt(id) - 6, G.vaningBotten(r.k) - 30, `+${Math.round(DETALJ_PLUS * 100)} %`, '#fff8ec', 'sang'); spara();
}
function byggAnl(id){
  const a = ANL[id], utb = nastaUtb(id), pris = utb ? utb.pris : anlPris(id), min = ANL_MIN[id][anlNiva(id)];
  if(S.anl[id] && !utb || utb && S.stj < utb.stj) return;
  if(S.mynt < pris){ ingaMynt(); return; }
  const tid = { start: NU(), slut: NU() + min * 60000 };
  S.mynt -= pris; if(utb) S.anl[id].utb = tid; else S.anl[id] = { ...tid, klar: false }; ljud('bygg');
  visaToast(L(['Building the {0}: ready in {1}.', 'Bygger {0}: klart om {1}.'], gemen(L(a.namn)), tidText(min * 60)), a.ikon); spara();
}
const pagar = (id) => { const a = S.anl[id]; return !a ? null : !a.klar ? a : a.utb || null; };   // bygget eller utbyggnaden som pågår
const byggTid = (id) => { const b = pagar(id); return b ? Math.max(1, (b.slut - (b.start || b.slut - 60000)) / 1000) : 1; };
const diaPris = (id) => { const b = pagar(id); return b && S.hoppat ? hoppPris((b.slut - NU()) / 1000) : 0; };   // första gången är gratis
const diaText = (id) => S.hoppat ? String(diaPris(id)) : L(['Free', 'Gratis']);
function byggKlart(id){
  const b = pagar(id); if(!b) return;
  const p = diaPris(id); if(S.dia < p){ window.balans8?.valutaSlut(); visaErbj('diamantpase'); return; }
  S.dia -= p; b.slut = NU(); S.hoppat = 1; PF.h('dia_bygg', { plats: id });
}
function anstall(k){
  const P = PERS[k], n = S.pers[k]; if(n >= P.max) return; const p = persPris(k); if(S.mynt < p){ ingaMynt(); return; }
  S.mynt -= p; S.pers[k]++; ljud('kop'); flyt(40, -30, L(P.namn), '#fff8ec', P.ikon); spara();
}
function ingaMynt(){ ljud('oj'); visaToast(L(['Not enough coins yet. Check in more guests!', 'Inte tillräckligt med mynt än. Checka in fler gäster!']), 'mynt'); }

// ================= köp i App Store =================
function ge(k){
  if(k === 'valkomst'){ S.mynt += 5000; S.dia += 50; S.ager.valkomst = true; }
  else if(k === 'diamantpase'){ S.dia += 150; }
  else if(k === 'guldnyckel'){ S.ager.guldnyckel = true; }
  else if(k === 'lyxsvit'){ S.ager.lyxsvit = true; }
  else if(k === 'femstjarne'){ S.ager.femstjarne = true; S.ager.guldnyckel = true; S.ager.lyxsvit = true; S.dia += 1000; }
  else if(k === 'dricks'){ S.mynt += 2000; S.dia += 20; }
  else if(k === 'diamantkista'){ S.dia += 2500; }
  else return false;
  spara(); return true;
}
PF.kopKopplingar({ ge, harTx: (t) => (S.tx || []).includes(t), sparaTx: (t) => { S.tx = (S.tx || []).slice(-60); S.tx.push(t); spara(); }, agt: (k) => !!S.ager[k] });
async function kopIAP(k, plats){
  const r = await PF.kop(k, plats);
  if(r === 'ok'){ ljud('kop'); konfetti(70); T.modal = 'belon'; T.mdata = { ikon: IAP_IKON[k], titel: L(PF.PRODUKTER[k].namn), text: L(['Thank you! It is yours now.', 'Tack! Nu är det ditt.']) }; }
  else if(r === 'web') visaToast(L(['Purchases work in the app on your iPhone.', 'Köpen fungerar i appen på din iPhone.']), 'butik');
  else if(r === 'vantar') visaToast(L(['The purchase is waiting for approval.', 'Köpet väntar på godkännande.']), 'klocka');
  else if(r === 'fel') visaToast(L(['The purchase did not go through. Try again in a moment.', 'Köpet gick inte igenom. Försök igen om en stund.']), 'info');
  else if(r === 'agt') visaToast(L(['You already own it.', 'Du har den redan.']), 'bock');
}
const IAP_IKON = { valkomst: 'vaska', diamantpase: 'pase', guldnyckel: 'nyckel', lyxsvit: 'lyx', femstjarne: 'kronor', dricks: 'mynt', diamantkista: 'kista' };

// erbjudanden: Välkomstväskan först (session 3, två stjärnor), sedan Guldnyckeln (kassan stod full) och Lyxsviten. Högst ett per pass.
function visaErbj(k){ T.erbjVisat = true; T.modal = 'erbj'; T.mdata = { k }; PF.h('erbjudande_visat', { plats: k }); }
function kollaErbjudanden(){
  if(T.modal || T.erbjVisat || !S.guide.klar) return;
  if(!S.ager.valkomst && !S.erbj.valkomst && S.stj >= 2 && S.sessioner >= 3 && T.ko.length >= 4){ S.erbj.valkomst = NU(); visaErbj('valkomst'); }
}

// ================= guiden (spelaren gör för att komma framåt) =================
// steg: 0 välkommen (Nästa) · 1 tryck på receptionen · 2 vänta på betalningen · 3 tryck på det stökiga rummet ·
//       4 tryck på Bygg · 5 köp ett rum · 6 målet (Nästa) → klar
function guideNasta(){
  S.guide.steg++;
  if(S.guide.steg === 5 && S.mynt < rumPris()) S.mynt = rumPris();
  if(S.guide.steg >= 7) guideKlar();
  spara();
}
function guideKlar(){
  S.guide.klar = true; S.guide.steg = 7; PF.h('intro_klar'); spara();
  if(T.modal === 'bygg') T.modal = null;
  setTimeout(() => { if(PF.kanFraga() && !S.notisFragad){ S.notisFragad = true; T.modal = 'notis'; } }, 1500);
}
function guideHoppa(){ guideKlar(); T.modal = null; }
function guideRuta(){
  // var guiden pekar (CSS-px) och texten
  const st = S.guide.steg;
  if(st === 0) return { text: L(['Welcome to {0}! Aunt Ingrid has left you her little seaside inn. Let us make it a five-star hotel.', 'Välkommen till {0}! Moster Ingrid har lämnat sitt lilla strandpensionat till dig. Nu gör vi det till ett femstjärnigt hotell.'], HOTELL()), nasta: true };
  if(st === 1){ if(!T.ko.length || Math.abs((T.gaster.find(x => x.id === T.ko[0])?.x || 0) - koX(0)) > 3) return { text: L(['Here comes the bus with your first guests...', 'Här kommer bussen med dina första gäster …']), vanta: true };
    return { r: diskRuta(), text: L(['Tap the reception to check in the guest.', 'Tryck på receptionen för att checka in gästen.']) }; }
  if(st === 2) return { text: L(['The guest goes to the room and pays when checking out. Wait a moment...', 'Gästen går till rummet och betalar när hen checkar ut. Vänta en stund …']), vanta: true };
  if(st === 3){ const id = agda().find(i => rumLage(i).lage === 'smutsig'); if(!id) return { text: '', vanta: true }; return { r: rumRuta(id), text: L(['The room is messy. Tap it to clean it.', 'Rummet är stökigt. Tryck på det för att städa.']) }; }
  if(st === 4) return { r: navRuta(0), text: L(['More rooms, more guests. Tap Build.', 'Fler rum, fler gäster. Tryck på Bygg.']) };
  if(st === 5) return { r: T.guideKopRuta || null, text: L(['Buy a new room. The first one is on the house!', 'Köp ett nytt rum. Det första bjuder huset på!']) };
  if(st === 6) return { r: { x: 8, y: MALY, w: W - 16, h: 32 }, text: L(['Your goal is always shown here. Meet the goals to get the next star and a new floor!', 'Målet syns alltid här. Klara målen så får du nästa stjärna och en ny våning!']), nasta: true };
  return null;
}
const diskRuta = () => ({ x: sx(26), y: sy(-36), w: (GEO.KO0 + 3 - 26) * 2 + 40, h: 76 });
const rumRuta = (id) => { const r = rutaFor(id); return { x: sx(GEO.SLOT[r.p]), y: sy(G.vaningTopp(r.k) + GEO.BJALK), w: GEO.SB * 2, h: (GEO.VAN - GEO.BJALK) * 2 }; };
const navRuta = (i) => { const w = Math.floor((W - 16 - 16) / 3 / 2) * 2; return { x: 8 + i * (w + 8), y: NAVY, w, h: 52 }; };

// ================= tid borta, dagens gåva =================
// intäkterna i de tre senaste passen sätter taket för tiden borta
function nyttPass(){ if(S.passNu > 0) S.pass = [...S.pass.slice(-2), Math.round(S.passNu)]; S.passNu = 0; T.erbjVisat = false; }
// appen kommer fram igen utan omstart: samma sak som en ny start
document.addEventListener('visibilitychange', () => { if(!S) return; if(document.hidden){ spara(); return; }
  if(NU() - S.sist < 120e3) return; T.intaktMin = []; T.startTid = T.lastTakt = NU(); nyttPass(); tidBorta(); spara(); });
function tidBorta(){
  const borta = (NU() - (S.sist || NU())) / 1000;
  if(borta < 120 || !S.guide.klar) return;
  const tak = (S.ager.guldnyckel || S.ager.femstjarne ? 24 : 8) * 3600;
  const eff = (S.pers.rec > 0 || harBo() ? 1 : 0.25) * (S.pers.stad > 0 ? 1 : 0.35);
  // en timme borta ger BORTA_MIN minuters intäkter, och hela tiden högst BORTA_TAK gånger det bästa av de tre senaste passen
  const takt = Math.max(S.takt || 0, agda().length * 3) / 60 * (S.helBorta ? 1 : BORTA_MIN / 60);   // mynt per sekund
  const hogst = S.helBorta || !S.pass.length ? Infinity : Math.max(20, BORTA_TAK * Math.max(...S.pass));
  const fick = Math.floor(Math.min(hogst, takt * Math.min(borta, tak) * eff)), miste = Math.floor(Math.min(hogst, takt * borta * eff)) - fick;
  for(const id in S.anl){ const a = S.anl[id]; if(!a.klar && NU() >= a.slut) a.klar = true; else if(a.utb && NU() >= a.utb.slut) utbKlar(id); }
  if(fick < 5) return;
  S.mynt += fick;
  // Guldnyckeln visas högst en gång om dagen, och först när Välkomstväskan har visats
  const nyckel = miste > 0 && !S.ager.guldnyckel && !S.ager.femstjarne && !T.erbjVisat && !!(S.erbj.valkomst || S.ager.valkomst) && S.erbj.nyckelDag !== dagNyckel();
  if(nyckel){ S.erbj.nyckelDag = dagNyckel(); T.erbjVisat = true; }
  T.modal = 'valkommen'; T.mdata = { fick, miste, borta, tak, nyckel };
}
function dagensGava(){
  const idag = dagNyckel(); return S.dag.tagen !== idag;
}
const gavoBonus = () => Math.min(1, S.dag.index * 0.1);   // växer för varje hämtad gåva och går aldrig ner
function taGava(){
  const idag = dagNyckel(), igar = dagNyckel(NU() - 864e5);
  if(S.dag.tagen === idag) return;
  S.dag.svit = S.dag.tagen === igar ? S.dag.svit + 1 : 1;
  const kort = DAGKORT[S.dag.index % 7], f = Math.max(1, S.stj) * (1 + gavoBonus());
  const m = Math.round((kort.m || 0) * f), d = kort.d || 0;
  S.mynt += m; S.dia += d; S.dag.tagen = idag; S.dag.index++;
  ljud('gava'); konfetti(60);
  T.modal = 'belon'; T.mdata = { ikon: 'gava', titel: L(['Day {0}: gift collected!', 'Dag {0}: gåvan hämtad!'], ((S.dag.index - 1) % 7) + 1), text: [m ? '+' + fmt(m) + ' ' + L(['coins', 'mynt']) : '', d ? '+' + d + ' ' + L(['diamonds', 'diamanter']) : ''].filter(Boolean).join('  ·  ') };
  PF.h('dagens_gava', { plats: 'dag' + (((S.dag.index - 1) % 7) + 1) });
  spara();
}

// ================= ritning: scenen =================
function ritaScen(){
  const F = vaningar(), topp = G.vaningTopp(F), takH = GEO.TAK + GEO.SKYLT + (S.stj >= 5 ? GEO.TERR - 10 : 0);
  const innehall = 16 + (-topp) + takH + 70;
  const vyH = (VY1 - VY0) / 2;
  T.maxCam = Math.max(0, innehall - vyH - 16);
  T.cam = Math.max(0, Math.min(T.maxCam, T.cam));
  // himmel, hav och strand
  const hh = Math.max(innehall, Math.ceil((GY + 32) / 2) + 40);
  const him = G.himmel(WB, hh);
  g.fillStyle = '#5cb8d8'; g.fillRect(0, 0, W, H);
  rit(him, 0, sy(-(hh - 16)));
  // palm bakom poolen
  rit(G.palm(0), sx(158), sy(-46));
  if(WB > 200) rit(G.palm(1), sx(-30), sy(-46));
  // fasaden
  rit(G.fasad(-topp, F), sx(GEO.BX), sy(topp));
  // våningarna
  for(let k = 0; k <= F; k++) ritaVaning(k);
  // hissen: en korg per gäst på väg mellan våningarna, annars står den i lobbyn
  const iHiss = T.gaster.filter(harHiss);
  if(!iHiss.length) rit(G.hiss(), sx(TRAPPX) - 18, sy(-36));
  for(const gs of iHiss){ rit(G.hiss(), sx(TRAPPX) - 18, sy(gs.y - 36)); ritaGast(gs); }
  if(harBo()) FIG.rita(g, LOOK.bo, T.ko.length ? 'wave' : 'idle', T.ko.length ? 0 : 3, Math.floor(T.t * 6), sx(18), sy(0));
  // taket (eller takterrassen) och skylten
  const blink = Math.floor(T.t * 2) % 2;
  // blomlådorna, lyktan och dörren på gaveln
  for(let k = 1; k <= F; k++) rit(G.blomlada(k), sx(GEO.BX + GEO.BB), sy(G.vaningBotten(k) - 18));
  rit(G.dorr(), sx(GEO.IN1 - 2), sy(-41));
  if(S.stj >= 5){
    const ty = topp - GEO.TERR;
    rit(G.terrass(blink, anlKlar('takterrass')), sx(GEO.BX + 2), sy(ty));
    if(!anlKlar('takterrass')) ritaRutaLas('takterrass', sx(GEO.BX + 30), sy(ty) + 24, 180, 44);
    rit(G.tak(SKYLTNAMN(), blink), sx(GEO.BX - 4), sy(ty - GEO.TAK - GEO.SKYLT + 10));
  } else rit(G.tak(SKYLTNAMN(), blink), sx(GEO.BX - 4), sy(topp - GEO.TAK - GEO.SKYLT + 3));
  // gästerna på marken (utanför och i lobbyn efter disken)
  for(const gs of T.gaster) if(gs.y === 0 && !harHiss(gs) && gs.lage !== 'irum' && !(gs.vantar > 0)) ritaGast(gs);
  // bussen och hållplatsen
  rit(G.hallplats(), sx(181), sy(-32));
  if(T.buss.lage !== 'borta') rit(G.buss(Math.floor(T.t * 6) % 2), sx(T.buss.x), sy(-14));
  // flytande texter
  for(const f of T.flyt){ const a = Math.min(1, (1.4 - (T.t - f.t)) * 2), y = sy(f.y) - (T.t - f.t) * 40; g.globalAlpha = Math.max(0, a);
    let x = sx(f.x); if(f.ikon){ rit(G.ikon(f.ikon), x - 16, y - 16); x += 18; }
    if(f.text) txt(f.text, x, y, { size: 16, bold: true, farg: f.farg, kant: '#2a1c1e' }); g.globalAlpha = 1; }
}
function ritaVaning(k){
  const top = G.vaningTopp(k) + GEO.BJALK, bot = G.vaningBotten(k);
  rit(G.trapphus(k), sx(GEO.TRAPP), sy(top));
  if(k === 0){
    const jul = new Date().getMonth() === 11;
    rit(G.lobbyVagg(jul), sx(GEO.TRAPP + GEO.TRAPPB + 2), sy(top));
    rit(G.vaxt(0), sx(20), sy(-23));
    rit(G.soffa(), sx(125), sy(-15));
    if(jul) rit(G.julgran(), sx(104), sy(-33));
    // receptionisten bakom disken
    if(S.pers.rec > 0) FIG.rita(g, LOOK.rec, 'idle', 0, Math.floor(T.t * 4), sx(46), sy(-4));
    else FIG.rita(g, LOOK.du, 'idle', 0, Math.floor(T.t * 4), sx(46), sy(-4));
    rit(G.disk(), sx(29), sy(-23));
    // klockan glittrar när någon väntar
    if(T.ko.length && Math.floor(T.t * 3) % 2 && !S.pers.rec) rit(G.onske('klocka'), sx(50), sy(-44));
    // städare som väntar
    const lediga = S.pers.stad - agda().filter(id => rumLage(id).lage === 'stadas' && rumLage(id).av === 'stadare').length;
    for(let i = 0; i < Math.min(2, lediga); i++){ FIG.rita(g, i ? LOOK.stad2 : LOOK.stad, 'idle', 0, Math.floor(T.t * 4) + i * 3, sx(131 + i * 14), sy(0)); }
    for(const gs of T.gaster) if(gs.lage !== 'irum' && !harHiss(gs) && gs.y < 0 && gs.y > -GEO.LOBBY) ritaGast(gs);
    return;
  }
  for(const r of RUTOR.filter(x => x.k === k)){
    const x = GEO.SLOT[r.p];
    if(r.anl) ritaAnl(r.anl, x, top, bot);
    else if(S.rum[r.id]) ritaRum(r.id, x, top, bot);
    else ritaTomtRum(r.id, x, top);
  }
  // gästerna på väg i den här våningen (inklusive trapphuset)
  for(const gs of T.gaster) if(gs.lage !== 'irum' && !harHiss(gs) && gs.y < 0 && gs.y >= top - 2 && gs.y <= bot) ritaGast(gs);
}
function ritaRum(id, x, top, bot){
  const rum = S.rum[id], n = rum.niva, tema = S.tema[id] || null, hav = rutaFor(id).p === 2, rl = rumLage(id);
  const v = (rutaFor(id).k + rutaFor(id).p) % 3;
  rit(G.rumVagg(n, tema, hav, v), sx(x), sy(top));
  const golv = bot - 1;
  const sangC = G.sang(n, tema, rl.lage === 'smutsig' || rl.lage === 'stadas' ? 1 : 0, v);
  const bx = x, by = golv - sangC.height + 1;
  rit(sangC, sx(bx), sy(by));
  if(rl.lage === 'upptagen'){
    const gs = T.gaster.find(q => q.id === rl.gast);
    if(gs){ FIG.rita(g, gs.look, 'sleep', 0, Math.floor(T.t), sx(bx + 5), sy(golv - 13)); rit(G.sang(n, tema, 2, v), sx(bx), sy(by)); }
    rit(G.ikon('zzz'), sx(bx + 14) + Math.sin(T.t * 2) * 4, sy(golv - 30) - (T.t * 6 % 8));
    // tid kvar
    G.matare(g, sx(x + 4), sy(top + 2), 18, 4, (T.t - rl.t0) / rl.dur, 'gul');
  }
  if(rl.lage === 'smutsig'){
    if(Math.floor(T.t * 2.5) % 2){ g.globalAlpha = 0.45; rit(G.sang(n, tema, 0, v), sx(bx), sy(by)); g.globalAlpha = 1; }
    const hopp = Math.abs(Math.sin(T.t * 4)) * 4;
    rit(G.ikon('pratbubbla'), sx(x + 24), sy(top + 4) - hopp); rit(G.ikon('kvast'), sx(x + 24), sy(top + 3) - hopp);
  }
  if(rl.lage === 'stadas'){
    if(rl.av === 'stadare'){ FIG.rita(g, LOOK.stad, 'pet', 3, Math.floor(T.t * 6), sx(x + 26), sy(golv)); rit(G.stadvagn(), sx(x + 30), sy(golv - 15)); }
    else { rit(G.ikon('kvast'), sx(bx + 10) + Math.sin(T.t * 20) * 6, sy(by - 6)); }
    G.matare(g, sx(x + 4), sy(top + 2), 18, 4, (T.t - rl.t0) / rl.dur, 'teal');
  }
  if(rl.lage === 'bokad'){ rit(G.ikon('nyckel'), sx(x + 24), sy(top + 4)); }
  // rumsnumret
  rit(G.skylt(id), sx(x + 26), sy(top));
  yta(sx(x), sy(top), GEO.SB * 2, (bot - top) * 2, () => tryckRum(id), 'rum' + id);
}
function ritaTomtRum(id, x, top){
  rit(G.tomRuta(), sx(x), sy(top));
  const p = rumPris(), kan = S.mynt >= p;
  const cx = sx(x + 21), cy = sy(top + 16);
  rit(G.ikon('plus'), cx - 16, cy - 22 + (kan ? Math.sin(T.t * 4) * 2 : 0));
  rit(G.ikon('mynt'), cx - 36, cy + 6);
  txt(fmt(p), cx + 2, cy + 22, { size: 14, bold: true, farg: kan ? '#fff8ec' : '#f0e4cc', kant: '#52301e' });
  yta(sx(x), sy(top), GEO.SB * 2, (GEO.VAN - GEO.BJALK) * 2, () => { T.modal = 'kopRum'; T.mdata = { id }; ljud('klick'); }, 'tom' + id);
}
function ritaRutaLas(id, x, y, w, h){
  const a = ANL[id], k = S.anl[id];
  if(k && !k.klar){ txt(tidText((k.slut - NU()) / 1000), x + w / 2, y + h / 2, { size: 14, bold: true, farg: '#fff8ec', kant: '#52301e', align: 'center' }); }
  else { rit(G.ikon(a.ikon), x + w / 2 - 50, y + h / 2 - 16); txt(fmt(anlPris(id)), x + w / 2 - 14, y + h / 2, { size: 14, bold: true, farg: '#fff8ec', kant: '#52301e' }); }
  yta(x, y, w, h, () => { T.modal = 'anl'; T.mdata = { id }; ljud('klick'); }, 'anlr' + id);
}
function ritaAnl(id, x, top, bot){
  const a = ANL[id], k = S.anl[id], fi = Math.floor(T.t * 2);
  const ruta = () => yta(sx(x), sy(top), GEO.SB * 2, (bot - top) * 2, () => { T.modal = 'anl'; T.mdata = { id }; ljud('klick'); }, 'anl' + id);
  if(k && k.klar){
    rit(id === 'restaurang' ? G.restaurang(fi) : id === 'pool' ? G.poolhall(fi) : G.spa(fi), sx(x), sy(top));
    if(id === 'restaurang') FIG.rita(g, LOOK.kock, 'idle', 0, Math.floor(T.t * 4), sx(x + 31), sy(bot - 4)); if(id === 'restaurang') rit(G.restDisk(fi), sx(x + 20), sy(bot - 20));
    if(k.utb) G.matare(g, sx(x + 4), sy(top + 2), 34, 4, 1 - (k.utb.slut - NU()) / 1000 / byggTid(id), 'gul');
    ruta(); return;
  }
  rit(G.tomRuta(), sx(x), sy(top));
  const cx = sx(x + 21), cy = sy(top + 18);
  if(k){ rit(G.plast(fi), sx(x), sy(top)); const kvar = (k.slut - NU()) / 1000; G.matare(g, sx(x + 4), sy(top + 26), 34, 5, 1 - kvar / byggTid(id), 'gul');
    txt(tidText(kvar), cx, sy(top + 20), { size: 13, bold: true, farg: '#fff8ec', kant: '#52301e', align: 'center' }); }
  else if(S.stj >= a.stj){ rit(G.ikon(a.ikon), cx - 16, cy - 26); rit(G.ikon('mynt'), cx - 36, cy + 2); txt(fmt(anlPris(id)), cx + 2, cy + 18, { size: 14, bold: true, farg: '#fff8ec', kant: '#52301e' }); }
  else { g.globalAlpha = 0.5; rit(G.ikon(a.ikon), cx - 16, cy - 26); g.globalAlpha = 1; rit(G.ikon('las'), cx - 40, cy + 2); txt(String(a.stj), cx - 5, cy + 20, { size: 15, bold: true, farg: '#fff0a0', kant: '#52301e' }); rit(G.ikon('stjarna'), cx + 9, cy + 2); }
  ruta();
}
const harHiss = (gs) => gs.gar && gs.dir < 2 && gs.lage !== 'irum' && !(gs.vantar > 0) && Math.abs(gs.x - TRAPPX) < 2;
function ritaGast(gs){
  const x = sx(gs.x), y = sy(gs.y), hiss = harHiss(gs);
  const anim = hiss ? 'idle' : gs.gar ? 'walk' : (gs.lage === 'ko' && gs.vip ? 'wave' : 'idle');
  const fi = Math.floor((T.t - gs.t0) * (anim === 'walk' ? 11 : 4));
  if(!hiss && (gs.lage === 'ko' || gs.lage === 'tillko' || gs.lage === 'tillrum')) rit(G.vaska(gs.vaska), x + (gs.dir === 2 ? 10 : -28), y - 20);
  FIG.rita(g, gs.look, anim, hiss ? 0 : gs.dir, fi, x, y);
  if(gs.vip){ rit(G.ikon('kronor'), x - 16, y - 82 + Math.sin(T.t * 3) * 2); }
  if(gs.lage === 'ko' && gs.onskan){ rit(G.onske(ONSKAN[gs.onskan].ikon), x - 4, y - 74); }
  if(gs.ikon) rit(G.ikon(gs.ikon), x - 16, y - 72);
}
const LOOK = FIG.PERSONAL;

// ================= ritning: HUD, mål och knappraden =================
function ritaHUD(){
  const y = ST + 6, h = 44;
  // bakgrund under notchen
  g.fillStyle = 'rgba(42,28,30,.0)';
  // betyget: en stjärna, talet och mätaren till nästa
  const sw = 84; rit(G.tra(sw >> 1, h >> 1), 8, y);
  rit(G.ikon('stjarna'), 10, y + 2);
  txt(betyg().toFixed(1), 44, y + 18, { size: 18, bold: true, farg: '#fff0a0' });
  G.matare(g, 12, y + 34, 34, 4, betyg() - Math.floor(betyg()), 'gul');
  yta(8, y, sw, h, () => { T.modal = 'guiden'; T.mscroll = 0; ljud('klick'); }, 'hudstj');
  // mynt och diamanter
  const rest = W - 16 - 16 - 96 - sw, mw = jamn(rest * 0.58), dw = jamn(rest - mw - 4);
  rit(G.tra(mw >> 1, 22), 8 + sw + 4, y); rit(G.ikon('mynt'), 8 + sw + 6, y + 6); txt(fmt(S.mynt), 8 + sw + 40, y + 22, { size: 16, bold: true, farg: '#fff8ec', max: mw - 44 });
  yta(8 + sw + 4, y, mw, h, () => { T.modal = 'butik'; T.mflik = 'mynt'; T.mscroll = 0; PF.h('butik_oppnad', { plats: 'hud_mynt' }); }, 'hudmynt');
  const dx = 8 + sw + 4 + mw + 4;
  rit(G.tra(dw >> 1, 22), dx, y); rit(G.ikon('diamant'), dx + 2, y + 6); txt(fmt(S.dia), dx + 36, y + 22, { size: 16, bold: true, farg: '#fff8ec', max: dw - 40 });
  yta(dx, y, dw, h, () => { T.modal = 'butik'; T.mflik = 'dia'; T.mscroll = 0; PF.h('butik_oppnad', { plats: 'hud_dia' }); }, 'huddia');
  // gåvan och menyn
  const gx = W - 8 - 48 - 4 - 48;
  knapp(gx, y, 48, 44, '', () => { T.modal = 'gava'; ljud('klick'); }, { ikon: 'gava', farg: dagensGava() ? 'gul' : 'tra', id: 'hudgava' });
  if(dagensGava() && S.guide.klar) rit(G.prick(), gx + 36, y - 2);
  knapp(W - 8 - 48, y, 48, 44, '', () => { T.modal = 'meny'; ljud('klick'); }, { ikon: 'meny', farg: 'tra', id: 'hudmeny' });
  // turbo
  if(turbo()){ const kvar = (S.turbo - NU()) / 1000; rit(G.knapp(58, 14, 'gul'), 8, y + h + 4); rit(G.ikon('turbo'), 10, y + h + 4); txt('×2 ' + tidText(kvar), 46, y + h + 18, { size: 12, bold: true }); }
}
function ritaBotten(){
  // träplattan under spelet
  const y0 = MALY - 6; g.fillStyle = '#56321e'; g.fillRect(0, y0, W, H - y0); g.fillStyle = '#7c4a2a'; g.fillRect(0, y0, W, 4); g.fillStyle = '#a46a3a'; g.fillRect(0, y0, W, 2);
  // målet
  const m = aktuellaMal(), ej = m.find(x => !malKlart(x)), mw = W - 16;
  rit(G.pergament(mw >> 1, 16), 8, MALY);
  if(S.stj >= 5 && S.femKlar){ rit(G.ikon('kronor'), 12, MALY); txt(L(['Five stars! New hotels are coming in an update.', 'Fem stjärnor! Nya hotell kommer i en uppdatering.']), 48, MALY + 16, { size: 13, bold: true, max: mw - 50 }); }
  else if(ej){
    const [v, n] = malVarde(ej);
    rit(G.ikon(malIkon(ej)), 12, MALY);
    txt(L(['Goal', 'Mål']) + ': ' + malText(ej), 48, MALY + 16, { size: 13, bold: true, max: mw - 150 });
    G.matare(g, 8 + mw - 98, MALY + 10, 26, 6, v / n, 'gron');
    txt(`${Math.min(v, n)}/${n}`, 8 + mw - 8, MALY + 16, { size: 12, bold: true, align: 'right', farg: '#74482c' });
    const klara = m.filter(malKlart).length; for(let i = 0; i < m.length; i++){ g.fillStyle = i < klara ? '#86c04a' : '#c8a468'; g.fillRect(8 + mw - 98 + i * 10, MALY + 26, 8, 2); }
  }
  yta(8, MALY, mw, 32, () => { T.modal = 'guiden'; ljud('klick'); }, 'malrad');
  // knapparna
  const nav = [['hammare', L(['Build', 'Bygg']), 'bygg'], ['personal', L(['Staff', 'Personal']), 'personal'], ['butik', L(['Shop', 'Butik']), 'butik']];
  nav.forEach(([ik, t, mod], i) => { const r = navRuta(i);
    knapp(r.x, r.y, r.w, r.h, t, () => { T.modal = mod; T.mscroll = 0; ljud('klick'); if(mod === 'butik'){ T.mflik = 'kop'; PF.h('butik_oppnad', { plats: 'nav' }); } if(mod === 'bygg' && S.guide.steg === 4 && !S.guide.klar) guideNasta(); }, { ikon: ik, farg: mod === 'butik' ? 'gul' : 'gron', id: 'nav' + mod, size: 15 });
    if(mod === 'bygg' && (ledigaRutor().some(() => S.mynt >= rumPris()) || agda().some(id => uppgPris(id) && S.mynt >= uppgPris(id) || detPris(id) && S.mynt >= detPris(id)))) rit(G.prick(), r.x + r.w - 14, r.y - 2);
  });
}

// ================= menyerna (rutor) =================
let MR = null;   // aktuell rutas mått
function ruta(titel, hojd, o = {}){
  g.fillStyle = 'rgba(42,28,30,.55)'; g.fillRect(0, 0, W, H);
  yta(0, 0, W, H, () => { if(!o.lasa) stang(); }, 'bakom');
  const w = jamn(Math.min(W - 20, 380)), maxH = H - ST - SB - 40;
  const h = jamn(Math.min(maxH, hojd)), x = jamn((W - w) / 2), y = jamn(Math.max(ST + 20, (H - h) / 2));
  rit(G.pergament(w >> 1, h >> 1), x, y);
  yta(x, y, w, h, () => {}, 'ruta');
  // rubrikband
  const bw = Math.min(w - 40, jamn(textBredd(titel, 18, true) + 60));
  rit(G.tra(bw >> 1, 18), x + (w - bw) / 2, y - 14);
  txt(titel, x + w / 2, y + 4, { size: 18, bold: true, farg: '#fff8ec', align: 'center', max: bw - 16 });
  if(!o.lasa) knapp(x + w - 46, y - 12, 40, 36, '', stang, { ikon: 'stang', farg: 'tra', id: 'stang' });
  MR = { x, y, w, h, inre: { x: x + 14, y: y + 32, w: w - 28, h: h - 46 } };
  return MR;
}
function stang(){ T.modal = null; T.mdata = null; T.mscroll = 0; ljud('klick'); }
// en rad i en lista: ikon, titel, text, knapp till höger
function rad(x, y, w, ikon, titel, text, knTxt, fn, o = {}){
  const h = o.h || 64;
  rit(G.pergament(w >> 1, h >> 1), x, y);
  if(o.markera){ g.strokeStyle = '#86c04a'; g.lineWidth = 2; g.setLineDash([6, 4]); g.strokeRect(x + 2, y + 2, w - 4, h - 4); g.setLineDash([]); }
  if(ikon) rit(G.ikon(ikon), x + 8, y + (h >> 1) - 16);
  const tx = x + (ikon ? 46 : 12), kbw = knTxt != null ? (o.kbw || 100) : 0;
  const tmax = w - (tx - x) - kbw - 14; let tsz = 15; while(tsz > 12 && textBredd(titel, tsz, true) > tmax) tsz--;
  txt(titel, tx, text ? y + 16 : y + (h >> 1) - 1, { size: tsz, bold: true, max: w - (tx - x) - kbw - 14 });
  // sista raden ska sluta minst 8 px ovanför radens underkant; behövs en rad till packas raderna tätare (11 px)
  if(text){ const mx = w - (tx - x) - kbw - 14, ryms = Math.max(1, Math.floor((h - 41) / 13) + 1); let sz = 12; while(sz > 11 && antalRader(text, mx, sz) > ryms) sz--;
    const tat = antalRader(text, mx, sz) > ryms; txtBryt(text, tx, y + (tat ? 31 : 33), mx, { size: sz, farg: '#74482c', rad: tat ? 11 : 13 }); }
  if(knTxt != null) return knapp(x + w - kbw - 8, y + (h >> 1) - 20, kbw, 40, knTxt, fn, { farg: o.farg || 'gron', av: o.av, varfor: o.varfor, id: o.id || titel + knTxt, ikon: o.kIkon, size: 14 });
  return null;
}
// rullbar lista inne i en ruta
function lista(rader, radH = 70){
  const R = MR.inre, tot = rader.length * radH;
  T.mmax = Math.max(0, tot - R.h); T.mscroll = Math.max(0, Math.min(T.mmax, T.mscroll));
  g.save(); g.beginPath(); g.rect(R.x - 4, R.y, R.w + 8, R.h); g.clip();
  const klipp = KN.length;
  rader.forEach((r, i) => { const y = R.y + i * radH - T.mscroll; if(y + radH < R.y || y > R.y + R.h) return; r(R.x, y, R.w); });
  // ytor utanför klippet tas bort
  KN = KN.slice(0, klipp).concat(KN.slice(klipp).filter(k => k.y + k.h > R.y && k.y < R.y + R.h));
  g.restore();
  if(T.mmax > 0){ const sh = R.h * R.h / tot; g.fillStyle = '#c8a468'; g.fillRect(R.x + R.w + 4, R.y + (R.h - sh) * T.mscroll / T.mmax, 4, sh); }
}

function ritaModal(){
  const m = T.modal; if(!m) return;
  KN = [];
  if(m === 'bygg') return mBygg();
  if(m === 'personal') return mPersonal();
  if(m === 'butik') return mButik();
  if(m === 'guiden') return mGuiden();
  if(m === 'meny') return mMeny();
  if(m === 'fler') return mFler();
  if(m === 'gava') return mGava();
  if(m === 'valkommen') return mValkommen();
  if(m === 'erbj') return mErbj();
  if(m === 'rum') return mRum();
  if(m === 'kopRum') return mKopRum();
  if(m === 'anl') return mAnl();
  if(m === 'stjarna') return mStjarna();
  if(m === 'belon') return mBelon();
  if(m === 'notis') return mNotis();
  if(m === 'sprak') return mSprak();
  if(m === 'kompisar') return mKompisar();
}
function mBygg(){
  ruta(L(['Build', 'Bygg']), H);
  const rader = [];
  const fri = ledigaRutor();
  if(fri.length){ const p = rumPris(), id = fri[0].id;
    rader.push((x, y, w) => { const k = rad(x, y, w, 'plus', L(['New room {0}', 'Nytt rum {0}'], id), L(['More guests at the same time.', 'Fler gäster samtidigt.']), fmt(p), () => kopRum(id), { av: S.mynt < p, varfor: L(['Not enough coins yet.', 'Inte tillräckligt med mynt än.']), kIkon: 'mynt', id: 'kopnytt', markera: true });
      if(k) T.guideKopRuta = k; }); }
  else if(agda().length < RUM_IDS.length) rader.push((x, y, w) => rad(x, y, w, 'las', L(['More rooms', 'Fler rum']), L(['The next star opens a new floor.', 'Nästa stjärna öppnar en ny våning.'])));
  for(const [id, a] of Object.entries(ANL)){
    const k = pagar(id), utb = nastaUtb(id);
    if(!k && anlKlar(id) && !utb) continue;
    rader.push((x, y, w) => {
      if(k) rad(x, y, w, a.ikon, L(a.namn), L(['Ready in {0}.', 'Klart om {0}.'], tidText((k.slut - NU()) / 1000)), diaText(id), () => byggKlart(id), { farg: 'teal', kIkon: 'diamant', id: 'bk' + id });
      else if(utb){ const t = L(['{0}: size {1}', '{0}: storlek {1}'], L(a.namn), anlNiva(id) + 1);
        if(S.stj < utb.stj) rad(x, y, w, a.ikon, t, L(['Opens at {0} stars.', 'Öppnas vid {0} stjärnor.'], utb.stj));
        else rad(x, y, w, a.ikon, t, L(['All guests pay {0}% more.', 'Alla gäster betalar {0} % mer.'], Math.round(UTB_BONUS * 100)), fmt(utb.pris), () => byggAnl(id), { av: S.mynt < utb.pris, varfor: L(['Not enough coins yet.', 'Inte tillräckligt med mynt än.']), kIkon: 'mynt', id: 'ba' + id }); }
      else if(S.stj >= a.stj) rad(x, y, w, a.ikon, L(a.namn), L(['All guests pay {0}% more.', 'Alla gäster betalar {0} % mer.'], Math.round(a.bonus * 100)), fmt(anlPris(id)), () => byggAnl(id), { av: S.mynt < anlPris(id), varfor: L(['Not enough coins yet.', 'Inte tillräckligt med mynt än.']), kIkon: 'mynt', id: 'ba' + id });
      else rad(x, y, w, a.ikon, L(a.namn), L(['Opens at {0} stars.', 'Öppnas vid {0} stjärnor.'], a.stj));
    });
  }
  // uppgraderingarna och detaljerna, billigast först
  const upp = agda().flatMap(id => [[uppgPris(id), id, 0], [detPris(id), id, 1]]).filter(u => u[0]).sort((a, b) => a[0] - b[0]);
  for(const [p, id, det] of upp) rader.push((x, y, w) => det ? detaljRad(x, y, w, id, 'de' + id) : uppgRad(x, y, w, id, 'up' + id));
  lista(rader);
}
// raderna för ett rum: nästa nivå och nästa detalj (i Bygg och i rummets ruta)
const inteRad = () => L(['Not enough coins yet.', 'Inte tillräckligt med mynt än.']);
function uppgRad(x, y, w, id, kid){ const n = S.rum[id].niva, p = uppgPris(id);
  rad(x, y, w, n + 1 >= 4 ? 'lyx' : 'sang', L(['Room {0}: {1}', 'Rum {0}: {1}'], id, L(NIVA[n + 1].namn)), L(['Guests pay {0} (now {1}).', 'Gästen betalar {0} (nu {1}).'], rumBas(id, n + 1), rumBas(id)), fmt(p), () => uppgradera(id), { av: S.mynt < p, varfor: inteRad(), kIkon: 'mynt', id: kid }); }
function detaljRad(x, y, w, id, kid){ const n = detaljer(id), p = detPris(id);
  rad(x, y, w, 'hjarta', L(['Room {0}: {1}', 'Rum {0}: {1}'], id, L(DETALJER[n % DETALJER.length])), L(['Guests pay {0} (now {1}).', 'Gästen betalar {0} (nu {1}).'], rumBas(id, undefined, n + 1), rumBas(id)), fmt(p), () => kopDetalj(id), { av: S.mynt < p, varfor: inteRad(), kIkon: 'mynt', id: kid }); }
function mPersonal(){
  ruta(L(['Staff', 'Personal']), 540);
  const rader = [];
  const rd = (k, text, villkor) => (x, y, w) => {
    const P = PERS[k], n = S.pers[k], max = n >= P.max;
    const titel = L(P.namn) + (P.max > 1 ? `  ${n}/${P.max}` : '');
    if(villkor) return rad(x, y, w, P.ikon, titel, villkor, null, null, { h: 76 });
    if(max) return rad(x, y, w, P.ikon, titel, text, '', () => {}, { av: true, id: 'pmax' + k, kIkon: 'bock', kbw: 60, h: 76 });
    const p = persPris(k);
    rad(x, y, w, P.ikon, titel, text, fmt(p), () => anstall(k), { av: S.mynt < p, varfor: L(['Not enough coins yet.', 'Inte tillräckligt med mynt än.']), kIkon: 'mynt', id: 'pers' + k, h: 76 });
  };
  rader.push(rd('rec', S.pers.rec ? L(['Checks in a guest every {0} s.', 'Checkar in en gäst var {0}:e s.'], REC_TAKT[S.pers.rec]) : L(['Checks in guests by herself, also while you are away.', 'Checkar in gästerna själv, även när du är borta.'])));
  rader.push(rd('stad', L(['Each one cleans a room by herself.', 'Var och en städar ett rum själv.'])));
  rader.push(rd('stadfart', L(['The housekeepers clean faster.', 'Städarna städar fortare.']), S.pers.stad ? null : L(['Hire a housekeeper first.', 'Anställ en städare först.'])));
  rader.push(rd('kock', L(['+10% on every bill per level.', '+10 % på varje nota per nivå.']), anlKlar('restaurang') ? null : L(['Build the restaurant first.', 'Bygg restaurangen först.'])));
  if(S.ager.valkomst) rader.push((x, y, w) => rad(x, y, w, 'vaska', L(PERS.bo.namn), L(['Checks in guests and carries the bags. From the Welcome Bag.', 'Checkar in gäster och bär väskorna. Från Välkomstväskan.']), null, null, { h: 76 }));
  else rader.push(rd('bo', L(['Checks in a guest every 3 s, guests walk faster and tip 10% more.', 'Checkar in en gäst var 3:e s, gästerna går fortare och ger 10 % dricks.']), S.stj >= 2 ? null : L(['Can be hired at 2 stars.', 'Kan anställas vid 2 stjärnor.'])));
  if(S.ager.femstjarne) rader.push((x, y, w) => rad(x, y, w, 'personal', L(['Vera, manager assistant', 'Vera, chefsassistent']), L(['Upgrades the cheapest room by herself.', 'Uppgraderar det billigaste rummet själv.']), null, null, { h: 76 }));
  lista(rader, 82);
}
function mButik(){
  ruta(L(['Shop', 'Butik']), 610);
  const R = MR.inre;
  // flikar
  const flikar = [['kop', L(['Offers', 'Erbjudanden'])], ['dia', L(['Diamonds', 'Diamanter'])]];
  const fw = (R.w - 8) / 2;
  flikar.forEach(([k, t], i) => knapp(R.x + i * (fw + 8), R.y - 4, jamn(fw), 36, t, () => { T.mflik = k; T.mscroll = 0; }, { farg: (T.mflik || 'kop') === k || (k === 'dia' && T.mflik === 'mynt') ? 'gul' : 'tra', id: 'flik' + k, size: 14 }));
  MR.inre = { x: R.x, y: R.y + 40, w: R.w, h: R.h - 40 };
  const rader = [];
  const flik = T.mflik === 'mynt' ? 'dia' : (T.mflik || 'kop');
  const iap = (k) => (x, y, w) => { const p = PF.PRODUKTER[k], ag = p.once && S.ager[k];
    const r = rad(x, y, w, IAP_IKON[k], L(p.namn), L(p.text), ag ? '' : PF.prisText(k), () => kopIAP(k, 'butik'), { kIkon: ag ? 'bock' : null, farg: ag ? 'gra' : (k === 'femstjarne' || k === 'guldnyckel' ? 'gul' : 'gron'), av: ag, id: 'iap' + k, h: 76, kbw: 92 });
    if(p.marke && !ag){ const mt = L(p.marke), mw = jamn(Math.min(88, textBredd(mt, 11, true) + 12)), mx = x + w - 8 - mw;
      g.fillStyle = '#52301e'; g.fillRect(mx - 2, y, mw + 4, 18); g.fillStyle = '#3fa7a0'; g.fillRect(mx, y + 2, mw, 14);
      txt(mt, mx + mw / 2, y + 10, { size: 11, bold: true, farg: '#fff8ec', align: 'center', max: mw - 4 }); } };
  if(flik === 'kop'){
    for(const k of ['valkomst', 'femstjarne', 'guldnyckel', 'lyxsvit']) rader.push(iap(k));
    rader.push((x, y, w) => { knapp(x, y + 14, w, 40, L(['Restore purchases', 'Återställ köp']), async () => { const n = await PF.aterstall(); visaToast(n === 'web' ? L(['Purchases work in the app on your iPhone.', 'Köpen fungerar i appen på din iPhone.']) : L(['{0} purchases restored.', '{0} köp återställda.'], typeof n === 'number' ? n : 0), 'aterstall'); }, { farg: 'tra', ikon: 'aterstall', id: 'aterstall', size: 14 }); });
    rader.push((x, y, w) => txtBryt(L(['One-time purchases, no subscriptions and no ads. Purchases follow your Apple account.', 'Engångsköp, inga prenumerationer och ingen reklam. Köpen följer ditt Apple-konto.']), x + 4, y + 10, w - 8, { size: 12, farg: '#74482c' }));
  } else {
    for(const k of ['dricks', 'diamantpase', 'diamantkista']) rader.push(iap(k));
    rader.push((x, y, w) => rad(x, y, w, 'turbo', 'Turbo', L(['Double income for 10 minutes.', 'Dubbla intäkter i 10 minuter.']), '20', () => { if(S.dia < 20){ ljud('oj'); visaToast(L(['Not enough diamonds.', 'Inte tillräckligt med diamanter.']), 'diamant'); return; } S.dia -= 20; S.turbo = Math.max(NU(), S.turbo) + 600000; ljud('kop'); PF.h('turbo'); }, { farg: 'teal', kIkon: 'diamant', id: 'turbo', h: 76, kbw: 92 }));
    const vmin = regler(S.v).vaxlaMin, myntFor = Math.max(1000, Math.round((S.takt || 60) * vmin));
    rader.push((x, y, w) => rad(x, y, w, 'mynt', L(['{0} coins', '{0} mynt'], fmt(myntFor)), L(['About {0} minutes of income.', 'Ungefär {0} minuters intäkter.'], vmin), '50', () => { if(S.dia < 50){ ljud('oj'); visaToast(L(['Not enough diamonds.', 'Inte tillräckligt med diamanter.']), 'diamant'); return; } S.dia -= 50; S.mynt += myntFor; ljud('kassa'); }, { farg: 'teal', kIkon: 'diamant', id: 'vaxla', h: 76, kbw: 92 }));
  }
  lista(rader, 82);
}
function mGuiden(){
  ruta(L(['Hotel guide', 'Hotellguiden']), H);
  const R = MR.inre, rader = [];
  rader.push((x, y, w) => { for(let i = 0; i < 5; i++) rit(G.ikon(i < S.stj ? 'stjarna' : 'stjarnaTom'), x + w / 2 - 90 + i * 36, y + 4); txt(L(['Rating {0}', 'Betyg {0}'], betyg().toFixed(1)), x + w / 2, y + 50, { size: 15, bold: true, align: 'center' }); });
  if(!(S.stj >= 5 && S.femKlar)){
    rader.push((x, y, w) => txt(S.stj >= 5 ? L(['Goals for the top rating', 'Mål för högsta betyget']) : L(['Goals for star {0}', 'Mål för stjärna {0}'], S.stj + 1), x + 4, y + 30, { size: 15, bold: true }));
    for(const m of aktuellaMal()) rader.push((x, y, w) => { const [v, n] = malVarde(m), ok = v >= n; rad(x, y, w, ok ? 'bock' : malIkon(m), malText(m), `${Math.min(v, n)} / ${n}`, null, null, { h: 52 }); });
  }
  rader.push((x, y, w) => txt(L(['On the way', 'På vägen']), x + 4, y + 30, { size: 15, bold: true }));
  for(let s = 2; s <= 5; s++){
    const typ = Object.values(TYPER).find(t => t.stj === s), anl = Object.values(ANL).find(a => a.stj === s), k = VANING_STJ.indexOf(s);
    const delar = [k > 0 ? L(['floor {0}', 'våning {0}'], k) : null, anl ? gemen(L(anl.namn)) : null, typ ? gemen(L(typ.namn)) : null].filter(Boolean).join(', ');
    rader.push((x, y, w) => rad(x, y, w, S.stj >= s ? 'stjarna' : 'stjarnaTom', L(['{0} stars', '{0} stjärnor'], s), delar, null, null, { h: 52 }));
  }
  rader.push((x, y, w) => rad(x, y, w, 'karta', L(['New hotels', 'Nya hotell']), L(['Mountain lodge, desert oasis and ice palace: coming in an update.', 'Fjällstuga, ökenoas och isslott: kommer i en uppdatering.']), null, null, { h: 58 }));
  lista(rader, 60);
}
function mMeny(){
  ruta(L(['Menu', 'Meny']), 640);
  const inst = installning(), rader = [];
  const vxl = (ikon, t, pa, fn, id) => (x, y, w) => rad(x, y, w, ikon, t, '', pa ? L(['On', 'På']) : L(['Off', 'Av']), fn, { farg: pa ? 'gron' : 'gra', id, h: 52, kbw: 80 });
  if(AI_LJUD) rader.push(vxl('musik', L(['Music', 'Musik']), inst.musik, () => { sattLjud('musik', !inst.musik); if(inst.musik) musik('lounge', true); }, 'mmusik'));
  rader.push(vxl('ljud', L(['Sounds', 'Ljud']), inst.effekter, () => sattLjud('effekter', !inst.effekter), 'mljud'));
  rader.push(vxl('notis', L(['Notifications', 'Notiser']), PF.notisPa(), () => PF.satNotis(!PF.notisPa()), 'mnotis'));
  rader.push((x, y, w) => rad(x, y, w, 'sprak', L(['Language', 'Språk']), '', langName(), () => { T.modal = 'sprak'; T.mscroll = 0; }, { farg: 'tra', h: 52, kbw: 120, id: 'msprak' }));
  rader.push((x, y, w) => rad(x, y, w, 'kompis', L(['Friends', 'Kompisar']), '', '›', () => { T.modal = 'kompisar'; T.mscroll = 0; PF.vanner?.lista?.(); }, { farg: 'tra', h: 52, kbw: 60, id: 'mkomp' }));
  rader.push((x, y, w) => rad(x, y, w, 'spel', L(['More games from 8bitcat', 'Fler spel från 8bitcat']), '', '›', () => { T.modal = 'fler'; T.mscroll = 0; }, { farg: 'tra', h: 52, kbw: 60, id: 'mfler' }));
  rader.push((x, y, w) => rad(x, y, w, 'dela', L(['Invite a friend', 'Bjud in en vän']), '', '›', () => PF.dela(), { farg: 'tra', h: 52, kbw: 60, id: 'mdela' }));
  rader.push((x, y, w) => rad(x, y, w, 'betyg', L(['Rate the game', 'Betygsätt spelet']), '', '›', () => PF.betygKnapp(), { farg: 'tra', h: 52, kbw: 60, id: 'mbetyg' }));
  rader.push((x, y, w) => rad(x, y, w, 'guide', L(['Show the guide again', 'Visa guiden igen']), '', '›', () => { S.guide = { steg: 0, klar: false }; T.modal = null; spara(); }, { farg: 'tra', h: 52, kbw: 60, id: 'mguide' }));
  rader.push((x, y, w) => rad(x, y, w, 'aterstall', L(['Restore purchases', 'Återställ köp']), '', '›', async () => { const n = await PF.aterstall(); visaToast(n === 'web' ? L(['Purchases work in the app on your iPhone.', 'Köpen fungerar i appen på din iPhone.']) : L(['{0} purchases restored.', '{0} köp återställda.'], typeof n === 'number' ? n : 0), 'aterstall'); }, { farg: 'tra', h: 52, kbw: 60, id: 'materst' }));
  rader.push((x, y, w) => rad(x, y, w, 'info', L(['Privacy and support', 'Integritet och support']), '', '›', () => PF.oppna(PF.integritetUrl()), { farg: 'tra', h: 52, kbw: 60, id: 'minteg' }));
  rader.push((x, y, w) => txt('Hotel Tycoon: Pixel Resort ' + VERSION + ' · 8bitcat', x + w / 2, y + 26, { size: 11, align: 'center', farg: '#9c7a48' }));
  lista(rader, 56);
}
function mSprak(){
  ruta(L(['Language', 'Språk']), H);
  lista(LANGS.map(([id, namn]) => (x, y, w) => knapp(x, y + 2, w, 44, namn, () => setLang(id), { farg: id === LANG ? 'gul' : 'tra', id: 'sp' + id, size: 15 })), 50);
}
function mFler(){
  ruta(L(['More games from 8bitcat', 'Fler spel från 8bitcat']), H);
  const spel = PF.flerSpel();
  lista(spel.map((a) => (x, y, w) => { rit(G.pergament(w >> 1, 28), x, y); const ik = PF.flerIkon(a, 40); if(ik) g.drawImage(ik, x + 8, y + 8, 40, 40); else rit(G.ikon('spel'), x + 12, y + 12);
    txt(a.namn, x + 58, y + 28, { size: 14, bold: true, max: w - 140 }); knapp(x + w - 84, y + 8, 76, 40, L(['Open', 'Öppna']), () => PF.oppnaSpel(a), { farg: 'teal', id: 'fs' + a.id, size: 14 }); }), 62);
}
function mKompisar(){
  ruta(L(['Friends', 'Kompisar']), 520);
  const R = MR.inre, v = PF.vanner, kod = v?.kod?.() || '------';
  txt(L(['Your code', 'Din kod']), R.x + R.w / 2, R.y + 14, { size: 13, align: 'center', farg: '#74482c' });
  txt(kod, R.x + R.w / 2, R.y + 42, { size: 28, bold: true, align: 'center' });
  knapp(R.x, R.y + 70, jamn(R.w / 2 - 4), 44, L(['Add friend', 'Lägg till']), async () => {
    const k = window.prompt(L(['Enter your friend\'s six-digit code', 'Skriv kompisens sexsiffriga kod']) || '');
    const kk = v?.kodUrLank?.(k || ''); if(!kk) return;
    const r = await v.laggTill(kk); visaToast(r?.ok ? L(['Friend added!', 'Kompisen är tillagd!']) : L(['Could not add the code.', 'Koden gick inte att lägga till.']), 'kompis'); v.lista?.(); }, { farg: 'gron', id: 'vadd', size: 14 });
  knapp(R.x + jamn(R.w / 2 + 4), R.y + 70, jamn(R.w / 2 - 4), 44, L(['Invite', 'Bjud in']), () => PF.dela(), { farg: 'teal', id: 'vbjud', size: 14 });
  const l = v?.cachad?.()?.vanner || [];
  MR.inre = { x: R.x, y: R.y + 126, w: R.w, h: R.h - 126 - 50 };
  knapp(R.x, R.y + R.h - 42, R.w, 38, L(['Reset my friend code', 'Nollställ min kompiskod']), async () => {
    if(!window.confirm(L(['Remove you from the server and get a new code?', 'Ta bort dig från servern och få en ny kod?']))) return;
    await v?.nollstall?.(); v?.reg?.({}); ljud('klick'); }, { farg: 'tra', id: 'vnoll', size: 13 });
  if(!l.length){ txtBryt(L(['No friends yet. Share your code and see how many stars your friends\' hotels get!', 'Inga kompisar än. Dela din kod och se hur många stjärnor kompisarnas hotell får!']), R.x + 4, R.y + 150, R.w - 8, { size: 13, farg: '#74482c' }); return; }
  lista(l.map(f => (x, y, w) => rad(x, y, w, f.inne ? 'glad' : 'kompis', f.namn || f.kod, L(['{0} stars', '{0} stjärnor'], f.rang || 1) + (f.inne ? ' · ' + L(['playing now', 'spelar nu']) : ''), null, null, { h: 52 })), 56);
}
function mGava(){
  ruta(L(['Daily gift', 'Dagens gåva']), 404);
  const R = MR.inre, idx = S.dag.index % 7, kan = dagensGava();
  const kw = jamn((R.w - 24) / 4), kh = 92;
  DAGKORT.forEach((k, i) => {
    const rr = i < 4 ? 0 : 1, cc = i < 4 ? i : i - 4, x = R.x + cc * (kw + 8) + (rr ? (kw + 8) / 2 : 0), y = R.y + 4 + rr * (kh + 10);
    const w = kw;
    const klar = i < idx, nu = i === idx;
    rit(G.knapp(w >> 1, kh >> 1, nu && kan ? 'gul' : klar ? 'gra' : 'tra'), x, y);
    txt(L(['Day {0}', 'Dag {0}'], i + 1), x + w / 2, y + 14, { size: 12, bold: true, align: 'center', farg: nu && kan ? '#52301e' : '#fff8ec' });
    rit(G.ikon(k.mys ? 'kista' : k.stor ? 'gava' : k.d && !k.m ? 'diamant' : 'mynt'), x + w / 2 - 16, y + 24);
    const f = Math.max(1, S.stj);
    txt(k.m ? fmt(k.m * f) : '+' + k.d, x + w / 2, y + 70, { size: 13, bold: true, align: 'center', farg: nu && kan ? '#52301e' : '#fff8ec' });
    if(klar) rit(G.ikon('bock'), x + w - 30, y + 4);
  });
  txt(L(['Gifts collected: {0}  ·  +{1}% bonus', 'Hämtade gåvor: {0}  ·  +{1} % bonus'], S.dag.index, Math.round(gavoBonus() * 100)), R.x + R.w / 2, R.y + 222, { size: 13, align: 'center', farg: '#74482c' });
  txtBryt(L(['The bonus grows with every gift and never goes down, even if you miss a day.', 'Bonusen växer för varje gåva och går aldrig ner, även om du missar en dag.']), R.x + 6, R.y + 246, R.w - 12, { size: 12, farg: '#9c7a48' });
  knapp(R.x, R.y + R.h - 52, R.w, 48, kan ? L(['Collect', 'Hämta']) : L(['Come back tomorrow', 'Kom tillbaka i morgon']), () => taGava(), { farg: kan ? 'gul' : 'gra', av: !kan, id: 'tagava', ikon: 'gava' });
}
function mValkommen(){
  const d = T.mdata || { borta: 0, fick: 0, miste: 0 };
  ruta(L(['Welcome back!', 'Välkommen tillbaka!']), d.nyckel ? 376 : 230, { lasa: true });
  const R = MR.inre;
  txtBryt(L(['Your guests kept checking in while you were away for {0}.', 'Gästerna fortsatte att checka in medan du var borta i {0}.'], tidText(d.borta)), R.x + 4, R.y + 10, R.w - 8, { size: 13 });
  rit(G.ikon('mynt'), R.x + R.w / 2 - 70, R.y + 60); txt('+' + fmt(d.fick), R.x + R.w / 2 - 30, R.y + 76, { size: 26, bold: true, farg: '#a87020' });
  let y = R.y + 110;
  if(d.nyckel){
    txtBryt(L(['The till was full after {0} hours. The Golden Key keeps the till open for 24 hours.', 'Kassan var full efter {0} timmar. Guldnyckeln håller kassan öppen i 24 timmar.'], d.tak / 3600), R.x + 4, y, R.w - 8, { size: 12, farg: '#74482c' });
    y += 54; knapp(R.x, y, R.w, 44, L(PF.PRODUKTER.guldnyckel.namn) + '  ' + PF.prisText('guldnyckel'), () => { PF.h('erbjudande_visat', { plats: 'valkommen' }); kopIAP('guldnyckel', 'valkommen'); }, { farg: 'gul', ikon: 'nyckel', id: 'vnyckel', size: 14 }); y += 52;
  }
  knapp(R.x, R.y + R.h - 50, R.w, 46, L(['Collect', 'Hämta']), () => { ljud('kassa'); konfetti(40); stang(); }, { farg: 'gron', ikon: 'mynt', id: 'vhamta' });
}
function mErbj(){
  const k = T.mdata.k, p = PF.PRODUKTER[k];
  ruta(L(p.namn), 400);
  const R = MR.inre;
  rit(G.ikon(IAP_IKON[k]), jamn(R.x + R.w / 2 - 16), R.y + 4 + 16);
  const tx = { valkomst: L(['The queue is getting long! Bo the bellhop checks in guests by himself. The bag is always in the shop.', 'Kön blir lång! Piccolon Bo checkar in gästerna själv. Väskan finns alltid i butiken.']),
    guldnyckel: L(['Never lose income again while you are away.', 'Förlora aldrig intäkter igen medan du är borta.']),
    diamantpase: L(['Finish the building now instead of waiting.', 'Bygg klart nu i stället för att vänta.']),
    lyxsvit: L(['Your first Luxury room! Make it a beach villa or a retro disco.', 'Ditt första lyxrum! Gör det till en strandvilla eller ett retrodisco.']) }[k] || '';
  let h = txtBryt(tx, R.x + 4, R.y + 84, R.w - 8, { size: 14, bold: true });
  txtBryt(L(p.text), R.x + 4, R.y + 92 + h, R.w - 8, { size: 13, farg: '#74482c' });
  knapp(R.x, R.y + R.h - 52, R.w, 48, PF.prisText(k), () => kopIAP(k, 'erbjudande'), { farg: 'gul', id: 'ekop', ikon: IAP_IKON[k] });
}
function mRum(){
  const id = T.mdata.id, rum = S.rum[id], n = rum.niva, p = uppgPris(id);
  ruta(L(['Room {0}', 'Rum {0}'], id), (n >= 4 ? (S.ager.lyxsvit ? 236 : 214) : 190) + (detPris(id) ? 66 : 0) - (n >= 4 && detPris(id) ? 44 : 0));
  const R = MR.inre;
  txt(L(NIVA[n].namn) + (rutaFor(id).p === 2 ? ' · ' + L(['sea view', 'havsutsikt']) : ''), R.x + R.w / 2, R.y + 10, { size: 15, bold: true, align: 'center' });
  txt(L(['A guest pays {0}', 'En gäst betalar {0}'], rumBas(id)), R.x + R.w / 2, R.y + 34, { size: 13, align: 'center', farg: '#74482c' });
  let y = R.y + 56;
  if(p){ uppgRad(R.x, y, R.w, id, 'rup'); y += 66; }
  if(detPris(id)){ detaljRad(R.x, y, R.w, id, 'rdet'); y += 66; }
  else if(!p) { txt(L(['The finest room there is!', 'Finaste rummet som finns!']), R.x + R.w / 2, y + 20, { size: 14, align: 'center' }); y += 44; }
  if(n >= 4){
    if(S.ager.lyxsvit){ txt(L(['Theme', 'Tema']), R.x + 4, y + 10, { size: 14, bold: true }); y += 24;
      const tem = [[null, L(['Luxury', 'Lyx'])], ['strand', L(['Beach Villa', 'Strandvilla'])], ['disco', L(['Retro Disco', 'Retrodisco'])]];
      const tw = jamn((R.w - 16) / 3);
      tem.forEach(([t, namn], i) => knapp(R.x + i * (tw + 8), y, tw, 44, namn, () => { if(t) S.tema[id] = t; else delete S.tema[id]; spara(); ljud('kop'); }, { farg: (S.tema[id] || null) === t ? 'gul' : 'tra', id: 'tema' + i, size: 13 }));
    } else knapp(R.x, y, R.w, 44, L(PF.PRODUKTER.lyxsvit.namn) + ' · ' + L(['theme rooms', 'tema-rum']), () => visaErbj('lyxsvit'), { farg: 'lila', ikon: 'lyx', id: 'rlyx', size: 14 });
  }
}
function mKopRum(){
  const id = T.mdata.id, p = rumPris();
  ruta(L(['New room {0}', 'Nytt rum {0}'], id), 260);
  const R = MR.inre;
  txtBryt(L(['A new Simple room. More rooms means more guests at the same time.', 'Ett nytt rum i Enkel. Fler rum betyder fler gäster samtidigt.']), R.x + 4, R.y + 12, R.w - 8, { size: 13 });
  knapp(R.x, R.y + R.h - 52, R.w, 48, fmt(p), () => { kopRum(id); if(S.rum[id]) stang(); }, { farg: 'gron', ikon: 'mynt', av: S.mynt < p, varfor: L(['Not enough coins yet.', 'Inte tillräckligt med mynt än.']), id: 'krum' });
}
function mAnl(){
  const id = T.mdata.id, a = ANL[id], oppen = anlKlar(id), k = pagar(id), utb = nastaUtb(id), stj = utb ? utb.stj : a.stj;
  ruta(oppen ? L(['{0}: size {1}', '{0}: storlek {1}'], L(a.namn), anlNiva(id)) : L(a.namn), oppen && !k && !utb ? 190 : S.stj < stj ? 200 : 260);
  const R = MR.inre, plus = utb ? UTB_BONUS : oppen ? a.bonus + UTB_BONUS * (anlNiva(id) - 1 + (k ? 1 : 0)) : a.bonus;
  rit(G.ikon(a.ikon), jamn(R.x + R.w / 2 - 16), R.y + 16);
  txt(utb ? L(['Size {0}: all guests pay {1}% more.', 'Storlek {0}: alla gäster betalar {1} % mer.'], anlNiva(id) + 1, Math.round(plus * 100)) : L(['All guests pay {0}% more.', 'Alla gäster betalar {0} % mer.'], Math.round(plus * 100)), R.x + R.w / 2, R.y + 82, { size: 14, align: 'center', max: R.w });
  if(k){ const kvar = (k.slut - NU()) / 1000; G.matare(g, R.x, R.y + 104, R.w >> 1, 8, 1 - kvar / byggTid(id), 'gul'); txt(L(['Ready in {0}', 'Klart om {0}'], tidText(kvar)), R.x + R.w / 2, R.y + 132, { size: 14, align: 'center' });
    knapp(R.x, R.y + R.h - 52, R.w, 48, L(['Finish now', 'Bygg klart nu']) + '  ' + diaText(id), () => byggKlart(id), { farg: 'teal', ikon: 'diamant', id: 'aklar' });
    return; }
  if(oppen && !utb){ txt(L(['Open!', 'Öppet!']), R.x + R.w / 2, R.y + 112, { size: 16, bold: true, align: 'center', farg: '#4c8a36' }); return; }
  if(S.stj < stj){ txt(L(['Opens at {0} stars.', 'Öppnas vid {0} stjärnor.'], stj), R.x + R.w / 2, R.y + 120, { size: 14, align: 'center', farg: '#c23e3a' }); return; }
  const pris = utb ? utb.pris : anlPris(id);
  txt(L(['Building time: {0}', 'Byggtid: {0}'], tidText(ANL_MIN[id][anlNiva(id)] * 60)), R.x + R.w / 2, R.y + 110, { size: 13, align: 'center', farg: '#74482c' });
  knapp(R.x, R.y + R.h - 52, R.w, 48, L(['Build', 'Bygg']) + '  ' + fmt(pris), () => { byggAnl(id); if(pagar(id)) stang(); }, { farg: 'gron', ikon: 'mynt', av: S.mynt < pris, varfor: inteRad(), id: 'abygg' });
}
function mStjarna(){
  const d = T.mdata;
  ruta(L(['A new star!', 'En ny stjärna!']), 430, { lasa: true });
  const R = MR.inre;
  for(let i = 0; i < 5; i++){ const st = i < S.stj; const s = st && i === S.stj - 1 ? 1 + Math.abs(Math.sin(T.t * 3)) * 0.15 : 1; rit(G.ikon(st ? 'stjarna' : 'stjarnaTom'), jamn(R.x + R.w / 2 - 100 + i * 40), R.y + 4 - (st && i === S.stj - 1 ? jamn(Math.abs(Math.sin(T.t * 3)) * 4) : 0)); }
  txt(L(['{0} now has {1} stars in the hotel guide!', '{0} har nu {1} stjärnor i hotellguiden!'], HOTELL(), S.stj), R.x + R.w / 2, R.y + 58, { size: 14, bold: true, align: 'center', max: R.w });
  let y = R.y + 84;
  const r = (ikon, t) => { rad(R.x, y, R.w, ikon, t, '', null, null, { h: 48 }); y += 54; };
  if(d.vaning > 0) r('plus', L(['A new floor: floor {0}', 'En ny våning: våning {0}'], d.vaning));
  if(d.nyAnl) r(d.nyAnl.ikon, L(['You can now build: {0}', 'Nu kan du bygga: {0}'], gemen(L(d.nyAnl.namn))));
  if(d.nyTyp) r('buss', L(['New guests: {0}', 'Nya gäster: {0}'], gemen(L(d.nyTyp.namn))));
  r('diamant', '+10 ' + L(['diamonds', 'diamanter']));
  knapp(R.x, R.y + R.h - 50, R.w, 46, L(['Great!', 'Härligt!']), () => { stang(); T.cam = T.maxCam; }, { farg: 'gul', id: 'stjok' });
}
function mBelon(){
  const d = T.mdata;
  ruta(d.titel, 300, { lasa: true });
  const R = MR.inre;
  rit(G.ikon(d.ikon), jamn(R.x + R.w / 2 - 16), R.y + 6 + 16);
  txtBryt(d.text, R.x + 6, R.y + 96, R.w - 12, { size: 14, align: 'left' });
  knapp(R.x, R.y + R.h - 50, R.w, 46, L(['Great!', 'Härligt!']), stang, { farg: 'gul', id: 'belok' });
}
function mNotis(){
  ruta(L(['Notifications?', 'Notiser?']), 270, { lasa: true });
  const R = MR.inre;
  rit(G.ikon('notis'), jamn(R.x + R.w / 2 - 16), R.y + 4 + 16);
  txtBryt(L(['Shall I tell you when the till is full and when the VIP guest of the day arrives? At most twice a day, never at night.', 'Ska jag säga till när kassan är full och när dagens VIP-gäst kommer? Högst två gånger om dagen, aldrig på natten.']), R.x + 6, R.y + 84, R.w - 12, { size: 14 });
  const bw = jamn((R.w - 8) / 2);
  knapp(R.x, R.y + R.h - 50, bw, 46, L(['Not now', 'Inte nu']), () => { PF.nejNotis(); stang(); }, { farg: 'tra', id: 'nnej' });
  knapp(R.x + bw + 8, R.y + R.h - 50, bw, 46, L(['Yes please', 'Ja tack']), () => { PF.fragaNotis(); stang(); }, { farg: 'gron', id: 'nja' });
}

// ================= guidens ruta =================
function ritaGuide(){
  if(S.guide.klar || T.modal && T.modal !== 'bygg') return;
  const gr = guideRuta(); if(!gr) return;
  KN = KN.filter(k => { if(!gr.r) return false; const cx = k.x + k.w / 2, cy = k.y + k.h / 2; return k.id !== 'bakom' && k.id !== 'ruta' && cx >= gr.r.x && cx <= gr.r.x + gr.r.w && cy >= gr.r.y && cy <= gr.r.y + gr.r.h; });
  // tona ner allt utom rutan
  g.fillStyle = 'rgba(42,28,30,.55)';
  if(gr.r){ const r = gr.r; g.fillRect(0, 0, W, r.y); g.fillRect(0, r.y + r.h, W, H - r.y - r.h); g.fillRect(0, r.y, r.x, r.h); g.fillRect(r.x + r.w, r.y, W - r.x - r.w, r.h);
    const p = Math.abs(Math.sin(T.t * 4)); g.strokeStyle = `rgba(255,240,160,${0.6 + p * 0.4})`; g.lineWidth = 4; g.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
    // handen/pilen
    const px = r.x + r.w / 2 - 16, py = r.y - 40 - p * 8; if(r.y > 120) rit(G.ikon('pil'), px, py); else { g.save(); g.translate(px + 16, r.y + r.h + 40 + p * 8); g.scale(1, -1); rit(G.ikon('pil'), -16, -16); g.restore(); }
  } else g.fillRect(0, 0, W, H);
  // textrutan: överst eller nederst, bort från det utpekade
  const w = jamn(Math.min(W - 24, 360)), ty = gr.r && gr.r.y < H / 2 ? H - SB - 210 : ST + 64, x = jamn((W - w) / 2);
  const th = Math.max(92, 34 + antalRader(gr.text, w - 94, 14) * 18) + (gr.nasta ? 50 : 0);
  rit(G.pergament(w >> 1, jamn(th) >> 1), x, ty);
  FIG.rita(g, LOOK.du, gr.nasta ? 'wave' : 'idle', 0, Math.floor(T.t * 5), x + 40, ty + 66);
  txtBryt(gr.text, x + 82, ty + 22, w - 94, { size: 14, rad: 18 });
  if(gr.nasta) knapp(x + w - 120, ty + th - 52, 108, 42, L(['Next', 'Nästa']), () => guideNasta(), { farg: 'gron', id: 'gnasta' });
  // hoppa över
  const hw = jamn(textBredd(L(['Skip guide', 'Hoppa över']), 13, true) + 24);
  knapp(x + 10, ty + th + 6, hw, 34, L(['Skip guide', 'Hoppa över']), guideHoppa, { farg: 'tra', id: 'ghoppa', size: 13 });
}

// ================= tryck =================
function tryckRum(id){
  const rl = rumLage(id);
  if(rl.lage === 'smutsig'){ stada(id, 'du'); return; }
  if(rl.lage === 'stadas' || rl.lage === 'upptagen' || rl.lage === 'bokad'){ if(S.guide.klar){ T.modal = 'rum'; T.mdata = { id }; ljud('klick'); } return; }
  if(S.guide.klar){ T.modal = 'rum'; T.mdata = { id }; ljud('klick'); }
}
let ptr = null;
function nerTryck(x, y){
  ljudStart(); if(!musikStartad){ musikStartad = true; musik('lounge'); }
  ptr = { x, y, x0: x, y0: y, cam: T.cam, ms: T.mscroll, drag: false, t: performance.now() };
  const k = hitta(x, y); T.tryck = k ? { id: k.id, inne: true } : null;
}
function flytta(x, y){
  if(!ptr) return; ptr.x = x; ptr.y = y;
  if(Math.abs(y - ptr.y0) > 10 || Math.abs(x - ptr.x0) > 10){ ptr.drag = true; if(T.tryck) T.tryck.inne = false; }
  if(ptr.drag){ if(T.modal) T.mscroll = Math.max(0, Math.min(T.mmax || 0, ptr.ms - (y - ptr.y0)));
    else if(S.guide.klar) T.cam = Math.max(0, Math.min(T.maxCam || 0, ptr.cam + (y - ptr.y0) / 2)); }
}
function uppTryck(x, y){
  const p = ptr; ptr = null; T.tryck = null; if(!p || p.drag) return;
  const k = hitta(x, y); if(k){ try { k.fn(); } catch(e){ console.error(e); } }
}
function hitta(x, y){ for(let i = KN.length - 1; i >= 0; i--){ const k = KN[i]; if(x >= k.x && y >= k.y && x < k.x + k.w && y < k.y + k.h) return k; } return null; }
let musikStartad = false;
cv.addEventListener('pointerdown', (e) => { e.preventDefault(); nerTryck(e.clientX, e.clientY); });
cv.addEventListener('pointermove', (e) => flytta(e.clientX, e.clientY));
cv.addEventListener('pointerup', (e) => uppTryck(e.clientX, e.clientY));
cv.addEventListener('pointercancel', () => { ptr = null; T.tryck = null; });
cv.addEventListener('wheel', (e) => { if(T.modal) T.mscroll = Math.max(0, Math.min(T.mmax || 0, T.mscroll + e.deltaY)); else T.cam = Math.max(0, Math.min(T.maxCam || 0, T.cam - e.deltaY / 2)); }, { passive: true });

// ================= huvudloopen =================
let sist = performance.now();
function ruta0(){
  const nu = performance.now(), dt = Math.min(0.1, (nu - sist) / 1000); sist = nu;
  uppdatera(dt);
  KN = [];
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.imageSmoothingEnabled = false;
  ritaScen();
  // receptionen går att trycka på (disken och kön)
  yta(sx(26), sy(-36), (GEO.KO0 + 3 - 26) * 2 + 40, 76, () => checkaIn('du'), 'disk');
  ritaBotten();
  ritaHUD();
  if(T.modal) ritaModal();
  ritaGuide();
  for(const k of T.konf) rit(G.konfetti(k.i), k.x, k.y);
  if(T.toast){ const a = Math.min(1, (3 - (T.t - T.toast.t)) * 3), w = jamn(Math.min(W - 24, 360)), x = jamn((W - w) / 2), y = VY0 + 6;
    g.globalAlpha = Math.max(0, a); const th = 22 + Math.ceil(textBredd(T.toast.text, 13) / (w - 60)) * 16; rit(G.pergament(w >> 1, jamn(th) >> 1), x, y);
    if(T.toast.ikon) rit(G.ikon(T.toast.ikon), x + 8, y + th / 2 - 16); txtBryt(T.toast.text, x + 46, y + 14, w - 56, { size: 13, rad: 16 }); g.globalAlpha = 1; }
  requestAnimationFrame(ruta0);
}

// ================= start =================
async function start(){
  storlek(); window.addEventListener('resize', storlek);
  try { await Promise.race([Promise.all([document.fonts.load('16px "Pix"'), document.fonts.load('700 16px "Pix"')]), new Promise(r => setTimeout(r, 1500))]); } catch { /* ok */ }
  const ny = ladda();
  S.sessioner = (S.sessioner || 0) + 1;
  const idag = dagNyckel(); if(!S.dagar.includes(idag)){ S.dagar.push(idag); S.dagar = S.dagar.slice(-60); }
  PF.startaStats(!ny && S.sessioner > 1);
  T.startTid = NU();
  nyttPass();
  tidBorta();
  spara();
  PF.startaButik(() => {});
  PF.startaNotiser({ lage: () => { const tak = (S.ager.guldnyckel || S.ager.femstjarne ? 24 : 8) * 3600e3; return { kassaFull: S.guide.klar && (S.pers.rec || harBo()) ? NU() + tak : null, hotell: HOTELL() }; },
    serverInfo: () => ({ stjarnor: S.stj, svit: S.dag.svit, idag: S.gIdag && S.gIdag.d === dagNyckel() ? Math.min(99, S.gIdag.n) : 0 }), oppnad: () => {} });
  PF.startaUppdatering();
  if(!T.modal && S.guide.klar && dagensGava()) setTimeout(() => { if(!T.modal) T.modal = 'gava'; }, 800);
  window.SPEL = { S: () => S, T, kn: () => KN.map(k => ({ id: k.id, x: k.x, y: k.y, w: k.w, h: k.h })), nyStjarna, checkaIn, guideKlar, spara, ladda: () => { ladda(); }, kopRum, uppgradera, kopDetalj, G, rumLage };
  requestAnimationFrame(ruta0);
}
start();
