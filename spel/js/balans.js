// Hotellets ekonomi på ett ställe: priser, mål, byggtider, tiden borta och diamanterna. Mäts av balansagenten
// (C:/GamesProjects/balansagenten, node agent.mjs hoteltycoonpixelresort). Ändra siffror här, aldrig i spel.js, och mät om.
// Sparfiler från 1.0–1.1.0 har v = 1. De behåller sina priser och mål (GAMLA), så att inget påbörjat blir dyrare eller låst.
// Nya hotell har v = 2 (NYA). Detaljerna i rummen och utbyggnaderna är lika för alla.
const GAMLA = {
  uppg: [0, 150, 900, 5000],
  rum: [0, 0, 0, 80, 300, 900, 2200, 5000, 11000, 24000, 50000, 100000],
  anl: { restaurang: 1500, pool: 8000, spa: 30000, takterrass: 120000 },
  pers: { rec: [0, 400, 1200, 4000, 12000, 30000], stad: [0, 300, 1500, 6000, 20000], stadfart: [0, 800, 3000, 10000, 30000], kock: [0, 2000, 6000, 15000, 40000], bo: [0, 6000] },
  vaxlaMin: 30,
  mal: [null,
    [{ t: 'rum', n: 4 }, { t: 'gaster', n: 15 }, { t: 'niva', n: 2, a: 1 }],
    [{ t: 'rum', n: 6 }, { t: 'anl', id: 'restaurang' }, { t: 'gaster', n: 60 }, { t: 'nojda', n: 10 }],
    [{ t: 'rum', n: 8 }, { t: 'anl', id: 'pool' }, { t: 'niva', n: 3, a: 3 }, { t: 'stad', n: 2 }],
    [{ t: 'rum', n: 11 }, { t: 'anl', id: 'spa' }, { t: 'niva', n: 4, a: 2 }, { t: 'gaster', n: 400 }],
    [{ t: 'anl', id: 'takterrass' }, { t: 'rum', n: 12 }, { t: 'niva', n: 4, a: 6 }],
  ],
};
const NYA = {
  uppg: [0, 150, 2500, 30000],
  rum: [0, 0, 0, 80, 300, 4000, 9000, 30000, 36000, 90000, 225000, 700000],
  anl: { restaurang: 6000, pool: 45000, spa: 170000, takterrass: 1700000 },
  pers: { rec: [0, 400, 2500, 12000, 60000, 250000], stad: [0, 300, 4000, 25000, 120000], stadfart: [0, 1500, 9000, 50000, 200000], kock: [0, 5000, 40000, 180000, 700000], bo: [0, 7000] },
  vaxlaMin: 10,
  mal: [null,
    [{ t: 'rum', n: 5 }, { t: 'gaster', n: 80 }, { t: 'niva', n: 2, a: 3 }],
    [{ t: 'rum', n: 7 }, { t: 'anl', id: 'restaurang' }, { t: 'gaster', n: 300 }, { t: 'nojda', n: 60 }],
    [{ t: 'rum', n: 9 }, { t: 'anl', id: 'pool' }, { t: 'niva', n: 3, a: 5 }, { t: 'gaster', n: 750 }],
    [{ t: 'rum', n: 11 }, { t: 'anl', id: 'spa' }, { t: 'niva', n: 4, a: 6 }, { t: 'gaster', n: 1500 }],
    [{ t: 'anl', id: 'takterrass' }, { t: 'rum', n: 12 }, { t: 'niva', n: 4, a: 12 }, { t: 'gaster', n: 3000 }],
  ],
};
// Fjällstugan (v = 3), hotell två. Samma notor, men högre priser och mål: minst 30 dagar för den som spelar gratis.
const FJALL = {
  uppg: [0, 400, 5000, 60000],
  rum: [0, 0, 0, 200, 900, 7000, 18000, 55000, 80000, 190000, 280000, 500000],
  anl: { restaurang: 12000, pool: 85000, spa: 300000, takterrass: 1500000 },
  pers: { rec: [0, 1000, 5000, 25000, 110000, 450000], stad: [0, 800, 8000, 50000, 230000], stadfart: [0, 3000, 18000, 100000, 380000], kock: [0, 10000, 80000, 350000, 1300000], bo: [0, 14000], lift: [0, 4000, 30000, 150000, 600000, 2000000] },
  vaxlaMin: 10,
  mal: [null,
    [{ t: 'rum', n: 5 }, { t: 'gaster', n: 150 }, { t: 'niva', n: 2, a: 4 }],
    [{ t: 'rum', n: 7 }, { t: 'anl', id: 'restaurang' }, { t: 'gaster', n: 600 }, { t: 'nojda', n: 120 }],
    [{ t: 'rum', n: 9 }, { t: 'anl', id: 'pool' }, { t: 'niva', n: 3, a: 7 }, { t: 'gaster', n: 1500 }],
    [{ t: 'rum', n: 11 }, { t: 'anl', id: 'spa' }, { t: 'niva', n: 4, a: 7 }, { t: 'gaster', n: 3000 }],
    [{ t: 'anl', id: 'takterrass' }, { t: 'rum', n: 12 }, { t: 'niva', n: 4, a: 12 }, { t: 'gaster', n: 6000 }],
  ],
};
export const LIFT_BONUS = 0.1;   // varje nivå på skidliften ger så mycket mer på varje nota
export const regler = (v) => v >= 3 ? FJALL : v >= 2 ? NYA : GAMLA;

