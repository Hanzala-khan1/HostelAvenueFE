// Fails when ur.json and en.json do not have exactly the same keys (CLAUDE.md §3).
import { readFileSync } from 'node:fs';

const load = (locale) => JSON.parse(readFileSync(`src/messages/${locale}.json`, 'utf8'));
const keys = (obj, prefix = '') =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );

const en = new Set(keys(load('en')));
const ur = new Set(keys(load('ur')));
const missingInUr = [...en].filter((k) => !ur.has(k));
const missingInEn = [...ur].filter((k) => !en.has(k));
if (missingInUr.length || missingInEn.length) {
  if (missingInUr.length) console.error('Missing in ur.json:\n  ' + missingInUr.join('\n  '));
  if (missingInEn.length) console.error('Missing in en.json:\n  ' + missingInEn.join('\n  '));
  process.exit(1);
}
console.log(`i18n ok — ${en.size} keys in both ur.json and en.json`);
