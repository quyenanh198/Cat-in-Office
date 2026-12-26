// Offices people build themselves. The whole design travels inside the link, nothing is stored on a server.
import { ITEMS } from './items.js';

export const PICK = {
  S: 'mug tea papers books binder plant monitor laptop trophy printer fan microwave ext cake vase phone dlamp archive coffee - '.trim().split(' '),
  F: 'chair bin cooler copier server vend ball plant cart ext bean bike kara -'.split(' '),
  W: 'picture clock board tv mirror neon bulbs balloon -'.split(' '),
};
// Each part of the office is 8 wide. slots: S on a desk or shelf, F on the floor, W on the wall.
export const MODS = {
  work: { n: 'Khu bàn làm việc', z: 'open', slots: 'SSSSSSSW', def: 'monitor mug papers phone binder binder plant board', set: (x, i) => [`desk ${x + .5} 7 2.2 | ${i.slice(0, 4).join(' ')}`, `shelf ${x + .4} 5.5 4.8 | ${i.slice(4, 7).join(' ')}`, wall(x + 6.6, 3, i[7])] },
  pantry: { n: 'Pantry', z: 'pantry', slots: 'SSSFSSSW', def: 'coffee microwave cake vend mug tea mug clock', set: (x, i) => [`cab ${x + .5} 5.2 2.4 | ${i.slice(0, 3).join(' ')}`, `floor ${x + 5.8} 2 | ${i[3]}`, `shelf ${x + .4} 5.6 4.8 | ${i.slice(4, 7).join(' ')}`, wall(x + 6.6, 3.6, i[7])] },
  meet: { n: 'Phòng họp', z: 'meet', slots: 'SSSW', def: 'laptop papers mug tv', set: (x, i) => [`desk ${x + .8} 6.4 2.1 | ${i.slice(0, 3).join(' ')}`, wall(x + 4, 3.6, i[3])] },
  lounge: { n: 'Góc nghỉ', z: 'lounge', slots: 'FFSSSW', def: 'ball cooler plant books vase picture', set: (x, i) => [`sofa ${x + .4} 3.2`, `floor ${x + 4} 3.8 | ${i.slice(0, 2).join(' ')}`, `shelf ${x + .4} 5.4 4.8 | ${i.slice(2, 5).join(' ')}`, wall(x + 6.6, 3, i[5])] },
  server: { n: 'Phòng máy', z: 'server', slots: 'FFFSSS', def: 'server server copier archive printer ext', set: (x, i) => [`floor ${x + .4} 7.2 | ${i.slice(0, 3).join(' ')}`, `duct ${x + .8} 3.6 6 | ${i.slice(3, 6).join(' ')}`] },
  boss: { n: 'Phòng sếp', z: 'boss', slots: 'SSSFSSSW', def: 'laptop dlamp trophy bean trophy vase trophy picture', set: (x, i) => [`desk ${x + .5} 5.2 2.4 | ${i.slice(0, 3).join(' ')}`, `floor ${x + 5.9} 2 | ${i[3]}`, `shelf ${x + .4} 5.7 4.8 | ${i.slice(4, 7).join(' ')}`, wall(x + 6.6, 3, i[7])] },
};
const wall = (x, y, k) => k === '-' ? '' : `wall ${x} ${y} ${k}`;
export const MAXPARTS = 4;
const str = (v, n) => typeof v === 'string' ? v.replace(/[\p{C}<>]/gu, '').trim().slice(0, n) : '';
export const part = k => [k, MODS[k].def.split(' ')];
export const fresh = () => ({ n: '', s: '', p: [], g: true, z: [part('work'), part('pantry'), part('boss')] });
// Anything may arrive in a link: keep only what the builder itself could have made
export function clean(o) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.z)) return null;
  const z = o.z.slice(0, MAXPARTS).filter(p => Array.isArray(p) && Object.hasOwn(MODS, p[0])).map(([k, i]) => { const M = MODS[k], d = M.def.split(' '); return [k, [...M.slots].map((s, j) => PICK[s].includes(i?.[j]) ? i[j] : d[j])]; });
  return z.length ? { n: str(o.n, 28), s: str(o.s, 14), p: (Array.isArray(o.p) ? o.p : []).map(v => str(v, 16)).filter(Boolean).slice(0, 3), g: o.g !== false, z } : null;
}
export function pack(d) { const b = new TextEncoder().encode(JSON.stringify([1, d.n, d.s, d.p, d.g ? 1 : 0, d.z.map(([k, i]) => [k, i.join(' ')])])); return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
export function unpack(s) {
  try {
    if (s.length > 4000) return null; const b = Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), [v, n, sg, p, g, z] = JSON.parse(new TextDecoder().decode(b));
    return v === 1 ? clean({ n, s: sg, p, g: !!g, z: z.map(([k, i]) => [k, String(i).split(' ')]) }) : null;
  } catch { return null; }
}
export function level(d) {
  const set = ['wall 6.1 4 picture', 'desk 2.6 2.8 2.3 | phone mug', 'tube 3'], zones = [['recept', 0, 6]], W = 6 + 8 * d.z.length, staff = ['loan', 'phuc', 'hanh'];
  set[0] = 'wall 1.4 4.2 picture'; d.z.forEach(([k, i], j) => { const x = 6 + 8 * j; zones.push([MODS[k].z, x, 8]); set.push(`glass ${x}`, `spr ${x + 5}`, ...MODS[k].set(x, i).filter(Boolean)); });
  const total = set.flatMap(l => l.split(/[|\s]+/)).reduce((s, k) => s + (ITEMS[k]?.v || 0), 0), r = f => Math.round(total * f / 50) * 50;
  const names = d.p.length ? d.p : [''];
  return { W, H: 11, jumps: 10, cat: [1.3], n: d.n, sign: d.s || d.n || '', zones, set, who: names.map((n, i) => [n ? staff[i] : 'van', 6 + (W - 8) * (i + 1) / (names.length + 1), n]), guard: d.g ? [8, W - 1] : null, need: r(.14), stars: [r(.3), r(.55)], toys: { laser: 1, nip: 1, hide: 1 } };
}
