// Lägger in nya översättningar: node tools/i18n-lagg.mjs <fil.json>   { "English": { "de": "…", … } }
// Tar också bort nycklar som inte längre finns i tools/texter.json (kör tools/texter.mjs först) och ordnar filen som texter.json.
import fs from 'fs';
const EN = JSON.parse(fs.readFileSync('tools/texter.json', 'utf8')), NY = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) : {};
for (const f of fs.readdirSync('spel/js/i18n').filter((f) => f.endsWith('.js'))) {
  const id = f.slice(0, -3), D = (await import(`../spel/js/i18n/${f}`)).default, ut = {};
  for (const k of Object.keys(EN)) { const t = NY[k]?.[id] ?? D[k]; if (t != null) ut[k] = t; }
  fs.writeFileSync('spel/js/i18n/' + f, 'export default ' + JSON.stringify(ut, null, 2) + ';\n');
}
