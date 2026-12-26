// Game rules on top of the physics. Emits events; knows nothing about drawing or saving.
import { World, DT, reach } from './physics.js';
import { ITEMS, CATS, CATR } from './items.js';
import { hire, live, lure, noise, settle } from './people.js';

export const W = 10, H = 13, VMAX = 19, SPARE = 300;
export const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// Room text: "desk x w h | a b+c d*", "shelf x y w | ...", "cab x w h | ...", "floor x w | ...", "wall x y item", "lamp x y".
// + stacks, * marks what the cat must ruin, - leaves a gap, box is a free extra jump.
const bare = t => t.split(/[*?]/)[0];
export function parse(set, H = 13) {
  const st = [], it = [], boxes = [], bad = [];
  for (const line of set) {
    const [head, tail = ''] = line.split('|'), [kind, ...rest] = head.trim().split(/\s+/);
    const put = (tok, x, y) => {
      const [, k, star, note] = /^(\w+)(\*?)(?:\?(\w+))?$/.exec(tok) || [], goal = !!star, T = ITEMS[k];
      if (!T) { bad.push('unknown item ' + tok); return 0; }
      it.push({ k, x, y: y - T.h / 2, goal, note }); return T.h;
    };
    if (kind === 'wall') { const y = +rest[1]; const k = bare(rest[2]); put(rest[2], +rest[0], y + ITEMS[k].h / 2); continue; }
    if (kind === 'lamp') { put('lamp' + (rest[2] || ''), +rest[0], +rest[1]); continue; }
    if (kind === 'glass') { put('glass', +rest[0], H); continue; }
    if (kind === 'tube') { put('tube', +rest[0], .45 + ITEMS.tube.h); continue; }
    if (kind === 'spr') { put('sprk', +rest[0], .45 + ITEMS.sprk.h); continue; }
    const n = rest.map(Number); let x = n[0], w, top;
    if (kind === 'desk') { w = n[1]; top = H - n[2]; st.push({ kind, x: x + w / 2, y: top + .11, hw: w / 2, hh: .11, one: true, top }); }
    else if (kind === 'shelf' || kind === 'duct') { w = n[2]; top = n[1]; st.push({ kind, x: x + w / 2, y: top + .1, hw: w / 2, hh: .1, one: true, top }); }
    else if (kind === 'sofa') { w = n[1]; top = H - 1.3; st.push({ kind, x: x + w / 2, y: top + .1, hw: w / 2, hh: .1, one: true, top }); }
    else if (kind === 'cab') { w = n[1]; top = H - n[2]; st.push({ kind, x: x + w / 2, y: H - n[2] / 2, hw: w / 2, hh: n[2] / 2, top }); }
    else if (kind === 'floor') { w = n[1]; top = H; } else { bad.push('unknown line ' + line); continue; }
    const cols = tail.trim().split(/\s+/).filter(Boolean).map(c => c.split('+'));
    const width = c => c[0] === '-' ? .5 : c[0] === 'box' ? 1.1 : Math.max(...c.map(t => (ITEMS[bare(t)] || { w: 1 }).w));
    const gap = (w - cols.reduce((s, c) => s + width(c), 0)) / (cols.length + 1);
    if (gap < .02) bad.push('too tight: ' + line);
    for (const c of cols) {
      const cw = width(c), cx = (x += gap) + cw / 2; x += cw;
      if (c[0] === '-') continue;
      if (c[0] === 'box') { boxes.push({ x: cx, y: top - .35, used: false }); continue; }
      let y = top; for (const t of c) y -= put(t, cx, y);
    }
  }
  return { st, it, boxes, bad };
}

