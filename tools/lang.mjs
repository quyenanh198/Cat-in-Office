// Every Vietnamese sentence in the game must have an English one in game/js/en.js, with the same {n} blanks.
// node tools/lang.mjs        check          node tools/lang.mjs list    print what is missing
import { readFileSync, readdirSync } from 'node:fs';
import { EN } from '../game/js/en.js';
import * as secrets from '../game/js/secrets.js'; import { ITEMS, CATS, TOYS } from '../game/js/items.js'; import { LEVELS } from '../game/js/levels.js'; import { OFFICES } from '../game/js/offices.js'; import { PEOPLE } from '../game/js/people.js'; import { MODS } from '../game/js/custom.js';

const G = new URL('../game/', import.meta.url), VI = /[à-ỹđĐ]/i, want = new Set(), add = s => { s = s.trim(); if (/\p{L}/u.test(s)) want.add(s); }, deep = (o, keys) => { for (const [k, v] of Object.entries(o)) if (v && typeof v === 'object') deep(v, keys); else if (typeof v === 'string' && (!keys || keys.includes(k))) add(v); };
for (const [o, k] of [[secrets.FACTIONS, ['n', 'd', 'end']], [secrets.NOTES, ['w', 'by', 'x']], [secrets.CONTRACT], [secrets.ALLY], [secrets.ENDS, ['n', 'x']], [ITEMS, ['n']], [CATS, ['n', 'd', 'sk', 'sd']], [TOYS, ['n', 'd']], [LEVELS, ['n', 'say']], [OFFICES, ['n', 'f', 'say']], [MODS, ['n']]]) deep(o, k);
for (const p of Object.values(PEOPLE)) { add(p.n); for (const k of ['say', 'hit', 'got', 'calm']) p[k]?.forEach(add); }
for (const s of ['Giao cho', 'DOANH THU', 'PCCC']) add(s); // Vietnamese without accents, which the search below cannot recognise
const broken = [];
for (const f of readdirSync(new URL('js/', G))) {
  if (['en.js', 'secrets.js', 'levels.js', 'offices.js', 'people.js'].includes(f)) continue; const src = readFileSync(new URL('js/' + f, G), 'utf8').replace(/^\s*\/\/.*$/gm, '');
  for (const m of src.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) if (VI.test(m[1])) add(m[1].replace(/\\'/g, "'")); for (const m of src.matchAll(/\btr\('((?:[^'\\]|\\.)*)'/g)) add(m[1]);
  for (const m of src.matchAll(/`[^`]*`/g)) if (VI.test(m[0].replace(/'[^']*'/g, ''))) broken.push(f + ': ' + m[0].slice(0, 90));
}
const html = readFileSync(new URL('index.html', G), 'utf8').replace(/^[^]*<body>/, '').replace(/<(\w+)[^>]*data-raw[^>]*>[^]*?<\/\1>/g, '');
for (const m of html.matchAll(/>([^<]+)</g)) add(m[1]); for (const m of html.matchAll(/(?:aria-label|placeholder)="([^"]+)"/g)) add(m[1]);
const blanks = s => (s.match(/\{\d\}/g) || []).sort().join(), miss = [...want].filter(s => !(s in EN)), odd = Object.keys(EN).filter(s => blanks(s) !== blanks(EN[s])), old = Object.keys(EN).filter(s => !want.has(s)), still = Object.entries(EN).filter(([, v]) => VI.test(v)).map(([k]) => k);
if (process.argv[2] === 'list') console.log(miss.join('\n')); else for (const [n, l] of [['missing', miss], ['blanks differ', odd], ['no longer used', old], ['not in English', still], ['sentence built outside tr()', broken]]) if (l.length) console.log('FAIL', n, l.length, '\n  ' + l.slice(0, 30).join('\n  '));
if (process.argv[2] !== 'list') { const bad = miss.length + odd.length + old.length + still.length + broken.length; console.log(want.size, 'sentences', bad ? 'NOT fine' : 'fine'); process.exit(bad ? 1 : 0); }
