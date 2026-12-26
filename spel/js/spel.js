// Hotel Tycoon: Pixel Resort – spelet. Ett strandpensionat i genomskärning: gästerna kliver av bussen, ställer sig i kö,
// checkas in i receptionen, sover i sina rum och betalar när de checkar ut. Rummen städas, uppgraderas och byggs ut
// våning för våning. Stjärnorna (1–5) styr allt: varje ny stjärna ger en ny våning, en ny gästtyp och en ny anläggning.
// All grafik i grafik.js (Drömgården-stilen, 1 bildpunkt = 2×2 CSS-pixlar). Allt mot telefonen i plattform.js.
import { L, LANG, LANGS, setLang, langName } from './i18n.js';
import * as G from './grafik.js';
import * as FJ from './fjall.js';
import * as FIG from './gast.js';
import { ljud, ljudStart, musik, installning, satt as sattLjud } from './ljud.js';
import * as PF from './plattform.js';
import * as GC from './gamecenter.js';
import { VERSION, AI_LJUD, BESOK_PA } from './config.js';
import { regler, vistelse, STAD, UPPDRAG, BOK_DIA, FEST, KOMPIS, DETALJ_PLUS, detaljTak, detaljPris, rumFaktor, ANL_MIN, UTB, UTB_BONUS, hoppPris, BORTA_MIN, BORTA_TAK, LIFT_BONUS } from './balans.js';

const cv = document.getElementById('spel'), g = cv.getContext('2d');
const GEO = G.GEO;
const Q = new URLSearchParams(location.search);
const SPAR = 'pixelresort.spar';
const NU = () => Date.now();
const dagNyckel = (t = NU()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// ================= regler och tal =================
// hotell ett är Solgläntan vid havet, hotell två Fjällstugan (S.hotell = 2, öppnas när det första har högsta betyget)
const fjall = () => S?.hotell === 2;
const VG = (n) => fjall() && FJ[n] || G[n];   // grafiken för det hotell som visas
const HOTELLNAMN = (n) => n === 2 ? L(['Pine Lodge', 'Fjällstugan']) : L(['Sunny Cove', 'Solgläntan']);
const HOTELL = () => HOTELLNAMN(S?.hotell || 1);
const SKYLTNAMN = () => S.husnamn ? S.husnamn : LANG === 'tr' ? HOTELL().replace(/i/g, 'İ') : HOTELL();   // skylten har versaler, och turkiskans i blir İ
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
const ANLNAMN1 = Object.fromEntries(Object.entries(ANL).map(([k, a]) => [k, a.namn]));
const ANL2 = { restaurang: { ikon: 'krog', namn: ['Tavern', 'Krog'] }, pool: { ikon: 'tunna', namn: ['Hot tub', 'Badtunna'] }, spa: { ikon: 'bastu', namn: ['Sauna', 'Bastu'] }, takterrass: { ikon: 'stjarna', namn: ['Sky bar', 'Skybar'] } };
const NIVA = [null, { namn: ['Simple', 'Enkel'], bas: 12 }, { namn: ['Standard', 'Standard'], bas: 28 }, { namn: ['Comfort', 'Komfort'], bas: 60 }, { namn: ['Luxury', 'Lyx'], bas: 130 }];
const DETALJER = [['softer pillows', 'mjukare kuddar'], ['fresh flowers', 'färska blommor'], ['better mattress', 'skönare madrass'], ['breakfast in bed', 'frukost på sängen']];
const TYPER = {
  ryggsack: { stj: 1, mult: 1, namn: ['Backpacker', 'Ryggsäckare'] },
  familj: { stj: 2, mult: 1.3, namn: ['Family', 'Familj'] },
  affar: { stj: 3, mult: 1.7, namn: ['Business guest', 'Affärsresenär'] },
  film: { stj: 4, mult: 2.5, namn: ['Film star', 'Filmstjärna'] },
  kung: { stj: 5, mult: 4, namn: ['Royal guest', 'Kunglig gäst'] },
};
const TYPER2 = { ryggsack: ['Skier', 'Skidåkare'], familj: ['Sledging family', 'Pulkafamilj'], affar: ['Mountain guide', 'Fjällguide'], film: ['Ski champion', 'Skidstjärna'], kung: ['Royal winter guest', 'Kunglig vintergäst'] };
const ONSKAN = {
  hav: { stj: 1, ikon: 'hav', namn: ['a sea view', 'havsutsikt'] },
  fint: { stj: 1, ikon: 'lyx', namn: ['a Comfort room or better', 'ett Komfortrum eller finare'] },
  mat: { stj: 2, ikon: 'mat', namn: ['the restaurant', 'restaurangen'] },
  pool: { stj: 3, ikon: 'pool', namn: ['the pool', 'poolen'] },
  spa: { stj: 4, ikon: 'spa', namn: ['the spa', 'spaet'] },
};
const ONSKAN2 = { hav: { ikon: 'fjall', namn: ['a mountain view', 'fjällutsikt'] }, mat: { ikon: 'krog', namn: ['the tavern', 'krogen'] }, pool: { ikon: 'tunna', namn: ['the hot tub', 'badtunnan'] }, spa: { ikon: 'bastu', namn: ['the sauna', 'bastun'] } };
// samma regler i båda hotellen, men egna namn och bilder: de följer S.hotell
for(const [bas, ny] of [[ANL, ANL2], [ONSKAN, ONSKAN2], [TYPER, Object.fromEntries(Object.entries(TYPER2).map(([k, namn]) => [k, { namn }]))]]) for(const k in ny) for(const f in ny[k]){ const ett = bas[k][f], tva = ny[k][f]; Object.defineProperty(bas[k], f, { enumerable: true, get: () => fjall() ? tva : ett }); }
const PERS = {
  rec: { max: 5, namn: ['Receptionist Rut', 'Receptionisten Rut'], ikon: 'personal' },
  stad: { max: 4, namn: ['Housekeepers', 'Städare'], ikon: 'kvast' },
  stadfart: { max: 4, namn: ['Faster cleaning', 'Snabbare städning'], ikon: 'turbo' },
  kock: { max: 4, namn: ['Chef Pierre', 'Kocken Pierre'], ikon: 'kock' },
  bo: { max: 1, namn: ['Bellhop Bo', 'Piccolon Bo'], ikon: 'vaska' },
  lift: { max: 5, namn: ['Ski lift', 'Skidlift'], ikon: 'lift' },   // bara i Fjällstugan
};
const persKvar = (k) => k !== 'lift' || fjall();
const REC_TAKT = [0, 5, 4, 3.2, 2.5, 2];
const DAGKORT = [{ m: 200 }, { d: 5 }, { m: 400 }, { d: 10 }, { m: 600, d: 15, mys: 1 }, { m: 900 }, { m: 2000, d: 40, stor: 1 }];
const KO_MAX = 7;

// ================= sparfilen =================
function nytt(){
  return { v: 2, mynt: 30, dia: 10, stj: 1, rum: { 101: { niva: 1 }, 102: { niva: 1 }, 201: { niva: 1 } }, anl: {}, pers: { rec: 0, stad: 0, stadfart: 0, kock: 0, bo: 0, lift: 0 },
    gaster: 0, nojda: 0, ager: {}, tema: {}, guide: { steg: 0, klar: false }, dag: { senast: '', index: 0, svit: 0, tagen: '' }, vip: { dag: '' }, sist: NU(),
    takt: 0, sessioner: 0, erbj: {}, turbo: 0, skapad: NU(), dagar: [], forsta: {}, tx: [], notisFragad: false, vipKlar: 0 };
}
let S;
function ladda(){
  let s = null; try { s = JSON.parse(localStorage.getItem(SPAR) || 'null'); } catch { /* ok */ }
  const ny = !s;
  S = Object.assign(nytt(), s || {});
  S.pers = Object.assign(nytt().pers, S.pers || {}); S.hotell = S.hotell || 1; for(const n in S.vila || {}) S.vila[n].pers = Object.assign(nytt().pers, S.vila[n].pers || {}); S.guide = Object.assign({ steg: 0, klar: false }, S.guide || {});
  // sparfiler från 1.0–1.1.0 har v = 1 och behåller sina priser och mål. Den som redan köpt Guldnyckeln behåller hela intäkten borta.
  if(s && !(s.v >= 2)) S.v = 1;
  if(s && !s.pass){ S.pass = []; if(S.v < 2 && (S.ager?.guldnyckel || S.ager?.femstjarne)) S.helBorta = true; }
  S.pass = S.pass || []; S.passNu = S.passNu || 0; S.tips = S.tips || {}; S.bok = S.bok || {};
  S.dag = Object.assign(nytt().dag, S.dag || {}); S.forsta = S.forsta || {}; S.erbj = S.erbj || {};
  return ny;
}
// Det som hör till ett hotell. Resten (diamanter, köp, uppdrag, Gästboken, gåvor) delas. Det andra hotellet vilar i S.vila[n].
const HFALT = ['v', 'mynt', 'stj', 'rum', 'anl', 'pers', 'gaster', 'nojda', 'pass', 'passNu', 'takt', 'femKlar', 'tema'];
const nyttHotell = () => ({ v: 3, mynt: 300, stj: 1, rum: { 101: { niva: 1 }, 102: { niva: 1 }, 201: { niva: 1 } }, anl: {}, pers: nytt().pers, gaster: 0, nojda: 0, pass: [], passNu: 0, takt: 0, femKlar: false, tema: {} });
const hotellTva = () => S.hotell === 2 || !!S.vila?.[2], tvaOppet = () => hotellTva() || !!S.femKlar;
const hotellData = (n) => (S.hotell || 1) === n ? S : S.vila?.[n];
function bytHotell(n){
  const nu = S.hotell || 1; if(n === nu || n === 2 && !tvaOppet()) return;
  const forsta = n === 2 && !hotellTva(), ner = { sist: NU() }; for(const f of HFALT) ner[f] = S[f];
  const upp = S.vila?.[n] || nyttHotell(); S.vila = { ...(S.vila || {}), [nu]: ner }; delete S.vila[n];
  for(const f of HFALT) S[f] = upp[f]; S.hotell = n; S.sist = upp.sist || NU();
  Object.assign(T, nyKorning(), { t: T.t, startTid: NU(), visM: S.mynt, visD: S.dia, erbjVisat: T.erbjVisat, rutT0: T.t });
  if(NU() - S.sist >= 120e3) nyttPass(); tidBorta(); T.visM = S.mynt - (T.mdata?.fick || 0);
  ljud('buss'); PF.h('hotell_byte', { plats: n === 2 ? 'fjall' : 'strand' });
  if(forsta){ PF.h('fjall_oppnat'); konfetti(100); ljud('fanfar'); T.modal = 'belon'; T.mdata = { ikon: 'fjall', kort: 2, titel: L(['Welcome to {0}!', 'Välkommen till {0}!'], HOTELL()), text: L(['A new hotel with its own coins and its own staff. Your diamonds, your purchases and Bo come with you, and {0} keeps earning while you are here.', 'Ett nytt hotell med egen kassa och egen personal. Diamanterna och det du har köpt följer med, och {0} tjänar pengar medan du är här.'], HOTELLNAMN(1)) }; }
  spara();
}
let sparT = 0;
function spara(){ S.sist = NU(); try { localStorage.setItem(SPAR, JSON.stringify(S)); } catch { /* fullt */ } }

// ================= körtid =================
const nyKorning = () => ({ t: 0, gaster: [], ko: [], rum: {}, buss: { x: 400, lage: 'borta', t: 0 }, nastaBuss: 1.5, flyt: [], konf: [], modal: null, mdata: null, mscroll: 0,
  toast: null, cam: 0, recT: 0, boT: 0, assT: 0, idag: 0, intaktMin: [], erbjVisat: false, tryck: null, missade: 0, vipVantar: false, lastTakt: NU(), guideVantar: 0, flyg: [], fx: [], stadare: [], invig: [], visM: 0, visD: 0, holdM: 0, holdD: 0, studsM: -9, studsD: -9, camMal: null, vaxer: null, sak: null, tips: null, kod: '' });
let T = nyKorning();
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
const bonus = () => { let b = 0; for(const id in ANL) if(anlKlar(id)) b += ANL[id].bonus + UTB_BONUS * (anlNiva(id) - 1); if(anlKlar('restaurang')) b += 0.1 * S.pers.kock; if(fjall()) b += LIFT_BONUS * (S.pers.lift || 0); return b; };
const harBo = () => S.pers.bo > 0 || S.ager.valkomst;
const turbo = () => S.turbo > NU();
const ordning = (id) => RUM_IDS.indexOf(id);
const uppgPris = (id) => { const n = S.rum[id]?.niva || 1; return n >= 4 ? 0 : Math.round(regler(S.v).uppg[n] * rumFaktor(ordning(id))); };
const detaljer = (id) => S.rum[id]?.plus || 0;
const detPris = (id) => detaljer(id) < detaljTak(S.rum[id]?.niva || 1) ? detaljPris(detaljer(id), ordning(id)) : 0;   // 0 = inget kvar på den här nivån
const rumBas = (id, niva = S.rum[id]?.niva || 1, plus = detaljer(id)) => Math.round(NIVA[niva].bas * (1 + DETALJ_PLUS * plus));
const anlPris = (id) => regler(S.v).anl[id], persPris = (k) => regler(S.v).pers[k]?.[(S.pers[k] || 0) + 1] ?? Infinity;
const nastaUtb = (id) => anlKlar(id) && !S.anl[id].utb ? UTB[id][anlNiva(id)] || null : null;   // utbyggnaden som går att köpa härnäst
const rumFritt = () => !S.guide.klar && S.guide.steg === 5 && !S.forsta.rum;   // guidens rum bjuder huset på
const rumPris = () => rumFritt() ? 0 : regler(S.v).rum[agda().length] || 999999;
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
const malIkon = (m) => ({ rum: 'plus', gaster: 'buss', nojda: 'hjarta', stad: 'kvast', anl: ANL[m.id]?.ikon, niva: m.n >= 4 ? 'lyx' : 'sang' })[m.t] || 'stjarna';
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
  VY0 = jamn(ST + 6 + 52);
  NAVY = jamn(H - SB - 8 - 52); MALY = NAVY - 50; VY1 = MALY - 4; GY = VY1 - 32;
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
  const dy = nere ? 4 : 0, cy = y + (h >> 1) - 2 + dy + (o.dy || 0);
  let tx = x + (w >> 1);
  if(o.ikon){ const iw = 32, tw = text ? textBredd(text, o.size || 15, true) : 0, tot = iw + (text ? 4 + tw : 0); const ix = x + (w - tot) / 2; rit(G.ikon(o.ikon), ix, cy - 16); tx = ix + iw + 4 + tw / 2; }
  if(text) txt(text, tx, cy, { size: o.size || 15, bold: true, align: 'center', farg: o.av ? '#645e58' : (farg === 'gul' || farg === 'gra' ? '#52301e' : '#fff8ec'), kant: farg === 'gul' || farg === 'gra' || o.av ? null : 'rgba(42,28,30,.55)', max: w - 8 });
  // tryckytan är minst 44 punkter, även när knappen ser mindre ut
  const py = Math.max(0, Math.ceil((44 - h) / 2)), px = Math.max(0, Math.ceil((44 - w) / 2));
  if(!o.av || o.alltid) yta(x - px, y - py, w + px * 2, h + py * 2, fn, id); else yta(x - px, y - py, w + px * 2, h + py * 2, () => { if(o.pris) return saknar(o.pris, id); ljud('oj'); if(o.varfor) visaToast(o.varfor); }, id);
  return { x, y, w, h };
}
function visaToast(text, ikon){ T.toast = { text, t: T.t, ikon }; }
function flyt(xb, yb, text, farg = '#fff0a0', ikon = 'mynt'){ T.flyt.push({ x: xb, y: yb, text, farg, ikon, t: T.t }); }
function konfetti(n = 60){ for(let i = 0; i < n; i++) T.konf.push({ x: W / 2 + (Math.random() - 0.5) * 120, y: H * 0.35, vx: (Math.random() - 0.5) * 320, vy: -Math.random() * 380 - 120, i, t: T.t }); }

// ================= gästerna =================
const TRAPPX = GEO.TRAPP + 7;
const BESOK = { restaurang: { x: 6, steg: 9, gor: 'mat' }, pool: { x: 14, steg: 13, gor: 'bad' }, spa: { x: 12, steg: 16, gor: 'vila' } };   // var i anläggningen gästen är, bara för ögat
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
  const typ = vip ? 'film' : valjTyp(), festar = !vip && fest() && Math.random() < 0.65;
  const gs = { id: nid++, typ, vip: !!vip, onskan: valjOnskan(vip), look: vip ? kandLook(kandNr()) : fjall() ? FIG.vinter(FIG.gast(typ, false), typ) : festar ? FIG.fest(FIG.gast(typ, false)) : FIG.gast(typ, false), kand: vip ? kandNr() : null, x, y: 0, mal: [], lage: 'tillko', dir: 2, fart: 22, vaska: (Math.random() * 5) | 0, t0: T.t };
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
  S.gaster++; if(!S.gIdag || S.gIdag.d !== dagNyckel()) S.gIdag = { d: dagNyckel(), n: 0 }; S.gIdag.n++; raknaUppdrag('gaster'); if(S.gVecka?.v !== GC.vecka()) S.gVecka = { v: GC.vecka(), n: 0 }; S.gVecka.n++;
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
  if(gs.uppfylld){ S.nojda++; raknaUppdrag('onskan'); if(gs.kand == null) frimarke(gs.typ, gs.onskan); }
  if(gs.kand != null){ if(!S.bok['vip:' + gs.kand]){ S.bok['vip:' + gs.kand] = 1; S.bokNy = 'vip:' + gs.kand; visaToast(L(['New stamp in the guest book: {0}!', 'Nytt frimärke i gästboken: {0}!'], KANDA[gs.kand]), 'krona'); } } else frimarke(gs.typ, 'besok');
  if(gs.vip && gs.uppfylld){ S.dia += 10; flygMynt(sx(rumMitt(id)), sy(G.vaningBotten(r.k) - 24), 'diamant', 4); flyt(rumMitt(id) + 6, G.vaningBotten(r.k) - 44, '+10', '#a8e4f0', 'diamant'); S.vipKlar++; }
  if(!S.forsta.betalt){ S.forsta.betalt = 1; PF.h('forsta_vinst'); }
  gs.lage = 'ut'; gs.x = rumMitt(id); gs.y = G.vaningBotten(r.k); gs.fart = harBo() ? 34 : 22;
  gs.mal = [[TRAPPX, gs.y], [TRAPPX, 0], [GEO.DORR + 4, 0], [WB + 40 - OX, 0]];
  const hus = S.guide.klar ? ['restaurang', 'pool', 'spa'].filter(a => anlKlar(a) && T.gaster.filter(q => q.besok === a).length < 2) : [];
  if(hus.length && Math.random() < 0.6){ const a = hus[(Math.random() * hus.length) | 0], ar = rutaFor(a), ab = G.vaningBotten(ar.k), plats = T.gaster.some(q => q.besok === a) ? 1 : 0;
    gs.besok = a; gs.mal.splice(1, 0, [TRAPPX, ab], [GEO.SLOT[ar.p] + BESOK[a].x + plats * BESOK[a].steg, ab, 6, BESOK[a].gor], [TRAPPX, ab]); }
  flygMynt(sx(rumMitt(id)), sy(G.vaningBotten(r.k) - 16), 'mynt', p > 200 ? 5 : 3);
  if(S.guide.steg === 2 && !S.guide.klar) guideNasta();
}
function stada(id, av){
  const rl = rumLage(id); if(rl.lage !== 'smutsig') return false;
  rl.lage = 'stadas'; rl.av = av; rl.t0 = T.t; rl.dur = av === 'du' ? 1.4 : STAD.tid / (1 + 0.35 * S.pers.stadfart);
  if(av === 'du'){ ljud('stad'); raknaUppdrag('stada'); }
  if(!S.forsta.stad){ S.forsta.stad = 1; PF.h('forsta_stadning'); }
  if(S.guide.steg === 3 && !S.guide.klar) guideNasta();
  return true;
}

