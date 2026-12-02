// Builds i18n/<lang>.json from the translation tables in i18n/src. Run: node i18n/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const LANGS = ['uz', 'ru', 'de', 'es'];
const rows = [];
for (const f of fs.readdirSync(path.join(HERE, 'src')).filter((f) => f.endsWith('.mjs')).sort()) {
  rows.push(...(await import(path.join(HERE, 'src', f))).default.map((r) => ({ r, f })));
}
const out = Object.fromEntries(LANGS.map((l) => [l, {}]));
let problems = 0;
const seen = new Map();
for (const { r, f } of rows) {
  if (r.length !== 5) { console.error(`${f}: row needs 5 columns: ${r[0]}`); problems++; continue; }
  const [en, ...tr] = r;
  if (seen.has(en) && JSON.stringify(seen.get(en)) !== JSON.stringify(tr)) { console.error(`${f}: "${en}" is translated twice, differently`); problems++; }
  seen.set(en, tr);
  const keyTokens = new Set([...en.matchAll(/\{([nsxd]\d?)\}/g)].map((m) => m[1]));
  tr.forEach((t, i) => {
    for (const m of t.matchAll(/\{([a-z]\d?)(\|[^}]*)?\}/g)) {
      if (!keyTokens.has(m[1])) { console.error(`${f}: ${LANGS[i]} "${t}" uses {${m[1]}} that "${en}" lacks`); problems++; }
    }
    out[LANGS[i]][en] = t;
  });
}
for (const l of LANGS) fs.writeFileSync(path.join(HERE, `${l}.json`), JSON.stringify(out[l]));
console.log(`${seen.size} strings × ${LANGS.length} languages${problems ? `, ${problems} problem(s)` : ''}`);
if (problems) process.exitCode = 1;
