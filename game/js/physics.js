// Small 2D rigid body solver: boxes and circles, sequential impulses with warm starting.
// Units: 1 = about half a metre, y points down. No DOM, so the balance bot can run it in Node.
export const G = 22, DT = 1 / 120;
const ITER = 8, SLOP = 0.008;

export function body(o) {
  const b = {
    x: 0, y: 0, a: 0, vx: 0, vy: 0, w: 0, hw: 0, hh: 0, r: 0, m: 1, fr: 0.5, re: 0.05,
    still: false, asleep: false, pinned: false, fixed: false, rest: 0, hit: 0, g: 1, ...o,
  };
  b.I = b.r ? 0.5 * b.m * b.r * b.r : b.m * (b.hw * b.hw + b.hh * b.hh) / 3;
  return b;
}
const frozen = b => b.still || b.asleep || b.pinned;
export const reach = b => b.r || Math.hypot(b.hw, b.hh);
function box(b) {
  if (b.r) return [b.r, b.r];
  const c = Math.abs(Math.cos(b.a)), s = Math.abs(Math.sin(b.a));
  return [c * b.hw + s * b.hh, s * b.hw + c * b.hh];
}
function corners(b) {
  const c = Math.cos(b.a), s = Math.sin(b.a), p = (x, y) => [b.x + c * x - s * y, b.y + s * x + c * y];
  return [p(-b.hw, -b.hh), p(b.hw, -b.hh), p(b.hw, b.hh), p(-b.hw, b.hh)];
}
function normals(b) {
  const c = Math.cos(b.a), s = Math.sin(b.a);
  return [[s, -c], [c, s], [-s, c], [-c, -s]];
}
function bestFace(P, N, Q) {
  let best = -1e9, k = 0;
  for (let i = 0; i < 4; i++) {
    let m = 1e9;
    for (const q of Q) m = Math.min(m, (q[0] - P[i][0]) * N[i][0] + (q[1] - P[i][1]) * N[i][1]);
    if (m > best) { best = m; k = i; }
  }
  return [best, k];
}
// Returns contact points {x,y,s,id} with one shared normal pointing from a to b.
function boxBox(a, b) {
  const P = corners(a), Q = corners(b), N = normals(a), M = normals(b);
  const [sa, ia] = bestFace(P, N, Q); if (sa > 0) return null;
  const [sb, ib] = bestFace(Q, M, P); if (sb > 0) return null;
  const flip = sb > sa + 0.002;
  const [R, RN, S, SN, k] = flip ? [Q, M, P, N, ib] : [P, N, Q, M, ia];
  const n = RN[k], v = R[k], u = R[(k + 1) % 4];
  let j = 0, lo = 1e9;
  for (let i = 0; i < 4; i++) { const d = SN[i][0] * n[0] + SN[i][1] * n[1]; if (d < lo) { lo = d; j = i; } }
  let e = [S[j], S[(j + 1) % 4]];
  const t = [-n[1], n[0]];
  const cut = (e, tx, ty, o) => {
    const d0 = e[0][0] * tx + e[0][1] * ty - o, d1 = e[1][0] * tx + e[1][1] * ty - o;
    if (d0 > 0 && d1 > 0) return null;
    if (d0 <= 0 && d1 <= 0) return e;
    const f = d0 / (d0 - d1), m = [e[0][0] + f * (e[1][0] - e[0][0]), e[0][1] + f * (e[1][1] - e[0][1])];
    return d0 > 0 ? [m, e[1]] : [e[0], m];
  };
  const tv = v[0] * t[0] + v[1] * t[1], tu = u[0] * t[0] + u[1] * t[1];
  e = cut(e, t[0], t[1], Math.max(tv, tu)); if (!e) return null;
  e = cut(e, -t[0], -t[1], -Math.min(tv, tu)); if (!e) return null;
  const pts = [];
  e.forEach((p, i) => {
    const s = (p[0] - v[0]) * n[0] + (p[1] - v[1]) * n[1];
    if (s <= 0) pts.push({ x: p[0] - n[0] * s / 2, y: p[1] - n[1] * s / 2, s, id: (flip ? 64 : 0) + k * 16 + j * 4 + i });
  });
  return pts.length ? { nx: flip ? -n[0] : n[0], ny: flip ? -n[1] : n[1], pts } : null;
}
function boxCircle(a, b) {
  const c = Math.cos(a.a), s = Math.sin(a.a), dx = b.x - a.x, dy = b.y - a.y;
  const lx = c * dx + s * dy, ly = -s * dx + c * dy;
  const qx = Math.max(-a.hw, Math.min(a.hw, lx)), qy = Math.max(-a.hh, Math.min(a.hh, ly));
  let nx, ny, d;
  if (qx === lx && qy === ly) {
    const ex = a.hw - Math.abs(lx), ey = a.hh - Math.abs(ly);
    if (ex < ey) { nx = Math.sign(lx) || 1; ny = 0; d = -ex; } else { nx = 0; ny = Math.sign(ly) || 1; d = -ey; }
  } else {
    nx = lx - qx; ny = ly - qy; d = Math.hypot(nx, ny);
    if (d > b.r) return null;
    nx /= d; ny /= d;
  }
  const wx = c * nx - s * ny, wy = s * nx + c * ny;
  return { nx: wx, ny: wy, pts: [{ x: b.x - wx * b.r, y: b.y - wy * b.r, s: d - b.r, id: 0 }] };
}
function circles(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6;
  if (d > a.r + b.r) return null;
  return { nx: dx / d, ny: dy / d, pts: [{ x: a.x + dx / d * a.r, y: a.y + dy / d * a.r, s: d - a.r - b.r, id: 0 }] };
}
function collide(a, b) {
  if (a.r && b.r) return circles(a, b);
  if (b.r) return boxCircle(a, b);
  if (a.r) { const m = boxCircle(b, a); if (m) { m.nx = -m.nx; m.ny = -m.ny; } return m; }
  return boxBox(a, b);
}