// ================= städarna =================
// var och en är en figur som tar hissen till det rum som väntat längst, städar och går vidare eller tillbaka till lobbyn
const HEM = (i) => 131 + (i % 2) * 14 - (i > 1 ? 8 : 0);
function gaTill(c, x, y){ c.mal = Math.abs(c.y - y) < 1 ? [[x, y]] : [[TRAPPX, c.y], [TRAPPX, y], [x, y]]; }
function uppdateraStadare(dt){
  const l = T.stadare; while(l.length < S.pers.stad) l.push({ i: l.length, x: HEM(l.length), y: 0, mal: [], look: l.length % 2 ? LOOK.stad2 : LOOK.stad, dir: 0, gar: false, id: null, vila: 0 }); l.length = S.pers.stad;
  const tagna = new Set(l.map(c => c.id).filter(Boolean)), fart = STAD.fart * (1 + 0.25 * S.pers.stadfart);
  for(const c of l){
    if(c.id){ const rl = rumLage(c.id); if(c.mal.length ? rl.lage !== 'smutsig' : !(rl.lage === 'stadas' && rl.av === 'stadare')){ c.id = null; c.mal = c.mal.length && Math.abs(c.x - TRAPPX) < 2 ? [[TRAPPX, c.mal.length > 1 ? c.mal[0][1] : c.y]] : []; c.vila = 0; } }
    if(!c.id && !(c.mal.length === 1 && Math.abs(c.x - TRAPPX) < 2 && Math.abs(c.mal[0][1] - c.y) > 1)){
      const sm = agda().filter(id => rumLage(id).lage === 'smutsig' && !tagna.has(id)).sort((a, b) => rumLage(a).t0 - rumLage(b).t0)[0];
      if(sm){ c.id = sm; tagna.add(sm); gaTill(c, rumMitt(sm), G.vaningBotten(rutaFor(sm).k)); }
      else if(!c.mal.length && (c.y !== 0 || Math.abs(c.x - HEM(c.i)) > 1)){ c.vila += dt; if(c.vila > 1.2) gaTill(c, HEM(c.i), 0); } }
    const m = c.mal[0]; if(!m){ c.gar = false; continue; }
    const dx = m[0] - c.x, dy = m[1] - c.y, d = Math.hypot(dx, dy), steg = fart * dt; c.gar = true;
    if(Math.abs(dy) > 0.5) c.dir = dy < 0 ? 1 : 0; else if(Math.abs(dx) > 0.5) c.dir = dx < 0 ? 2 : 3;
    if(d <= steg){ c.x = m[0]; c.y = m[1]; c.mal.shift(); if(!c.mal.length){ c.gar = false; c.vila = 0; if(c.id) stada(c.id, 'stadare'); else c.dir = 0; } }
    else { c.x += dx / d * steg; c.y += dy / d * steg; }
  }
}
function ritaStadare(c){
  const x = sx(c.x), y = sy(c.y), hiss = harHiss(c), jobb = c.id && !c.mal.length;
  if(!hiss && (c.gar || jobb)) rit(G.stadvagn(), x + (c.dir === 2 && c.gar ? -36 : 8), y - 30);
  FIG.rita(g, c.look, jobb ? 'pet' : c.gar && !hiss ? 'walk' : 'idle', hiss ? 0 : jobb ? 2 : c.dir, Math.floor(T.t * (c.gar ? 11 : 5)) + c.i * 3, x, y);
}

// ================= uppdragen och Gästboken =================
// tre uppdrag om dagen. S.uppd = { dag, l: [{ t, n, v, tagen }], bonus }
// ================= strandfesten =================
// fredag, lördag och söndag, och nyårsafton. Bara lyktor, kläder och en gåva om dagen: priserna och notorna är desamma.
const fest = (t = NU()) => { if(!S?.guide.klar) return null; if(Q.has('fest')) return Q.get('fest') || 'fre'; const d = new Date(t), v = d.getDay(); return d.getMonth() === 11 && d.getDate() === 31 ? 'lor' : v === 5 ? 'fre' : v === 6 ? 'lor' : v === 0 ? 'son' : null; };
const festGava = () => { const f = fest(); if(!f || S.festTagen === dagNyckel()) return null; const b = FEST[f]; return { m: b.min ? Math.round(uppdMynt() * b.min) : 0, d: b.dia || 0 }; };
function taFest(){ const v = festGava(); if(!v) return; S.festTagen = dagNyckel(); S.mynt += v.m; S.dia += v.d; ljud('gava'); konfetti(80); if(v.m) flygMynt(W / 2, H / 2, 'mynt', 7); if(v.d) flygMynt(W / 2, H / 2, 'diamant', 4); PF.h('festgava', { plats: fest() }); spara(); }
function festRad(x, y, w){ const f = fest(), v = festGava(); rit(G.pergament(w >> 1, 36), x, y); rit(G.balbord(), x + 6, y + 12); const kn = v ? 116 : 0;
  txt(fjall() ? L(['Winter party', 'Vinterfest']) : L(['Beach party', 'Strandfest']), x + 74, y + 18, { size: 15, bold: true, max: w - 84 - kn });
  txtBryt(!f ? L(['Friday to Sunday: party guests, lanterns and a gift every day.', 'Fredag till söndag: festgäster, lyktor och en gåva varje dag.']) : v ? L(['Today\'s party gift', 'Dagens festgåva']) : L(['Party gift collected. Enjoy the lanterns!', 'Festgåvan är hämtad. Njut av lyktorna!']), x + 74, y + 40, w - 84 - kn, { size: 12, farg: '#74482c', rad: 15 });
  if(v) knapp(x + w - 122, y + 14, 114, 44, v.m ? '+' + fmt(v.m) : '+' + v.d, () => taFest(), { ikon: v.m ? 'mynt' : 'diamant', farg: 'gul', id: 'tafest', size: 15 }); }
function ritaFest(){ const n = Math.floor(T.t * 2), topp = G.vaningTopp(vaningar());
  rit(G.girlang(130, n), sx(21), sy(-GEO.LOBBY + 3)); rit(G.girlang(148, n + 1), sx(6), sy(topp - (S.stj >= 5 ? GEO.TERR - 10 : 0) - 14)); rit(G.girlang(38, n, 7), sx(GEO.BX + GEO.BB + 3), sy(-62));
  for(const [i, x] of [[0, 170], [1, -7]]) if(i === 0 || WB > 200) rit(G.fackla(Math.floor(T.t * 7) + i), sx(x), sy(-34));
  for(let i = 0; i < 3; i++){ const p = (T.t * 0.35 + i / 3) % 1; rit(G.not(i), sx(128 + i * 9) + Math.sin(p * 9 + i) * 5, sy(-22 - p * 20), Math.min(1, (1 - p) * 2, p * 5)); } }
function dagensUppdrag(){
  if(S.uppd?.dag === dagNyckel()) return S.uppd;
  const d = new Date(), fro = d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate(), typer = Object.keys(UPPDRAG.n).filter(t => t !== 'kop' || S.guide.klar), l = [];
  for(let i = 0; l.length < 3; i++){ const t = typer[(fro * 2 + i * (1 + fro % 2 * 2)) % typer.length]; if(!l.some(u => u.t === t)) l.push({ t, n: UPPDRAG.n[t](S.stj), v: 0 }); else if(i > 20) break; }
  S.uppd = { dag: dagNyckel(), l, bonus: false }; return S.uppd;
}
function raknaUppdrag(t, n = 1){ if(!S.guide.klar) return; for(const u of dagensUppdrag().l) if(u.t === t && u.v < u.n){ u.v = Math.min(u.n, u.v + n); if(u.v >= u.n){ visaToast(L(['Task done! Collect it under Gift.', 'Uppdraget är klart! Hämta det under Gåva.']), 'bock'); ljud('pling'); } } }
const uppdText = (u) => ({ gaster: L(['Check in {0} guests', 'Checka in {0} gäster'], u.n), onskan: L(['Fulfil {0} wishes', 'Uppfyll {0} önskningar'], u.n), stada: L(['Clean {0} rooms yourself', 'Städa {0} rum själv'], u.n), kop: L(['Buy {0} things for the hotel', 'Köp {0} saker till hotellet'], u.n) })[u.t];
const UPPD_IKON = { gaster: 'buss', onskan: 'hjarta', stada: 'kvast', kop: 'hammare' };
const uppdMynt = () => Math.max(UPPDRAG.minst * S.stj, Math.round((S.takt || 0) * UPPDRAG.min));
function taUppdrag(u){ if(u.v < u.n || u.tagen) return; const m = uppdMynt(); u.tagen = true; S.mynt += m; ljud('kassa'); flygMynt(W / 2, H / 2, 'mynt', 6); PF.h('uppdrag_klart', { plats: u.t });
  const D = S.uppd; if(D.l.every(x => x.tagen) && !D.bonus){ D.bonus = true; S.dia += UPPDRAG.dia; flygMynt(W / 2, H / 2 + 60, 'diamant', 5); konfetti(60); ljud('gava'); PF.h('uppdrag_alla'); visaToast(L(['All three done: +{0} diamonds!', 'Alla tre klara: +{0} diamanter!'], UPPDRAG.dia), 'diamant'); } spara(); }
// Gästboken: en sida per gästsort, ett frimärke för besöket och ett för varje uppfylld önskan. S.bok = { 'familj:hav': 1 }, S.bokTagen = { familj: 1 }
const BOKRAD = ['besok', 'hav', 'fint', 'mat', 'pool', 'spa'];
const HALSNING = { besok: ['What a lovely little hotel. We will be back!', 'Vilket mysigt hotell. Vi kommer tillbaka!'], hav: ['I woke up to the sound of the waves.', 'Jag vaknade till ljudet av vågorna.'], fint: ['The bed was so soft that I missed breakfast.', 'Sängen var så skön att jag missade frukosten.'], mat: ['Pierre makes the best fish soup on the coast.', 'Pierre gör kustens godaste fisksoppa.'], pool: ['I only got out of the pool to sleep.', 'Jag gick bara upp ur poolen för att sova.'], spa: ['After the spa I forgot what day it was.', 'Efter spaet glömde jag vilken dag det var.'] };
const bokTyp = (t) => t !== 'vip' && fjall() ? 'f_' + t : t;
function frimarke(typ, vad){ const k = bokTyp(typ) + ':' + vad; S.bok = S.bok || {}; if(S.bok[k]) return; S.bok[k] = 1; S.bokNy = k; if(S.guide.klar && S.gaster > 5){ visaToast(L(['New stamp in the guest book: {0}!', 'Nytt frimärke i gästboken: {0}!'], L(TYPER[typ].namn)), 'guide'); } }
const BOKLOOK = {}, bokLook = (t) => { const k = bokTyp(t); if(!BOKLOOK[k]){ const l = FIG.gast(t, false, fro(Object.keys(TYPER).indexOf(t) * 7 + 3)); BOKLOOK[k] = fjall() ? FIG.vinter(l, t) : l; } return BOKLOOK[k]; };
// de kända gästerna: dagens VIP är en ny person varje dag, i ordning, och får ett eget frimärke
const KANDA = ['Stella Nova', 'Don Paolo', 'Captain Brine', 'Lady Ottilia', 'DJ Pinball', 'Chef Marlène', 'Baron von Schnur', 'Ruby Vega', 'Professor Pip', 'Count Olivier', 'Mimi Laurent', 'Sir Archibald', 'Coco Marina', 'Maestro Bellini'];
const kandNr = () => (S.vipNr || 0) % KANDA.length;
const kandLook = (n) => BOKLOOK['vip' + n] || (BOKLOOK['vip' + n] = FIG.gast(['film', 'kung', 'familj', 'film', 'affar', 'film', 'kung', 'film', 'affar', 'kung', 'film', 'affar', 'familj', 'film'][n], false, fro(n * 97 + 41)));
const fro = (n) => () => { n = (n * 16807 + 11) % 2147483647; return n / 2147483647; };
const kandFull = () => KANDA.every((_, i) => S.bok?.['vip:' + i]);
const bokFull = (typ) => typ === 'vip' ? kandFull() : BOKRAD.every(v => S.bok?.[bokTyp(typ) + ':' + v]);
const gavaPrick = () => dagensGava() || !!festGava() || S.guide.klar && (dagensUppdrag().l.some(u => u.v >= u.n && !u.tagen) || [...Object.keys(TYPER), 'vip'].some(t => bokFull(t) && !S.bokTagen?.[bokTyp(t)]));
const HALSNING2 = { besok: ['The snow was perfect and the porridge even better.', 'Snön var perfekt och gröten ännu bättre.'], hav: ['I counted eleven peaks from my bed.', 'Jag räknade till elva toppar från sängen.'], fint: ['A sheepskin rug and a fire. I never went skiing.', 'Fårskinn och brasa. Jag kom aldrig ut på skidor.'], mat: ['I lost my bread in the fondue. Twice.', 'Jag tappade brödet i fonduen. Två gånger.'], pool: ['Warm water, cold nose, northern lights.', 'Varmt vatten, kall näsa och norrsken.'], spa: ['Sauna first, then a roll in the snow!', 'Först bastu, sedan en rullning i snön!'] };
function taSida(typ){ if(!bokFull(typ) || S.bokTagen?.[bokTyp(typ)]) return; S.bokTagen = { ...(S.bokTagen || {}), [bokTyp(typ)]: 1 }; S.dia += BOK_DIA; flygMynt(W / 2, H / 2, 'diamant', 6); konfetti(60); ljud('gava'); PF.h('bok_sida', { plats: typ }); spara(); }

