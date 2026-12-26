// Plays every room with random jumps, many times, to prove rooms can be won and to set the star scores.
// node tools/bot.mjs          check and report the hand-made rooms
// node tools/bot.mjs write    also write game/js/targets.js (star scores and the bank of generated rooms)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { cpus } from 'node:os';
import { writeFileSync } from 'node:fs';
import { Sim, parse, rng } from '../game/js/sim.js';
import { LEVELS } from '../game/js/levels.js';
import { OFFICES } from '../game/js/offices.js';
import { NOTES } from '../game/js/secrets.js';
import { make } from '../game/js/gen.js';
import { MODS, PICK, fresh, clean, pack, unpack, level as custom } from '../game/js/custom.js';
import { ITEMS } from '../game/js/items.js';

function still(level) { // everything awake, nobody touching it: the room must hold for 2 s
  const s = new Sim(level); s.items.forEach(i => { if (!i.pinned) i.asleep = false; });
  for (let i = 0; i < 240; i++) s.step(); return s.score === 0 && s.items.every(i => i.on !== true);
}
function play(level, seed) {
  const r = rng(seed), s = new Sim(level, 'muop', seed);
  for (let i = 0; i < 120 * 150 && s.state !== 'over'; i++) {
    if (s.state === 'aim') {
      if (s.won && !level.need && r() < .5) { s.end(); break; }
      const a = -Math.PI * (level.need && r() < .6 ? .06 + r() * .4 : .06 + r() * .88), v = 11 + r() * 8; s.jump(Math.cos(a) * v, Math.sin(a) * v); s.tapAt = r() < .6 ? s.t + .15 + r() * .8 : 1e9;
    }
    if (s.t > s.tapAt) { s.tap(); s.tapAt = 1e9; }
    s.step();
  }
  if (s.state !== 'over') return { stuck: true };
  if (!Number.isFinite(s.score) || s.items.some(i => !(i.x > -.5 && i.x < s.W + .5 && i.y > -.5 && i.y < s.H + .5))) return { broken: true };
  return { caught: s.caught, won: s.won, score: s.score, notes: s.ev.filter(e => e.k === 'note').map(e => e.id) };
}
function study(level, n) {
  const p = parse(level.set, level.H); if (p.bad.length) return { bad: p.bad.join('; ') };
  if (!level.need && !p.it.some(i => i.goal)) return { bad: 'no goal' };
  if (!still(level)) return { bad: 'falls apart on its own' };
  const wins = [], notes = {}; let stuck = 0, broken = 0, caught = 0;
  for (let i = 0; i < n; i++) { const o = play(level, i * 31 + 7); caught += (o.caught || 0) / n; o.notes?.forEach(k => { notes[k] = (notes[k] || 0) + 1; }); if (o.stuck) stuck++; else if (o.broken) broken++; else if (o.won) wins.push(o.score); }
  wins.sort((a, b) => a - b); const q = f => Math.round((wins[Math.floor(wins.length * f)] || 0) / 50) * 50;
  return { rate: wins.length / n, s2: q(level.need ? .6 : .45), s3: q(level.need ? .9 : .85), s1: q(.3), notes, n, items: p.it.length, top: wins.at(-1), stuck, broken, caught };
}
if (!isMainThread) {
  for (const [kind, i] of workerData.jobs) parentPort.postMessage([kind, i, kind === 'O' ? study({ ...OFFICES[i], need: 1 }, 70) : study(kind === 'L' ? LEVELS[i] : make(i), kind === 'L' ? 160 : 60)]);
} else {
  const write = process.argv[2] === 'write', jobs = [...OFFICES.map((_, i) => ['O', i]), ...LEVELS.map((_, i) => ['L', i])]; if (write) for (let i = 1; i <= 420; i++) jobs.push(['G', i]);
  const n = Math.max(1, Math.min(6, cpus().length - 2)), res = { O: {}, L: {}, G: {} }, t0 = Date.now();
  await Promise.all([...Array(n)].map((_, k) => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { jobs: jobs.filter((_, i) => i % n === k) } }); w.on('message', ([a, i, r]) => res[a][i] = r); w.on('error', no); w.on('exit', ok); })));
  let fail = 0;
  OFFICES.forEach((l, i) => { const r = res.O[i], want = Object.keys(NOTES).filter(k => NOTES[k].o === i), miss = r.bad ? [] : want.filter(k => !r.notes[k]), bad = r.bad || miss.length || r.stuck || r.broken; if (bad) fail++; console.log(bad ? 'FAIL' : 'ok  ', 'office', i + 1, l.n, r.bad || `${r.items} items  1★ ${r.s1}  2★ ${r.s2}  3★ ${r.s3}  max ${r.top}  stuck ${r.stuck} lost ${r.broken}  caught ${r.caught.toFixed(1)}  notes ${want.map(k => k + ':' + (r.notes[k] || 0)).join(' ')} of ${r.n}`); });
  LEVELS.forEach((l, i) => { const r = res.L[i], bad = r.bad || r.rate < .04 || r.stuck || r.broken; if (bad) fail++; console.log(bad ? 'FAIL' : 'ok  ', String(i + 1).padStart(2), l.n.padEnd(26), r.bad || `win ${(r.rate * 100).toFixed(0)}%  2★ ${r.s2}  3★ ${r.s3}  max ${r.top}  stuck ${r.stuck} lost ${r.broken}`); });
  // The builder: every part with its own set, the widest, the tallest and the heaviest things must hold together, and links must survive the trip
  const most = f => t => PICK[t].reduce((a, k) => k !== '-' && (a === '-' || f(ITEMS[k]) > f(ITEMS[a])) ? k : a, '-'), ways = { default: null, wide: most(T => T.w), tall: most(T => T.h), heavy: most(T => T.m), none: () => '-' };
  for (const k in MODS) for (const [w, f] of Object.entries(ways)) {
    const d = clean({ ...fresh(), n: 'Phòng Ế ẩm 😺', p: ['A', 'B'], z: [[k, f ? [...MODS[k].slots].map(f) : MODS[k].def.split(' ')]] }), l = custom(d), p = parse(l.set, l.H), why = p.bad.join('; ') || (!still(l) && 'falls apart on its own') || (JSON.stringify(unpack(pack(d))) !== JSON.stringify(d) && 'link changes the design') || (play(l, 5).stuck && 'stuck'); if (why) { fail++; console.log('FAIL', 'builder', k, w, why); }
  }
  for (const s of ['', 'abc', '%%%', btoa('[1]'), btoa('[1,1,1,1,1,[["constructor",""]]]'), btoa('{"a":1}')]) if (unpack(s)) { fail++; console.log('FAIL builder accepts a bad link', s); }
  if (write) {
    const bank = Object.entries(res.G).filter(([, r]) => !r.bad && !r.stuck && !r.broken && r.rate >= .12 && r.rate <= .75 && r.s3 > r.s2).map(([i, r]) => [+i, r.s2, r.s3]);
    writeFileSync(new URL('../game/js/targets.js', import.meta.url), `// Written by tools/bot.mjs. Star scores: [2 stars, 3 stars]; bank rows: [seed, 2 stars, 3 stars].\nexport const OSTARS = ${JSON.stringify(OFFICES.map((_, i) => [res.O[i].s1, res.O[i].s2, res.O[i].s3]))};\nexport const STARS = ${JSON.stringify(LEVELS.map((_, i) => [res.L[i].s2, res.L[i].s3]))};\nexport const BANK = ${JSON.stringify(bank)};\n`);
    console.log('bank', bank.length, 'of', Object.keys(res.G).length, Object.values(res.G).filter(r => r.bad).length, 'bad', Object.values(res.G).filter(r => r.stuck).length, 'stuck', Object.values(res.G).filter(r => r.broken).length, 'lost');
  }
  console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', fail ? fail + ' FAILED' : 'all rooms fine'); process.exit(fail ? 1 : 0);
}
