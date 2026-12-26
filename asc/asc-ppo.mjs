try { await import('file:///C:/GamesProjects/_lock/asc-vakt.mjs'); } catch { /* gemensam spärr för Apples timkvot, se APPSTORE-AUTOMATION.md */ }
// Test av produktsidan (Product Page Optimization, rapportens p4) och framhävda köp (p5) för Hotel Tycoon: Pixel Resort via ASC API.
// Apple visar originalet och varianten för olika besökare och räknar nedladdningar per variant. Nyckeln skrivs aldrig ut.
//   node asc/asc-ppo.mjs lage | skapa | bilder [A] [--om] | promo [--pa] | skicka | starta
//   bilder: app/store/ppo/<spelspråk>/iphone69-1..5.png (node tools/storebilder.cjs ppo alla). skicka: eget inskick.
//   promo utan --pa skapar köpen avstängda. Slå på dem först när bygget med PurchaseIntent (1.2) skickas in, annars avslag.
// En ny appversion avslutar ett pågående test, så testet startas när 1.2 är ute. Låt det gå minst 14 dagar.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const STORE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'app', 'store');
const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6850263794';   // Hotel Tycoon: Pixel Resort
const key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
// iat backdateras 60 s (datorns klocka har gått före Apples, som i asc-app.mjs)
function jwt() {
  const n = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: n - 60, exp: n + 1140, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
// tornets gemensamma paus (_lock/asc-paus.json), högst ett anrop var 3:e sekund, 60 s vid 429
let senast = 0;
async function call(method, p, body, forsok = 0) {
  for (;;) {
    let till = 0; try { till = JSON.parse(fs.readFileSync('D:/GamesProjects/_lock/asc-paus.json', 'utf8')).till || 0; } catch { /* ingen paus */ }
    if (Date.now() >= till) break;
    console.log(`ASC-paus (tornet) till ${new Date(till).toLocaleTimeString('sv-SE')} – väntar`);
    await new Promise((ok) => setTimeout(ok, Math.min(till - Date.now() + 1000, 60000)));
  }
  const vanta = senast + 3000 - Date.now(); if (vanta > 0) await new Promise((ok) => setTimeout(ok, vanta));
  senast = Date.now();
  let r;
  try { r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }); }
  catch (e) { if (forsok < 5) { console.log(`nätfel (${e.cause?.code || e.message}) – försöker igen om 20 s`); await new Promise((ok) => setTimeout(ok, 20000)); return call(method, p, body, forsok + 1); } throw e; }
  if (r.status === 429 && forsok < 20) { console.log('(429 – väntar 60 s)'); await new Promise((ok) => setTimeout(ok, 60000)); return call(method, p, body, forsok + 1); }
  if (r.status >= 500 && forsok < 4) { await new Promise((ok) => setTimeout(ok, 10000)); return call(method, p, body, forsok + 1); }
  const txt = await r.text();
  let j = null; try { j = JSON.parse(txt); } catch { /* tomt svar */ }
  if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 900)}`); e.status = r.status; throw e; }
  return j;
}
const get = (p) => call('GET', p);
async function alla(p) { const out = []; let next = p; while (next) { const j = await get(next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const tyst404 = (pr) => pr.catch((e) => { if (e.status === 404) return null; throw e; });
const rel = (type, id) => ({ data: { type, id } });
const md5 = (fil) => crypto.createHash('md5').update(fs.readFileSync(fil)).digest('hex');

const TEST = { namn: 'Skarmbilder: fullt hotell forst (dec 2026)', trafik: 50, varianter: { A: 'Fullt hotell forst' } };
const GAMMAL = { namn: null, varianter: {} };
// App Store-språk → spelspråk (mapparna i app/store/skarmbilder och app/store/ppo/A)
const SPRAK = { 'en-US': 'en', sv: 'sv', 'de-DE': 'de', 'fr-FR': 'fr', 'es-ES': 'es', it: 'it', 'pt-BR': 'pt', 'nl-NL': 'nl', da: 'da', no: 'nb', fi: 'fi', pl: 'pl', tr: 'tr', id: 'id', ms: 'ms' };
const BILDSET = [
  { typ: 'APP_IPHONE_67', prefix: 'iphone69-', matt: [1320, 2868] },   // 6,9" (bara iPhone; Apple skalar ner till 6,5")
];
const PFX = 'io.eightbitcat.hoteltycoonpixelresort.';
const KOP = ['femstjarne', 'guldnyckel', 'valkomst'];   // ordningen på App Store-sidan: störst först
const experiment = async () => { const l = await alla(`/v1/apps/${APP}/appStoreVersionExperimentsV2?limit=50`); return l.find((e) => e.attributes.name === TEST.namn) || l.find((e) => e.attributes.name === GAMMAL.namn); };
const varianter = (ex) => alla(`/v2/appStoreVersionExperiments/${ex.id}/appStoreVersionExperimentTreatments?limit=50`);
const sprakAv = (t) => alla(`/v1/appStoreVersionExperimentTreatments/${t.id}/appStoreVersionExperimentTreatmentLocalizations?limit=50`);
const utkast = async () => (await alla(`/v1/reviewSubmissions?filter[app]=${APP}&filter[platform]=IOS&limit=50`)).filter((s) => s.attributes.state === 'READY_FOR_REVIEW');

async function lage() {
  const exs = await alla(`/v1/apps/${APP}/appStoreVersionExperimentsV2?limit=50`);
  if (!exs.length) console.log('inga experiment');
  for (const e of exs) {
    const a = e.attributes;
    console.log(`experiment ${e.id} «${a.name}» ${a.state} trafik ${a.trafficProportion}% start ${a.startDate || '-'} slut ${a.endDate || '-'}${a.reviewRequired ? ' (granskning krävs)' : ''}`);
    for (const t of await varianter(e)) {
      console.log(`  variant ${t.id} «${t.attributes.name}»`);
      for (const l of await sprakAv(t)) {
        const n = [];
        for (const s of await alla(`/v1/appStoreVersionExperimentTreatmentLocalizations/${l.id}/appScreenshotSets?limit=10`)) {
          const b = await alla(`/v1/appScreenshotSets/${s.id}/appScreenshots?limit=20`);
          n.push(`${s.attributes.screenshotDisplayType}=${b.length}${b.some((x) => x.attributes.assetDeliveryState?.state !== 'COMPLETE') ? '(ej klara)' : ''}`);
        }
        console.log(`    ${l.attributes.locale.padEnd(6)} ${l.id} ${n.join(' ') || 'inga bilder'}`);
      }
    }
  }
  const iap = await alla(`/v1/apps/${APP}/inAppPurchasesV2?limit=200`);
  const lyft = await alla(`/v1/apps/${APP}/promotedPurchases?include=inAppPurchaseV2&limit=50`);
  console.log(`framhävda köp: ${lyft.length || 'inga'}`);
  for (const x of lyft) {
    const k = iap.find((q) => q.id === x.relationships?.inAppPurchaseV2?.data?.id);
    console.log(`  ${x.id} ${k?.attributes.productId.replace(PFX, '') || '?'} state=${x.attributes.state} enabled=${x.attributes.enabled} visibleForAllUsers=${x.attributes.visibleForAllUsers}`);
  }
  for (const k of iap) {
    const b = (await tyst404(get(`/v2/inAppPurchases/${k.id}/images`)))?.data || [];
    console.log(`  köp ${k.attributes.productId.replace(PFX, '')} (${k.id}) ${k.attributes.state} bild: ${b.map((x) => `${x.id} ${x.attributes.state} ${x.attributes.assetDeliveryState?.state || ''}`).join(', ') || 'ingen'}`);
  }
  const ins = await alla(`/v1/reviewSubmissions?filter[app]=${APP}&filter[platform]=IOS&limit=20`);
  for (const s of ins.slice(0, 6)) {
    const items = s.attributes.state === 'READY_FOR_REVIEW' ? await alla(`/v1/reviewSubmissions/${s.id}/items?include=appStoreVersion,appStoreVersionExperimentV2&limit=50`) : null;
    console.log(`inskick ${s.id} ${s.attributes.state} ${s.attributes.submittedDate || ''}${items ? ` – ${items.length} delar: ${items.map((i) => Object.entries(i.relationships || {}).filter(([, v]) => v.data).map(([k]) => k).join('+')).join(', ') || 'tomt'}` : ''}`);
  }
}

async function skapa() {
  let ex = await experiment();
  if (!ex) {
    ex = (await call('POST', '/v2/appStoreVersionExperiments', { data: { type: 'appStoreVersionExperiments', attributes: { name: TEST.namn, platform: 'IOS', trafficProportion: TEST.trafik }, relationships: { app: rel('apps', APP) } } })).data;
    console.log(`✓ experiment ${ex.id} (${ex.attributes.state}, trafik ${ex.attributes.trafficProportion}%)`);
  } else console.log(`- experimentet finns: ${ex.id} ${ex.attributes.state}`);
  if (ex.attributes.name !== TEST.namn) {
    await call('PATCH', `/v2/appStoreVersionExperiments/${ex.id}`, { data: { type: 'appStoreVersionExperiments', id: ex.id, attributes: { name: TEST.namn } } });
    console.log(`✓ experimentet heter nu «${TEST.namn}»`);
  }
  const har = await varianter(ex);
  for (const [v, namn] of Object.entries(TEST.varianter)) {
    let t = har.find((x) => x.attributes.name === namn);
    const gl = !t && har.find((x) => x.attributes.name === GAMMAL.varianter[v]);
    if (gl) {
      await call('PATCH', `/v1/appStoreVersionExperimentTreatments/${gl.id}`, { data: { type: 'appStoreVersionExperimentTreatments', id: gl.id, attributes: { name: namn } } });
      console.log(`✓ variant ${v} heter nu «${namn}»`); t = gl;
    }
    if (!t) {
      t = (await call('POST', '/v1/appStoreVersionExperimentTreatments', { data: { type: 'appStoreVersionExperimentTreatments', attributes: { name: namn }, relationships: { appStoreVersionExperimentV2: rel('appStoreVersionExperiments', ex.id) } } })).data;
      console.log(`✓ variant ${v} «${namn}» ${t.id}`);
    } else console.log(`- variant ${v} finns: ${t.id}`);
    const lok = await sprakAv(t);
    for (const locale of Object.keys(SPRAK)) {
      if (lok.some((l) => l.attributes.locale === locale)) { console.log(`  - ${locale} finns`); continue; }
      const l = (await call('POST', '/v1/appStoreVersionExperimentTreatmentLocalizations', { data: { type: 'appStoreVersionExperimentTreatmentLocalizations', attributes: { locale }, relationships: { appStoreVersionExperimentTreatment: rel('appStoreVersionExperimentTreatments', t.id) } } })).data;
      console.log(`  ✓ ${locale} ${l.id}`);
    }
  }
}

// laddar upp en fil till en resurs med uploadOperations (skärmbild eller köpbild) och markerar den som uppladdad
async function laddaUpp(typ, relationships, fil) {
  const buf = fs.readFileSync(fil), fileName = path.basename(fil);
  const r = (await call('POST', `/v1/${typ}`, { data: { type: typ, attributes: { fileName, fileSize: buf.length }, relationships } })).data;
  for (const op of r.attributes.uploadOperations) {
    const h = {}; for (const x of op.requestHeaders) h[x.name] = x.value;
    const u = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
    if (!u.ok) throw new Error(`uppladdningen av ${fileName}: ${u.status}`);
  }
  await call('PATCH', `/v1/${typ}/${r.id}`, { data: { type: typ, id: r.id, attributes: { uploaded: true, sourceFileChecksum: crypto.createHash('md5').update(buf).digest('hex') } } });
  return r.id;
}

async function bilder(bara) {
  const ex = await experiment();
  if (!ex) throw new Error('experimentet finns inte – kör skapa först');
  const har = await varianter(ex);
  for (const [v, namn] of Object.entries(TEST.varianter)) {
    if (bara && bara !== v) continue;
    const t = har.find((x) => x.attributes.name === namn);
    if (!t) throw new Error(`variant ${v} saknas – kör skapa`);
    for (const l of await sprakAv(t)) {
      const sp = SPRAK[l.attributes.locale] || 'en', dir = path.join(STORE, 'ppo', sp);
      if (!fs.existsSync(dir)) { console.log(`✗ ${l.attributes.locale}: ${dir} saknas – kör node tools/storebilder.cjs ppo ${sp}`); process.exitCode = 1; continue; }
      const sets = await alla(`/v1/appStoreVersionExperimentTreatmentLocalizations/${l.id}/appScreenshotSets?limit=10`);
      for (const B of BILDSET) {
        const vagar = fs.readdirSync(dir).filter((f) => f.startsWith(B.prefix) && f.endsWith('.png')).sort((a, b) => parseInt(a.split('-')[1]) - parseInt(b.split('-')[1])).map((f) => path.join(dir, f));
        if (vagar.length !== 5) throw new Error(`${dir}: ${vagar.length} bilder, ska vara 5`);
        for (const f of vagar) { const b = fs.readFileSync(f); if (b.readUInt32BE(16) !== B.matt[0] || b.readUInt32BE(20) !== B.matt[1]) throw new Error(`${f}: fel mått`); }
        let set = sets.find((s) => s.attributes.screenshotDisplayType === B.typ);
        if (!set) set = (await call('POST', '/v1/appScreenshotSets', { data: { type: 'appScreenshotSets', attributes: { screenshotDisplayType: B.typ }, relationships: { appStoreVersionExperimentTreatmentLocalization: rel('appStoreVersionExperimentTreatmentLocalizations', l.id) } } })).data;
        const gamla = await alla(`/v1/appScreenshotSets/${set.id}/appScreenshots?limit=20`);
        // Apple fyller en ny variant med originalets bilder (samma filnamn som våra), så jämför md5 i rätt ordning
        const lika = gamla.length === vagar.length && gamla.every((g, i) => g.attributes.sourceFileChecksum === md5(vagar[i]) && g.attributes.assetDeliveryState?.state === 'COMPLETE');
        if (lika && !process.argv.includes('--om')) { console.log(`- ${v} ${l.attributes.locale} ${B.typ}: redan uppladdade`); continue; }
        for (const g of gamla) await call('DELETE', `/v1/appScreenshots/${g.id}`);
        for (const f of vagar) await laddaUpp('appScreenshots', { appScreenshotSet: rel('appScreenshotSets', set.id) }, f);
        // Apple bearbetar bilderna en stund: en koll för hela setet i stället för en per bild (sparar anrop)
        let st = [];
        for (let i = 0; i < 10; i++) {
          await new Promise((ok) => setTimeout(ok, 5000));
          st = (await alla(`/v1/appScreenshotSets/${set.id}/appScreenshots?limit=20`)).map((x) => x.attributes.assetDeliveryState?.state);
          if (st.every((s) => s === 'COMPLETE' || s === 'FAILED')) break;
        }
        const ok = st.length === vagar.length && st.every((s) => s === 'COMPLETE');
        console.log(`${ok ? '✓' : '✗'} ${v} ${l.attributes.locale} ${B.typ}: ${vagar.length} bilder (${st.join(' ')})`);
        if (!ok) process.exitCode = 1;
      }
    }
  }
}

async function promo() {
  const pa = process.argv.includes('--pa');
  const iap = await alla(`/v1/apps/${APP}/inAppPurchasesV2?limit=200`);
  let lyft = await alla(`/v1/apps/${APP}/promotedPurchases?include=inAppPurchaseV2&limit=50`);
  for (const vara of KOP) {
    const k = iap.find((x) => x.attributes.productId === PFX + vara);
    if (!k) { console.log(`✗ ${vara}: köpet finns inte`); process.exitCode = 1; continue; }
    try {
      console.log(`${vara}: ${k.attributes.name} (${k.id}) ${k.attributes.state}`);
      // bilden till App Store-sidan (1024×1024). Priset rörs aldrig.
      const fil = path.join(STORE, 'promo', `${vara}.png`);
      const bilder = (await get(`/v2/inAppPurchases/${k.id}/images`)).data || [];
      // köpets egen bild används om den finns och inte har fallerat; annars app/store/promo/<köp>.png (tools/ascbilder.cjs)
      const samma = bilder.find((b) => b.attributes.assetDeliveryState?.state !== 'FAILED' && (!fs.existsSync(fil) || b.attributes.sourceFileChecksum === md5(fil) || !process.argv.includes('--ny-bild')));
      if (samma) console.log(`  - bilden finns (${samma.attributes.state} ${samma.attributes.assetDeliveryState?.state || ''})`);
      else if (!fs.existsSync(fil)) throw new Error(`ingen bild på köpet och ${fil} saknas – kör node tools/ascbilder.cjs`);
      else {
        for (const b of bilder) { await call('DELETE', `/v1/inAppPurchaseImages/${b.id}`); console.log(`  - gammal bild borttagen (${b.attributes.state})`); }
        const id = await laddaUpp('inAppPurchaseImages', { inAppPurchase: rel('inAppPurchases', k.id) }, fil);
        let st = null;
        for (let i = 0; i < 10 && !['COMPLETE', 'FAILED'].includes(st?.state); i++) { await new Promise((ok) => setTimeout(ok, 4000)); st = (await get(`/v1/inAppPurchaseImages/${id}`)).data.attributes.assetDeliveryState; }
        console.log(`  ${st?.state === 'COMPLETE' ? '✓' : '✗'} bild ${id}: ${st?.state}${st?.errors?.length ? ' ' + JSON.stringify(st.errors) : ''}`);
        if (st?.state !== 'COMPLETE') process.exitCode = 1;
      }
      const l = lyft.find((x) => x.relationships?.inAppPurchaseV2?.data?.id === k.id);
      if (!l) {
        const n = (await call('POST', '/v1/promotedPurchases', { data: { type: 'promotedPurchases', attributes: { visibleForAllUsers: true, enabled: pa }, relationships: { app: rel('apps', APP), inAppPurchaseV2: rel('inAppPurchases', k.id) } } })).data;
        console.log(`  ✓ framhävt köp ${n.id} (${n.attributes.state}, enabled=${n.attributes.enabled})`);
      } else if (l.attributes.enabled !== pa || !l.attributes.visibleForAllUsers) {
        await call('PATCH', `/v1/promotedPurchases/${l.id}`, { data: { type: 'promotedPurchases', id: l.id, attributes: { enabled: pa, visibleForAllUsers: true } } });
        console.log(`  ✓ framhävt köp ${l.id}: enabled=${pa}`);
      } else console.log(`  - framhävt köp finns ${l.id} (${l.attributes.state}, enabled=${l.attributes.enabled})`);
    } catch (e) { console.log(`✗ ${vara}\n  ${e.message}`); process.exitCode = 1; }
  }
  // ordningen på App Store-sidan: Femstjärnepaketet, Guldnyckeln, Välkomstpaketet
  lyft = await alla(`/v1/apps/${APP}/promotedPurchases?include=inAppPurchaseV2&limit=50`);
  const ordnade = KOP.map((v) => lyft.find((x) => x.relationships?.inAppPurchaseV2?.data?.id === iap.find((q) => q.attributes.productId === PFX + v)?.id)).filter(Boolean);
  if (ordnade.length > 1) {
    try { await call('PATCH', `/v1/apps/${APP}/relationships/promotedPurchases`, { data: [...ordnade, ...lyft.filter((x) => !ordnade.includes(x))].map((x) => ({ type: 'promotedPurchases', id: x.id })) }); console.log(`✓ ordningen: ${KOP.join(', ')}`); }
    catch (e) { console.log(`✗ ordningen: ${e.message.slice(0, 300)}`); }
  }
  if (!pa) console.log('Avstängda tills bygget har PurchaseIntent-hanteringen (APPLE-FEL). Slå på: node asc/asc-ppo.mjs promo --pa');
}

// lägger experimentet i det utkast till inskick som redan finns (appversionen 1.1). Skickar inte in.
async function skicka() {
  const ex = await experiment();
  if (!ex) throw new Error('experimentet finns inte – kör skapa och bilder först');
  if (!['PREPARE_FOR_SUBMISSION', 'READY_FOR_REVIEW'].includes(ex.attributes.state)) { console.log(`- experimentet är ${ex.attributes.state} – läggs inte i något inskick`); return; }
  let sub = null, inne = false;
  for (const s of await utkast()) {
    const it = await alla(`/v1/reviewSubmissions/${s.id}/items?include=appStoreVersion,appStoreVersionExperimentV2&limit=50`);
    if (it.some((i) => i.relationships?.appStoreVersionExperimentV2?.data?.id === ex.id)) { sub = s; inne = true; break; }
    if (!it.length) sub = s;
  }
  sub ||= (await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: rel('apps', APP) } } })).data;
  if (!inne) await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: rel('reviewSubmissions', sub.id), appStoreVersionExperimentV2: rel('appStoreVersionExperiments', ex.id) } } });
  const r = await call('PATCH', `/v1/reviewSubmissions/${sub.id}`, { data: { type: 'reviewSubmissions', id: sub.id, attributes: { submitted: true } } });
  console.log(`✓ experimentet ${ex.id} inskickat: ${sub.id} ${r.data.attributes.state}`);
}

async function starta() {
  const ex = await experiment();
  if (!ex) throw new Error('experimentet finns inte');
  const r = await call('PATCH', `/v2/appStoreVersionExperiments/${ex.id}`, { data: { type: 'appStoreVersionExperiments', id: ex.id, attributes: { started: true } } });
  console.log(`✓ testet startat: ${r.data.attributes.state} – låt det gå minst 14 dagar`);
}

const [cmd = 'lage', a1] = process.argv.slice(2).filter((x) => !x.startsWith('--'));
// Drar tillbaka testets eget inskick (aldrig ett inskick med en appversion), t.ex. när en händelse med datum behöver platsen: Apple tillåter två inskick samtidigt.
async function angra() {
  for (const s of (await alla(`/v1/reviewSubmissions?filter[app]=${APP}&filter[platform]=IOS&limit=50`)).filter((x) => x.attributes.state === 'WAITING_FOR_REVIEW')) {
    const d = await alla(`/v1/reviewSubmissions/${s.id}/items?include=appStoreVersion,appStoreVersionExperimentV2&limit=50`);
    if (d.length !== 1 || !d[0].relationships?.appStoreVersionExperimentV2?.data) { console.log(`- ${s.id}: inte bildtestets inskick, rörs inte`); continue; }
    const r = await call('PATCH', `/v1/reviewSubmissions/${s.id}`, { data: { type: 'reviewSubmissions', id: s.id, attributes: { canceled: true } } });
    console.log(`✓ ${s.id} ${r.data.attributes.state}`);
  }
}
const K = { angra, lage, skapa, bilder: () => bilder(a1), promo, skicka, starta };
if (!K[cmd]) { console.error(`okänt kommando ${cmd}: ${Object.keys(K).join(' | ')}`); process.exit(1); }
await K[cmd]();