// ================= uppdatering (varje bildruta) =================
function uppdatera(dt){
  T.t += dt; window.balans8?.tick(dt);
  // bussen
  const B = T.buss;
  if(B.lage === 'borta'){ T.nastaBuss -= dt; if(S.hotell === 2 && !S.gaster && !T.ko.length && !T.gaster.length) T.nastaBuss = 0; if(T.nastaBuss <= 0 && (!S.guide.klar ? T.ko.length + T.gaster.filter(x => x.lage === 'tillko').length < 3 : true)){ B.lage = 'kommer'; B.x = WB - OX + 10; ljud('buss'); } }
  else if(B.lage === 'kommer'){ B.x -= 70 * dt; if(B.x <= 150){ B.x = 150; B.lage = 'star'; B.t = T.t;
      const nyGuide = !S.guide.klar && !S.forsta.buss;
      let n = nyGuide ? 3 : 1 + ((Math.random() * (1.6 + S.stj * 0.45)) | 0);
      const vip = S.guide.klar && S.vip.dag !== dagNyckel();
      if(vip){ S.vip.dag = dagNyckel(); }
      for(let i = 0; i < n; i++){ const gs = nyGast(158 + i * 6, vip && i === 0); gs.vantar = i * 0.45; }
      if(vip){ visaToast(L(['{0} has arrived! Give them what they wish for.', '{0} har kommit! Ge hen det hen önskar.'], KANDA[kandNr()]), 'krona'); S.vipNr = (S.vipNr || 0) + 1; }
      S.forsta.buss = 1; } }
  else if(B.lage === 'star'){ if(T.t - B.t > 2.2){ B.lage = 'aker'; } }
  else if(B.lage === 'aker'){ B.x += 80 * dt; if(B.x > WB - OX + 70){ B.lage = 'borta'; T.nastaBuss = Math.max(5, 12 - S.stj * 1.2) * (S.guide.klar ? 1 : 0.6); } }
  // gästerna går
  for(const gs of T.gaster){
    if(gs.vantar > 0){ gs.vantar -= dt; continue; }
    if(gs.paus > 0){ gs.paus -= dt; gs.gar = false; if(gs.paus <= 0){ gs.gor = null; gs.besok = null; } continue; }
    if(gs.lage === 'tillko'){ stallIKo(gs); }
    if(gs.lage === 'irum') continue;
    const m = gs.mal[0]; if(!m){ gs.gar = false; continue; }
    const dx = m[0] - gs.x, dy = m[1] - gs.y, d = Math.hypot(dx, dy), steg = gs.fart * dt;
    gs.gar = true;
    if(Math.abs(dy) > 0.5){ gs.dir = dy < 0 ? 1 : 0; } else if(Math.abs(dx) > 0.5) gs.dir = dx < 0 ? 2 : 3;
    if(d <= steg){ gs.x = m[0]; gs.y = m[1]; gs.mal.shift(); if(m[2]){ gs.paus = m[2]; gs.gor = m[3]; gs.dir = 0; }
      if(!gs.mal.length){ gs.gar = false;
        if(gs.lage === 'tillrum'){ gs.lage = 'irum'; const rl = rumLage(gs.rum); rl.lage = 'upptagen'; rl.t0 = T.t; rl.dur = ((!S.guide.klar || S.hotell === 2) && S.gaster <= 1) ? 4 : vistelse(agda().length); ljud('dorr'); }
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
  uppdateraStadare(dt);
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
  if(S.guide.klar && !T.modal && !T.vaxer && !T.invig.length && aktuellaMal().length && aktuellaMal().every(malKlart) && !(S.stj >= 5 && S.femKlar)) nyStjarna();
  // räknarna i HUD följer efter mynten som flyger
  for(const f of T.flyg) if(!f.framme && T.t >= f.t + 0.7){ f.framme = true; if(f.typ === 'mynt') T.studsM = T.t; else T.studsD = T.t; }
  T.flyg = T.flyg.filter(f => !f.framme);
  if(T.holdM > T.t + 5 && T.modal !== 'valkommen') T.holdM = 0;
  const folj = (v, m, hall) => v > m ? m : T.t < hall ? v : m - v < 1 ? m : v + Math.max(1, (m - v) * Math.min(1, dt * 7));
  T.visM = folj(T.visM, S.mynt, T.holdM); T.visD = folj(T.visD, S.dia, T.holdD);
  if(T.camMal != null){ const m = Math.max(0, Math.min(T.maxCam || 0, T.camMal)); T.cam += (m - T.cam) * Math.min(1, dt * 6); if(Math.abs(m - T.cam) < 0.5 && !T.vaxer){ T.cam = m; T.camMal = null; } }
  T.fx = T.fx.filter(f => T.t - f.t < 1.3);
  if(T.vaxer && T.t - T.vaxer.t > VAX_TID + 0.3){ const d = T.vaxer.d; T.vaxer = null; T.modal = 'stjarna'; T.mdata = d; PF.gladtOgonblick('stjarna', speldagar()); }
  if(T.invig.length && !T.modal && !T.vaxer && !T.sak){ const v = T.invig[0];
    if(!v.t){ v.t = T.t; visaPlats(v.id); T.fx.push({ typ: 'dorr', id: v.id, t: T.t + 0.35 }); }
    else if(T.t - v.t > 1.6){ T.invig.shift(); belonAnl(v.id, v.utb); } }
  if(T.fragaNotis && T.t > T.fragaNotis.t && !T.modal && !T.sak){ T.modal = 'notis'; T.mdata = { id: T.fragaNotis.id }; S.notisFragad = true; T.fragaNotis = null; }
  valjTips(dt);
  // flytande texter och konfetti
  T.flyt = T.flyt.filter(f => T.t - f.t < 1.4);
  for(const k of T.konf){ k.vy += 600 * dt; k.x += k.vx * dt; k.y += k.vy * dt; }
  T.konf = T.konf.filter(k => k.y < H + 20);
  if(T.toast && T.t - T.toast.t > 3) T.toast = null;
  // erbjudanden
  kollaErbjudanden();
  sparT += dt; if(sparT > 5){ sparT = 0; spara(); }
}
const VAX_TID = 1.5;
// kameran går till en våning (0 = lobbyn) eller en anläggning
function visaPlats(id){ const r = platsRuta(id); T.camMal = ((VY0 + VY1) / 2 - GY) / 2 - (r.yb + r.hb / 2); }
// platsen för ett rum eller en anläggning, i bildpunkter och skärmpunkter
function platsRuta(id){ if(id === 'takterrass'){ const yb = G.vaningTopp(vaningar()) - GEO.TERR; return { xb: GEO.BX + 2, yb, wb: GEO.BB - 4, hb: GEO.TERR }; } const r = rutaFor(id); return { xb: GEO.SLOT[r.p], yb: G.vaningTopp(r.k) + GEO.BJALK, wb: GEO.SB, hb: GEO.VAN - GEO.BJALK }; }
function byggGlimt(id){ T.fx.push({ typ: 'bygg', id, t: T.t }); visaPlats(id); }
// mynt eller diamanter flyger i en båge från (x, y) till räknaren i HUD
function flygMynt(x, y, typ = 'mynt', n = 4){
  if(T.flyg.length > 50) return; y = Math.max(VY0, Math.min(MALY, y));
  if(typ === 'mynt'){ if(T.visM >= S.mynt - 1 || T.holdM > T.t + 5 || T.flyg.length === 0) T.holdM = T.t + 0.7; } else T.holdD = T.t + 0.7;
  for(let i = 0; i < n; i++) T.flyg.push({ x: x + (Math.random() - 0.5) * 24, y: y + (Math.random() - 0.5) * 16, b: 40 + Math.random() * 50, t: T.t + i * 0.06, typ });
}
function ritaFlyg(){
  const [mx, dx] = [HUDX.m, HUDX.d], ty = ST + 28;
  for(const f of T.flyg){ if(T.t < f.t) continue; const p = Math.min(1, (T.t - f.t) / 0.7), e = p * p * (3 - 2 * p), tx = f.typ === 'mynt' ? mx : dx; rit(G.ikon(f.typ), f.x + (tx - f.x) * e - 16, f.y + (ty - f.y) * e - Math.sin(Math.PI * p) * f.b * 0.4 - 16); }
}
const HUDX = { m: 110, d: 220 };
// det spelaren kan köpa härnäst: det billigaste av ett nytt rum, en anläggning och en ny nivå
function nastaKop(){
  const l = []; if(ledigaRutor().length) l.push([rumPris(), L(['New room {0}', 'Nytt rum {0}'], ledigaRutor()[0].id)]);
  for(const id in ANL) if(!S.anl[id] && S.stj >= ANL[id].stj) l.push([anlPris(id), L(ANL[id].namn)]); else { const u = nastaUtb(id); if(u && S.stj >= u.stj) l.push([u.pris, L(['{0}: size {1}', '{0}: storlek {1}'], L(ANL[id].namn), anlNiva(id) + 1)]); }
  for(const id of agda()) if(uppgPris(id)) l.push([uppgPris(id), L(['Room {0}: {1}', 'Rum {0}: {1}'], id, L(NIVA[S.rum[id].niva + 1].namn))]);
  l.sort((a, b) => a[0] - b[0]); return l.find(x => x[0] > S.mynt) || l[0] || null;
}
function harnastText(){ const n = nastaKop(); return n ? L(['Next: {0} for {1} coins', 'Härnäst: {0} för {1} mynt'], n[1], fmt(n[0])) : ''; }

function utbKlar(id){ const a = S.anl[id]; a.niva = (a.niva || 1) + 1; delete a.utb; }
function oppnadAnl(id, utb){
  T.invig.push({ id, utb }); spara();   // dörrarna öppnas på plats först, sedan kommer rutan
}
function belonAnl(id, utb){
  ljud('fanfar'); konfetti(50);
  T.modal = 'belon'; T.mdata = { ikon: ANL[id].ikon, anl: id, stort: [[null, '+' + Math.round((utb ? UTB_BONUS : ANL[id].bonus) * 100) + ' %']], harnast: harnastText(), titel: utb ? L(['{0}: size {1}', '{0}: storlek {1}'], L(ANL[id].namn), anlNiva(id)) : L(['{0} is open!', '{0} har öppnat!'], L(ANL[id].namn)), text: L(['on every bill', 'på varje nota']) };
  PF.gladtOgonblick('anlaggning', speldagar());
  spara();
}
function nyStjarna(){
  if(S.stj >= 5){ S.femKlar = true; T.modal = 'belon'; T.mdata = { ikon: 'kronor', titel: L(['A five-star hotel!', 'Ett femstjärnigt hotell!']), text: fjall() ? L(['The hotel guide gives {0} its highest rating. You now run two five-star hotels!', 'Hotellguiden ger {0} sitt högsta betyg. Nu driver du två femstjärniga hotell!'], HOTELL()) : L(['The hotel guide gives {0} its highest rating. A new hotel in the mountains is waiting for you: {1}!', 'Hotellguiden ger {0} sitt högsta betyg. Ett nytt hotell i fjällen väntar på dig: {1}!'], HOTELL(), HOTELLNAMN(2)) };
    ljud('fanfar'); konfetti(120); PF.h(fjall() ? 'fjall_fem_stjarnor' : 'fem_stjarnor'); PF.gladtOgonblick('femstjarnor', speldagar()); spara(); return; }
  S.stj++; ljud('fanfar'); konfetti(100); T.modal = null; T.sak = null; T.cam = Math.min(T.cam, T.maxCam || 0);
  const nyTyp = Object.values(TYPER).find(t => t.stj === S.stj), nyAnl = Object.values(ANL).find(a => a.stj === S.stj);
  T.vaxer = { t: T.t, h: S.stj >= 5 ? GEO.TERR - 10 : GEO.VAN, d: { nyTyp, nyAnl, vaning: VANING_STJ.indexOf(S.stj) } }; T.camMal = 1e6; ljud('bygg');   // taket lyfts och våningen byggs, sedan kommer rutan
  PF.h((fjall() ? 'fjall_stjarna_' : 'stjarna_') + S.stj); window.balans8?.niva(S.stj + (fjall() ? 5 : 0));
  S.dia += 10;
  spara();
}

// ================= köp i spelet (mynt och diamanter) =================
function kopRum(id){
  const p = rumPris(); if(S.mynt < p){ ingaMynt(p); return; }
  S.mynt -= p; PF.spelkop('rum', p, 'mynt'); raknaUppdrag('kop'); S.rum[id] = { niva: 1 }; ljud('bygg'); konfetti(30); T.modal = null; T.mdata = null; byggGlimt(id);
  const r = rutaFor(id); flyt(rumMitt(id) - 6, G.vaningBotten(r.k) - 30, L(['New room!', 'Nytt rum!']), '#fff8ec', 'sang');
  if(!S.forsta.rum){ S.forsta.rum = 1; PF.h('forsta_rum'); }
  if(S.guide.steg === 5 && !S.guide.klar){ guideNasta(); T.modal = null; }
  spara();
}
function uppgradera(id){
  const p = uppgPris(id); if(!p) return; if(S.mynt < p){ ingaMynt(p); return; }
  S.mynt -= p; PF.spelkop('niva_' + (S.rum[id].niva + 1), p, 'mynt'); raknaUppdrag('kop'); S.rum[id].niva++; ljud('bygg'); if(T.modal === 'rum') T.modal = null; byggGlimt(id);
  const r = rutaFor(id); flyt(rumMitt(id) - 6, G.vaningBotten(r.k) - 30, L(NIVA[S.rum[id].niva].namn), '#fff8ec', 'sang');
  if(S.rum[id].niva === 4 && !S.erbj.lyx && !T.erbjVisat && (S.erbj.valkomst || S.ager.valkomst) && !S.ager.lyxsvit && !S.ager.femstjarne){ S.erbj.lyx = NU(); setTimeout(() => { if(!T.modal && !T.erbjVisat) visaErbj('lyxsvit'); }, 900); }
  spara();
}
function kopDetalj(id){
  const p = detPris(id); if(!p) return; if(S.mynt < p){ ingaMynt(p); return; }
  S.mynt -= p; PF.spelkop('detalj', p, 'mynt'); raknaUppdrag('kop'); S.rum[id].plus = detaljer(id) + 1; ljud('bygg');
  const r = rutaFor(id); flyt(rumMitt(id) - 6, G.vaningBotten(r.k) - 30, `+${Math.round(DETALJ_PLUS * 100)} %`, '#fff8ec', 'sang'); T.fx.push({ typ: 'detalj', id, t: T.t }); spara();
}
function byggAnl(id){
  const a = ANL[id], utb = nastaUtb(id), pris = utb ? utb.pris : anlPris(id), min = ANL_MIN[id][anlNiva(id)];
  if(S.anl[id] && !utb || utb && S.stj < utb.stj) return;
  if(S.mynt < pris){ ingaMynt(pris); return; }
  const tid = { start: NU(), slut: NU() + min * 60000 };
  S.mynt -= pris; PF.spelkop(id + (utb ? '_ut' : ''), pris, 'mynt'); raknaUppdrag('kop'); if(utb) S.anl[id].utb = tid; else S.anl[id] = { ...tid, klar: false }; ljud('bygg');
  T.modal = null; T.mdata = null; byggGlimt(id);
  if(PF.kanFraga() && !S.notisFragad && S.guide.klar) T.fragaNotis = { t: T.t + 1.6, id };
  visaToast(L(['Building the {0}: ready in {1}.', 'Bygger {0}: klart om {1}.'], gemen(L(a.namn)), tidText(min * 60)), a.ikon); spara();
}
const pagar = (id) => { const a = S.anl[id]; return !a ? null : !a.klar ? a : a.utb || null; };   // bygget eller utbyggnaden som pågår
const byggTid = (id) => { const b = pagar(id); return b ? Math.max(1, (b.slut - (b.start || b.slut - 60000)) / 1000) : 1; };
const diaPris = (id) => { const b = pagar(id); return b && S.hoppat ? hoppPris((b.slut - NU()) / 1000) : 0; };   // första gången är gratis
const diaText = (id) => S.hoppat ? String(diaPris(id)) : L(['Free', 'Gratis']);
function byggKlart(id){
  const b = pagar(id); if(!b) return;
  const p = diaPris(id); if(S.dia < p){ window.balans8?.valutaSlut(); visaErbj('diamantpase'); return; }
  S.dia -= p; b.slut = NU(); S.hoppat = 1; PF.h('dia_bygg', { plats: id }); if(p) PF.spelkop('bygg_' + id, p, 'dia'); if(T.modal === 'anl' || T.modal === 'bygg') T.modal = null;
}
function anstall(k){
  const P = PERS[k], n = S.pers[k]; if(n >= P.max) return; const p = persPris(k); if(S.mynt < p){ ingaMynt(p); return; }
  S.mynt -= p; PF.spelkop('pers_' + k, p, 'mynt'); raknaUppdrag('kop'); S.pers[k]++; ljud('kop'); flyt(40, -30, L(P.namn), '#fff8ec', P.ikon); spara();
}
function ingaMynt(p){ saknar(p, 'kop'); }
// ett köp som mynten inte räcker till: rutan visar hur mycket som saknas, hur lång tid det tar och vägen till butiken
function saknar(pris, plats){ ljud('oj'); if(S.mynt >= pris) return; T.sak = { pris, t: T.t }; PF.h('pengar_racker_inte', { plats: String(plats || 'kop').replace(/\d+/g, '').slice(0, 16) }); }
const taktNu = () => { const min = Math.min(5, (NU() - (T.startTid || NU())) / 60000), sum = T.intaktMin.reduce((a, [, m]) => a + m, 0); return Math.max(S.takt || 0, min > 0.5 ? sum / Math.max(1, min) : 0) * (turbo() ? 2 : 1); };
function ritaSaknar(){
  const d = T.sak; if(!d) return; if(S.mynt >= d.pris){ T.sak = null; return; }
  KN = []; const h = 178, w = jamn(Math.min(W - 20, 360)), x = jamn((W - w) / 2), y = jamn(H - SB - h - 14 + Math.max(0, 1 - (T.t - d.t) / 0.15) * 40);
  g.fillStyle = 'rgba(42,28,30,.45)'; g.fillRect(0, 0, W, H); yta(0, 0, W, H, () => { T.sak = null; }, 'sakbakom');
  rit(G.pergament(w >> 1, h >> 1), x, y); yta(x, y, w, h, () => {}, 'sakruta');
  const fattas = d.pris - S.mynt, takt = taktNu(), tid = takt > 0 ? tidText(fattas / takt * 60) : '';
  rit(G.ikon('mynt'), x + 12, y + 14); txt(L(['You need {0} more coins', 'Du saknar {0} mynt'], fmt(Math.ceil(fattas))), x + 50, y + 30, { size: 17, bold: true, max: w - 64 });
  G.matare(g, x + 14, y + 54, (w - 28) >> 1, 8, S.mynt / d.pris, 'gul');
  txt(`${fmt(S.mynt)} / ${fmt(d.pris)}`, x + 14, y + 86, { size: 13, farg: '#74482c' }); if(tid) txt(L(['about {0}', 'ungefär {0}'], tid), x + w - 14, y + 86, { size: 13, bold: true, align: 'right' });
  const bw = jamn((w - 36) / 2);
  knapp(x + 14, y + h - 64, bw, 48, L(['Wait', 'Vänta']), () => { T.sak = null; ljud('klick'); }, { farg: 'tra', id: 'sakstang', size: 14 });
  knapp(x + 22 + bw, y + h - 64, bw, 48, L(['Get coins', 'Få mynt']), () => { T.sak = null; T.modal = 'butik'; T.mdata = null; T.mflik = 'mynt'; T.mscroll = 0; ljud('klick'); PF.h('butik_oppnad', { plats: 'saknar' }); }, { farg: 'gul', ikon: 'mynt', id: 'sakbutik', size: 14 });
}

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
  if(!S.ager.valkomst && !S.erbj.valkomst && S.stj >= 2 && S.sessioner >= 3 && T.ko.length >= 4){ S.erbj.valkomst = NU(); visaErbj('valkomst'); return; }
  // Femstjärnepaketet en gång, när den fjärde stjärnan är tagen
  if(!S.ager.femstjarne && !S.erbj.fem && S.stj >= 4 && T.t > 40 && !T.vaxer && !T.invig.length){ S.erbj.fem = NU(); visaErbj('femstjarne'); }
}

// ================= guiden (spelaren gör för att komma framåt) =================
// steg: 0 välkommen (Nästa) · 1 tryck på receptionen · 2 vänta på betalningen · 3 tryck på det stökiga rummet ·
//       4 tryck på Bygg · 5 köp ett rum · 6 målet (Nästa) → klar
function guideNasta(){
  S.guide.steg++; PF.h('guide_steg_' + S.guide.steg);
  if(S.guide.steg === 5 && (S.forsta.rum || !ledigaRutor().length)){ S.guide.steg = 6; T.modal = null; }   // guiden visas igen: det fria rummet är redan utdelat
  if(S.guide.steg >= 7) guideKlar();
  spara();
}
// klar = spelad till slut. Den som hoppar över räknas för sig (guide_hoppad) och får vägvisaren i stället
function guideKlar(hoppad){
  if(hoppad) PF.h('guide_hoppad', { plats: 'steg' + S.guide.steg }); else if(!S.forsta.intro){ S.forsta.intro = 1; PF.h('intro_klar'); }
  S.guide.klar = true; S.guide.steg = 7; spara();
  if(T.modal === 'bygg') T.modal = null;
}
function guideHoppa(){ guideKlar(true); T.modal = null; }
// vägvisaren: en pil på receptionen eller det stökiga rummet tills tre gäster är incheckade och ett rum är städat
function vagvisare(){
  if(!S.guide.klar || T.modal || T.vaxer || S.gaster >= 3 && S.forsta.stad || S.pers.rec > 0) return null;
  const smuts = agda().find(id => rumLage(id).lage === 'smutsig'), fram = T.ko.length && Math.abs((T.gaster.find(x => x.id === T.ko[0])?.x || 0) - koX(0)) <= 3, ledigt = agda().some(id => rumLage(id).lage === 'ledig');
  if(smuts && (!S.forsta.stad || !ledigt || !fram)) return { ikon: 'kvast', r: rumRuta(smuts), text: L(['The room is messy. Tap it to clean it.', 'Rummet är stökigt. Tryck på det för att städa.']) };
  if(S.gaster >= 3) return null;
  if(fram && ledigt) return { ikon: 'klocka', r: diskRuta(), text: L(['Tap the reception to check in the guest.', 'Tryck på receptionen för att checka in gästen.']) };
  if(!T.ko.length) return { ikon: 'buss', text: L(['Here comes the bus with your first guests...', 'Här kommer bussen med dina första gäster …']) };
  return null;
}
// tips som visas en gång: gästernas önskningar, städaren och Rut
function valjTips(dt){
  const t = T.tips; if(t && (T.t > t.slut || t.bort?.())){ S.tips[t.id] = 1; T.tips = null; spara(); }
  T.tipsT = (T.tipsT || 0) + dt; if(T.tips || T.tipsT < 0.5 || T.modal || T.vaxer || !S.guide.klar || vagvisare()) return; T.tipsT = 0;
  const f = T.gaster.find(x => x.id === T.ko[0]);
  if(!S.tips.onskan && f?.onskan && !f.gar){ const o = f.onskan;
    const hur = o === 'hav' ? L(['The rooms on the far right have it.', 'Rummen längst till höger har det.']) : o === 'fint' ? L(['Upgrade a room to Comfort.', 'Uppgradera ett rum till Komfort.']) : anlKlar({ mat: 'restaurang', pool: 'pool', spa: 'spa' }[o]) ? '' : L(['Build it under Build.', 'Bygg det under Bygg.']);
    T.tips = { id: 'onskan', slut: T.t + 12, bort: () => S.tips.onskan, r: () => { const q = T.gaster.find(x => x.id === f.id); return q && q.lage === 'ko' ? { x: sx(q.x) - 24, y: sy(0) - 92, w: 48, h: 96 } : null; }, ikon: ONSKAN[o].ikon, text: L(['This guest wishes for {0}.', 'Gästen önskar {0}.'], L(ONSKAN[o].namn)) + ' ' + (hur ? hur + ' ' : '') + L(['A wish met makes the bill 50% higher!', 'En uppfylld önskan gör notan 50 % högre!']) }; return; }
  for(const [k, text] of [['stad', L(['You can afford a housekeeper! She cleans the rooms for you.', 'Du har råd med en städare! Hon städar rummen åt dig.'])], ['rec', L(['You can afford Rut! She checks in the guests for you.', 'Du har råd med Rut! Hon checkar in gästerna åt dig.'])]])
    if(!S.tips[k] && !S.pers[k] && S.mynt >= persPris(k)){ T.tips = { id: k, slut: T.t + 14, bort: () => T.modal === 'personal' || S.pers[k], r: () => navRuta(1), ikon: PERS[k].ikon, text }; return; }
}
function ritaVag(){
  if(T.modal || !S.guide.klar || T.sak) return; const v = vagvisare(), t = v ? null : T.tips; if(!v && !t) return;
  const r = v ? v.r : t.r();
  if(r){ if(v && (r.y < VY0 || r.y + r.h > VY1 + 34)) { if(T.camMal == null) T.camMal = 0; } const p = Math.abs(Math.sin(T.t * 4)); g.strokeStyle = `rgba(255,240,160,${0.6 + p * 0.4})`; g.lineWidth = 4; g.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4); rit(G.ikon('pil'), r.x + r.w / 2 - 16, r.y - 40 - p * 8); }
  const text = v ? v.text : t.text, w = jamn(Math.min(W - 24, 360)), x = jamn((W - w) / 2), y = VY0 + 6, ik = v ? v.ikon : t.ikon, h = Math.max(44, 22 + antalRader(text, w - 60, 14) * 18);
  rit(G.pergament(w >> 1, jamn(h) >> 1), x, y); rit(G.ikon(ik), x + 8, y + h / 2 - 16); txtBryt(text, x + 48, y + h / 2 - (antalRader(text, w - 60, 14) - 1) * 9, w - 60, { size: 14, rad: 18, bold: !!v });
  if(t) yta(x, y, w, h, () => { S.tips[t.id] = 1; T.tips = null; }, 'tips'); T.vagH = h + 6;
}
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
  if(st === 6) return { r: { x: 8, y: MALY, w: W - 16, h: 44 }, text: L(['Your goal is always shown here. Meet the goals to get the next star and a new floor!', 'Målet syns alltid här. Klara målen så får du nästa stjärna och en ny våning!']), nasta: true };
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
  S.mynt += fick; T.holdM = 1e9;   // räknaren väntar tills spelaren hämtar kassan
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
  ljud('gava'); konfetti(60); if(m) flygMynt(W / 2, H / 2, 'mynt', 8); if(d) flygMynt(W / 2, H / 2, 'diamant', 5);
  const nk = DAGKORT[S.dag.index % 7];
  T.modal = 'belon'; T.mdata = { ikon: 'gava', stort: [m ? ['mynt', '+' + fmt(m)] : null, d ? ['diamant', '+' + d] : null].filter(Boolean), harnast: L(['Tomorrow: {0}', 'I morgon: {0}'], [nk.m ? fmt(Math.round(nk.m * Math.max(1, S.stj) * (1 + gavoBonus()))) + ' ' + L(['coins', 'mynt']) : '', nk.d ? nk.d + ' ' + L(['diamonds', 'diamanter']) : ''].filter(Boolean).join(' + ')), titel: L(['Day {0}: gift collected!', 'Dag {0}: gåvan hämtad!'], ((S.dag.index - 1) % 7) + 1), text: '' };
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
  const him = VG('himmel')(WB, hh);
  g.fillStyle = fjall() ? '#6cacd8' : '#5cb8d8'; g.fillRect(0, 0, W, H);
  rit(him, 0, sy(-(hh - 16))); ritaHimmel(hh);
  // palm bakom poolen
  rit(VG('palm')(0), sx(158), sy(-46));
  if(WB > 200) rit(VG('palm')(1), sx(-30), sy(-46));
  // en ny våning byggs: taket lyfts och våningen under kommer fram
  const vp = T.vaxer ? Math.max(0, Math.min(1, (T.t - T.vaxer.t - 0.2) / VAX_TID)) : 1, lyft = T.vaxer ? jamn(T.vaxer.h * (1 - vp * vp * (3 - 2 * vp))) : 0;
  if(lyft){ g.save(); g.beginPath(); g.rect(0, sy(topp - (S.stj >= 5 ? GEO.TERR - 10 : 0) + lyft), W, H * 2); g.clip(); }
  // fasaden
  rit(VG('fasad')(-topp, F), sx(GEO.BX), sy(topp));
  // våningarna
  for(let k = 0; k <= F; k++) ritaVaning(k);
  // hissen: en korg per gäst på väg mellan våningarna, annars står den i lobbyn
  const iHiss = [...T.gaster, ...T.stadare].filter(harHiss);
  if(!iHiss.length) rit(G.hiss(), sx(TRAPPX) - 18, sy(-36));
  for(const gs of iHiss){ rit(G.hiss(), sx(TRAPPX) - 18, sy(gs.y - 36)); if(gs.mal && gs.lage) ritaGast(gs); else ritaStadare(gs); }
  if(harBo()) FIG.rita(g, LOOK.bo, T.ko.length ? 'wave' : 'idle', T.ko.length ? 0 : 3, Math.floor(T.t * 6), sx(18), sy(0));
  // taket (eller takterrassen) och skylten
  const blink = Math.floor(T.t * 2) % 2;
  // blomlådorna, lyktan och dörren på gaveln
  for(let k = 1; k <= F; k++) rit(VG('blomlada')(k), sx(GEO.BX + GEO.BB), sy(G.vaningBotten(k) - 18));
  rit(G.dorr(), sx(GEO.IN1 - 2), sy(-41));
  if(S.stj >= 5){
    const ty = topp - GEO.TERR;
    rit(VG('terrass')(blink, anlKlar('takterrass')), sx(GEO.BX + 2), sy(ty));
    if(!anlKlar('takterrass') && !S.husnamn) ritaRutaLas('takterrass', sx(GEO.BX + 30), sy(ty) + 24, 180, 44);
    if(lyft) g.restore();
    rit(VG('tak')(SKYLTNAMN(), blink), sx(GEO.BX - 4), sy(ty - GEO.TAK - GEO.SKYLT + 10 + lyft));
  } else { if(lyft) g.restore(); rit(VG('tak')(SKYLTNAMN(), blink), sx(GEO.BX - 4), sy(topp - GEO.TAK - GEO.SKYLT + 3 + lyft)); }
  if(T.vaxer && vp < 1){ const y = sy(topp - (S.stj >= 5 ? GEO.TERR - 10 : 0) + lyft); for(let i = 0; i < 9; i++) rit(G.damm(Math.floor(T.t * 8 + i) % 3), sx(GEO.BX + 6 + i * 17) + Math.sin(T.t * 9 + i * 2) * 6, y - 8 + Math.cos(T.t * 7 + i) * 6); }
  if(fest()) ritaFest();
  ritaFx();
  // gästerna på marken (utanför och i lobbyn efter disken)
  for(const gs of T.gaster) if(gs.y === 0 && !harHiss(gs) && gs.lage !== 'irum' && !(gs.vantar > 0)) ritaGast(gs);
  // överst: den främsta gästens önskan och VIP-gästens krona
  for(const gs of T.gaster) if(gs.vip && gs.y === 0 && !(gs.vantar > 0)) rit(G.ikon('kronor'), sx(gs.x) - 16, sy(0) - 84 + Math.sin(T.t * 3) * 2);
  const forst = T.gaster.find(x => x.id === T.ko[0]); if(forst?.onskan && !forst.gar) rit(G.onske(ONSKAN[forst.onskan].ikon), sx(forst.x) - 16, sy(0) - (forst.vip ? 112 : 88));
  // bussen och hållplatsen
  rit(G.hallplats(), sx(181), sy(-32));
  if(T.buss.lage !== 'borta') rit(G.buss(Math.floor(T.t * 6) % 2), sx(T.buss.x), sy(-14));
  // flytande texter
  for(const f of T.flyt){ const a = Math.min(1, (1.4 - (T.t - f.t)) * 2), y = sy(f.y) - (T.t - f.t) * 40; g.globalAlpha = Math.max(0, a);
    let x = sx(f.x); if(f.ikon){ rit(G.ikon(f.ikon), x - 16, y - 16); x += 18; }
    if(f.text) txt(f.text, x, y, { size: 16, bold: true, farg: f.farg, kant: '#2a1c1e' }); g.globalAlpha = 1; }
}
// klockan styr ljuset: skymning 18–20, natt 20–6
const timme = () => T.skymning ? 19 : Q.has('timme') ? +Q.get('timme') : new Date().getHours();
const natt = () => { const h = timme(); return h >= 20 || h < 6 ? 2 : h >= 18 ? 1 : 0; };
function ritaHimmel(hh){
  const n = natt(), t = T.t, yT = sy(-(hh - 16)), yHav = sy(-32);
  if(n){ g.globalCompositeOperation = 'multiply'; g.fillStyle = n === 2 ? '#4a5a98' : '#c898a8'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  if(n === 2){ for(let i = 0; i < 40; i++){ const x = (i * 73) % WB, y = (i * 41) % Math.max(60, hh - 90); if((i * 7 + Math.floor(t * 1.5)) % 9){ g.fillStyle = i % 4 ? '#e8e4ff' : '#fff4b8'; g.fillRect(x * 2, yT + y * 2, 2, 2); } } rit(G.mane(), (WB - 32) * 2, sy(-96)); }
  // molnen driver, måsarna flyger och havet glittrar
  for(let i = 0; i < 4; i++){ const x = ((t * (2.2 + i * 0.7) + i * 83) % (WB + 60)) - 50; rit(G.molnbit(i % 3), x * 2, yT + 40 + i * 92, n === 2 ? 0.35 : 0.9); }
  if(fjall()) return ritaFjall(yT, hh);
  for(let i = 0; i < 3; i++){ const x = WB + 20 - ((t * 9 + i * 14) % (WB + 60)); rit(G.mas(Math.floor(t * 5 + i) % 2), x * 2, yT + 130 + i * 18 + Math.sin(t + i) * 8); }
  for(let i = 0; i < 26; i++){ const x = ((i * 29 + Math.floor(t * 3) * (i % 2 ? 1 : -1) + 400) % WB), y = 3 + (i * 7) % 20; if((Math.floor(t * 2.5) + i) % 3){ g.fillStyle = i % 3 ? 'rgba(232,246,244,.75)' : 'rgba(255,240,176,.85)'; g.fillRect(x * 2, yHav + y * 2, 4 + (i % 3) * 2, 2); } }
}
// snön faller, och stolarna går på liften när den är köpt: en stol i backen per nivå
function ritaFjall(yT, hh){
  const t = T.t, n = S.pers.lift || 0;
  if(n){ const x0 = sx(150), y0 = sy(-60), x1 = W + 20, y1 = sy(-112), lx = (p) => x0 + (x1 - x0) * p, ly = (p) => y0 + (y1 - y0) * p; g.fillStyle = '#4c3c48'; for(let x = x0; x < x1; x += 2) g.fillRect(x, jamn(ly((x - x0) / (x1 - x0))), 2, 2);
    rit(FJ.liftstolpe(), sx(174), sy(-74)); for(let i = 0; i < n; i++){ const p = (t * 0.05 + i / n) % 1; rit(FJ.liftstol(i % 3), lx(p) - 14, ly(p)); } }
  for(let i = 0; i < 46; i++){ const f = 14 + (i % 5) * 5, x = (i * 53 + Math.sin(t * 0.7 + i) * 7 + t * (i % 3) * 3) % (WB + 8) - 4, y = (i * 37 + t * f) % (hh - 18); rit(FJ.flinga(i % 4 === 0 ? 1 : 0), x * 2, yT + y * 2, 0.95); }
}
// byggdammet, hammaren och dörrarna som öppnas
function ritaFx(){
  for(const f of T.fx){ const p = T.t - f.t; if(p < 0 && f.typ !== 'dorr') continue; const r = platsRuta(f.id), x = sx(r.xb), y = sy(r.yb), w = r.wb * 2, h = r.hb * 2;
    if(f.typ === 'bygg'){ if(p < 0.35){ g.fillStyle = `rgba(255,248,236,${0.8 * (1 - p / 0.35)})`; g.fillRect(x, y, w, h); }
      if(p < 1) for(let i = 0; i < 10; i++){ const v = i * 0.63, q = Math.min(1, p * 1.6); rit(G.damm(i % 3), x + w / 2 - 10 + Math.cos(v) * w * 0.55 * q, y + h - 14 - Math.abs(Math.sin(v)) * h * 0.7 * q, Math.max(0.01, 1 - p)); }
      if(p < 0.9) rit(G.ikon('hammare'), x + w / 2 - 16 + (Math.floor(p * 8) % 2 ? 8 : 0), y + h / 2 - 20 + (Math.floor(p * 8) % 2 ? 8 : -4)); }
    else { const o = Math.max(0, Math.min(1, p / 0.9)), b = jamn(w / 2 * (1 - o * o)); if(b < 2) continue;
      for(const [dx, s] of [[x, 1], [x + w - b, -1]]){ g.fillStyle = '#7c4a2a'; g.fillRect(dx, y, b, h); g.fillStyle = '#a46a3a'; g.fillRect(dx + 2, y + 2, Math.max(0, b - 4), h - 4); g.fillStyle = '#c88a4c'; g.fillRect(dx + 2, y + 2, Math.max(0, b - 4), 2); g.fillStyle = '#f4cc58'; if(b > 14) g.fillRect(s > 0 ? dx + b - 10 : dx + 6, y + h / 2, 4, 6); } } }
}
function ritaVaning(k){
  const top = G.vaningTopp(k) + GEO.BJALK, bot = G.vaningBotten(k);
  rit(G.trapphus(k), sx(GEO.TRAPP), sy(top));
  if(k === 0){
    const jul = new Date().getMonth() === 11;
    rit(VG('lobbyVagg')(jul, Math.floor(T.t * 5)), sx(GEO.TRAPP + GEO.TRAPPB + 2), sy(top));
    rit(G.vaxt(0), sx(20), sy(-23));
    if(fest()) rit(G.balbord(), sx(122), sy(-25)); else rit(G.soffa(), sx(125), sy(-15));
    if(jul) rit(G.julgran(), sx(104), sy(-33));
    // receptionisten bakom disken
    if(S.pers.rec > 0) FIG.rita(g, LOOK.rec, 'idle', 0, Math.floor(T.t * 4), sx(46), sy(-4));
    else FIG.rita(g, LOOK.du, 'idle', 0, Math.floor(T.t * 4), sx(46), sy(-4));
    rit(G.disk(), sx(29), sy(-23));
    // klockan glittrar när någon väntar
    if(T.ko.length && Math.floor(T.t * 3) % 2 && !S.pers.rec) rit(G.onske('klocka'), sx(50), sy(-44));
    for(const c of T.stadare) if(!harHiss(c) && c.y > -1) ritaStadare(c);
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
  for(const c of T.stadare) if(!harHiss(c) && c.y < 0 && c.y >= top - 2 && c.y <= bot) ritaStadare(c);
}
function ritaRum(id, x, top, bot){
  const rum = S.rum[id], n = rum.niva, tema = S.tema[id] || null, hav = rutaFor(id).p === 2, rl = rumLage(id);
  const v = (rutaFor(id).k + rutaFor(id).p) % 3;
  rit(VG('rumVagg')(n, tema, hav, v), sx(x), sy(top));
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
    if(rl.av !== 'stadare') { rit(G.ikon('kvast'), sx(bx + 10) + Math.sin(T.t * 20) * 6, sy(by - 6)); }
    G.matare(g, sx(x + 4), sy(top + 2), 18, 4, (T.t - rl.t0) / rl.dur, 'teal');
  }
  if(rl.lage === 'bokad'){ rit(G.ikon('nyckel'), sx(x + 24), sy(top + 4)); }
  if(natt() === 2 && rl.lage === 'ledig'){ g.fillStyle = 'rgba(38,34,88,.3)'; g.fillRect(sx(x), sy(top), GEO.SB * 2, (bot - top) * 2); }   // på natten lyser det bara där någon bor
  // rumsnumret
  rit(G.skylt(id), sx(x + 26), sy(top));
  yta(sx(x), sy(top), GEO.SB * 2, (bot - top) * 2, () => tryckRum(id), 'rum' + id);
}
function ritaTomtRum(id, x, top){
  rit(G.tomRuta(), sx(x), sy(top)); if(S.husnamn) return;   // hos en kompis: inget att köpa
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
    rit(VG(id === 'restaurang' ? 'restaurang' : id === 'pool' ? 'poolhall' : 'spa')(fi), sx(x), sy(top));
    if(id === 'restaurang') FIG.rita(g, LOOK.kock, 'idle', 0, Math.floor(T.t * 4), sx(x + 31), sy(bot - 4)); if(id === 'restaurang') rit(G.restDisk(fi), sx(x + 20), sy(bot - 20));
    if(k.utb) G.matare(g, sx(x + 4), sy(top + 2), 34, 4, 1 - (k.utb.slut - NU()) / 1000 / byggTid(id), 'gul');
    ruta(); return;
  }
  rit(G.tomRuta(), sx(x), sy(top)); if(S.husnamn) return;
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
  const anim = hiss ? 'idle' : gs.gar ? 'walk' : (gs.lage === 'ko' && (gs.vip || T.ring > T.t) ? 'wave' : 'idle');
  const fi = Math.floor((T.t - gs.t0) * (anim === 'walk' ? 11 : 4));
  if(!hiss && (gs.lage === 'ko' || gs.lage === 'tillko' || gs.lage === 'tillrum')) rit(G.vaska(gs.vaska), x + (gs.dir === 2 ? 10 : -28), y - 20);
  if(gs.gor === 'bad'){ const gung = Math.sin(T.t * 3 + gs.id) * 2, ty = y - 20; g.save(); g.beginPath(); g.rect(x - 34, ty - 70, 68, 70); g.clip(); FIG.rita(g, gs.look, 'wave', 0, Math.floor(T.t * 3), x, y + 14 + gung); g.restore();
    g.fillStyle = '#c8f0f4'; g.fillRect(jamn(x - 14), jamn(ty), 28, 2); return; }
  FIG.rita(g, gs.look, anim, hiss ? 0 : gs.dir, fi, x, y);
  if(gs.gor === 'vila') rit(G.ikon('zzz'), x + 4, y - 66 - (T.t * 6 % 8));
  if(gs.gor === 'mat') rit(G.ikon('mat'), x + 6, y - 40 - Math.abs(Math.sin(T.t * 5)) * 4);
  if(gs.ikon) rit(G.ikon(gs.ikon), x - 16, y - 72);
}
const LOOK = FIG.PERSONAL;