// Detaljerna i ett rum: fyra per nivå och sedan 28 i Lyx, där priset stiger 25 % per steg. Var och en ger DETALJ_PLUS mer från rummet och följer med när rummet uppgraderas.
export const DETALJ_PLUS = 0.08;
export const detaljTak = (niva) => niva >= 4 ? 40 : niva * 4;
const DETALJ = [60, 110, 180, 280, 700, 1100, 1600, 2400, 6000, 8500, 12000, 16000, 35000, 45000, 58000, 75000, 95000, 120000, 150000, 190000];
while(DETALJ.length < 40) DETALJ.push(Math.round(DETALJ[DETALJ.length - 1] * 1.25 / 1000) * 1000);
export const rumFaktor = (ordn) => 1 + 0.15 * ordn;
export const detaljPris = (n, ordn) => n >= DETALJ.length ? 0 : Math.round(DETALJ[n] * rumFaktor(ordn));

// Utbyggnaderna: steg 1 = bygget, steg 2 och 3 = utbyggnad medan anläggningen håller öppet. Tid i minuter.
export const ANL_MIN = { restaurang: [1, 45, 360], pool: [10, 120, 360], spa: [45, 120, 360], takterrass: [60, 120, 360] };
export const UTB = {
  restaurang: [null, { stj: 3, pris: 30000 }, { stj: 4, pris: 125000 }],
  pool: [null, { stj: 4, pris: 85000 }, { stj: 5, pris: 350000 }],
  spa: [null, { stj: 4, pris: 155000 }, { stj: 5, pris: 1000000 }],
  takterrass: [null, { stj: 5, pris: 2500000 }, { stj: 5, pris: 4000000 }],
};
export const UTB_BONUS = 0.1;

// Bygg klart nu: 10 min = 6, 45 min = 16, 2 h = 30, 6 h = 62 diamanter. Aldrig dyrare än förut (1 per minut). Första gången är gratis.
export const hoppPris = (sek) => { const m = sek / 60; return m <= 0 ? 0 : Math.max(1, Math.min(Math.ceil(m), Math.round(6 * (m / 10) ** 0.65))); };

// Tiden borta: en timme ger BORTA_MIN minuters intäkter, och aldrig mer än dubbla det bästa av de tre senaste passen.
export const BORTA_MIN = 1.7, BORTA_TAK = 2;

// Gästerna stannar längre när hotellet har fler rum, så att rummen fylls. Bussen styr fortfarande hur många som kommer och notan är densamma.
export const vistelse = (rum) => 12 + 2.6 * Math.max(0, rum - 5);

// Städarna går till rummet (fart i bildpunkter per sekund) och städar i tid sekunder. Förut 5 s på plats utan att gå.
export const STAD = { fart: 60, tid: 2.4 };

// Tre uppdrag om dagen: vart och ett ger min minuters intäkter (minst 'minst' mynt per stjärna) och alla tre ger dia diamanter.
export const UPPDRAG = { min: 1, minst: 40, dia: 5, n: { gaster: (stj) => 15 + 10 * stj, onskan: (stj) => 2 + 2 * stj, stada: () => 5, kop: () => 3 } };
// En full sida i Gästboken (sex frimärken) ger så här många diamanter.
export const BOK_DIA = 15;

// Strandfesten fredag–söndag (och nyårsafton): festgåvan en gång per festdag. min = minuters intäkter (minst UPPDRAG.minst per stjärna).
export const KOMPIS = { dia: 1, min: 1 };   // en gåva om dagen till en kompis: 1 diamant till den som ger, en minuts intäkter och 1 diamant till den som får
export const FEST = { fre: { min: 1 }, lor: { dia: 3 }, son: { min: 1, dia: 5 } };
