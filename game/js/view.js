// Draws a Sim on the canvas: cached background and item pictures, plus particles, stains and floating numbers.
import { G } from './physics.js';
import { K, CATR } from './items.js';
import { VMAX } from './sim.js';
import { drawOffice } from './office-art.js';
import { drawPerson, drawBeam } from './people-art.js';
import { PEOPLE, SIGHT, lit } from './people.js';
import { tr, LOC } from './lang.js';
import { THEMES, INK, PAPER, SUN, TOMATO, drawRoom, drawSprite, drawLive, drawCat, drawBox, drawHide, SHARDS, LIQUID } from './art.js';

const rnd = (a, b) => a + Math.random() * (b - a);
export const money = k => k >= 1000 ? (k / 1000).toLocaleString(LOC, { maximumFractionDigits: 1 }) + tr('tr') : k + 'k';

export class View {
  constructor(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.t = 0; this.parts = []; this.pops = []; this.says = []; this.shake = 0; this.sq = 0; this.room = document.createElement('canvas'); this.mess = document.createElement('canvas'); this.back = document.createElement('canvas'); this.pics = {}; this.calm = false; }
  // area: the free rectangle in CSS pixels where the room should fit
  layout(w, h, area) {
    const { W, H } = this, d = Math.min(2, devicePixelRatio || 1), s = Math.max(8, Math.min(area.w / (Math.min(W, 8.6) + (W > 10 ? 0 : 2.1)), area.h / (H + .7)));
    if (this.w === w && this.h === h && this.d === d && this.s === s && this.ax === area.x && this.ay === area.y && this.aw === area.w && this.lw === W) return;
    const re = this.s !== s || this.d !== d; Object.assign(this, { w, h, d, s, ax: area.x, ay: area.y, aw: area.w, lw: W, vis: Math.min(W, area.w / s), oy: area.y + (area.h - H * s) / 2 }); this.ox = area.x + (area.w - this.vis * s) / 2; this.cam = this.goal();
    this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d); if (re) { this.pics = {}; this.paint(true); } this.facade();
  }
  // Left edge of the view that keeps the cat, and where it is heading, in sight
  goal(aim) { const c = this.sim.cat, look = aim ? aim[0] * .16 : c.vx * .12; return Math.max(0, Math.min(this.W - this.vis, c.x + look - this.vis / 2)); }
  use(sim, theme, seed = 0) { this.sim = sim; this.W = sim.W; this.H = sim.H; this.pan = null; this.dark = 0; if (this.vis) { this.vis = Math.min(sim.W, this.aw / this.s); this.cam = this.goal(); } this.theme = theme; this.seed = seed; this.parts = []; this.pops = []; this.says = []; this.beam = null; this.sq = 0; this.paint(false); }
  paint(keep) {
    if (!this.sim || !this.s) return; const { W, H } = this, k = this.s * this.d, w = Math.ceil(W * k), h = Math.ceil(H * k);
    this.room.width = w; this.room.height = h; const g = this.room.getContext('2d'); g.scale(k, k); const st = this.sim.w.bodies.filter(b => b.still && b.kind !== 'wall'); if (this.sim.level.zones) drawOffice(g, this.sim.level, st); else drawRoom(g, this.theme, st, this.sim.boxes, this.seed);
    let old; if (keep && this.mess.width > 1) { old = document.createElement('canvas'); old.width = this.mess.width; old.height = this.mess.height; old.getContext('2d').drawImage(this.mess, 0, 0); }
    this.mess.width = w; this.mess.height = h; this.mg = this.mess.getContext('2d'); if (old) this.mg.drawImage(old, 0, 0, w, h); this.mg.setTransform(k, 0, 0, k, 0, 0);
  }
  facade() {
    const { w, h, d, s, ox, oy, H } = this, W = this.vis, c = this.back; c.width = this.cv.width; c.height = this.cv.height; const g = c.getContext('2d'); g.scale(d, d);
    g.fillStyle = '#24443f'; g.fillRect(0, 0, w, h); const R = 6.4 * s, C = 3.3 * s, top = oy - .5 * s;
    for (let j = -3; j < 5; j++) {
      const y = top + j * R; g.fillStyle = '#1d3935'; g.fillRect(0, y - .25 * s, w, .4 * s); g.fillStyle = '#2d524b'; g.fillRect(0, y + .15 * s, w, .08 * s);
      for (let i = -12; i < 13; i++) {
        const x = w / 2 + (i + .5) * C - 1.05 * s + (ox + W * s / 2 - w / 2), n = Math.abs(Math.sin(i * 12.9 + j * 78.2) * 43758) % 1, y1 = y + 1.3 * s, ww = 2.1 * s, hh = 3.6 * s;
        g.fillStyle = '#1a332f'; g.beginPath(); g.roundRect(x - .1 * s, y1 - .1 * s, ww + .2 * s, hh + .2 * s, .08 * s); g.fill(); g.fillStyle = this.dim && x < ox ? '#2f5650' : n < .3 ? '#e2ad54' : n < .42 ? '#c98d52' : '#2f5650'; g.fillRect(x, y1, ww, hh);
        if (n < .42 && !(this.dim && x < ox)) { g.fillStyle = 'rgba(43,36,32,.35)'; if (n < .15) { g.beginPath(); g.arc(x + ww * .55, y1 + hh * .62, .3 * s, 0, 7); g.fill(); g.beginPath(); g.roundRect(x + ww * .55 - .5 * s, y1 + hh * .7, s, hh * .3, [.3 * s, .3 * s, 0, 0]); g.fill(); } else g.fillRect(x, y1, ww, hh * (n * 1.4)); }
        g.fillStyle = '#1a332f'; g.fillRect(x + ww / 2 - .03 * s, y1, .06 * s, hh); g.fillStyle = '#3a645c'; g.fillRect(x - .2 * s, y1 + hh + .1 * s, ww + .4 * s, .12 * s);
      }
    }
    g.fillStyle = '#152b28'; g.beginPath(); g.roundRect(ox - .34 * s, oy - .34 * s, (W + .68) * s, (H + .68) * s, .16 * s); g.fill(); g.fillStyle = '#f2b33d'; g.fillRect(ox - .34 * s, oy + (H + .1) * s, (W + .68) * s, .07 * s);
  }
  pic(k) { return this.pics[k] ||= [drawSprite(k, this.s * this.d, false), drawSprite(k, this.s * this.d, true)]; }
  toRoom(x, y) { return [(x - this.ox) / this.s + this.cam, (y - this.oy) / this.s]; }
  add(p) { if (this.parts.length < 420) this.parts.push({ a: rnd(0, 6), w: rnd(-12, 12), l: 3, g: 1, ...p }); }
  stain(x, y, c, r = .5) { const g = this.mg; if (!g) return; g.globalAlpha = .75; g.fillStyle = c; for (let i = 0; i < 9; i++) { const a = rnd(0, 7), q = rnd(0, r), z = rnd(.04, .16) * (1.3 - q / r); g.beginPath(); g.ellipse(x + Math.cos(a) * q, y + Math.sin(a) * q * .8, z, z * rnd(1, 1.6), 0, 0, 7); g.fill(); } g.globalAlpha = 1; }
  pop(text, x, y, size, c) { this.pops.push({ text, x: Math.max(1, Math.min(this.W - 1, x)), y: Math.max(.8, y), size, c, t: 0 }); }
  event(e) {
    const { x, y } = e;
    if (e.k === 'break') {
      const T = e.b.T, cs = SHARDS[e.b.item] || [INK];
      if (e.b.item === 'glass') { for (let i = 0; i < 46; i++) this.add({ x: x + rnd(-.1, .1), y: y + rnd(-2.2, 2.2), vx: e.b.vx * .5 + rnd(-4, 4), vy: rnd(-5, 1), k: 'shard', r: rnd(.06, .22), c: cs[i % 3] }); this.shake = .2; return; }
      if (e.b.item === 'archive') for (let i = 0; i < 14; i++) this.sheet(x + rnd(-.4, .4), y, rnd(-6, 6), rnd(-10, -2));
      if (e.b.item === 'papers') for (let i = 0; i < 11; i++) this.sheet(x + rnd(-.3, .3), y, rnd(-5, 5), rnd(-9, -2));
      else for (let i = 0; i < 8 + T.w * T.h * 9; i++) this.add({ x: x + rnd(-T.w, T.w) / 2, y: y + rnd(-T.h, T.h) / 2, vx: e.b.vx * .3 + rnd(-5, 5), vy: rnd(-8, 1), k: 'shard', r: rnd(.05, .17), c: cs[i % cs.length] });
      const l = LIQUID[e.b.item]; if (l) { this.stain(x, y, l, e.b.item === 'cooler' ? 1.3 : .55); for (let i = 0; i < 12; i++) this.add({ x, y, vx: rnd(-5, 5), vy: rnd(-8, 0), k: 'drop', r: rnd(.04, .1), c: l }); }
      this.shake = Math.max(this.shake, Math.min(.16, .03 + T.m * .04));
    }
    if (e.k === 'ruin') { this.pop('+' + money(e.pts), x, y - .3, .34 + Math.min(.3, e.combo * .03), e.goal ? SUN : PAPER); if (e.combo >= 3) { this.pops = this.pops.filter(p => !p.chain); this.pop(tr('Chuỗi {0}', e.combo), x, y - .95, .42 + Math.min(.45, e.combo * .04), TOMATO); this.pops.at(-1).chain = 1; } }
    if (e.k === 'spark') { this.dark = .5; for (let i = 0; i < 4; i++) this.add({ x, y, vx: rnd(-6, 6), vy: rnd(-7, 1), k: 'drop', r: rnd(.03, .07), c: i % 2 ? SUN : '#fff' }); }
    if (e.k === 'note') { this.ring(x, y, 1.6, SUN); this.pop(tr('Ghi chú mật!'), x, y - 1.2, .5, SUN); }
    if (e.k === 'say') { const L = PEOPLE[e.p.id][e.w]; if (L) { this.says = this.says.filter(s => s.p !== e.p); this.says.push({ p: e.p, text: tr(L[e.i % L.length]), who: e.p.name || tr(PEOPLE[e.p.id].n), t: 0 }); } }
    if (e.k === 'gain') this.pop('+' + money(e.pts), x, y, .5, SUN);
    if (e.k === 'bonk') { this.ring(x, y, 1.1, SUN); this.shake = Math.max(this.shake, .1); }
    if (e.k === 'zap') { this.ring(x, y, .9, '#8be0e0'); for (let i = 0; i < 7; i++) this.add({ x, y, vx: rnd(-6, 6), vy: rnd(-7, 1), k: 'drop', r: rnd(.03, .07), c: i % 2 ? '#8be0e0' : '#fff' }); }
    if (e.k === 'rain') this.add({ x, y, vx: rnd(-.6, .6), vy: rnd(6, 10), k: 'drop', r: rnd(.04, .08), c: '#8fc3d2' });
    if (e.k === 'flood') { for (let i = 0; i < 90; i++) this.add({ x: x + rnd(-1, 1), y: y + rnd(-.6, .6), vx: rnd(-10, 10), vy: rnd(-8, 3), k: 'drop', r: rnd(.05, .14), c: i % 3 ? '#8fc3d2' : '#cfe8ee' }); this.shake = .25; }
    if (e.k === 'horn') this.ring(x, y, 1.5, TOMATO); if (e.k === 'sing') this.ring(x, y, 2.7, '#ff9ec4');
    if (e.k === 'caught') { this.pop(tr('Bị bế về!'), x, y - .8, .6, TOMATO); this.pan = null; }
    if (e.k === 'toy') { if (e.t === 'laser') { this.beam = { x: e.tx, y: e.ty, t: .7 }; this.ring(e.tx, e.ty, .8, '#ff3b30'); } else this.ring(x, y, 1.2, e.t === 'nip' ? '#8be06a' : '#c8995f'); }
    if (e.k === 'sheet') this.sheet(x, y, e.d * rnd(2, 7), rnd(-10, -4));
    if (e.k === 'foam') this.add({ x, y, vx: -Math.sin(e.a) * 6 + rnd(-1, 1), vy: Math.cos(e.a) * 6 + rnd(-1, 1), k: 'puff', r: rnd(.12, .3), c: '#fff', l: .8, g: 0 });
    if (e.k === 'boom') { this.shake = .32; for (let i = 0; i < 26; i++) this.add({ x, y, vx: rnd(-9, 9), vy: rnd(-9, 6), k: 'puff', r: rnd(.2, .55), c: i % 3 ? '#f2b33d' : '#fbf1dc', l: rnd(.3, .8), g: 0 }); for (let i = 0; i < 40; i++) this.add({ x, y, vx: rnd(-9, 9), vy: rnd(-13, 0), k: 'shard', r: rnd(.06, .11), c: i % 2 ? '#fff3cf' : '#f3dfa8' }); this.ring(x, y, 3.2, SUN); }
    if (e.k === 'jump' || e.k === 'land') { for (let i = 0; i < 6; i++) this.add({ x: x + rnd(-.3, .3), y: y + .38, vx: rnd(-2.5, 2.5), vy: rnd(-1, 0), k: 'puff', r: rnd(.06, .14), c: PAPER, l: .35, g: 0 }); if (e.k === 'land') this.sq = Math.min(.35, e.v * .022); }
    if (e.k === 'skill') { if (e.id === 'than') this.ring(x, y, 3, TOMATO); if (e.id === 'khoi') this.ring(x, y, 3.8, PAPER, true); if (e.id === 'muop' || e.id === 'cam') this.ring(x, y + .4, .8, PAPER); }
    if (e.k === 'slam') { this.ring(x, y, 2.9, PAPER); this.shake = .2; }
    if (e.k === 'box') { this.pop(tr('+1 lượt nhảy'), x, y - .7, .42, SUN); this.ring(x, y, 1, SUN); }
    if (e.k === 'thud') this.shake = Math.max(this.shake, Math.min(.1, e.v * .006));
  }
  ring(x, y, r, c, inn) { this.parts.push({ k: 'ring', x, y, r, c, inn, l: .35, L: .35, vx: 0, vy: 0, g: 0, a: 0, w: 0 }); }
  sheet(x, y, vx, vy) { this.add({ x, y, vx, vy, k: 'sheet', r: rnd(.13, .19), c: Math.random() < .8 ? '#fffaf0' : '#f6dca6', l: 6, w: rnd(-5, 5), ph: rnd(0, 6) }); }
  tick(dt, aim) {
    const { W, H } = this; if (this.pan == null) this.cam += (this.goal(aim) - this.cam) * Math.min(1, dt * 5); else this.cam = this.pan; this.dark = Math.max(0, this.dark - dt);
    this.t += dt; this.shake *= Math.exp(-9 * dt); this.sq *= Math.exp(-11 * dt);
    for (const p of this.parts) {
      p.l -= dt; if (p.k === 'ring') continue; p.vy += G * p.g * dt; if (p.k === 'puff') { p.vx *= Math.exp(-5 * dt); p.vy *= Math.exp(-5 * dt); }
      if (p.k === 'sheet') { p.vx *= Math.exp(-1.8 * dt); if (p.vy > 2.2) p.vy = 2.2; p.x += Math.sin(this.t * 4 + p.ph) * dt * 1.2; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; if (p.x < .1 || p.x > W - .1) { p.vx *= -.4; p.x = Math.max(.1, Math.min(W - .1, p.x)); }
      if (p.y > H - .06 && p.g) { p.y = H - rnd(.03, .1); if (p.k === 'shard' && p.vy > 3) { p.vy *= -.3; p.vx *= .5; p.w *= .4; } else { if (p.k !== 'drop') { if (p.k === 'sheet') p.a = rnd(-.12, .12); this.bit(this.mg, p); } p.l = 0; } }
    }
    for (const s of this.says) s.t += dt; this.says = this.says.filter(s => s.t < 2.6); if (this.beam && (this.beam.t -= dt) <= 0) this.beam = null;
    this.parts = this.parts.filter(p => p.l > 0); for (const p of this.pops) p.t += dt; this.pops = this.pops.filter(p => p.t < 1.1);
  }
  bit(g, p) {
    g.fillStyle = p.c;
    if (p.k === 'ring') { const f = 1 - p.l / p.L; g.globalAlpha = 1 - f; g.strokeStyle = p.c; g.lineWidth = .12 * (1 - f) + .02; g.beginPath(); g.arc(p.x, p.y, p.r * (p.inn ? 1 - f : f), 0, 7); g.stroke(); g.globalAlpha = 1; return; }
    if (p.k === 'puff' || p.k === 'drop') { g.globalAlpha = p.k === 'puff' ? Math.min(.8, p.l * 1.6) : 1; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); g.globalAlpha = 1; return; }
    g.save(); g.translate(p.x, p.y); g.rotate(p.a); if (p.k === 'sheet') { g.scale(1, p.y > this.H - .15 ? .25 : .35 + .65 * Math.abs(Math.cos(this.t * 5 + p.ph))); g.fillRect(-p.r, -p.r * 1.3, p.r * 2, p.r * 2.6); g.fillStyle = '#c9bda3'; for (const y of [-.6, -.1, .4]) g.fillRect(-p.r * .65, y * p.r, p.r * 1.3, p.r * .18); } else { g.beginPath(); g.moveTo(-p.r, p.r * .5); g.lineTo(0, -p.r); g.lineTo(p.r, p.r * .3); g.lineTo(p.r * .1, p.r * .8); g.fill(); } g.restore();
  }
  draw(o = {}) {
    const { g, d, s, t, sim, W, H } = this; if (!sim || !s) return; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.back, 0, 0);
    const q = this.calm ? 0 : this.shake, k = s * d; g.save(); g.setTransform(k, 0, 0, k, (this.ox + (Math.sin(t * 71) * q - this.cam) * s) * d, (this.oy + Math.cos(t * 83) * q * s) * d); const L = this.cam, V = this.vis; g.beginPath(); g.rect(L, 0, V, H); g.clip();
    for (const c of [this.room, this.mess]) { const r = c.width / W; g.drawImage(c, L * r, 0, Math.min(V * r, c.width - L * r), c.height, L, 0, V, H); }
    for (const p of sim.people) { p.y = H; const r = SIGHT * (sim.ally === 'l' ? .6 : 1); if (p.id === 'guard' && ['walk', 'look', 'hurry'].includes(p.st)) drawBeam(g, p, H, r, sim.cool < sim.t && !(sim.hide > 0) && lit(p, sim.cat, H, r)); drawPerson(g, p, t); }
    for (const b of sim.boxes) { g.save(); g.translate(b.x, b.y); drawBox(g, b.used); g.restore(); }
    for (const b of sim.items) if (b.item === 'lamp' && b.pinned) { g.strokeStyle = INK; g.lineWidth = .04; g.beginPath(); g.moveTo(b.x, 0); g.lineTo(b.x, b.y - .25); g.stroke(); const f = g.createLinearGradient(0, b.y, 0, b.y + 3.4); f.addColorStop(0, 'rgba(255,233,168,.42)'); f.addColorStop(1, 'rgba(255,233,168,0)'); g.fillStyle = f; g.beginPath(); g.moveTo(b.x - .45, b.y + .15); g.lineTo(b.x + .45, b.y + .15); g.lineTo(b.x + 1.5, b.y + 3.4); g.lineTo(b.x - 1.5, b.y + 3.4); g.fill(); }
    for (const z of [1, 0]) for (const b of sim.items) { const c = this.pic(b.item)[z]; g.save(); g.translate(b.x + z * .1, b.y + z * .07); g.rotate(b.a); if (z) g.globalAlpha = .16; g.drawImage(c, -c.uw / 2, -c.uh / 2, c.uw, c.uh); if (!z && b.peek && !b.done) { const T = b.T; g.fillStyle = '#fffaf0'; g.strokeStyle = '#b99a5a'; g.lineWidth = .03; g.beginPath(); g.moveTo(T.w / 2 - .22, -T.h / 2 + .03); g.lineTo(T.w / 2 - .1, -T.h / 2 - .2 - Math.sin(t * 3) * .02); g.lineTo(T.w / 2 + .1, -T.h / 2 - .1); g.lineTo(T.w / 2 - .01, -T.h / 2 + .1); g.closePath(); g.fill(); g.stroke(); } if (!z && b.T.act) drawLive(g, b, t); g.restore(); }
    for (const b of sim.items) if (b.goal && !b.done) { const T = b.T, r = Math.max(T.w, T.h) * .62 + .08 + Math.sin(t * 4) * .03; g.strokeStyle = '#d9341c'; g.lineWidth = .075; g.lineCap = 'round'; for (const i of [0, 1]) { g.beginPath(); g.ellipse(b.x + i * .03, b.y - i * .02, r + i * .07, r * .94 + i * .04, .3 + i * .5, .2 + i, 6.1 + i); g.stroke(); } }
    if (this.dark > 0 && !this.calm) { g.fillStyle = `rgba(20,30,34,${Math.min(.42, this.dark)})`; // a smooth dim, never a flicker
      g.fillRect(this.cam, 0, this.vis, H); }
    const c = sim.cat, aim = o.aim; g.save(); g.translate(c.x, c.y);
    if (o.skill) { g.strokeStyle = 'rgba(251,241,220,.8)'; g.lineWidth = .04; g.setLineDash([.12, .12]); g.beginPath(); g.arc(0, 0, .6 + Math.sin(t * 9) * .04, t * 3, t * 3 + 6.28); g.stroke(); g.setLineDash([]); }
    const fly = !sim.ground && sim.state !== 'aim' && Math.hypot(c.vx, c.vy) > 1; g.scale(K, K); drawCat(g, c.cat, aim ? 'aim' : fly ? 'fly' : 'sit', t, { face: aim && Math.abs(aim[0]) > .3 ? Math.sign(aim[0]) : c.face, vx: c.vx, vy: c.vy, hat: o.hat, sq: this.sq, blink: t % 3.7 < .12, mood: !fly && !aim && sim.won ? 'happy' : 0, ly: aim ? Math.sign(aim[1]) : 0, lx: 1 }); if (sim.hide > 0) drawHide(g); g.restore();
    if (sim.nip) for (let i = 0; i < 4; i++) { const a = t * 3 + i * 1.57; g.fillStyle = '#8be06a'; g.beginPath(); g.arc(c.x + Math.cos(a) * .7, c.y + Math.sin(a) * .5, .07, 0, 7); g.fill(); }
    if (this.beam) { const b = this.beam; g.strokeStyle = '#ff3b30'; g.lineWidth = .05; g.globalAlpha = Math.min(1, b.t * 3); g.beginPath(); g.moveTo(L + V, 0); g.lineTo(b.x, b.y); g.stroke(); g.fillStyle = '#ff3b30'; g.beginPath(); g.arc(b.x, b.y, .13, 0, 7); g.fill(); g.globalAlpha = 1; }
    for (const p of this.parts) this.bit(g, p);
    if (aim) { const N = sim.nip ? 1.45 : 1; let [vx, vy] = aim.map(v => v * N), x = c.x, y = c.y; const f = Math.min(1, Math.hypot(vx, vy) / VMAX / N); for (let i = 1; i < 78; i++) { vy += G / 120; x += vx / 120; y += vy / 120; if (x < CATR || x > W - CATR) vx *= -.1; if (i % 6) continue; g.globalAlpha = 1 - i / 95; g.fillStyle = INK; g.beginPath(); g.arc(x, y, .125 - i * .0008, 0, 7); g.fill(); g.fillStyle = f > .98 ? SUN : PAPER; g.beginPath(); g.arc(x, y, .09 - i * .0006, 0, 7); g.fill(); } g.globalAlpha = 1; }
    if (o.hint) { const f = (t % 1.9) / 1.9, k = Math.min(1, f * 1.7), hx = c.x + 1.1 - k * 1.5, hy = c.y - 1.8 + k * 1.1; g.globalAlpha = f > .85 ? (1 - f) / .15 : 1; g.strokeStyle = PAPER; g.lineWidth = .06; g.setLineDash([.14, .12]); g.beginPath(); g.moveTo(c.x + 1.1, c.y - 1.8); g.lineTo(hx, hy); g.stroke(); g.setLineDash([]); g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = .05; g.beginPath(); g.arc(hx, hy, .24, 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1; }
    for (const s of this.says) this.bubble(g, s, L, V);
    for (const p of this.pops) { const u = Math.min(1, p.t * 9), z = p.size * (u < 1 ? .6 + u * .6 : 1.2 - Math.min(.2, (p.t - .11) * 2)); g.save(); g.translate(p.x, p.y - p.t * .7); g.scale(z / 100, z / 100); g.globalAlpha = Math.min(1, (1.1 - p.t) * 3); g.font = '900 100px ui-rounded, "SF Pro Rounded", system-ui, sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = INK; g.strokeText(p.text, 0, 0); g.fillStyle = p.c; g.fillText(p.text, 0, 0); g.restore(); }
    g.restore();
  }
  // Speech above a person's head, kept inside the visible part of the room
  bubble(g, s, L, V) {
    const z = .36, F = 'system-ui, sans-serif'; g.save(); g.font = `700 100px ${F}`; let w = g.measureText(s.text).width * z / 100, k = Math.min(1, (V - .9) / (w + .5)); w = w * k + .5; g.font = `800 70px ${F}`; w = Math.max(w, g.measureText(s.who).width * z / 100 * k + .5);
    const h = 1.02 * k, x = Math.max(L + .15, Math.min(L + V - w - .15, s.p.x - w / 2)), y = this.H - 3.75 - h - Math.min(1, s.t * 8) * .1; g.globalAlpha = Math.min(1, (2.6 - s.t) * 4);
    const px = Math.max(x + .25, Math.min(x + w - .25, s.p.x)); g.fillStyle = PAPER; g.beginPath(); g.roundRect(x, y, w, h, .16); g.fill(); g.beginPath(); g.moveTo(px - .16, y + h - .02); g.lineTo(px + .16, y + h - .02); g.lineTo(px, y + h + .24); g.fill();
    g.translate(x + .25, y); g.scale(z * k / 100, z * k / 100); g.textBaseline = 'middle'; g.fillStyle = '#2f6d68'; g.fillText(s.who, 0, 85); g.font = `700 100px ${F}`; g.fillStyle = INK; g.fillText(s.text, 0, 190); g.restore();
  }
}