// ================= ritning: HUD, mål och knappraden =================
const ryms = (t, max, z) => { while(z > 11 && textBredd(t, z, true) > max) z--; return z; };   // störst textstorlek som får plats
function ritaHUD(){
  const y = ST + 6, h = 44, stu = (t) => T.t - t < 0.2 ? -jamn(Math.sin((T.t - t) / 0.2 * Math.PI) * 6) : 0;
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
  rit(G.tra(mw >> 1, 22), 8 + sw + 4, y); HUDX.m = 8 + sw + 22; rit(G.ikon('mynt'), 8 + sw + 6, y + 6 + stu(T.studsM)); txt(fmt(T.visM), 8 + sw + 40, y + 22, { size: ryms(fmt(T.visM), mw - 44, 16), bold: true, farg: '#fff8ec', max: mw - 44 });
  yta(8 + sw + 4, y, mw, h, () => { T.modal = 'butik'; T.mflik = 'mynt'; T.mscroll = 0; PF.h('butik_oppnad', { plats: 'hud_mynt' }); }, 'hudmynt');
  const dx = 8 + sw + 4 + mw + 4;
  rit(G.tra(dw >> 1, 22), dx, y); HUDX.d = dx + 18; rit(G.ikon('diamant'), dx + 2, y + 6 + stu(T.studsD)); txt(fmt(T.visD), dx + 36, y + 22, { size: ryms(fmt(T.visD), dw - 40, 16), bold: true, farg: '#fff8ec', max: dw - 40 });
  yta(dx, y, dw, h, () => { T.modal = 'butik'; T.mflik = 'dia'; T.mscroll = 0; PF.h('butik_oppnad', { plats: 'hud_dia' }); }, 'huddia');
  // gåvan och menyn
  const gx = W - 8 - 48 - 4 - 48;
  const ord = (t, x, farg) => { let z = 11; while(z > 9 && textBredd(t, z, true) > 46) z--; txt(t, x + 24, y + 38, { size: z, bold: true, align: 'center', farg, max: 48, kant: farg === '#52301e' ? null : '#52301e' }); };
  knapp(gx, y, 48, 52, '', () => { T.modal = 'gava'; T.mscroll = 0; T.gflik = dagensGava() || festGava() ? 'gava' : [...Object.keys(TYPER), 'vip'].some(t => bokFull(t) && !S.bokTagen?.[bokTyp(t)]) ? 'bok' : 'uppd'; ljud('klick'); }, { ikon: 'gava', farg: gavaPrick() ? 'gul' : 'tra', id: 'hudgava', dy: -7 }); ord(L(['Gift', 'Gåva']), gx, gavaPrick() ? '#52301e' : '#fff8ec');
  if(gavaPrick() && S.guide.klar) rit(G.prick(), gx + 36, y - 2);
  knapp(W - 8 - 48, y, 48, 52, '', () => { T.modal = 'meny'; ljud('klick'); }, { ikon: 'meny', farg: 'tra', id: 'hudmeny', dy: -7 }); ord(L(['Menu', 'Meny']), W - 56, '#fff8ec');
  // turbo
  if(turbo()){ const kvar = (S.turbo - NU()) / 1000; rit(G.knapp(58, 14, 'gul'), 8, y + h + 4); rit(G.ikon('turbo'), 10, y + h + 4); txt('×2 ' + tidText(kvar), 46, y + h + 18, { size: 12, bold: true }); }
}
function ritaBotten(){
  // träplattan under spelet
  const y0 = MALY - 6; g.fillStyle = '#56321e'; g.fillRect(0, y0, W, H - y0); g.fillStyle = '#7c4a2a'; g.fillRect(0, y0, W, 4); g.fillStyle = '#a46a3a'; g.fillRect(0, y0, W, 2);
  // målet
  const m = aktuellaMal(), mw = W - 16, kort = (v) => v < 1000 ? String(Math.floor(v)) : (v / 1000).toFixed(v % 1000 ? 1 : 0).replace('.0', '') + 'K';
  if(S.stj >= 5 && S.femKlar){ rit(G.pergament(mw >> 1, 22), 8, MALY); rit(G.ikon('kronor'), 12, MALY + 6); txt(hotellTva() ? L(['Five stars! Tap to travel between your hotels.', 'Fem stjärnor! Tryck för att resa mellan hotellen.']) : L(['Five stars! {0} is open: tap here.', 'Fem stjärnor! {0} har öppnat: tryck här.'], HOTELLNAMN(2)), 48, MALY + 22, { size: 13, bold: true, max: mw - 50 }); }
  else { const bw = jamn((mw - (m.length - 1) * 4) / m.length);
    m.forEach((x, i) => { const [v, n] = malVarde(x), ok = v >= n, bx = 8 + i * (bw + 4);
      rit(G.pergament(bw >> 1, 22), bx, MALY); rit(G.ikon(ok ? 'bock' : malIkon(x)), bx + 2, MALY + 6);
      let z = 13; const t = `${kort(Math.min(v, n))}/${kort(n)}`; while(z > 10 && textBredd(t, z, true) > bw - 42) z--;
      txt(t, bx + 36 + (bw - 42) / 2, MALY + 15, { size: z, bold: true, align: 'center' }); G.matare(g, bx + 36, MALY + 26, (bw - 44) >> 1, 5, v / n, ok ? 'gron' : 'gul'); }); }
  yta(8, MALY, mw, 44, () => { T.modal = S.stj >= 5 && S.femKlar ? 'hotell' : 'guiden'; ljud('klick'); }, 'malrad');
  // knapparna
  const nav = [['hammare', L(['Build', 'Bygg']), 'bygg'], ['personal', L(['Staff', 'Personal']), 'personal'], ['butik', L(['Shop', 'Butik']), 'butik']];
  nav.forEach(([ik, t, mod], i) => { const r = navRuta(i);
    knapp(r.x, r.y, r.w, r.h, t, () => { T.modal = mod; T.mscroll = 0; ljud('klick'); if(mod === 'butik'){ T.mflik = 'kop'; PF.h('butik_oppnad', { plats: 'nav' }); } if(mod === 'bygg') T.bflik = 'bygg'; if(mod === 'bygg' && S.guide.steg === 4 && !S.guide.klar) guideNasta(); }, { ikon: ik, farg: mod === 'butik' ? 'gul' : 'gron', id: 'nav' + mod, size: 15 });
    if(mod === 'bygg' && (ledigaRutor().some(() => S.mynt >= rumPris()) || agda().some(id => uppgPris(id) && S.mynt >= uppgPris(id) || detPris(id) && S.mynt >= detPris(id)))) rit(G.prick(), r.x + r.w - 14, r.y - 2);
    if(mod === 'personal' && Object.keys(PERS).some(k => persKvar(k) && (S.pers[k] || 0) < PERS[k].max && S.mynt >= persPris(k) && !(k === 'kock' && !anlKlar('restaurang')) && !(k === 'stadfart' && !S.pers.stad) && !(k === 'bo' && (S.stj < 2 || S.ager.valkomst)))) rit(G.prick(), r.x + r.w - 14, r.y - 2);
  });
}

