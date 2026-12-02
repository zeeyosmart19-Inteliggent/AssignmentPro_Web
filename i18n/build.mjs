// Builds i18n/<lang>.json from the translation tables. Run: node i18n/build.mjs
//   i18n/src/*.mjs  rows [English, Oʻzbek, Русский, Deutsch, Español]
//   i18n/ar/*.mjs   objects { English: العربية } — every English row must have an Arabic entry.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROW_LANGS = ['uz', 'ru', 'de', 'es'];
const LANGS = [...ROW_LANGS, 'ar'];
const mods = async (dir) => {
  const out = [];
  for (const f of fs.readdirSync(path.join(HERE, dir)).filter((f) => f.endsWith('.mjs')).sort()) out.push({ f: `${dir}/${f}`, m: (await import(path.join(HERE, dir, f))).default });
  return out;
};
const out = Object.fromEntries(LANGS.map((l) => [l, {}]));
let problems = 0;
const err = (m) => { console.error(m); problems++; };
const tokensOf = (en) => new Set([...en.matchAll(/\{([nsxd]\d?)\}/g)].map((m) => m[1]));
const checkTokens = (f, en, t, lang) => {
  const keyTokens = tokensOf(en);
  for (const m of t.matchAll(/\{([a-z]\d?)(\|[^}]*)?\}/g)) if (!keyTokens.has(m[1])) err(`${f}: ${lang} "${t}" uses {${m[1]}} that "${en}" lacks`);
  if (lang === 'ar' && /\{[a-z]\d?\|/.test(t)) err(`${f}: ar "${t}" uses plural forms; phrase it without them`);
};
const seen = new Map();
for (const { f, m } of await mods('src')) {
  for (const r of m) {
    if (r.length !== 5) { err(`${f}: row needs 5 columns: ${r[0]}`); continue; }
    const [en, ...tr] = r;
    if (seen.has(en) && JSON.stringify(seen.get(en)) !== JSON.stringify(tr)) err(`${f}: "${en}" is translated twice, differently`);
    seen.set(en, tr);
    tr.forEach((t, i) => { checkTokens(f, en, t, ROW_LANGS[i]); out[ROW_LANGS[i]][en] = t; });
  }
}
const arSeen = new Map();
for (const { f, m } of await mods('ar')) {
  for (const [en, t] of Object.entries(m)) {
    if (arSeen.has(en) && arSeen.get(en) !== t) err(`${f}: "${en}" has two different Arabic translations`);
    arSeen.set(en, t);
    if (!seen.has(en)) err(`${f}: Arabic entry for "${en}", which is not an English row in i18n/src`);
    checkTokens(f, en, t, 'ar');
    out.ar[en] = t;
  }
}
for (const en of seen.keys()) if (!arSeen.has(en)) err(`ar: missing Arabic for "${en}"`);
for (const l of LANGS) fs.writeFileSync(path.join(HERE, `${l}.json`), JSON.stringify(out[l]));
console.log(`${seen.size} strings × ${LANGS.length} languages${problems ? `, ${problems} problem(s)` : ''}`);
if (problems) process.exitCode = 1;
