// The people of the office, drawn standing: feet at (0,0), about 3.3 units tall.
import { INK, PAPER, SUN, TOMATO, LEAF, TEAL, rr, el, poly, line, text } from './art.js';
import { SIGHT, SPREAD, EYE } from './people.js';

const LOOK = {
  guard: { skin: '#c98f66', hair: '#8d8a84', top: '#3f5f78', legs: '#2c3e4c', cap: 1 },
  loan: { skin: '#edbd94', hair: '#3a2320', top: '#e2893c', legs: '#4b4741', long: 1 },
  phuc: { skin: '#dba67a', hair: '#1f1b1b', top: '#5d8478', legs: '#3d4f63', specs: 1 },
  hanh: { skin: '#e8b68c', hair: '#4a2f26', top: '#b0506a', legs: '#3a3732', bun: 1, specs: 1 },
  van: { skin: '#f0c49d', hair: '#2b2420', top: '#f1d28c', legs: '#6d4a3a', bob: 1 },
  dat: { skin: '#cf9a6e', hair: '#1f1b1b', top: '#4a88b0', legs: '#2f3a3d', tie: 1 },
  tung: { skin: '#dba67a', hair: '#77706a', top: '#4b4741', legs: '#3a3732', tie: 1, bald: 1 },
  rival: { skin: '#e3b088', hair: '#5a2f4a', top: '#8a4a6e', legs: '#3b2a38', bob: 1 },
};
export function drawPerson(g, p, t) {
  const c = LOOK[p.id], walk = p.v > 0, s = walk ? Math.sin(t * (4 + p.v * 2.2)) : 0, st = p.st; g.save(); g.translate(p.x, p.y); g.globalAlpha = .14; el(g, .1, 0, .6, .09, INK); g.globalAlpha = 1; g.scale(p.dir < 0 ? -1 : 1, 1);
  if (st === 'daze') g.rotate(Math.sin(t * 5) * .05); const bob = walk ? Math.abs(s) * .05 : Math.sin(t * 2 + p.x) * .012; g.translate(0, -bob);
  line(g, c.legs, .3, -.12, -1.25, -.14 - s * .3, -.12); line(g, c.legs, .3, .12, -1.25, .14 + s * .3, -.12); rr(g, -.36 - s * .3, -.14, .44, .16, .07, INK); rr(g, -.06 + s * .3, -.14, .44, .16, .07, INK);
  const arm = (x, y, u, v) => { line(g, c.top, .22, x, -2.15, x + u * .5, -2.15 + v * .5); line(g, c.skin, .17, x + u * .55, -2.15 + v * .55, x + u, -2.15 + v); };
  const far = st === 'flee' ? [-.3, -.8] : st === 'freeze' ? [-.1, -.35] : [-.12 + s * .3, .85]; arm(-.3, 0, ...far);
  rr(g, -.42, -2.38, .84, 1.25, .24, c.top); if (c.tie) { poly(g, PAPER, -.05, -2.38, .3, -2.38, .13, -2.05); poly(g, TOMATO, .08, -2.3, .19, -2.3, .23, -1.75, .13, -1.6, .04, -1.75); } if (p.id === 'guard') { rr(g, -.42, -1.35, .84, .12, 0, INK); rr(g, .06, -2.1, .2, .16, .03, SUN); }
  rr(g, -.02, -2.55, .22, .25, .05, c.skin); if (c.long) rr(g, -.44, -3.05, .42, 1.1, .18, c.hair); if (c.bob) rr(g, -.46, -3.1, .62, .72, .2, c.hair); if (c.bun) el(g, -.36, -3.3, .2, .2, c.hair);
  el(g, .06, -2.86, .4, .42, c.skin); g.beginPath(); g.ellipse(.0, -3, .44, .36, -.1, Math.PI * .92, Math.PI * 1.96); g.fillStyle = c.hair; if (!c.bald) g.fill(); else { el(g, -.3, -2.85, .13, .2, c.hair); }
  if (c.cap) { rr(g, -.38, -3.32, .82, .3, [.2, .2, 0, 0], c.legs); rr(g, .1, -3.06, .56, .09, .04, INK); el(g, .16, -3.18, .07, .07, SUN); line(g, c.hair, .07, .2, -2.72, .4, -2.71); }
  const wide = ['flee', 'freeze', 'film', 'hurry'].includes(st) ? 1.5 : 1;
  if (st === 'daze' || st === 'nap') for (const x of [.14, .34]) line(g, INK, .04, x - .05, -2.88, x + .05, -2.88); else for (const x of [.14, .34]) el(g, x, -2.88, .045 * wide, .055 * wide, INK);
  if (c.specs) for (const x of [.12, .35]) { g.beginPath(); g.arc(x, -2.88, .11, 0, 7); g.strokeStyle = INK; g.lineWidth = .035; g.stroke(); }
  if (st === 'flee' || st === 'freeze' || st === 'daze') el(g, .25, -2.66, .07, .09, '#8c3b2a'); else line(g, '#8c3b2a', .04, .16, -2.67, .24, st === 'smug' ? -2.63 : -2.66, .32, st === 'smug' ? -2.71 : -2.67);
  if (st === 'film') { arm(.3, 0, .55, -.45); rr(g, .78, -2.86, .2, .4, .04, INK); if (Math.sin(t * 7) > 0) el(g, .74, -2.98, .05, .05, TOMATO); }
  else if (p.id === 'guard') { arm(.3, 0, .42, .3); if (st !== 'nap' && st !== 'daze') { rr(g, .66, -1.94, .4, .15, .04, INK); rr(g, 1.02, -1.98, .12, .23, .03, SUN); } }
  else arm(.3, 0, ...(st === 'flee' ? [.35, -.8] : st === 'freeze' ? [.15, -.4] : [.12 - s * .3, .85]));
  if (st === 'daze') for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; el(g, .05 + Math.cos(a) * .5, -3.5 + Math.sin(a) * .12, .08, .08, SUN); }
  g.restore();
  if (st === 'nap') for (let i = 0; i < 3; i++) { const f = (t * .5 + i / 3) % 1; g.globalAlpha = 1 - f; text(g, 'z', p.x + p.dir * (.5 + f * .5), p.y - 3.3 - f, .25 + f * .2, PAPER, 900); g.globalAlpha = 1; }
}
// The torch beam, brighter as the guard gets sure
export function drawBeam(g, p, H, reach, on) {
  const a = p.dir > 0 ? 0 : Math.PI, y = H - EYE, f = g.createRadialGradient(p.x, y, .3, p.x, y, reach), k = .3 + .5 * Math.min(1, p.seen / .24); g.save(); g.beginPath(); g.rect(0, 0, 99, H); g.clip();
  f.addColorStop(0, `rgba(255,236,160,${k})`); f.addColorStop(.75, `rgba(255,236,160,${k * .6})`); f.addColorStop(1, 'rgba(255,236,160,0)'); g.beginPath(); g.moveTo(p.x + Math.cos(a) * .8, y + .4); g.arc(p.x, y, reach, a - SPREAD, a + SPREAD); g.closePath(); g.fillStyle = f; g.fill();
  g.strokeStyle = on ? '#d9341c' : '#fff3c2'; g.globalAlpha = on ? .9 : .35; g.lineWidth = .05; g.setLineDash([.25, .2]); g.beginPath(); for (const s of [-1, 1]) { g.moveTo(p.x + Math.cos(a) * 1, y + Math.sin(s * SPREAD) * 1); g.lineTo(p.x + Math.cos(a + s * SPREAD) * reach, y + Math.sin(a + s * SPREAD) * reach); } g.stroke(); g.restore();
}
export { SIGHT };