// ================= menyerna (rutor) =================
let MR = null;   // aktuell rutas mått
function ruta(titel, hojd, o = {}){
  g.fillStyle = 'rgba(42,28,30,.55)'; g.fillRect(-W, -H, W * 3, H * 3);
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
  if(knTxt != null) return knapp(x + w - kbw - 8, y + (h >> 1) - 20, kbw, 40, knTxt, fn, { farg: o.farg || 'gron', av: o.av, varfor: o.varfor, pris: o.pris, id: o.id || titel + knTxt, ikon: o.kIkon, size: 14 });
  return null;
}
// rullbar lista inne i en ruta
function lista(rader, radH = 70){
  const R = MR.inre, hojd = (r) => r.h || radH, tot = rader.reduce((n, r) => n + hojd(r), 0);
  T.mmax = Math.max(0, tot - R.h); T.mscroll = Math.max(0, Math.min(T.mmax, T.mscroll));
  g.save(); g.beginPath(); g.rect(R.x - 4, R.y, R.w + 8, R.h); g.clip();
  const klipp = KN.length; let ry = R.y - T.mscroll;
  for(const r of rader){ const y = ry, h = hojd(r); ry += h; if(y + h < R.y || y > R.y + R.h) continue; r(R.x, y, R.w); }
  // ytor utanför klippet tas bort
  KN = KN.slice(0, klipp).concat(KN.slice(klipp).filter(k => k.y + k.h > R.y && k.y < R.y + R.h));
  g.restore();
  if(T.mmax > 0){ const sh = R.h * R.h / tot; g.fillStyle = '#c8a468'; g.fillRect(R.x + R.w + 4, R.y + (R.h - sh) * T.mscroll / T.mmax, 4, sh); }
}
const H_ = (h, f) => { f.h = h; return f; };   // en rad med egen höjd
// flikar överst i en ruta; resten av rutan blir listans yta
function flikar(l, vald, valj){ const R = MR.inre, fw = jamn((R.w - (l.length - 1) * 6) / l.length);
  l.forEach(([k, t], i) => knapp(R.x + i * (fw + 6), R.y - 4, fw, 38, t, () => { valj(k); T.mscroll = 0; ljud('klick'); }, { farg: vald === k ? 'gul' : 'tra', id: 'flik' + k, size: l.length > 2 ? 13 : 14 }));
  MR.inre = { x: R.x, y: R.y + 44, w: R.w, h: R.h - 44 }; }
// rummet som bild. s = 1 (som i huset) eller 2 (närbild)
function rumBild(id, x, y, s = 1){ const n = S.rum[id].niva, r = rutaFor(id), v = (r.k + r.p) % 3, tema = S.tema[id] || null, c = VG('rumVagg')(n, tema, r.p === 2, v), b = G.sang(n, tema, 0, v), z = 2 * s;
  g.drawImage(c, jamn(x), jamn(y), c.width * z, c.height * z); g.drawImage(b, jamn(x), jamn(y) + (GEO.VAN - GEO.BJALK - b.height) * z, b.width * z, b.height * z); }

function ritaModal(){
  const m = T.modal; if(!m) return;
  KN = [];
  if(m === 'bygg') return mBygg();
  if(m === 'personal') return mPersonal();
  if(m === 'butik') return mButik();
  if(m === 'guiden') return mGuiden();
  if(m === 'meny') return mMeny();
  if(m === 'hotell') return mHotell();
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
  if(m === 'kod') return mKod();
  if(m === 'nollkod') return mNollkod();
}
function mBygg(){
  ruta(L(['Build', 'Bygg']), H);
  if(S.guide.klar){ flikar([['bygg', L(['Build', 'Bygg'])], ['rum', L(['Rooms', 'Rummen'])]], T.bflik || 'bygg', (k) => { T.bflik = k; }); if(T.bflik === 'rum') return mRummen(); }
  const rader = [], last = [];
  const fri = ledigaRutor();
  if(fri.length){ const p = rumPris(), id = fri[0].id;
    rader.push((x, y, w) => { const k = rad(x, y, w, 'plus', L(['New room {0}', 'Nytt rum {0}'], id), L(['More guests at the same time.', 'Fler gäster samtidigt.']), p ? fmt(p) : L(['Free', 'Gratis']), () => kopRum(id), { av: S.mynt < p, pris: p, kIkon: 'mynt', id: 'kopnytt', markera: true });
      if(k) T.guideKopRuta = k; }); }
  else if(agda().length < RUM_IDS.length) last.push((x, y, w) => rad(x, y, w, 'las', L(['More rooms', 'Fler rum']), L(['The next star opens a new floor.', 'Nästa stjärna öppnar en ny våning.'])));
  for(const [id, a] of Object.entries(ANL)){
    const k = pagar(id), utb = nastaUtb(id);
    if(!k && anlKlar(id) && !utb) continue;
    (!k && (utb ? S.stj < utb.stj : S.stj < a.stj) ? last : rader).push((x, y, w) => {
      if(k) rad(x, y, w, a.ikon, L(a.namn), L(['Ready in {0}.', 'Klart om {0}.'], tidText((k.slut - NU()) / 1000)), diaText(id), () => byggKlart(id), { farg: 'teal', kIkon: 'diamant', id: 'bk' + id });
      else if(utb){ const t = L(['{0}: size {1}', '{0}: storlek {1}'], L(a.namn), anlNiva(id) + 1);
        if(S.stj < utb.stj) rad(x, y, w, a.ikon, t, L(['Opens at {0} stars.', 'Öppnas vid {0} stjärnor.'], utb.stj));
        else rad(x, y, w, a.ikon, t, L(['All guests pay {0}% more.', 'Alla gäster betalar {0} % mer.'], Math.round(UTB_BONUS * 100)), fmt(utb.pris), () => byggAnl(id), { av: S.mynt < utb.pris, pris: utb.pris, kIkon: 'mynt', id: 'ba' + id }); }
      else if(S.stj >= a.stj) rad(x, y, w, a.ikon, L(a.namn), L(['All guests pay {0}% more.', 'Alla gäster betalar {0} % mer.'], Math.round(a.bonus * 100)), fmt(anlPris(id)), () => byggAnl(id), { av: S.mynt < anlPris(id), pris: anlPris(id), kIkon: 'mynt', id: 'ba' + id });
      else rad(x, y, w, a.ikon, L(a.namn), L(['Opens at {0} stars.', 'Öppnas vid {0} stjärnor.'], a.stj));
    });
  }
  lista([...rader, ...last]);   // det låsta sist
}
// alla detaljer spelaren har råd med, billigast först
function detaljPlan(ids, tak = 999){
  const n = Object.fromEntries(ids.map(id => [id, detaljer(id)])); let sum = 0, antal = 0; const kop = [];
  while(antal < tak){ let b = null, bp = Infinity; for(const id of ids) if(n[id] < detaljTak(S.rum[id].niva)){ const p = detaljPris(n[id], ordning(id)); if(p < bp){ bp = p; b = id; } } if(!b || sum + bp > S.mynt) break; sum += bp; antal++; n[b]++; kop.push(b); }
  return { sum, antal, kop };
}
function kopDetaljer(plan){ if(!plan.antal) return; S.mynt -= plan.sum; PF.spelkop('detaljer', plan.sum, 'mynt'); raknaUppdrag('kop', plan.antal); for(const id of plan.kop) S.rum[id].plus = detaljer(id) + 1; ljud('bygg'); konfetti(20); visaToast(L(['{0} details bought!', '{0} detaljer köpta!'], plan.antal), 'hjarta'); spara(); }
function mRummen(){
  const rader = [], plan = detaljPlan(agda());
  if(agda().some(id => detPris(id))) rader.push(H_(56, (x, y, w) => { const bl = agda().map(detPris).filter(Boolean).sort((a, b) => a - b)[0];
    txtBryt(L(['All details you can afford', 'Alla detaljer du har råd med']), x + 4, y + 14, w - 150, { size: 13, bold: true, rad: 16 });
    knapp(x + w - 140, y + 2, 140, 44, plan.antal ? '×' + plan.antal + ' · ' + fmt(plan.sum) : fmt(bl), () => kopDetaljer(detaljPlan(agda())), { ikon: 'hjarta', farg: 'gul', av: !plan.antal, pris: bl, id: 'allade', size: 14 }); }));
  for(const id of agda()) rader.push(H_(98, (x, y, w) => { const n = S.rum[id].niva, p = uppgPris(id), d = detPris(id), bw = jamn((w - 110) / 2);
    rit(G.pergament(w >> 1, 46), x, y); rumBild(id, x + 6, y + 6); yta(x, y, 96, 92, () => { T.modal = 'rum'; T.mdata = { id, fran: 'bygg' }; T.mscroll = 0; ljud('klick'); }, 'visa' + id);
    txt(id + ' · ' + L(NIVA[n].namn), x + 98, y + 15, { size: 14, bold: true, max: w - 176 }); rit(G.ikon('mynt'), x + w - 74, y - 1); txt(fmt(rumBas(id)), x + w - 8, y + 15, { size: 13, bold: true, align: 'right', farg: '#74482c' });
    G.matare(g, x + 98, y + 32, (w - 172) >> 1, 5, detaljer(id) / detaljTak(n), 'gul'); txt(`${detaljer(id)}/${detaljTak(n)}`, x + w - 8, y + 37, { size: 12, align: 'right', farg: '#74482c' });
    if(d) knapp(x + 98, y + 48, bw, 38, fmt(d), () => kopDetalj(id), { ikon: 'hjarta', av: S.mynt < d, pris: d, id: 'de' + id, size: 13 });
    else rit(G.ikon(p ? 'las' : 'bock'), x + 98 + bw / 2 - 16, y + 50);
    if(p) knapp(x + 102 + bw, y + 48, bw, 38, fmt(p), () => uppgradera(id), { ikon: n + 1 >= 4 ? 'lyx' : 'sang', av: S.mynt < p, pris: p, id: 'up' + id, size: 13, farg: 'teal' }); }));
  lista(rader);
}
// raden för ett rums nästa nivå
function uppgRad(x, y, w, id, kid){ const n = S.rum[id].niva, p = uppgPris(id);
  rad(x, y, w, n + 1 >= 4 ? 'lyx' : 'sang', L(['Room {0}: {1}', 'Rum {0}: {1}'], id, L(NIVA[n + 1].namn)), L(['Guests pay {0} (now {1}).', 'Gästen betalar {0} (nu {1}).'], rumBas(id, n + 1), rumBas(id)), fmt(p), () => uppgradera(id), { av: S.mynt < p, pris: p, kIkon: 'mynt', id: kid }); }