export class Sim {
  constructor(level, cat = 'muop', seed = 1) {
    this.level = level; this.rand = rng(seed); this.w = new World(); this.ev = []; this.W = level.W || W; this.H = level.H || H; this.n = 0; this.log = [];
    const { W: LW, H: LH } = this;
    this.t = 0; this.score = 0; this.jumps = level.jumps; this.used = 0; this.combo = 0; this.best = 0; this.last = -9;
    this.people = hire(level); this.ally = level.ally || ''; if (this.ally === 't') this.jumps += 2;
    this.toys = { ...(level.toys || {}) }; this.film = this.cool = -9; this.hide = 0; this.caught = 0;
    this.counts = {}; this.state = 'aim'; this.won = false; this.calm = 0; this.C = CATS[cat];
    const p = parse(level.set, LH), w = this.w;
    this.boxes = p.boxes;
    const wall = (x, y, hw, hh) => w.add({ x, y, hw, hh, still: true, fr: .6, kind: 'wall' });
    wall(LW / 2, LH + 1, LW, 1); wall(LW / 2, -1, LW, 1); wall(-1, LH / 2, 1, LH); wall(LW + 1, LH / 2, 1, LH);
    for (const s of p.st) w.add({ ...s, still: true, fr: .6 });
    this.items = p.it.map(i => {
      const T = ITEMS[i.k];
      return w.add({
        item: i.k, T, x: i.x, y: i.y, y0: i.y, x0: i.x, hw: T.w / 2, hh: T.h / 2, r: T.r || 0, m: T.m, fr: T.fr ?? .55, re: T.re ?? .08, g: T.g ?? 1,
        goal: i.goal, note: i.note, pinned: !!T.pin, asleep: !T.pin, done: false,
      });
    });
    settle(this.people, this.items, LW, LH);
    this.goals = this.items.filter(i => i.goal).length; this.left = this.goals;
    const [cx, cy = LH] = level.cat;
    this.cat = w.add({ cat, x: cx, y: cy - CATR - .01, r: CATR, m: this.C.m, re: this.C.re, fr: .7, fixed: true, nosleep: true, face: cx < LW / 2 ? 1 : -1 });
    this.ground = true; this.air = 0; this.skill = false; this.drop = 0;
    w.filter = (a, b) => {
      const c = a === this.cat ? b : b === this.cat ? a : null;
      if (!c || !c.one) return true;
      return this.drop <= 0 && this.cat.vy > -.5 && this.cat.y + CATR <= c.top + .22;
    };
  }
  emit(k, o = {}) { this.ev.push({ k, ...o }); }
  jump(vx, vy) {
    if (this.state !== 'aim' || this.jumps <= 0) return false;
    this.log.push([this.n, 0, vx, vy]); const c = this.cat, top = VMAX * (this.nip ? 1.45 : 1);
    if (this.nip) { vx *= 1.45; vy *= 1.45; c.re = .8; this.high = true; this.nip = false; }
    const v = Math.hypot(vx, vy); if (v > top) { vx *= top / v; vy *= top / v; }
    c.vx = vx; c.vy = vy; if (Math.abs(vx) > .4) c.face = Math.sign(vx);
    if (vy > 1) this.drop = .22;
    this.jumps--; this.used++; this.state = 'fly'; this.air = 0; this.still = 0; this.skill = true; this.ground = false;
    this.emit('jump', { x: c.x, y: c.y }); return true;
  }
  // One-shot toys, allowed only while the cat sits
  toy(k, x, y) {
    if (this.state !== 'aim' || !this.toys[k] || this.jumps <= 0) return false;
    this.toys[k]--; this.log.push([this.n, 2, k, ...(k === 'laser' ? [x, y] : [])]); const c = this.cat;
    if (k === 'laser') { this.dash = { x, y, left: 1.1 }; c.g = 0; c.face = Math.sign(x - c.x) || 1; this.state = 'fly'; this.air = this.still = 0; this.ground = this.skill = false; lure(this, x); }
    if (k === 'nip') this.nip = true;
    if (k === 'hide') this.hide = 2;
    this.emit('toy', { t: k, x: c.x, y: c.y, tx: x, ty: y }); return true;
  }
  // The guard carries the cat back to where the shift began
  grab() {
    const c = this.cat, [x, y = this.H] = this.level.cat; this.emit('caught', { x: c.x, y: c.y }); this.caught++; this.dash = null; c.g = 1;
    c.x = x; c.y = y - CATR - .01; c.vx = c.vy = 0; c.face = 1; this.jumps = Math.max(0, this.jumps - 1); this.cool = this.t + 4; this.air = this.still = 0; this.skill = this.slam = false; this.w.old.clear();
  }
  gain(pts, x, y) { this.score += pts; this.count('spirit'); this.emit('gain', { pts, x, y }); }
  // Water: everything electric in reach shorts out
  wet(x, y, r) { for (const b of [...this.items]) if (b.T.el && !b.done && !b.gone && b.on !== true && Math.abs(b.x - x) < r + b.hw && b.y > y - .5) { this.emit('zap', { x: b.x, y: b.y }); if (b.T.act && !b.on) this.set(b); if (!b.done) this.ruin(b); } }
  smoke(x) { for (const b of this.items) if (b.item === 'sprk' && !b.on && Math.abs(b.x - x) < 5) this.set(b); }
  tap(vx, vy) {
    if (this.state !== 'fly' || !this.skill || this.ground) return false;
    const c = this.cat, id = c.cat; this.skill = false; this.log.push([this.n, 1, ...(vx === undefined ? [] : [vx, vy])]);
    if (id === 'muop') { c.vy = -12.5; if (Math.abs(c.vx) < 4) c.vx = 4 * c.face; }
    if (id === 'bot') { c.vy = 24; c.vx *= .2; this.slam = true; }
    if (id === 'than') this.blast(c.x, c.y, 3, 11);
    if (id === 'cam') { c.vx = 23 * c.face; c.vy = -2.5; }
    if (id === 'tam') { c.vx = vx ?? 8 * c.face; c.vy = vy ?? -10; if (Math.abs(c.vx) > .4) c.face = Math.sign(c.vx); }
    if (id === 'khoi') this.blast(c.x, c.y, 3.8, -10);
    this.emit('skill', { id, x: c.x, y: c.y }); return true;
  }
  blast(x, y, R, power) {
    for (const b of [...this.items]) {
      const dx = b.x - x, dy = b.y - y, d = Math.max(.2, Math.hypot(dx, dy) - reach(b) * .5); if (d > R) continue;
      const k = power * (1.15 - d / R) / Math.sqrt(Math.max(.6, b.m)), l = Math.hypot(dx, dy) || 1;
      this.w.free(b); b.vx += dx / l * k; b.vy += dy / l * k - Math.abs(k) * .35; b.w += (this.rand() - .5) * Math.abs(k) * 1.5;
      if (power > 0 && b.T.br && k > b.T.br * 1.3) b.crack = true;
      if (b.T.act && !b.on) this.set(b);
    }
  }
  set(b) {
    b.on = true; const a = b.T.act, c = this.cat;
    b.left = { print: 3, fan: 3.5, boom: 1.1, rocket: 2.1, drive: 7, vend: 2.4, spark: 2, rain: 4.5, roll: 2.2, horn: 3, belt: 4.5, sing: 3.6 }[a]; if (this.ally === 'g' && b.T.el) b.left *= 1.6;
    b.dir = b.x >= c.x ? 1 : -1; if (a === 'rain') b.x1 = b.x; else this.w.free(b); this.emit('act', { a, b, x: b.x, y: b.y });
    this.count(a);
    if (a === 'rocket') { b.vy -= 5; b.w += (this.rand() - .5) * 8; this.ruin(b); }
    if (['drive', 'vend', 'spark', 'rain', 'roll', 'belt', 'sing'].includes(a)) this.ruin(b);
    if (a === 'spark') this.smoke(b.x);
    if (a === 'horn') noise(this, b.x);
  }
  count(k) { this.counts[k] = (this.counts[k] || 0) + 1; }
  ruin(b, broken = false) {
    if (b.done) return; b.done = true;
    this.combo = this.t - this.last < 1.3 ? this.combo + 1 : 1; this.last = this.t; this.best = Math.max(this.best, this.combo);
    const mult = Math.min(5, 1 + .25 * (this.combo - 1)) * (this.film > this.t ? 1.5 : 1) * (this.ally === 'g' && b.T.el ? 2 : 1), pts = Math.round(b.T.v * mult / 5) * 5;
    this.score += pts; this.count(b.item); if (b.item !== 'can') noise(this, b.x);
    if (b.note) this.emit('note', { id: b.note, x: b.x, y: b.y });
    this.emit('ruin', { b, broken, pts, combo: this.combo, x: b.x, y: b.y, goal: b.goal });
    if (b.goal && --this.left === 0) { this.won = true; this.emit('goal', { x: b.x, y: b.y }); }
  }
  drive(b) {
    const a = b.T.act, w = this.w; b.left -= DT; w.wake(b); b.rest = 0;
    if (a === 'fan') {
      for (const o of [...this.items, this.cat]) {
        const dx = (o.x - b.x) * b.dir; if (o === b || dx < 0 || dx > 5 || Math.abs(o.y - b.y) > 1.1) continue;
        if (o !== this.cat) w.free(o); o.vx += b.dir * 26 * (1 - dx / 6) / Math.sqrt(o.m) * DT; if (o.m < .7) o.vy -= 14 * DT;
      }
    }
    if (a === 'print' && this.rand() < DT * 9) { b.vx -= b.dir * .9; b.vy -= 1.1; this.emit('sheet', { x: b.x, y: b.y - .3, d: b.dir }); }
    if (a === 'vend' && b.left < 2.2 - .3 * (b.sent || 0)) {
      b.sent = (b.sent || 0) + 1; const T = ITEMS.can;
      this.items.push(w.add({ item: 'can', T, x: b.x + b.dir * -1.1, y: b.y + .4, y0: b.y - 1.2, x0: b.x, hw: T.w / 2, hh: T.h / 2, m: T.m, fr: .3, re: .3, vx: -b.dir * (4 + this.rand() * 6), vy: -4 - this.rand() * 5, w: this.rand() * 12, done: false }));
    }
    if (a === 'rain') {
      if (b.pinned) b.x1 = b.x; const x = b.x1 + (this.rand() - .5) * 5.4; if (this.rand() < DT * 40) this.emit('rain', { x, y: .5 });
      if (b.left < 3.9 && this.rand() < DT * 5) this.wet(x, 0, .3);
    }
    if (a === 'roll' && Math.abs(Math.sin(b.a)) < .4) { if (Math.abs(b.vx) < .4 && b.left < 1.9 && !b.turn) { b.dir = -b.dir; b.turn = 1; } b.vx += (b.dir * 8 - b.vx) * Math.min(1, DT * 7); }
    if (a === 'horn') { const k = Math.floor(b.left * 2.5); if (k !== b.beep) { b.beep = k; this.emit('horn', { x: b.x, y: b.y - .8 }); } }
    if (a === 'belt') for (const o of [...this.items, this.cat]) if (o !== b && !o.pinned && Math.abs(o.x - b.x) < b.hw && b.y - o.y > 0 && b.y - o.y < b.hh + 1.2) { if (o !== this.cat) w.wake(o); o.vx += b.dir * 55 * DT; o.vy -= 9 * DT; }
    if (a === 'sing') { const k = Math.floor(b.left * 1.4); if (k !== b.beep) { b.beep = k; this.emit('sing', { x: b.x, y: b.y }); this.blast(b.x, b.y, 2.7, 5.5); } }
    if (a === 'spark' && this.rand() < DT * 14) this.emit('spark', { x: b.x, y: b.y - this.rand() });
    if (a === 'rocket') { b.vx += Math.sin(b.a) * 52 * DT; b.vy -= Math.cos(b.a) * 52 * DT; b.w += (this.rand() - .5) * 60 * DT; this.emit('foam', { x: b.x - Math.sin(b.a) * .5, y: b.y + Math.cos(b.a) * .5, a: b.a }); }
    if (a === 'drive' && Math.abs(Math.sin(b.a)) < .3) {
      if (Math.abs(b.vx) < .35 && b.left < 6.7 && !(b.turn > this.t)) { b.dir = -b.dir; b.turn = this.t + .5; }
      b.vx += (b.dir * 2.6 - b.vx) * Math.min(1, DT * 12);
    }
    if (b.left <= 0) {
      b.on = 'off';
      if (a === 'boom') { b.gone = true; this.emit('boom', { x: b.x, y: b.y }); this.ruin(b, true); this.blast(b.x, b.y, 3.2, 12); this.smoke(b.x); }
    }
  }
  step() {
    const w = this.w, c = this.cat; if (this.state === 'over') return;
    this.n++; this.t += DT; this.drop -= DT; const vy = c.vy, D = this.dash;
    if (D) {
      const dx = D.x - c.x, dy = D.y - c.y, d = Math.hypot(dx, dy); D.left -= DT;
      if (d < .5 || D.left <= 0) { this.dash = null; c.g = 1; c.vx *= .35; c.vy *= .3; this.drop = 0; } else { c.vx = dx / d * 24; c.vy = dy / d * 24; this.drop = .1; }
    }
    for (const b of [...this.items]) if (b.on === true) this.drive(b);
    w.step();
    let ground = false, soft = 0;
    for (const k of w.contacts) if (k.a === c || k.b === c) { const ny = k.b === c ? k.ny : -k.ny; if (ny < -.6) ground = true; soft = Math.max(soft, c.hit); }
    if (soft > 5) this.emit('thud', { x: c.x, y: c.y, v: soft });
    if (ground) {
      const bouncy = this.C.re > .5 && Math.abs(c.vy) > 2.5;
      if (!bouncy) c.vx *= .955;
      if (this.slam) { this.slam = false; this.blast(c.x, c.y + CATR, 2.9, 9); this.emit('slam', { x: c.x, y: c.y + CATR }); }
      if (!this.ground && vy > 3) this.emit('land', { x: c.x, y: c.y, v: vy });
    }
    this.ground = ground;
    for (const b of [...this.items]) {
      if (b.asleep || b.pinned) continue;
      if (b.T.act && !b.on && b.hit > 1.6) this.set(b);
      if (b.crack || b.T.br && b.hit > b.T.br) { b.gone = true; this.ruin(b, true); this.emit('break', { b, x: b.x, y: b.y }); this.burst(b); }
      else if (!b.done && !b.T.br && (b.y - b.y0 > .9 || !b.T.r && Math.abs(b.a) > (b.T.tip || 1.1) || (b.T.r || b.T.far) && Math.abs(b.x - b.x0) > 2.2)) this.ruin(b);
    }
    for (const b of this.items) if (b.gone) w.remove(b);
    this.items = this.items.filter(b => !b.gone);
    for (const b of this.boxes) if (!b.used && this.state === 'fly' && Math.hypot(b.x - c.x, b.y - c.y) < .95) { b.used = true; this.jumps++; this.emit('box', { x: b.x, y: b.y }); }
    if (this.level.need && !this.won && this.score >= this.level.need) { this.won = true; this.emit('goal', { x: c.x, y: c.y }); }
    if (this.people.length) live(this);
    this.turn();
  }
  burst(b) {
    if (b.item === 'cooler') { this.blast(b.x, b.y, 2.4, 7); this.wet(b.x, b.y, 2.2); }
    if (b.item === 'balloon') this.blast(b.x, b.y, 1.5, 5);
    if (b.item === 'tank') { this.blast(b.x, b.y, 3.6, 10); this.wet(b.x, b.y, 5); this.emit('flood', { x: b.x, y: b.y }); }
  }
  // Plays a saved run again, step by step, to land in exactly the same state.
  replay(run) {
    for (const [n, tap, ...v] of run.log) { while (this.n < n && this.state !== 'over') this.step(); if (tap === 2) this.toy(...v); else if (tap) this.tap(...v); else this.jump(...v); }
    while (this.n < run.n && this.state !== 'over') this.step();
  }
  turn() {
    const c = this.cat, quiet = !this.items.some(b => b.on === true || !b.asleep && !b.pinned && Math.hypot(b.vx, b.vy) > .5);
    this.calm = quiet ? this.calm + DT : 0;
    if (this.state === 'fly') {
      this.air += DT; this.still = this.ground && Math.hypot(c.vx, c.vy) < .5 ? this.still + DT : 0;
      if (this.still > .22 || this.air > 6) {
        this.skill = false; this.dash = null; this.cat.g = 1; if (this.high) { this.high = false; this.cat.re = this.C.re; }
        if (this.jumps > 0) { if (this.hide > 0) this.hide--; this.state = 'aim'; this.emit('ready'); } else { this.state = 'wait'; this.wait = 0; }
      }
    }
    if (this.state === 'wait' && ((this.wait += DT) > 8 || this.calm > .5)) this.end();
    if (this.state === 'aim' && this.won && !this.items.some(i => !i.done) && this.calm > .5) this.end();
  }
  // Called by the end button too: only a won room can be closed early.
  end() {
    if (this.state === 'over') return;
    this.state = 'over'; this.spare = this.won && !this.level.need ? this.jumps : 0; this.score += this.spare * SPARE; this.emit('over', { won: this.won });
  }
}
