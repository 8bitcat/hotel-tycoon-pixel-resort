// Game Center (1.2): veckans gäster, flest stjärnor och tolv prestationer. Id:n och texter: app/gamecenter.json, tools/asc-gamecenter.mjs.
// Tillägget finns från appversion 1.2. Utan det (webben, äldre app) gör allt ingenting. Spelet väntar aldrig på svaren.
const P0 = 'io.eightbitcat.hoteltycoonpixelresort.', K = 'pixelresort.gc';
const gc = () => { try { return window.__gcTest || (window.Capacitor?.isNativePlatform?.() && window.Capacitor.isPluginAvailable?.('GameCenter') ? window.Capacitor.Plugins.GameCenter : null); } catch { return null; } };
const kvitto = (() => { try { return { p: {}, t: {}, ...JSON.parse(localStorage.getItem(K) || '{}') }; } catch { return { p: {}, t: {} }; } })();
export const finns = () => !!gc();
export const vecka = (t = Date.now()) => { const d = new Date(t); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); };   // måndagen, UTC som Apples lista
// spelets läge → procent per prestation
export function framsteg(l){
  const p = (v, n) => Math.min(100, Math.floor(v / n * 100));
  return { gast1: p(l.gaster, 1), gast100: p(l.gaster, 100), gast1000: p(l.gaster, 1000), gast5000: p(l.gaster, 5000), stj3: p(l.stj, 3), stj5: p(l.stj, 5), rum: p(l.rum, 12), lyx: p(l.niva, 4), pool: l.pool ? 100 : 0, vip: p(l.vip, 5), bok: p(l.sida, 6), onskan: p(l.nojda, 100) };
}
let inne = false, jobbar = false;
export async function synka(l){
  const G = gc(); if(!G || jobbar || !l) return; jobbar = true;
  try {
    if(!inne) inne = !!(await G.login())?.authenticated;
    if(!inne) return;
    for(const [k, v] of Object.entries(framsteg(l))) if(v > (kvitto.p[k] || 0)){ if(!(await G.reportAchievement({ achievementId: P0 + 'pr.' + k, percent: v, banner: v >= 100 }))?.ok) return; kvitto.p[k] = v; }
    for(const [k, v, nyckel] of [['vecka', l.vecka, 'v' + vecka()], ['stjarnor', l.stjarnor, 's']]) if(v > (kvitto.t[nyckel] || 0)){ if(!(await G.submitScore({ leaderboardId: P0 + 'topp.' + k, value: v }))?.ok) return; kvitto.t[nyckel] = v; }
  } catch { /* Game Center svarar inte */ } finally { jobbar = false; try { localStorage.setItem(K, JSON.stringify(kvitto)); } catch { /* fullt */ } }
}
export async function visa(){ const G = gc(); if(!G) return false; try { return !!(await G.show({ kind: 'dashboard' }))?.shown; } catch { return false; } }