function mPersonal(){
  ruta(L(['Staff', 'Personal']), 540);
  const rader = [];
  const rd = (k, text, villkor) => (x, y, w) => {
    const P = PERS[k], n = S.pers[k], max = n >= P.max;
    const titel = L(P.namn) + (P.max > 1 ? `  ${n}/${P.max}` : '');
    if(villkor) return rad(x, y, w, P.ikon, titel, villkor, null, null, { h: 76 });
    if(max) return rad(x, y, w, P.ikon, titel, text, '', () => {}, { av: true, id: 'pmax' + k, kIkon: 'bock', kbw: 60, h: 76 });
    const p = persPris(k);
    rad(x, y, w, P.ikon, titel, text, fmt(p), () => anstall(k), { av: S.mynt < p, pris: p, kIkon: 'mynt', id: 'pers' + k, h: 76 });
  };
  rader.push(rd('rec', S.pers.rec ? L(['Checks in a guest every {0} s.', 'Checkar in en gäst var {0}:e s.'], REC_TAKT[S.pers.rec]) : L(['Checks in guests by herself, also while you are away.', 'Checkar in gästerna själv, även när du är borta.'])));
  rader.push(rd('stad', L(['Each one cleans a room by herself.', 'Var och en städar ett rum själv.'])));
  rader.push(rd('stadfart', L(['The housekeepers clean faster.', 'Städarna städar fortare.']), S.pers.stad ? null : L(['Hire a housekeeper first.', 'Anställ en städare först.'])));
  rader.push(rd('kock', L(['+10% on every bill per level.', '+10 % på varje nota per nivå.']), anlKlar('restaurang') ? null : fjall() ? L(['Build the tavern first.', 'Bygg krogen först.']) : L(['Build the restaurant first.', 'Bygg restaurangen först.'])));
  if(fjall()) rader.push(rd('lift', L(['+{0}% on every bill per level. Skiers love it.', '+{0} % på varje nota per nivå. Skidåkarna älskar den.'], Math.round(LIFT_BONUS * 100))));
  if(S.ager.valkomst) rader.push((x, y, w) => rad(x, y, w, 'vaska', L(PERS.bo.namn), L(['Checks in guests and carries the bags. From the Welcome Bag.', 'Checkar in gäster och bär väskorna. Från Välkomstväskan.']), null, null, { h: 76 }));
  else rader.push(rd('bo', L(['Checks in a guest every 3 s, guests walk faster and tip 10% more.', 'Checkar in en gäst var 3:e s, gästerna går fortare och ger 10 % dricks.']), S.stj >= 2 ? null : L(['Can be hired at 2 stars.', 'Kan anställas vid 2 stjärnor.'])));
  if(S.ager.femstjarne) rader.push((x, y, w) => rad(x, y, w, 'personal', L(['Vera, manager assistant', 'Vera, chefsassistent']), L(['Upgrades the cheapest room by herself.', 'Uppgraderar det billigaste rummet själv.']), null, null, { h: 76 }));
  lista(rader, 82);
}
function mButik(){
  ruta(L(['Shop', 'Butik']), 640);
  const flik = T.mflik || 'kop';
  flikar([['kop', L(['Packs', 'Paket'])], ['mynt', L(['Coins', 'Mynt'])], ['dia', L(['Diamonds', 'Diamanter'])]], flik, (k) => { T.mflik = k; });
  const rader = [];
  const iap = (k) => (x, y, w) => { const p = PF.PRODUKTER[k], ag = p.once && S.ager[k];
    const r = rad(x, y, w, IAP_IKON[k], L(p.namn), L(p.text), ag ? '' : PF.prisText(k), () => kopIAP(k, 'butik'), { kIkon: ag ? 'bock' : null, farg: ag ? 'gra' : (k === 'femstjarne' || k === 'guldnyckel' ? 'gul' : 'gron'), av: ag, id: 'iap' + k, h: 76, kbw: 92 });
    if(p.marke && !ag){ const mt = L(p.marke), mw = jamn(Math.min(88, textBredd(mt, 11, true) + 12)), mx = x + w - 8 - mw;
      g.fillStyle = '#52301e'; g.fillRect(mx - 2, y, mw + 4, 18); g.fillStyle = '#3fa7a0'; g.fillRect(mx, y + 2, mw, 14);
      txt(mt, mx + mw / 2, y + 10, { size: 11, bold: true, farg: '#fff8ec', align: 'center', max: mw - 4 }); } };
  if(flik === 'kop'){
    if(!S.ager.valkomst) rader.push(iap('valkomst'));
    if(S.ager.femstjarne) rader.push(iap('femstjarne')); else rader.push(H_(170, (x, y, w) => { iap('femstjarne')(x, y, w); innehall('femstjarne', x, y + 80, w, 80); }));
    for(const k of ['guldnyckel', 'lyxsvit', ...(S.ager.valkomst ? ['valkomst'] : [])]) rader.push(iap(k));
    rader.push((x, y, w) => { knapp(x, y + 14, w, 40, L(['Restore purchases', 'Återställ köp']), async () => { const n = await PF.aterstall(); visaToast(n === 'web' ? L(['Purchases work in the app on your iPhone.', 'Köpen fungerar i appen på din iPhone.']) : L(['{0} purchases restored.', '{0} köp återställda.'], typeof n === 'number' ? n : 0), 'aterstall'); }, { farg: 'tra', ikon: 'aterstall', id: 'aterstall', size: 14 }); });
    rader.push((x, y, w) => txtBryt(L(['One-time purchases, no subscriptions and no ads. Purchases follow your Apple account.', 'Engångsköp, inga prenumerationer och ingen reklam. Köpen följer ditt Apple-konto.']), x + 4, y + 10, w - 8, { size: 12, farg: '#74482c' }));
  } else {
    const betalaDia = (n, vad, f) => () => { if(S.dia < n){ window.balans8?.valutaSlut(); visaToast(L(['Not enough diamonds.', 'Inte tillräckligt med diamanter.']), 'diamant'); ljud('oj'); T.mflik = 'dia'; T.mscroll = 0; return; } S.dia -= n; f(); PF.spelkop(vad, n, 'dia'); spara(); };
    const turboRad = (x, y, w) => rad(x, y, w, 'turbo', 'Turbo', L(['Double income for 10 minutes.', 'Dubbla intäkter i 10 minuter.']), '20', betalaDia(20, 'turbo', () => { S.turbo = Math.max(NU(), S.turbo) + 600000; ljud('kop'); PF.h('turbo'); }), { farg: 'teal', kIkon: 'diamant', id: 'turbo', h: 76, kbw: 92 });
    if(flik === 'mynt'){ const nk = nastaKop();
      if(nk) rader.push(H_(52, (x, y, w) => { txt(nk[1], x + 4, y + 10, { size: 13, bold: true, max: w - 130 }); txt(`${fmt(Math.min(S.mynt, nk[0]))} / ${fmt(nk[0])}`, x + w - 4, y + 10, { size: 13, align: 'right', farg: '#74482c' }); G.matare(g, x + 4, y + 24, (w - 8) >> 1, 7, S.mynt / nk[0], 'gul'); }));
      const vmin = regler(S.v).vaxlaMin, myntFor = Math.max(1000, Math.round((S.takt || 60) * vmin));
      rader.push((x, y, w) => rad(x, y, w, 'mynt', L(['{0} coins', '{0} mynt'], fmt(myntFor)), L(['About {0} minutes of income.', 'Ungefär {0} minuters intäkter.'], vmin), '50', betalaDia(50, 'vaxla', () => { S.mynt += myntFor; ljud('kassa'); flygMynt(W / 2, H / 2, 'mynt', 8); }), { farg: 'teal', kIkon: 'diamant', id: 'vaxla', h: 76, kbw: 92 }));
      rader.push(turboRad, iap('dricks')); if(!S.ager.valkomst) rader.push(iap('valkomst')); if(!S.ager.guldnyckel && !S.ager.femstjarne) rader.push(iap('guldnyckel'));
    } else { for(const k of ['diamantpase', 'diamantkista', 'dricks']) rader.push(iap(k)); rader.push(turboRad); }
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
  rader.push(H_(76, (x, y, w) => rad(x, y, w, fjall() ? 'hav' : 'fjall', HOTELLNAMN(fjall() ? 1 : 2), tvaOppet() ? L(['Travel between your hotels.', 'Res mellan dina hotell.']) : L(['Opens when {0} has the top rating.', 'Öppnas när {0} har högsta betyget.'], HOTELLNAMN(1)), tvaOppet() ? '›' : null, tvaOppet() ? () => { T.modal = 'hotell'; } : null, { h: 70, kbw: 60, farg: 'gul', id: 'ghotell' })));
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
  if(tvaOppet()) rader.push((x, y, w) => rad(x, y, w, 'karta', L(['My hotels', 'Mina hotell']), '', '›', () => { T.modal = 'hotell'; T.mscroll = 0; }, { farg: 'gul', h: 52, kbw: 60, id: 'mhotell' }));
  rader.push((x, y, w) => rad(x, y, w, 'kompis', L(['Friends', 'Kompisar']), '', '›', () => { T.modal = 'kompisar'; T.mscroll = 0; PF.vanner?.lista?.(); }, { farg: 'tra', h: 52, kbw: 60, id: 'mkomp' }));
  if(GC.finns()) rader.push((x, y, w) => rad(x, y, w, 'kronor', 'Game Center', '', '›', () => { GC.visa(); PF.h('gamecenter'); }, { farg: 'tra', h: 52, kbw: 60, id: 'mgc' }));
  rader.push((x, y, w) => rad(x, y, w, 'spel', L(['More games from 8bitcat', 'Fler spel från 8bitcat']), '', '›', () => { T.modal = 'fler'; T.mscroll = 0; }, { farg: 'tra', h: 52, kbw: 60, id: 'mfler' }));
  rader.push((x, y, w) => rad(x, y, w, 'dela', L(['Invite a friend', 'Bjud in en vän']), '', '›', () => PF.dela(), { farg: 'tra', h: 52, kbw: 60, id: 'mdela' }));
  rader.push((x, y, w) => rad(x, y, w, 'betyg', L(['Rate the game', 'Betygsätt spelet']), '', '›', () => PF.betygKnapp(), { farg: 'tra', h: 52, kbw: 60, id: 'mbetyg' }));
  rader.push((x, y, w) => rad(x, y, w, 'guide', L(['Show the guide again', 'Visa guiden igen']), '', '›', () => { S.guide = { steg: 0, klar: false }; T.modal = null; spara(); }, { farg: 'tra', h: 52, kbw: 60, id: 'mguide' }));
  rader.push((x, y, w) => rad(x, y, w, 'aterstall', L(['Restore purchases', 'Återställ köp']), '', '›', async () => { const n = await PF.aterstall(); visaToast(n === 'web' ? L(['Purchases work in the app on your iPhone.', 'Köpen fungerar i appen på din iPhone.']) : L(['{0} purchases restored.', '{0} köp återställda.'], typeof n === 'number' ? n : 0), 'aterstall'); }, { farg: 'tra', h: 52, kbw: 60, id: 'materst' }));
  rader.push((x, y, w) => rad(x, y, w, 'info', L(['Privacy and support', 'Integritet och support']), '', '›', () => PF.oppna(PF.integritetUrl()), { farg: 'tra', h: 52, kbw: 60, id: 'minteg' }));
  rader.push((x, y, w) => txt('Hotel Tycoon: Pixel Resort ' + VERSION + ' · 8bitcat', x + w / 2, y + 26, { size: 11, align: 'center', farg: '#9c7a48' }));
  lista(rader, 56);
}
// hotellen som vykort: stjärnor, kassa och en knapp som reser dit
function mHotell(){
  ruta(L(['My hotels', 'Mina hotell']), 470); const R = MR.inre, nu = S.hotell || 1;
  [1, 2].forEach((n, i) => { const y = R.y + 2 + i * 206, d = hotellData(n), k = FJ.vykort(n), ny = n === 2 && !hotellTva();
    rit(G.pergament(R.w >> 1, 99), R.x, y); g.fillStyle = '#7c4a2a'; g.fillRect(R.x + 8, y + 8, 148, 96); rit(k, R.x + 10, y + 10);
    txt(HOTELLNAMN(n), R.x + 168, y + 22, { size: ryms(HOTELLNAMN(n), R.w - 176, 17), bold: true, max: R.w - 176 });
    const st = d?.stj || 0; for(let q = 0; q < 5; q++) rit(G.ikon(q < st ? 'stjarna' : 'stjarnaTom'), R.x + 164 + q * 24, y + 34);
    if(d){ rit(G.ikon('mynt'), R.x + 164, y + 70); txt(fmt(d.mynt), R.x + 200, y + 86, { size: 15, bold: true, max: R.w - 210 }); } else txtBryt(L(['Snow, a sauna and a ski lift.', 'Snö, bastu och skidlift.']), R.x + 168, y + 78, R.w - 176, { size: 13, rad: 16 });
    txt(n === nu ? L(['You are here', 'Du är här']) : d ? L(['Earning while you are away', 'Tjänar pengar medan du är borta']) : L(['Its own coins, staff and guests', 'Egen kassa, personal och gäster']), R.x + 12, y + 124, { size: 13, farg: '#74482c', max: R.w - 24 });
    if(n === nu) knapp(R.x + 8, y + 140, R.w - 16, 48, L(['Stay here', 'Stanna här']), stang, { farg: 'tra', id: 'hotell' + n, size: 15 });
    else knapp(R.x + 8, y + 140, R.w - 16, 48, ny ? L(['Open {0}', 'Öppna {0}'], HOTELLNAMN(n)) : L(['Travel to {0}', 'Res till {0}'], HOTELLNAMN(n)), () => { T.modal = null; T.mdata = null; bytHotell(n); }, { farg: 'gul', id: 'hotell' + n, ikon: 'buss', size: 15 }); });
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
  const R = MR.inre, v = PF.vanner, kod = v?.kod?.();
  txt(L(['Your code', 'Din kod']), R.x + R.w / 2, R.y + 14, { size: 13, align: 'center', farg: '#74482c' });
  if(kod) txt(kod.slice(0, 3) + ' ' + kod.slice(3), R.x + R.w / 2, R.y + 42, { size: 28, bold: true, align: 'center' }); else txt(L(['The code appears when you are online.', 'Koden visas när du har internet.']), R.x + R.w / 2, R.y + 42, { size: 13, align: 'center', max: R.w });
  knapp(R.x, R.y + 70, jamn(R.w / 2 - 4), 44, L(['Add friend', 'Lägg till']), () => { T.kod = ''; T.modal = 'kod'; ljud('klick'); }, { farg: 'gron', id: 'vadd', size: 14 });
  knapp(R.x + jamn(R.w / 2 + 4), R.y + 70, jamn(R.w / 2 - 4), 44, L(['Invite', 'Bjud in']), () => PF.dela(), { farg: 'teal', id: 'vbjud', size: 14 });
  const l = v?.cachad?.()?.vanner || [];
  MR.inre = { x: R.x, y: R.y + 126, w: R.w, h: R.h - 126 - 50 };
  knapp(R.x, R.y + R.h - 42, R.w, 38, L(['Reset my friend code', 'Nollställ min kompiskod']), () => { T.modal = 'nollkod'; ljud('klick'); }, { farg: 'tra', id: 'vnoll', size: 13 });
  if(!l.length){ txtBryt(L(['No friends yet. Share your code and see how many stars your friends\' hotels get!', 'Inga kompisar än. Dela din kod och se hur många stjärnor kompisarnas hotell får!']), R.x + 4, R.y + 150, R.w - 8, { size: 13, farg: '#74482c' }); return; }
  lista(l.map(f => (x, y, w) => rad(x, y, w, f.inne ? 'glad' : 'kompis', f.namn || f.kod, L(['{0} stars', '{0} stjärnor'], f.rang || 1) + (f.inne ? ' · ' + L(['playing now', 'spelar nu']) : ''), !BESOK_PA ? null : T.hamtar === f.kod ? '…' : L(['Visit', 'Besök']), () => besok(f), { h: 52, farg: 'gron', id: 'besok' + f.kod })), 56);
}
// ================= besök hos en kompis =================
// Kompisens hotell ritas av samma scen med S och T utbytta (hos). Ens eget hotell går vidare under tiden.
const minBild = () => { const D = hotellData(1), S0 = S; if(D !== S0) S = Object.assign({ ager: S0.ager, hotell: 1 }, D); try { return minBild0(); } finally { S = S0; } };
const minBild0 = () => ({ s: S.stj, r: Object.fromEntries(agda().map(id => [id, [S.rum[id].niva, detaljer(id)]])), a: Object.fromEntries(Object.keys(ANL).filter(anlKlar).map(id => [id, anlNiva(id)])), t: S.tema || {}, p: [S.pers.rec, S.pers.stad, harBo() ? 1 : 0], g: S.gaster });
let hos = null;
function kompisLage(kod, r){
  const h = r.hotell, slump = fro(+kod || 1), typer = Object.keys(TYPER).filter(t => TYPER[t].stj <= h.s), typ = () => typer[(slump() * typer.length) | 0], s = nytt(), t = { ...T, t: 0, gaster: [], ko: [], rum: {}, buss: { x: 400, lage: 'borta', t: 0 }, flyt: [], stadare: [], fx: [], vaxer: null, invig: [], cam: 0, camMal: null, ring: 0 };
  Object.assign(s, { husnamn: r.namn, stj: h.s, tema: h.t || {}, gaster: h.g, guide: { steg: 7, klar: true }, rum: Object.fromEntries(Object.entries(h.r).map(([id, [niva, plus]]) => [id, { niva, plus }])), anl: Object.fromEntries(Object.entries(h.a).map(([id, niva]) => [id, { klar: true, niva }])) });
  s.pers.rec = h.p[0]; s.pers.stad = h.p[1]; s.pers.bo = h.p[2];
  const gast = (o) => { const y = typ(), gs = { id: t.gaster.length + 1, typ: y, look: FIG.gast(y, false, slump), x: 0, y: 0, mal: [], dir: 2, vaska: (slump() * 5) | 0, t0: 0, onskan: null, lage: 'ko', ...o }; t.gaster.push(gs); return gs; };
  Object.keys(s.rum).forEach((id) => { if(slump() < 0.7){ const gs = gast({ lage: 'irum' }); t.rum[id] = { lage: 'upptagen', gast: gs.id, t0: -slump() * 9, dur: 24 }; } });
  for(let i = 0; i < Math.min(4, 1 + h.s); i++) t.ko.push(gast({ x: koX(i) }).id);
  return { kod, namn: r.namn, gava: r.gava, S: s, T: t };
}
async function besok(f){
  if(T.hamtar) return; T.hamtar = f.kod; ljud('klick'); const r = await PF.vanner.besok(f.kod); T.hamtar = null; if(T.modal !== 'kompisar') return;
  if(!r.ok){ visaToast(L(['No connection right now. Try again in a while.', 'Ingen kontakt just nu. Försök igen om en stund.']), 'kompis'); return; }
  if(!r.hotell){ visaToast(L(['{0} has not opened the new version yet. Try again tomorrow!', '{0} har inte öppnat den nya versionen än. Försök igen i morgon!'], r.namn), 'kompis'); return; }
  hos = kompisLage(f.kod, r); T.modal = 'besok'; ljud('dorr'); PF.h('kompis_besok');
}
function lamnaHos(){ hos = null; T.modal = 'kompisar'; T.mscroll = 0; ljud('klick'); }
function ringHos(){ hos.T.ring = hos.T.t + 2.5; ljud('pling'); for(const gs of hos.T.gaster) if(gs.lage === 'ko') hos.T.flyt.push({ x: gs.x, y: -34, text: '', farg: '#ff9a84', ikon: 'hjarta', t: hos.T.t }); PF.h('kompis_ring'); }
async function gavaHos(){
  const H0 = hos; if(!H0?.gava || H0.skickar) return; H0.skickar = true; const r = await PF.vanner.gava(H0.kod); H0.skickar = false;
  if(!r.ok && r.fel !== 'grans'){ visaToast(L(['No connection right now. Try again in a while.', 'Ingen kontakt just nu. Försök igen om en stund.']), 'kompis'); return; }
  H0.gava = false; if(!r.ok) return;
  S.dia += KOMPIS.dia; H0.T.gavaT = H0.T.t; ljud('gava'); konfetti(60); visaToast(L(['Gift delivered to {0}. You got +{1} diamond!', 'Gåvan är lämnad hos {0}. Du fick +{1} diamant!'], H0.namn, KOMPIS.dia), 'gava'); PF.h('kompis_gava'); spara();
}
function faGavor(l){ const m = uppdMynt() * KOMPIS.min * l.length, d = KOMPIS.dia * l.length; S.mynt += m; S.dia += d; spara(); PF.h('kompis_gava_fick');
  const visa = () => { if(T.modal || !S.guide.klar){ setTimeout(visa, 4000); return; } T.modal = 'belon'; T.mdata = { ikon: 'gava', stort: [['mynt', '+' + fmt(m)], ['diamant', '+' + d]], titel: L(['Gifts from friends!', 'Gåvor från kompisar!']), text: l.slice(0, 3).map(f => f.namn).join(', ') + (l.length > 3 ? ' +' + (l.length - 3) : '') }; ljud('gava'); konfetti(50); }; visa(); }
function ritaBesok(dt){
  const S0 = S, T0 = T; hos.T.t += dt; hos.T.flyt = hos.T.flyt.filter(f => hos.T.t - f.t < 1.4);
  for(const id in hos.T.rum){ const rl = hos.T.rum[id]; if(hos.T.t - rl.t0 > rl.dur) rl.t0 = hos.T.t; }
  try { S = hos.S; T = hos.T; ritaScen(); if(T.gavaT != null) rit(G.ikon('gava'), sx(56) - 16, sy(-23) - 30 + Math.max(0, 1 - (T.t - T.gavaT) * 2) * -60); } finally { S = S0; T = T0; }
  KN = [];
  // skylten överst och knapparna underst
  const y = ST + 6, bw = W - 16; rit(G.tra(bw >> 1, 26), 8, y); txt(hos.namn, 20, y + 17, { size: ryms(hos.namn, bw - 120, 18), bold: true, farg: '#fff0a0' }); txt(L(['{0} guests', '{0} gäster'], fmt(hos.S.gaster)), 20, y + 38, { size: 12, farg: '#fff8ec' });
  for(let i = 0; i < 5; i++) rit(G.ikon('stjarna'), W - 24 - 18 * (5 - i) - 6, y + 9, i < hos.S.stj ? 1 : 0.25);
  const y0 = MALY - 6; g.fillStyle = '#56321e'; g.fillRect(0, y0, W, H - y0); g.fillStyle = '#7c4a2a'; g.fillRect(0, y0, W, 4); g.fillStyle = '#a46a3a'; g.fillRect(0, y0, W, 2);
  const hb = jamn((W - 24) / 2), y2 = MALY + 2;
  knapp(8, y2, hb, 48, L(['Ring the bell', 'Ring på klockan']), ringHos, { ikon: 'klocka', farg: 'gron', id: 'hosring', size: 14 });
  knapp(16 + hb, y2, hb, 48, hos.gava ? L(['Leave a gift', 'Lämna en gåva']) : L(['Come back tomorrow', 'Kom tillbaka i morgon']), gavaHos, { ikon: hos.gava ? 'gava' : null, farg: hos.gava ? 'gul' : 'gra', av: !hos.gava, id: 'hosgava', size: 14 });
  knapp(8, y2 + 54, W - 16, 48, L(['Back to my hotel', 'Tillbaka till mitt hotell']), () => { hos = null; T.modal = null; ljud('dorr'); }, { farg: 'tra', id: 'hoshem', size: 14 });
}
// sifferplattan: kompisens sex siffror
function mKod(){
  ruta(L(['Add friend', 'Lägg till']), 444);
  const R = MR.inre, v = PF.vanner, bw = 40;
  txt(L(['Enter your friend\'s six-digit code', 'Skriv kompisens sexsiffriga kod']), R.x + R.w / 2, R.y + 8, { size: 13, bold: true, align: 'center', max: R.w });
  for(let i = 0; i < 6; i++){ const x = jamn(R.x + R.w / 2 - 3 * (bw + 6) + 3 + i * (bw + 6)); rit(G.pergament(bw >> 1, 24), x, R.y + 26); if(T.kod[i]) txt(T.kod[i], x + bw / 2, R.y + 50, { size: 22, bold: true, align: 'center' }); else if(i === T.kod.length && Math.floor(T.t * 2) % 2){ g.fillStyle = '#74482c'; g.fillRect(x + 12, R.y + 60, bw - 24, 2); } }
  const kw = jamn((R.w - 16) / 3), klar = T.kod.length === 6 && !T.kodVantar;
  const skicka = async () => { T.kodVantar = true; const r = await v?.laggTill?.(T.kod); T.kodVantar = false;
    visaToast(r?.ok ? L(['Friend added!', 'Kompisen är tillagd!']) : r?.fel === 'nat' ? L(['No connection. Try again in a moment.', 'Ingen uppkoppling. Försök igen om en stund.']) : r?.fel === 'egen' ? L(['That is your own code.', 'Det är din egen kod.']) : L(['Could not add the code.', 'Koden gick inte att lägga till.']), 'kompis');
    if(r?.ok){ PF.h('kompis_tillagd'); if(T.modal === 'kod') T.modal = 'kompisar'; v.lista?.(); } };
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '<', '0', 'ok'].forEach((t, i) => { const x = R.x + (i % 3) * (kw + 8), y = R.y + 92 + ((i / 3) | 0) * 72;
    if(t === 'ok') knapp(x, y, kw, 62, L(['Add', 'Klar']), skicka, { farg: 'gron', av: !klar, id: 'kodok', size: 16 });
    else knapp(x, y, kw, 62, t === '<' ? L(['Delete', 'Sudda']) : t, () => { T.kod = t === '<' ? T.kod.slice(0, -1) : (T.kod + t).slice(0, 6); ljud('klick'); }, { farg: 'tra', id: 'kod' + t, size: t === '<' ? 14 : 22 }); });
}
function mNollkod(){
  ruta(L(['Friends', 'Kompisar']), 230); const R = MR.inre, bw = jamn((R.w - 8) / 2);
  txtBryt(L(['Remove you from the server and get a new code?', 'Ta bort dig från servern och få en ny kod?']), R.x + 4, R.y + 16, R.w - 8, { size: 14 });
  knapp(R.x, R.y + R.h - 50, bw, 46, L(['Cancel', 'Avbryt']), () => { T.modal = 'kompisar'; ljud('klick'); }, { farg: 'tra', id: 'nollnej' });
  knapp(R.x + bw + 8, R.y + R.h - 50, bw, 46, L(['Remove', 'Ta bort']), async () => { T.modal = 'kompisar'; ljud('klick'); await PF.vanner?.nollstall?.(); PF.vanner?.reg?.({}); }, { farg: 'gul', id: 'nollja' });
}
function mGava(){
  ruta(L(['Every day', 'Varje dag']), T.gflik === 'bok' ? 620 : T.gflik === 'uppd' ? 452 : 520);
  flikar([['gava', L(['Gift', 'Gåva'])], ['uppd', L(['Tasks', 'Uppdrag'])], ['bok', L(['Guest book', 'Gästbok'])]], T.gflik || 'gava', (k) => { T.gflik = k; });
  if(T.gflik === 'uppd') return mUppdrag(); if(T.gflik === 'bok') return mBok();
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
  festRad(R.x, R.y + 290, R.w);
  knapp(R.x, R.y + R.h - 52, R.w, 48, kan ? L(['Collect', 'Hämta']) : L(['Come back tomorrow', 'Kom tillbaka i morgon']), () => taGava(), { farg: kan ? 'gul' : 'gra', av: !kan, id: 'tagava', ikon: 'gava' });
}
function mUppdrag(){
  const R = MR.inre, D = dagensUppdrag(), m = uppdMynt();
  D.l.forEach((u, i) => { const y = R.y + 4 + i * 84, klar = u.v >= u.n; rit(G.pergament(R.w >> 1, 39), R.x, y); rit(G.ikon(u.tagen ? 'bock' : UPPD_IKON[u.t]), R.x + 8, y + 12);
    txt(uppdText(u), R.x + 48, y + 20, { size: 14, bold: true, max: R.w - 160 }); G.matare(g, R.x + 48, y + 38, (R.w - 170) >> 1, 7, u.v / u.n, klar ? 'gron' : 'gul'); txt(`${u.v} / ${u.n}`, R.x + 48, y + 64, { size: 12, farg: '#74482c' });
    if(u.tagen) txt(L(['Collected', 'Hämtat']), R.x + R.w - 58, y + 38, { size: 13, bold: true, align: 'center', farg: '#4c8a36' });
    else knapp(R.x + R.w - 108, y + 17, 100, 44, fmt(m), () => taUppdrag(u), { ikon: 'mynt', farg: 'gul', av: !klar, varfor: uppdText(u) + ': ' + u.v + ' / ' + u.n, id: 'uppd' + i, size: 14 }); });
  const y = R.y + 262, n = D.l.filter(u => u.tagen).length; rit(G.ikon('diamant'), R.x + 8, y + 4);
  txt(D.bonus ? L(['All done! New tasks tomorrow.', 'Allt klart! Nya uppdrag i morgon.']) : L(['All three: +{0} diamonds', 'Alla tre: +{0} diamanter'], UPPDRAG.dia), R.x + 48, y + 14, { size: 14, bold: true, max: R.w - 100 }); txt(n + ' / 3', R.x + R.w - 10, y + 14, { size: 13, align: 'right', farg: '#74482c' });
  txt(L(['New tasks every day.', 'Nya uppdrag varje dag.']), R.x + 48, y + 34, { size: 12, farg: '#74482c' });
}
function mBok(){
  const typer = Object.keys(TYPER), rader = [];
  for(const t of typer) rader.push(H_(118, (x, y, w) => { const tr = TYPER[t], sett = S.stj >= tr.stj, kt = bokTyp(t), n = BOKRAD.filter(v => S.bok?.[kt + ':' + v]).length, full = bokFull(t), tagen = S.bokTagen?.[kt];
    rit(G.pergament(w >> 1, 56), x, y); txt(sett ? L(tr.namn) : '? ? ?', x + 10, y + 15, { size: 14, bold: true, max: w - 130 });
    if(tagen) rit(G.ikon('bock'), x + w - 40, y); else if(!full) txt(sett ? `${n} / 6 · +${BOK_DIA}` : L(['{0} stars', '{0} stjärnor'], tr.stj), x + w - (sett ? 38 : 10), y + 15, { size: 12, align: 'right', farg: '#74482c' }); if(!tagen && !full && sett) rit(G.ikon('diamant'), x + w - 38, y - 1);
    if(full && !tagen) knapp(x + w - 122, y + 1, 114, 32, '+' + BOK_DIA, () => taSida(t), { ikon: 'diamant', farg: 'gul', id: 'bok' + t, size: 14 });
    const bw = jamn((w - 16) / 6); BOKRAD.forEach((v, i) => { const har = S.bok?.[kt + ':' + v], bx = x + 8 + i * bw; rit(G.frimarke(har ? (i + typer.indexOf(t)) % 6 : -1), bx + (bw - 48) / 2, y + 34);
      if(har){ if(v === 'besok'){ g.save(); g.beginPath(); g.rect(bx + (bw - 48) / 2 + 6, y + 40, 36, 40); g.clip(); FIG.rita(g, bokLook(t), 'idle', 0, 0, bx + bw / 2, y + 107); g.restore(); } else rit(G.ikon(ONSKAN[v].ikon), bx + bw / 2 - 16, y + 44); if(S.bokNy === kt + ':' + v && Math.floor(T.t * 3) % 2) rit(G.prick(), bx + bw - 18, y + 32); }
      else rit(G.ikon(v === 'besok' ? 'personal' : ONSKAN[v].ikon), bx + bw / 2 - 16, y + 44, 0.22);
      yta(bx, y + 34, bw, 72, () => { if(har){ T.bokVal = kt + ':' + v; S.bokNy = null; } ljud('klick'); }, 'fri' + t + v); }); }));
  // de kända gästerna: 14 frimärken i två rader
  rader.unshift(H_(194, (x, y, w) => { const n = KANDA.filter((_, i) => S.bok?.['vip:' + i]).length, full = kandFull(), tagen = S.bokTagen?.vip; rit(G.pergament(w >> 1, 56), x, y); rit(G.pergament(w >> 1, 37), x, y + 112); rit(G.ikon('kronor'), x + 6, y - 1); txt(L(['Famous guests', 'Kända gäster']), x + 42, y + 15, { size: 14, bold: true, max: w - 170 });
    if(full && !tagen) knapp(x + w - 122, y + 1, 114, 32, '+' + BOK_DIA, () => taSida('vip'), { ikon: 'diamant', farg: 'gul', id: 'bokvip', size: 14 }); else if(tagen) rit(G.ikon('bock'), x + w - 40, y); else { txt(`${n} / ${KANDA.length} · +${BOK_DIA}`, x + w - 38, y + 15, { size: 12, align: 'right', farg: '#74482c' }); rit(G.ikon('diamant'), x + w - 38, y - 1); }
    const bw = Math.floor((w - 12) / 7); KANDA.forEach((_, i) => { const har = S.bok?.['vip:' + i], bx = x + 6 + (i % 7) * bw + (bw - 48) / 2, by = y + 34 + (i / 7 | 0) * 84; rit(G.frimarke(har ? 2 : -1), bx, by); if(har){ g.save(); g.beginPath(); g.rect(bx + 6, by + 6, 36, 46); g.clip(); FIG.rita(g, kandLook(i), 'idle', 0, 0, bx + 24, by + 74); g.restore(); } else txt('?', bx + 24, by + 30, { size: 18, bold: true, align: 'center', farg: '#c8b48c' });
      yta(bx, by, 48, 60, () => { if(har){ T.bokVal = 'vip:' + i; S.bokNy = null; } ljud('klick'); }, 'frivip' + i); }); }));
  const hit = (k) => k && (k.startsWith('vip') || k.startsWith('f_') === fjall()) ? k : null, val = hit(T.bokVal) || hit(S.bokNy) || Object.keys(S.bok || {}).filter(hit).pop();
  rader.unshift(H_(72, (x, y, w) => { if(val && val.startsWith('vip')){ const i = +val.slice(4); txtBryt(L(['{0} has stayed here.', '{0} har bott här.'], KANDA[i]), x + 6, y + 12, w - 12, { size: 14, bold: true }); txt(L(['A new famous guest arrives every day.', 'Varje dag kommer en ny känd gäst.']), x + 6, y + 46, { size: 12, farg: '#74482c', max: w - 12 }); }
    else if(val){ const [t, v] = val.replace('f_', '').split(':'); txtBryt('”' + L((fjall() ? HALSNING2 : HALSNING)[v]) + '”', x + 6, y + 12, w - 12, { size: 14, bold: true, rad: 18 }); txt('– ' + L(TYPER[t].namn), x + w - 8, y + 54, { size: 12, align: 'right', farg: '#74482c' }); }
    else txtBryt(L(['Every new kind of guest and every wish met gives a stamp.', 'Varje ny gästsort och varje uppfylld önskan ger ett frimärke.']), x + 6, y + 12, w - 12, { size: 13 }); }));
  lista(rader);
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
  knapp(R.x, R.y + R.h - 50, R.w, 46, L(['Collect', 'Hämta']), () => { ljud('kassa'); konfetti(40); flygMynt(W / 2, H / 2, 'mynt', 10); stang(); }, { farg: 'gron', ikon: 'mynt', id: 'vhamta' });
}
// innehållet i ett paket som brickor: [ikon eller figur, tal, ord]
function innehall(k, x, y, w, h){
  const l = k === 'femstjarne' ? [['nyckel', PF.prisText('guldnyckel'), L(PF.PRODUKTER.guldnyckel.namn)], ['lyx', PF.prisText('lyxsvit'), L(PF.PRODUKTER.lyxsvit.namn)], ['diamant', '1 000', L(['diamonds', 'diamanter'])], [LOOK.rec, 'Vera', L(['upgrades rooms', 'uppgraderar'])]]
    : [[LOOK.bo, 'Bo', L(['checks guests in', 'checkar in'])], ['mynt', '5 000', L(['coins', 'mynt'])], ['diamant', '50', L(['diamonds', 'diamanter'])]];
  const bw = jamn((w - (l.length - 1) * 4) / l.length);
  l.forEach(([ik, a, b], i) => { const bx = x + i * (bw + 4), mitt = bx + bw / 2; rit(G.pergament(bw >> 1, h >> 1), bx, y);
    if(typeof ik === 'string') rit(G.ikon(ik), mitt - 16, y + 3); else { g.save(); g.beginPath(); g.rect(bx + 4, y + 2, bw - 8, 35); g.clip(); FIG.rita(g, ik, 'idle', 0, Math.floor(T.t * 4), mitt, y + 68); g.restore(); }
    txt(a, mitt, y + 45, { size: 13, bold: true, align: 'center', max: bw - 6 }); let z = 11; while(z > 9 && textBredd(b, z) > bw - 6) z--; txt(b, mitt, y + 62, { size: z, align: 'center', farg: '#74482c', max: bw - 4 }); });
}
function mErbj(){
  const k = T.mdata.k, p = PF.PRODUKTER[k];
  if(k === 'valkomst' || k === 'femstjarne'){ const vk = k === 'valkomst';
    ruta(L(p.namn), vk ? 416 : 268); const R = MR.inre; let y = R.y + 4;
    y += txtBryt(vk ? L(['The queue is getting long! Bo the bellhop checks in guests by himself. The bag is always in the shop.', 'Kön blir lång! Piccolon Bo checkar in gästerna själv. Väskan finns alltid i butiken.']) : S.stj !== 4 ? L(p.text) : L(['Four stars! Take the last step with everything in one pack.', 'Fyra stjärnor! Ta sista steget med allt i ett paket.']), R.x + 4, y + 8, R.w - 8, { size: 14, bold: true, rad: 18 }) + 12;
    if(vk){ const lh = 92; g.save(); g.beginPath(); g.rect(R.x, y, R.w, lh); g.clip(); const c = G.lobbyVagg(false); for(let x = R.x; x < R.x + R.w; x += c.width * 2) rit(c, x, y); rit(G.disk(), R.x + 40, y + lh - 48); FIG.rita(g, LOOK.bo, 'wave', 0, Math.floor(T.t * 6), R.x + R.w / 2 + 10, y + lh - 2); rit(G.vaska(1), R.x + R.w / 2 + 40, y + lh - 26); rit(G.vaska(3), R.x + R.w / 2 + 64, y + lh - 26); g.restore(); y += lh + 8; }
    innehall(k, R.x, y, R.w, 80);
    knapp(R.x, R.y + R.h - 52, R.w, 48, PF.prisText(k), () => kopIAP(k, 'erbjudande'), { farg: 'gul', id: 'ekop', ikon: IAP_IKON[k] }); return; }
  ruta(L(p.namn), 400);
  const R = MR.inre;
  rit(G.ikon(IAP_IKON[k]), jamn(R.x + R.w / 2 - 16), R.y + 4 + 16);
  const tx = {
    guldnyckel: L(['Never lose income again while you are away.', 'Förlora aldrig intäkter igen medan du är borta.']),
    diamantpase: L(['Finish the building now instead of waiting.', 'Bygg klart nu i stället för att vänta.']),
    lyxsvit: L(['Your first Luxury room! Make it a beach villa or a retro disco.', 'Ditt första lyxrum! Gör det till en strandvilla eller ett retrodisco.']) }[k] || '';
  let h = txtBryt(tx, R.x + 4, R.y + 84, R.w - 8, { size: 14, bold: true });
  txtBryt(L(p.text), R.x + 4, R.y + 92 + h, R.w - 8, { size: 13, farg: '#74482c' });
  knapp(R.x, R.y + R.h - 52, R.w, 48, PF.prisText(k), () => kopIAP(k, 'erbjudande'), { farg: 'gul', id: 'ekop', ikon: IAP_IKON[k] });
}
function mRum(){
  const id = T.mdata.id, rum = S.rum[id], n = rum.niva, p = uppgPris(id);
  const d = detPris(id), har = detaljer(id), tak = detaljTak(n);
  ruta(L(['Room {0}', 'Rum {0}'], id), 300 + (d ? 60 : p ? 0 : 20) + (p ? 70 : 0) + (n >= 4 ? (S.ager.lyxsvit ? 72 : 48) : 0));
  const R = MR.inre, bx = jamn(R.x + R.w / 2 - GEO.SB * 2);
  g.fillStyle = '#7c4a2a'; g.fillRect(bx - 4, R.y - 2, GEO.SB * 4 + 8, (GEO.VAN - GEO.BJALK) * 4 + 8); rumBild(id, bx, R.y + 2, 2);
  const glimt = T.fx.find(f => f.typ === 'detalj' && f.id === id); if(glimt && T.t - glimt.t < 0.4){ g.fillStyle = `rgba(255,240,160,${0.7 * (1 - (T.t - glimt.t) / 0.4)})`; g.fillRect(bx, R.y + 2, GEO.SB * 4, (GEO.VAN - GEO.BJALK) * 4); }
  let y = R.y + (GEO.VAN - GEO.BJALK) * 4 + 22;
  txt(L(NIVA[n].namn) + (rutaFor(id).p === 2 ? ' · ' + L(['sea view', 'havsutsikt']) : '') + ' · ' + L(['A guest pays {0}', 'En gäst betalar {0}'], rumBas(id)), R.x + R.w / 2, y, { size: 14, bold: true, align: 'center', max: R.w }); y += 26;
  txt(L(['Details {0}/{1}', 'Detaljer {0}/{1}'], har, tak), R.x + 4, y, { size: 13, bold: true }); G.matare(g, R.x + 130, y - 6, (R.w - 134) >> 1, 6, har / tak, 'gul'); y += 18;
  if(d){ const plan = detaljPlan([id]), bw = jamn((R.w - 8) / 2), fler = plan.antal > 1;
    const nk = L(DETALJER[har % DETALJER.length]); txt(L(['Next: {0}', 'Nästa: {0}'], nk) + ' (+' + Math.round(DETALJ_PLUS * 100) + ' %)', R.x + 4, y + 2, { size: 12, farg: '#74482c', max: R.w - 8 }); y += 14;
    knapp(R.x, y, fler ? bw : R.w, 44, fmt(d), () => kopDetalj(id), { ikon: 'hjarta', av: S.mynt < d, pris: d, id: 'rdet', size: 14 });
    if(fler) knapp(R.x + bw + 8, y, bw, 44, '×' + plan.antal + ' · ' + fmt(plan.sum), () => { kopDetaljer(detaljPlan([id])); T.fx.push({ typ: 'detalj', id, t: T.t }); }, { ikon: 'hjarta', farg: 'gul', id: 'rdetalla', size: 14 }); y += 52; }
  else if(!p){ txt(L(['The finest room there is!', 'Finaste rummet som finns!']), R.x + R.w / 2, y + 12, { size: 14, align: 'center' }); y += 32; }
  if(p){ uppgRad(R.x, y, R.w, id, 'rup'); y += 72; }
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
  knapp(R.x, R.y + R.h - 52, R.w, 48, fmt(p), () => { kopRum(id); if(S.rum[id]) stang(); }, { farg: 'gron', ikon: 'mynt', av: S.mynt < p, pris: p, id: 'krum' });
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
  knapp(R.x, R.y + R.h - 52, R.w, 48, L(['Build', 'Bygg']) + '  ' + fmt(pris), () => { byggAnl(id); if(pagar(id)) stang(); }, { farg: 'gron', ikon: 'mynt', av: S.mynt < pris, pris, id: 'abygg' });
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
  const d = T.mdata, bild = d.kort || d.anl && d.anl !== 'takterrass', bh = d.kort ? 192 : bild ? 160 : 108;
  ruta(d.titel, 116 + bh + (d.stort ? 54 : 0) + (d.text ? 20 + (d.stort ? 0 : antalRader(d.text, Math.min(W - 20, 380) - 40, 14) * 18) : 0) + (d.harnast ? 26 : 0), { lasa: true });
  const R = MR.inre, hopp = jamn(Math.abs(Math.sin(T.t * 2.5)) * 6); let y = R.y + 2;
  if(bild){ const c = d.kort ? FJ.vykort(d.kort) : VG(d.anl === 'restaurang' ? 'restaurang' : d.anl === 'pool' ? 'poolhall' : 'spa')(Math.floor(T.t * 2)), bx = jamn(R.x + R.w / 2 - c.width * 2); g.fillStyle = '#7c4a2a'; g.fillRect(bx - 4, y, c.width * 4 + 8, c.height * 4 + 8); g.drawImage(c, bx, y + 4, c.width * 4, c.height * 4); }
  else { const c = G.ikon(d.ikon); g.drawImage(c, jamn(R.x + R.w / 2 - c.width * 3), y + 6 - hopp, c.width * 6, c.height * 6); }
  y += bh + 14;
  if(d.stort){ const l = d.stort, tot = l.reduce((n, [ik, t]) => n + (ik ? 36 : 0) + textBredd(t, 28, true) + 18, -18); let x = R.x + (R.w - tot) / 2; for(const [ik, t] of l){ if(ik){ rit(G.ikon(ik), x, y + 2); x += 36; } x += txt(t, x, y + 18, { size: 28, bold: true, farg: '#a87020' }) + 18; } y += 48; }
  if(d.text){ if(d.stort){ txt(d.text, R.x + R.w / 2, y, { size: 14, align: 'center', max: R.w }); y += 22; } else y += txtBryt(d.text, R.x + 6, y + 4, R.w - 12, { size: 14 }) + 8; }
  if(d.harnast) txt(d.harnast, R.x + R.w / 2, y + 2, { size: 13, align: 'center', farg: '#74482c', max: R.w });
  knapp(R.x, R.y + R.h - 50, R.w, 46, L(['Great!', 'Härligt!']), stang, { farg: 'gul', id: 'belok' });
}
function mNotis(){
  const id = T.mdata?.id, b = id && pagar(id);
  ruta(b ? L(['Building: {0}', 'Bygger: {0}'], L(ANL[id].namn)) : L(['Notifications?', 'Notiser?']), 300, { lasa: true });
  const R = MR.inre;
  rit(G.ikon(b ? 'klocka' : 'notis'), jamn(R.x + R.w / 2 - 16), R.y + 4);
  if(b) txt(L(['Ready in {0}', 'Klart om {0}'], tidText((b.slut - NU()) / 1000)), R.x + R.w / 2, R.y + 50, { size: 17, bold: true, align: 'center' });
  txtBryt((b ? L(['Shall I tell you when it opens? I also let you know when the till is full.', 'Ska jag säga till när det har öppnat? Jag hör också av mig när kassan är full.']) : L(['Shall I tell you when the till is full?', 'Ska jag säga till när kassan är full?'])) + ' ' + L(['At most twice a day, never at night.', 'Högst två gånger om dagen, aldrig på natten.']), R.x + 6, R.y + 80, R.w - 12, { size: 14 });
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
  ptr = { x, y, x0: x, y0: y, cam: hos ? hos.T.cam : T.cam, ms: T.mscroll, drag: false, t: performance.now() };
  const k = hitta(x, y); T.tryck = k ? { id: k.id, inne: true } : null;
}
function flytta(x, y){
  if(!ptr) return; ptr.x = x; ptr.y = y;
  if(Math.abs(y - ptr.y0) > 10 || Math.abs(x - ptr.x0) > 10){ ptr.drag = true; T.camMal = null; if(T.tryck) T.tryck.inne = false; }
  if(ptr.drag){ if(hos) hos.T.cam = Math.max(0, Math.min(hos.T.maxCam || 0, ptr.cam + (y - ptr.y0) / 2)); else if(T.modal) T.mscroll = Math.max(0, Math.min(T.mmax || 0, ptr.ms - (y - ptr.y0)));
    else if(S.guide.klar) T.cam = Math.max(0, Math.min(T.maxCam || 0, ptr.cam + (y - ptr.y0) / 2)); }
}
function uppTryck(x, y){
  const p = ptr; ptr = null; T.tryck = null; if(!p || p.drag || T.vaxer) return; if(T.modal && T.t - rutT < 0.3) return;   // en ruta som just kom fram tar inte emot tryck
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
let sist = performance.now(), rutNu = null, rutT = -9, snap = null, grafikT = 0, provBild = null;
// telefonen kan tömma grafikminnet: då ritas alla bilder om (husen, gästerna och knapparna försvann annars tills appen startades om)
function ritaOm(){ G.tomCache(); FIG.tomCache(); PF.tomIkoner(); provBild = null; snap = null; }
function kollaGrafik(){ try { if(!provBild){ provBild = document.createElement('canvas'); provBild.width = provBild.height = 2; const c = provBild.getContext('2d'); c.fillStyle = '#ffffff'; c.fillRect(0, 0, 2, 2); return; } if(provBild.getContext('2d').getImageData(0, 0, 1, 1).data[3] === 0) ritaOm(); } catch { /* ok */ } }
for(const h of ['contextlost', 'contextrestored']) cv.addEventListener(h, () => { ritaOm(); });
document.addEventListener('visibilitychange', () => { if(!document.hidden) setTimeout(kollaGrafik, 50); });
function ruta0(){
  const nu = performance.now(), dt = Math.min(0.1, (nu - sist) / 1000); sist = nu;
  uppdatera(dt); grafikT += dt; if(grafikT > 5){ grafikT = 0; kollaGrafik(); }
  // en ruta som öppnas eller stängs tonas mot förra bilden
  const nyckel = T.modal ? T.modal + ':' + (T.mdata?.id || T.mdata?.titel || '') : null;
  if(nyckel !== rutNu){ rutNu = nyckel; rutT = T.t; try { snap = snap || document.createElement('canvas'); if(snap.width !== cv.width || snap.height !== cv.height){ snap.width = cv.width; snap.height = cv.height; } const c = snap.getContext('2d'); c.clearRect(0, 0, snap.width, snap.height); c.drawImage(cv, 0, 0); } catch { snap = null; } }
  const rp = Math.min(1, (T.t - rutT) / 0.18);
  KN = [];
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.imageSmoothingEnabled = false;
  if(hos) ritaBesok(dt); else {
  ritaScen();
  // receptionen går att trycka på (disken och kön)
  yta(sx(26), sy(-36), (GEO.KO0 + 3 - 26) * 2 + 40, 76, () => checkaIn('du'), 'disk');
  if(tvaOppet() && T.buss.lage === 'borta') yta(sx(176), sy(-38), 44, 84, () => { T.modal = 'hotell'; ljud('klick'); }, 'hallplats');
  ritaBotten();
  ritaHUD();
  ritaVag(); }
  if(T.modal && !hos){ if(rp < 1){ const z = 0.9 + 0.1 * (1 - (1 - rp) * (1 - rp)); g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2); ritaModal(); g.restore(); } else ritaModal(); }
  ritaGuide();
  if(rp < 1 && snap){ g.globalAlpha = 1 - rp; g.drawImage(snap, 0, 0, W, H); g.globalAlpha = 1; }
  ritaSaknar();
  ritaFlyg();
  for(const k of T.konf) rit(G.konfetti(k.i), k.x, k.y);
  if(T.toast){ const a = Math.min(1, (3 - (T.t - T.toast.t)) * 3), w = jamn(Math.min(W - 24, 360)), x = jamn((W - w) / 2), y = VY0 + 6 + (!T.modal && S.guide.klar && (vagvisare() || T.tips) ? T.vagH || 0 : 0);
    g.globalAlpha = Math.max(0, a); const th = 22 + Math.ceil(textBredd(T.toast.text, 13) / (w - 60)) * 16; rit(G.pergament(w >> 1, jamn(th) >> 1), x, y);
    if(T.toast.ikon) rit(G.ikon(T.toast.ikon), x + 8, y + th / 2 - 16); txtBryt(T.toast.text, x + 46, y + 14, w - 56, { size: 13, rad: 16 }); g.globalAlpha = 1; }
  requestAnimationFrame(ruta0);
}

