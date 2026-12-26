// Seeded room generator for the daily room and endless overtime.
import { rng } from './sim.js';
import { ITEMS } from './items.js';

const PLANS = [
  ['desk 3.4 5.4 2.3', 'shelf 1.2 7 3.4', 'shelf 5.6 5.2 3.8'],
  ['desk .4 3.6 2.3', 'desk 6 3.6 2.3', 'shelf 2.8 6.4 4.4'],
  ['cab 3.6 3 2.4', 'shelf .4 6.8 3.4', 'shelf 6.2 6.8 3.4', 'shelf 3 4 4'],
  ['shelf 2.6 8 6.6', 'shelf .6 5 4', 'shelf 5.8 4.6 3.6', 'desk 5 4 2.2'],
  ['cab .3 3.4 2.4', 'shelf 4.6 7.6 5', 'shelf 1 4.6 4.4'],
  ['desk 2.6 4.8 2.3', 'shelf 4.8 6.4 4.6', 'shelf .4 4.4 3.6'],
];
const POOL = 'mug mug tea tea papers papers+papers books binder binder plant monitor laptop trophy printer fan microwave ext vacuum cake vase vase ball'.split(' ');
const GOALS = ['mug', 'tea', 'plant', 'monitor', 'laptop', 'trophy', 'cake', 'vase'];
const width = c => Math.max(...c.split('+').map(k => ITEMS[k].w));

export function make(seed) {
  const r = rng(seed * 7919 + 13), pick = a => a[Math.floor(r() * a.length)];
  const mirror = r() < .5, plan = pick(PLANS), acts = {};
  const rows = plan.map(p => {
    const w = +p.split(' ')[p.startsWith('shelf') ? 3 : 2]; let left = w - .3; const row = [];
    for (let i = 0; i < 24 && row.length < 6; i++) {
      const c = pick(POOL), n = width(c) + .16; if (n > left) continue;
      const a = ITEMS[c.split('+')[0]].act; if (a) { if (acts[a]) continue; acts[a] = 1; }
      row.push(c); left -= n; if (r() < .12) break;
    }
    return row;
  });
  const goals = 1 + (r() < .45 ? 1 : 0), spots = [];
  rows.forEach((row, i) => row.forEach((c, j) => GOALS.includes(c) && spots.push([i, j])));
  for (let g = 0; g < goals && spots.length; g++) { const [i, j] = spots.splice(Math.floor(r() * spots.length), 1)[0]; rows[i][j] += '*'; }
  if (r() < .3) { const i = 1 + Math.floor(r() * (rows.length - 1)); rows[i] = rows[i].filter((c, j) => c.endsWith('*') || j < 2); }
  const set = plan.map((p, i) => {
    let [k, x, a, b] = p.split(' '); const w = +(k === 'shelf' ? b : a); let row = rows[i];
    if (mirror) { x = +(10 - +x - w).toFixed(2); row = [...row].reverse(); }
    return `${k} ${x} ${a} ${b} | ${row.join(' ')}`;
  });
  if (r() < .6) set.push(`lamp ${(2 + r() * 6).toFixed(1)} ${(1.6 + r() * .6).toFixed(1)}`);
  if (r() < .5) set.push(`wall ${(2 + r() * 6).toFixed(1)} 1.9 ${pick(['clock', 'picture'])}`);
  return { cat: [mirror ? 8.8 : 1.2], jumps: 3 + (goals > 1 ? 1 : 0), set, theme: Math.floor(r() * 4) };
}
