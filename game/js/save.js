// Progress. Everything is a best score or a set, so two devices can always be merged without losing anything.
import { CATS, ITEMS } from './items.js';
import { HATS } from './art.js';
import { LEVELS } from './levels.js';
import { OFFICES } from './offices.js';
import { NOTES, FACTIONS, ALLY, ENDS, TRUST } from './secrets.js';
import { clean as office } from './custom.js';

const KEY = 'meoquay.v1';
const blank = () => ({ v: 1, of: {}, notes: [], safe: false, give: { at: 0, m: {} }, ends: [], mine: null, lv: {}, day: {}, mis: {}, own: [], ot: 0, st: { ruin: 0, score: 0, combo: 0 }, cat: 'muop', hat: '', at: 0, cnt: { d: '', c: {} }, set: { snd: false, shake: true } });
const num = (v, max = 1e9) => Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0;
const DAY = /^\d{4}-\d\d-\d\d$/;
const pair = v => Array.isArray(v) ? [num(v[0], 3), num(v[1])] : [0, 0];

export const MISSIONS = {
  mug: { t: 'Làm vỡ 6 ly cà phê', k: 'mug', n: 6 }, tea: { t: 'Làm đổ 5 ly trà sữa', k: 'tea', n: 5 }, papers: { t: 'Tung 5 xấp hồ sơ', k: 'papers', n: 5 },
  binder: { t: 'Đổ 10 bìa còng', k: 'binder', n: 10 }, monitor: { t: 'Đập 3 màn hình', k: 'monitor', n: 3 }, all: { t: 'Phá 60 món bất kỳ', k: '*', n: 60 },
  combo: { t: 'Đạt chuỗi 7 món', k: 'combo', n: 7, max: 1 }, money: { t: 'Gây thiệt hại 30 triệu', k: 'money', n: 30000, big: 1 }, win: { t: 'Xong 4 phòng', k: 'win', n: 4 }, three: { t: 'Được 3 sao ở 1 phòng', k: 'three', n: 1 },
};
export function clean(o) {
  const s = blank(); if (!o || typeof o !== 'object') return s;
  for (const [k, v] of Object.entries(o.lv || {})) if (LEVELS[k]) s.lv[k] = pair(v);
  for (const [k, v] of Object.entries(o.of || {})) if (OFFICES[k]) s.of[k] = pair(v);
  s.notes = [...new Set(Array.isArray(o.notes) ? o.notes : [])].filter(i => Object.hasOwn(NOTES, i)); s.safe = !!o.safe;
  s.ends = [...new Set(Array.isArray(o.ends) ? o.ends : [])].filter(i => Object.hasOwn(ENDS, i)); const d = office(o.mine?.d); if (d) s.mine = { at: num(o.mine.at, 1e14), d };
  s.give.at = num(o.give?.at, 1e14); for (const [k, v] of Object.entries(o.give?.m || {})) if (Object.hasOwn(NOTES, k) && Object.hasOwn(ALLY, v)) s.give.m[k] = v;
  for (const [k, v] of Object.entries(o.day || {})) if (DAY.test(k)) s.day[k] = pair(v);
  for (const [k, v] of Object.entries(o.mis || {})) if (DAY.test(k) && Array.isArray(v)) s.mis[k] = [...new Set(v)].filter(i => MISSIONS[i]).slice(0, 3);
  s.own = [...new Set(Array.isArray(o.own) ? o.own : [])].filter(i => CATS[i]?.p || HATS[i]?.p);
  s.ot = num(o.ot, 9999); for (const k in s.st) s.st[k] = num(o.st?.[k], 1e12);
  if (CATS[o.cat]) s.cat = o.cat; if (HATS[o.hat] && (!HATS[o.hat].secret || s.safe)) s.hat = o.hat; s.at = num(o.at, 1e14);
  if (DAY.test(o.cnt?.d)) { s.cnt.d = o.cnt.d; for (const [k, v] of Object.entries(o.cnt.c || {})) if (ITEMS[k] || ['*', 'combo', 'money', 'win', 'three'].includes(k)) s.cnt.c[k] = num(v); }
  s.set = { snd: !!o.set?.snd, shake: o.set?.shake !== false }; return s;
}
export function merge(a, b) {
  a = clean(a); b = clean(b); const s = clean(a), top = (x = [0, 0], y = [0, 0]) => [Math.max(x[0], y[0]), Math.max(x[1], y[1])];
  for (const k in b.lv) s.lv[k] = top(a.lv[k], b.lv[k]); for (const k in b.of) s.of[k] = top(a.of[k], b.of[k]); s.notes = [...new Set([...a.notes, ...b.notes])]; s.safe = a.safe || b.safe;
  s.ends = [...new Set([...a.ends, ...b.ends])]; if (b.give.at > a.give.at) s.give = b.give; if ((b.mine?.at || 0) > (a.mine?.at || 0)) s.mine = b.mine; // whole design and whole set of deliveries: the later one wins
  for (const k in b.day) s.day[k] = top(a.day[k], b.day[k]);
  for (const k in b.mis) s.mis[k] = [...new Set([...(a.mis[k] || []), ...b.mis[k]])].slice(0, 3);
  s.own = [...new Set([...a.own, ...b.own])]; s.ot = Math.max(a.ot, b.ot); for (const k in s.st) s.st[k] = Math.max(a.st[k], b.st[k]);
  if (b.at > a.at) { s.cat = b.cat; s.hat = b.hat; s.at = b.at; }
  if (b.cnt.d === a.cnt.d) for (const k in b.cnt.c) s.cnt.c[k] = Math.max(a.cnt.c[k] || 0, b.cnt.c[k]); else if (b.cnt.d > a.cnt.d) s.cnt = b.cnt;
  return s; // sound and shake stay per device
}
export let S = blank();
const subs = [];
export const onSave = f => subs.push(f);
export function load() { try { S = clean(JSON.parse(localStorage.getItem(KEY))); } catch { S = blank(); } return S; }
export function save(quiet) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode: play on without saving */ } if (!quiet) subs.forEach(f => f()); }
export function replace(o) { S = clean(o); save(true); }
export function wipe() { run(null); const set = S.set; S = blank(); S.set = set; save(true); }

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dayNo = (s = today()) => Math.round(Date.parse(s + 'T00:00:00Z') / 864e5);
export const stars = () => Object.values(S.lv).reduce((n, v) => n + v[0], 0);
export function fish() {
  let n = stars() * 10 + S.ot * 5 + S.notes.length * 10 + Object.keys(FACTIONS).filter(solved).length * 50 + (S.safe ? 200 : 0) + S.ends.length * 50; for (const v of Object.values(S.of)) n += v[0] * 20; for (const v of Object.values(S.day)) if (v[0]) n += 15 + v[0] * 10; for (const v of Object.values(S.mis)) n += v.length * 15;
  for (const i of S.own) n -= CATS[i]?.p || HATS[i]?.p || 0; return Math.max(0, n);
}
export function streak() { let n = 0, d = dayNo(); const has = i => S.day[new Date(i * 864e5).toISOString().slice(0, 10)]?.[0]; if (!has(d)) d--; while (has(d)) { n++; d--; } return n; }
export const owns = i => i === 'muop' || HATS[i]?.secret && S.safe || S.own.includes(i);
export function buy(i) { const p = CATS[i]?.p || HATS[i]?.p; if (!p || owns(i) || fish() < p) return false; S.own.push(i); save(); return true; }
// Secrets
export const inFile = f => Object.keys(NOTES).filter(i => NOTES[i].f === f);
export const solved = f => inFile(f).every(i => S.notes.includes(i));
export const floorNotes = k => Object.keys(NOTES).filter(i => NOTES[i].o === k);
export function found(i) { if (S.notes.includes(i) || !NOTES[i]) return false; S.notes.push(i); save(); return true; }
// Notes handed to factions. Enough of them and that faction helps the cat.
export const trust = f => Object.entries(S.give.m).filter(([k, v]) => v === f && S.notes.includes(k)).length;
export function give(i, f) { if (ALLY[f]) S.give.m[i] = f; else delete S.give.m[i]; S.give.at = Date.now(); save(); }
export const ally = () => Object.keys(ALLY).map(f => [f, trust(f)]).filter(v => v[1] >= TRUST).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
export function canEnd(k) { const E = ENDS[k]; return S.safe && (E.f ? trust(E.f) >= E.need : k === 'b' ? solved('c') : !Object.keys(S.give.m).length && S.notes.length >= 24); }
export function end(k) { if (!canEnd(k)) return; if (!S.ends.includes(k)) S.ends.push(k); save(); }
export const openFloor = k => !k || (S.of[k - 1]?.[0] || 0) > 0;
// An unfinished office floor: the list of moves, replayed on return
const RUN = 'meoquay.run';
export function run(r) { try { if (r === undefined) return JSON.parse(localStorage.getItem(RUN)); if (r) localStorage.setItem(RUN, JSON.stringify(r)); else localStorage.removeItem(RUN); } catch { /* no storage */ } return null; }
export const passed = i => (S.lv[i]?.[0] || 0) > 0;
export function open(i) { const f = i / 6 | 0; if (i % 6) return passed(i - 1); if (!f) return true; let n = 0; for (let k = f * 6 - 6; k < f * 6; k++) n += passed(k); return n >= 4; }
export function missions() {
  const ids = Object.keys(MISSIONS), d = dayNo(), out = []; for (let k = 0; out.length < 3; k++) { const i = ids[(d * 7 + k * 3) % ids.length]; if (!out.includes(i)) out.push(i); }
  const c = S.cnt.d === today() ? S.cnt.c : {}, ok = S.mis[today()] || []; return out.map(i => ({ id: i, ...MISSIONS[i], have: Math.min(MISSIONS[i].n, c[MISSIONS[i].k] || 0), ok: ok.includes(i) }));
}
// Adds a finished room to today's counts and returns missions that were just completed.
export function count(o) {
  const d = today(); if (S.cnt.d !== d) S.cnt = { d, c: {} };
  for (const [k, v] of Object.entries(o)) S.cnt.c[k] = k === 'combo' ? Math.max(S.cnt.c[k] || 0, v) : (S.cnt.c[k] || 0) + v;
  const done = missions().filter(m => !m.ok && m.have >= m.n); if (done.length) S.mis[d] = [...(S.mis[d] || []), ...done.map(m => m.id)]; return done;
}