// läget som Game Center får: var 30:e sekund och när appen läggs undan
const gcLage = () => { const h = [1, 2].map(hotellData).filter(Boolean), m = (f) => Math.max(...h.map(f)), sidor = Object.keys(S.bok || {}).reduce((o, k) => { const t = k.split(':')[0]; if(t !== 'vip') o[t] = (o[t] || 0) + 1; return o; }, {});
  return { gaster: h.reduce((n, d) => n + d.gaster, 0), stj: m(d => d.stj), rum: m(d => Object.keys(d.rum).length), niva: m(d => Math.max(...Object.values(d.rum).map(r => r.niva))), pool: h.some(d => d.anl.pool?.klar), vip: KANDA.filter((_, i) => S.bok?.['vip:' + i]).length, sida: Math.max(0, ...Object.values(sidor)), nojda: h.reduce((n, d) => n + d.nojda, 0), vecka: S.gVecka?.v === GC.vecka() ? S.gVecka.n : 0, stjarnor: h.reduce((n, d) => n + d.stj, 0) }; };
const synkaGC = () => { if(S.guide.klar) GC.synka(gcLage()); };

// ================= start =================
async function start(){
  storlek(); window.addEventListener('resize', storlek);
  try { await Promise.race([Promise.all([document.fonts.load('16px "Pix"'), document.fonts.load('700 16px "Pix"')]), new Promise(r => setTimeout(r, 1500))]); } catch { /* ok */ }
  const ny = ladda();
  S.sessioner = (S.sessioner || 0) + 1;
  const idag = dagNyckel(); if(!S.dagar.includes(idag)){ S.dagar.push(idag); S.dagar = S.dagar.slice(-60); }
  PF.startaStats(!ny && S.sessioner > 1);
  T.startTid = NU(); T.visM = S.mynt; T.visD = S.dia; kollaGrafik();
  nyttPass();
  tidBorta();
  spara();
  PF.startaButik(() => {}); PF.startaFramhavda((k) => { PF.h('framhavt_kop', { plats: k }); kopIAP(k, 'appstore'); });
  setTimeout(synkaGC, 4000); setInterval(synkaGC, 30000); document.addEventListener('visibilitychange', () => { if(document.hidden) synkaGC(); });
  PF.startaNotiser({ lage: () => { const tak = (S.ager.guldnyckel || S.ager.femstjarne ? 24 : 8) * 3600e3; return { kassaFull: S.guide.klar && (S.pers.rec || harBo()) ? NU() + tak : null, hotell: HOTELL(), byggen: [1, 2].flatMap(n => { const d = hotellData(n); return !d ? [] : Object.keys(d.anl).map(id => [id, d.anl[id]]).map(([id, a]) => [id, !a.klar ? a : a.utb]).filter(([, b]) => b).map(([id, b]) => ({ t: b.slut, hotell: HOTELLNAMN(n), namn: L(n === 2 ? ANL2[id].namn : ANLNAMN1[id]) })); }) }; },
    serverInfo: () => ({ stjarnor: S.stj, svit: S.dag.svit, hotell: BESOK_PA && S.guide.klar ? minBild() : null, gavor: BESOK_PA ? faGavor : null, idag: S.gIdag && S.gIdag.d === dagNyckel() ? Math.min(99, S.gIdag.n) : 0 }), oppnad: () => {} });
  PF.startaUppdatering();
  if(!T.modal && S.guide.klar && dagensGava()) setTimeout(() => { if(!T.modal){ T.modal = 'gava'; T.gflik = 'gava'; } }, 800);
  window.SPEL = { S: () => S, T, kn: () => KN.map(k => ({ id: k.id, x: k.x, y: k.y, w: k.w, h: k.h })), nyStjarna, checkaIn, guideKlar, spara, ladda: () => { ladda(); }, kopRum, uppgradera, kopDetalj, G, rumLage, ritaOm, saknar, dagensUppdrag, taUppdrag, bokFull, taSida, fest, festGava, taFest, bytHotell, hotellData, besok, minBild, faGavor, gcLage, synkaGC };
  requestAnimationFrame(ruta0);
}
start();