export class World {
  constructor() { this.bodies = []; this.old = new Map(); this.next = 1; this.filter = () => true; this.contacts = []; }
  add(o) { const b = body(o); b.id = this.next++; this.bodies.push(b); return b; }
  remove(b) { this.stir(b); const i = this.bodies.indexOf(b); if (i >= 0) this.bodies.splice(i, 1); }
  near(b, pad = 0.04) {
    const [w, h] = box(b);
    return this.bodies.filter(c => { if (c === b || c.still) return false; const [u, v] = box(c); return Math.abs(c.x - b.x) < w + u + pad && Math.abs(c.y - b.y) < h + v + pad; });
  }
  stir(b) { for (const c of this.near(b)) if (c.asleep) this.wake(c); }
  wake(b) { b.rest = 0; if (!b.asleep) return; b.asleep = false; this.stir(b); }
  free(b) { if (b.pinned) { b.pinned = false; b.asleep = false; b.rest = 0; } else this.wake(b); }
  step(dt = DT) {
    const B = this.bodies;
    for (const b of B) { b.hit = 0; if (!frozen(b)) b.vy += G * b.g * dt; b.bx = box(b); }
    const cs = [], seen = new Map();
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
      const a = B[i], b = B[j];
      if (frozen(a) && frozen(b)) continue;
      if (Math.abs(a.x - b.x) > a.bx[0] + b.bx[0] || Math.abs(a.y - b.y) > a.bx[1] + b.bx[1]) continue;
      if (!this.filter(a, b)) continue;
      const m = collide(a, b); if (!m) continue;
      const closing = -((b.vx - a.vx) * m.nx + (b.vy - a.vy) * m.ny);
      for (const c of [a, b]) {
        if (c.pinned && closing > 0.8) this.free(c);
        else if (c.asleep && closing > 0.3) this.wake(c);
      }
      m.a = a; m.b = b; m.key = a.id * 4096 + b.id; m.old = this.old.get(m.key); cs.push(m); seen.set(m.key, m);
    }
    for (const c of cs) {
      const { a, b, nx, ny } = c; c.fr = Math.sqrt(a.fr * b.fr); const re = Math.max(a.re, b.re);
      c.ia = frozen(a) ? 0 : 1 / a.m; c.ib = frozen(b) ? 0 : 1 / b.m;
      c.ja = c.ia && !a.fixed ? 1 / a.I : 0; c.jb = c.ib && !b.fixed ? 1 / b.I : 0;
      for (const p of c.pts) {
        p.ax = p.x - a.x; p.ay = p.y - a.y; p.bx = p.x - b.x; p.by = p.y - b.y;
        const ra = p.ax * ny - p.ay * nx, rb = p.bx * ny - p.by * nx, ta = p.ax * nx + p.ay * ny, tb = p.bx * nx + p.by * ny;
        const s = c.ia + c.ib;
        p.mn = 1 / (s + c.ja * ra * ra + c.jb * rb * rb || 1); p.mt = 1 / (s + c.ja * ta * ta + c.jb * tb * tb || 1);
        const vn = (b.vx - b.w * p.by - a.vx + a.w * p.ay) * nx + (b.vy + b.w * p.bx - a.vy - a.w * p.ax) * ny;
        p.bias = -0.2 / dt * Math.min(0, p.s + SLOP) + (vn < -1.2 ? -vn * re : 0);
        const o = c.old && c.old.pts.find(q => q.id === p.id);
        p.n = o ? o.n : 0; p.t = o ? o.t : 0;
        push(c, p, p.n * nx - p.t * ny, p.n * ny + p.t * nx);
      }
    }
    for (let k = 0; k < ITER; k++) for (const c of cs) {
      const { a, b, nx, ny } = c;
      for (const p of c.pts) {
        let dx = b.vx - b.w * p.by - a.vx + a.w * p.ay, dy = b.vy + b.w * p.bx - a.vy - a.w * p.ax;
        const n0 = p.n; p.n = Math.max(0, n0 + p.mn * (p.bias - dx * nx - dy * ny));
        push(c, p, (p.n - n0) * nx, (p.n - n0) * ny);
        dx = b.vx - b.w * p.by - a.vx + a.w * p.ay; dy = b.vy + b.w * p.bx - a.vy - a.w * p.ax;
        const t0 = p.t, lim = c.fr * p.n; p.t = Math.max(-lim, Math.min(lim, t0 + p.mt * (dx * ny - dy * nx)));
        push(c, p, -(p.t - t0) * ny, (p.t - t0) * nx);
      }
    }
    for (const c of cs) {
      let n = 0; for (const p of c.pts) n += p.n;
      c.a.hit = Math.max(c.a.hit, n / c.a.m); c.b.hit = Math.max(c.b.hit, n / c.b.m);
    }
    for (const b of B) {
      if (frozen(b)) continue;
      const v = Math.hypot(b.vx, b.vy); if (v > 30) { b.vx *= 30 / v; b.vy *= 30 / v; }
      b.w = Math.max(-25, Math.min(25, b.w));
      b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt;
      if (b.r) b.w *= 0.997;
      if (!b.nosleep && v < 0.22 && Math.abs(b.w) < 0.3) { b.rest += dt; if (b.rest > 0.5) { b.asleep = true; b.vx = b.vy = b.w = 0; } } else b.rest = 0;
    }
    this.old = seen; this.contacts = cs;
  }
}
function push(c, p, x, y) {
  const { a, b } = c;
  a.vx -= x * c.ia; a.vy -= y * c.ia; a.w -= c.ja * (p.ax * y - p.ay * x);
  b.vx += x * c.ib; b.vy += y * c.ib; b.w += c.jb * (p.bx * y - p.by * x);
}
