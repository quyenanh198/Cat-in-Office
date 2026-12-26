// All pictures are drawn here in code, in room units, centred on (0,0).
import { ITEMS, K } from './items.js';
import { tr } from './lang.js';

export const INK = '#2b2420', PAPER = '#fbf1dc', SUN = '#f2b33d', TOMATO = '#d9512c', LEAF = '#4f7a4a', TEAL = '#2f6d68', WOOD = '#a9693c';
export const THEMES = [
  { wall: '#cbd5b0', low: '#afbd8f', line: '#97a677', floor: '#b98555', floor2: '#a87446', top: '#c98d52', edge: '#8d5a32', leg: '#7a4b29' },
  { wall: '#f1d28c', low: '#e6bb66', line: '#d3a24c', floor: '#7fa08d', floor2: '#92b19e', top: '#fbf1dc', edge: '#5d8478', leg: '#4a6d62' },
  { wall: '#b3ccc6', low: '#90b1aa', line: '#7a9d96', floor: '#66756f', floor2: '#5c6b65', top: '#e2b98a', edge: '#a8774a', leg: '#4b4741' },
  { wall: '#dfae83', low: '#94573a', line: '#7d4730', floor: '#35594f', floor2: '#2d4d44', top: '#6d3f2a', edge: '#4c2a1c', leg: '#4c2a1c' },
];

const T = Math.PI * 2;
export function rr(g, x, y, w, h, r, c) { g.beginPath(); g.roundRect(x, y, w, h, r); if (c) { g.fillStyle = c; g.fill(); } }
export function el(g, x, y, a, b, c, rot = 0) { g.beginPath(); g.ellipse(x, y, a, b, rot, 0, T); g.fillStyle = c; g.fill(); }
export function poly(g, c, ...p) { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fillStyle = c; g.fill(); }
export function line(g, c, w, ...p) { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); }
// max: shrink to this width. raw: people's own words, not looked up in the dictionary.
export function text(g, s, x, y, size, c, weight = 800, max = 0, raw = false) { if (!raw) s = tr(s); g.save(); g.translate(x, y); g.scale(size / 100, size / 100); g.font = `${weight} 100px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; if (max) { const w = g.measureText(s).width * size / 100; if (w > max) g.scale(max / w, max / w); } g.fillText(s, 0, 0); g.restore(); }

const DRAW = {
  mug(g) {
    g.beginPath(); g.ellipse(.17, .02, .1, .12, 0, 0, T); g.strokeStyle = '#c7452a'; g.lineWidth = .06; g.stroke();
    rr(g, -.25, -.22, .4, .47, [.03, .03, .1, .1], TOMATO); rr(g, -.25, -.22, .12, .47, [.03, 0, 0, .1], '#e8714c');
    el(g, -.05, -.21, .2, .045, '#4a2a1a'); rr(g, -.12, -.03, .14, .1, .03, PAPER);
  },
  tea(g) {
    line(g, TEAL, .05, .02, -.2, .1, -.38);
    poly(g, '#d9a66e', -.19, -.18, .19, -.18, .14, .38, -.14, .38); poly(g, '#e9c08e', -.19, -.18, -.08, -.18, -.06, .38, -.14, .38);
    for (const [x, y] of [[-.07, .3], [.03, .31], [.1, .27], [-.02, .22], [.07, .18], [-.09, .2]]) el(g, x, y, .038, .038, '#4a2a1a');
    rr(g, -.23, -.25, .46, .09, .04, PAPER);
  },
  papers(g) {
    for (let i = 0; i < 5; i++) rr(g, -.36 + (i % 2) * .03, .13 - i * .082, .7, .075, .012, i % 2 ? '#fffaf0' : '#eadfc6');
    line(g, '#b9ab8d', .02, -.2, -.165, .12, -.165); rr(g, .16, -.21, .13, .06, .01, SUN);
  },
  books(g) {
    rr(g, -.39, .08, .76, .17, .03, TEAL); rr(g, -.34, .11, .71, .035, 0, PAPER); rr(g, -.35, -.09, .72, .17, .03, SUN); rr(g, -.3, .02, .2, .03, 0, '#b77f1f');
    rr(g, -.37, -.25, .66, .16, .03, '#8c3b2a'); rr(g, -.1, -.19, .26, .04, 0, '#e8b48d');
  },
  binder(g) { rr(g, -.13, -.475, .26, .95, .03, '#2f5d7a'); rr(g, -.13, -.475, .07, .95, [.03, 0, 0, .03], '#417795'); rr(g, -.07, -.32, .14, .34, .02, PAPER); line(g, '#9b8f78', .02, -.03, -.24, .03, -.24); line(g, '#9b8f78', .02, -.03, -.17, .03, -.17); el(g, 0, .28, .05, .05, '#1f4259'); },
  plant(g) {
    for (const [x, y, a, c] of [[-.16, -.2, -.7, '#3f6a3f'], [.17, -.2, .7, '#3f6a3f'], [-.08, -.3, -.28, '#5f8f55'], [.09, -.3, .3, LEAF], [0, -.27, 0, '#74a566']]) el(g, x, y, .085, .24, c, a);
    poly(g, '#c4683a', -.24, .1, .24, .1, .18, .5, -.18, .5); poly(g, '#d98150', -.24, .1, -.1, .1, -.08, .5, -.18, .5); rr(g, -.28, .02, .56, .13, .03, '#a9532b');
  },
  monitor(g) {
    rr(g, -.08, .28, .16, .2, 0, '#4b4741'); rr(g, -.3, .47, .6, .07, .03, '#3a3732'); rr(g, -.65, -.54, 1.3, .86, .06, '#3a3732'); rr(g, -.59, -.48, 1.18, .72, .03, '#dfeee6');
    const h = [.18, .3, .24, .42, .5]; h.forEach((v, i) => rr(g, -.48 + i * .15, .16 - v, .1, v, .01, i === 4 ? TOMATO : '#6fa596')); rr(g, .32, -.38, .2, .06, .01, SUN); rr(g, .32, -.27, .15, .04, .01, '#a9c4b9'); rr(g, .32, -.19, .18, .04, .01, '#a9c4b9');
    g.globalAlpha = .3; poly(g, '#fff', -.59, -.48, -.2, -.48, -.45, .24, -.59, .24); g.globalAlpha = 1;
  },
  laptop(g) { poly(g, '#7b8481', -.44, -.38, .44, -.38, .48, .28, -.48, .28); rr(g, -.38, -.32, .76, .53, .02, '#24443f'); text(g, 'SALE', 0, -.13, .17, SUN); text(g, 'x2 mục tiêu', 0, .06, .09, PAPER, 600); rr(g, -.55, .27, 1.1, .11, .04, '#a9b2ae'); rr(g, -.14, .27, .28, .035, .015, '#7b8481'); },
  trophy(g) {
    g.strokeStyle = '#c98a1f'; g.lineWidth = .055; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * .21, -.25, .09, .12, 0, 0, T); g.stroke(); }
    g.beginPath(); g.moveTo(-.23, -.44); g.lineTo(.23, -.44); g.quadraticCurveTo(.23, 0, 0, .06); g.quadraticCurveTo(-.23, 0, -.23, -.44); g.fillStyle = SUN; g.fill();
    g.globalAlpha = .5; rr(g, -.16, -.39, .06, .25, .03, '#fff'); g.globalAlpha = 1; rr(g, -.05, .03, .1, .16, 0, '#c98a1f'); rr(g, -.24, .18, .48, .27, .03, '#5a3523'); rr(g, -.14, .25, .28, .1, .01, SUN);
  },
  picture(g) { rr(g, -.575, -.425, 1.15, .85, .03, '#8d5a32'); rr(g, -.49, -.34, .98, .68, 0, '#f6dca6'); el(g, .2, -.12, .12, .12, TOMATO); poly(g, '#5d8478', -.49, .34, -.49, .12, -.2, -.1, .1, .2, .3, .05, .49, .2, .49, .34); poly(g, '#3f6a5e', -.49, .34, -.49, .25, 0, .1, .49, .28, .49, .34); },
  clock(g) { el(g, 0, 0, .43, .43, INK); el(g, 0, 0, .36, .36, PAPER); for (let i = 0; i < 12; i++) { const a = i * T / 12; line(g, INK, i % 3 ? .02 : .045, Math.cos(a) * .3, Math.sin(a) * .3, Math.cos(a) * .32, Math.sin(a) * .32); } line(g, INK, .05, 0, 0, -.13, -.1); line(g, INK, .035, 0, 0, .06, -.25); el(g, 0, 0, .035, .035, TOMATO); },
  lamp(g) { poly(g, TEAL, -.16, -.25, .16, -.25, .47, .13, -.47, .13); poly(g, '#3f8a83', -.16, -.25, -.03, -.25, -.2, .13, -.47, .13); el(g, 0, .13, .15, .11, '#ffe9a8'); rr(g, -.475, .1, .95, .06, .03, '#214f4b'); },
  printer(g) { rr(g, -.35, -.41, .7, .25, .02, '#fffaf0'); line(g, '#c9bda3', .02, -.22, -.33, .2, -.33); rr(g, -.625, -.2, 1.25, .61, .08, '#e4dcca'); rr(g, -.625, .12, 1.25, .29, [0, 0, .08, .08], '#cfc4ad'); rr(g, -.42, .1, .84, .1, .03, '#4b4741'); rr(g, .25, -.12, .26, .12, .02, '#24443f'); el(g, -.48, -.06, .045, .045, TOMATO); el(g, -.35, -.06, .045, .045, LEAF); },
  fan(g) { rr(g, -.05, .1, .1, .35, 0, '#7b8481'); rr(g, -.26, .43, .52, .12, .05, TEAL); el(g, 0, -.15, .4, .4, '#2f6d68'); el(g, 0, -.15, .345, .345, '#d5e6de'); },
  cooler(g) { rr(g, -.31, -1.02, .62, .82, [.13, .13, .05, .05], '#8fc3d2'); rr(g, -.31, -.78, .62, .55, .04, '#6cabc0'); g.globalAlpha = .5; rr(g, -.24, -.95, .1, .66, .05, '#fff'); g.globalAlpha = 1; rr(g, -.4, -.25, .8, 1.27, .06, '#fbf1dc'); rr(g, -.27, -.05, .54, .35, .04, '#4b4741'); el(g, -.12, .03, .05, .05, TOMATO); el(g, .12, .03, .05, .05, '#5f9fd0'); rr(g, -.32, .5, .64, .4, .03, '#eadfc6'); },
  microwave(g) { rr(g, -.625, -.39, 1.25, .74, .06, '#4f5a57'); rr(g, -.54, -.3, .76, .56, .05, '#24312e'); rr(g, .29, -.28, .26, .15, .02, '#173'); text(g, '0:30', .42, -.2, .1, '#c9f7b0'); for (let i = 0; i < 6; i++) el(g, .34 + i % 2 * .15, -.03 + (i >> 1) * .12, .04, .04, '#c5cdc8'); rr(g, -.5, .34, .15, .05, 0, INK); rr(g, .35, .34, .15, .05, 0, INK); },
  ext(g) { line(g, INK, .05, .05, -.36, .18, -.26, .18, 0); rr(g, -.17, -.26, .34, .75, [.13, .13, .04, .04], '#cf3a26'); rr(g, -.17, -.24, .09, .72, [.1, 0, 0, .04], '#e8614a'); rr(g, -.17, -.02, .34, .2, 0, PAPER); text(g, 'PCCC', 0, .085, .1, '#cf3a26', 900); rr(g, -.06, -.4, .12, .16, .02, INK); rr(g, -.16, -.46, .27, .07, .03, INK); },
  vacuum(g) { rr(g, -.475, -.1, .95, .2, [.1, .1, .05, .05], '#3a3732'); rr(g, -.4, -.14, .8, .1, .05, '#58544c'); el(g, 0, -.13, .09, .03, SUN); el(g, -.27, .1, .05, .04, INK); el(g, .27, .1, .05, .04, INK); },
  cake(g) { rr(g, -.42, .2, .84, .08, .03, '#a9b2ae'); rr(g, -.36, -.06, .72, .28, .04, '#fffaf0'); rr(g, -.36, .06, .72, .07, 0, '#8c3b2a'); g.beginPath(); g.moveTo(-.36, -.08); for (let i = 0; i < 6; i++) g.quadraticCurveTo(-.3 + i * .12, .05, -.24 + i * .12, -.04); g.lineTo(.36, -.1); g.lineTo(-.36, -.1); g.fillStyle = '#f0a868'; g.fill(); for (const x of [-.18, 0, .18]) { line(g, TEAL, .035, x, -.1, x, -.2); el(g, x, -.245, .025, .04, SUN); } },
  vase(g) { g.beginPath(); g.moveTo(-.11, -.475); g.lineTo(.11, -.475); g.quadraticCurveTo(.07, -.28, .2, -.1); g.quadraticCurveTo(.34, .15, .14, .475); g.lineTo(-.14, .475); g.quadraticCurveTo(-.34, .15, -.2, -.1); g.quadraticCurveTo(-.07, -.28, -.11, -.475); g.fillStyle = '#e9efe9'; g.fill(); g.save(); g.clip(); rr(g, -.3, -.06, .6, .05, 0, '#2f5d8a'); rr(g, -.3, .3, .6, .05, 0, '#2f5d8a'); for (const x of [-.17, 0, .17]) { el(g, x, .14, .05, .09, '#4a7fb0'); el(g, x, .14, .02, .04, '#e9efe9'); } g.globalAlpha = .12; rr(g, .08, -.5, .3, 1, 0, INK); g.restore(); },
  ball(g) { el(g, 0, 0, .52, .52, '#3f8a83'); g.save(); g.beginPath(); g.arc(0, 0, .52, 0, T); g.clip(); el(g, -.08, -.08, .47, .47, '#5aa59c'); g.strokeStyle = '#3f8a83'; g.lineWidth = .03; for (const r of [.14, .3]) { g.beginPath(); g.ellipse(0, 0, .55, r, .4, 0, T); g.stroke(); } g.restore(); },
  chair(g) { line(g, '#4b4741', .08, 0, .25, 0, .55); line(g, '#4b4741', .08, -.36, .6, 0, .52, .36, .6); for (const x of [-.38, 0, .38]) el(g, x, .64, .06, .06, INK); rr(g, -.42, .1, .84, .18, .07, '#c4882a'); rr(g, -.4, -.7, .22, .78, .09, SUN); rr(g, -.34, -.62, .06, .6, .03, '#f8cf74'); },
  phone(g) { poly(g, '#3a3732', -.26, .16, -.2, -.06, .24, -.06, .26, .16); rr(g, -.27, -.16, .2, .13, .05, '#2b2420'); rr(g, -.02, -.02, .22, .06, .01, '#a7c9a0'); for (let i = 0; i < 6; i++) rr(g, 0 + i % 3 * .075, .06 + (i / 3 | 0) * .045, .05, .03, .01, '#a9a292'); },
  dlamp(g) { rr(g, -.24, .37, .4, .06, .03, INK); line(g, INK, .045, -.05, .38, -.16, .02, .08, -.24); poly(g, TOMATO, -.02, -.36, .16, -.4, .28, -.12, -.02, -.06); el(g, .13, -.09, .13, .05, '#ffe9a8', -.15); },
  archive(g) { rr(g, -.4, -.2, .8, .53, .03, '#c8995f'); rr(g, -.43, -.33, .86, .18, .03, '#dcb07a'); rr(g, -.12, -.1, .24, .07, .03, '#7a5228'); rr(g, -.27, .04, .54, .2, .02, PAPER); text(g, 'CHỨNG TỪ', 0, .145, .1, INK, 800, .5); },
  bin(g) { poly(g, '#fffaf0', -.15, -.2, -.05, -.33, .08, -.27, .16, -.31, .18, -.18); poly(g, '#7b8481', -.24, -.2, .24, -.2, .18, .33, -.18, .33); for (const x of [-.12, 0, .12]) line(g, '#5f6966', .025, x, -.14, x * .8, .27); rr(g, -.25, -.23, .5, .07, .03, '#95a09c'); },
  coffee(g) { rr(g, -.41, -.48, .82, .3, .05, '#4b4741'); rr(g, -.41, -.48, .3, .96, .05, '#3a3732'); rr(g, -.41, .36, .82, .12, .03, '#4b4741'); rr(g, .05, -.18, .14, .1, 0, '#a9b2ae'); poly(g, '#cfe3d8', -.05, -.02, .3, -.02, .26, .34, -.01, .34); poly(g, '#4a2a1a', -.03, .12, .28, .12, .26, .34, -.01, .34); el(g, .28, -.34, .05, .05, TOMATO); rr(g, -.02, -.4, .2, .1, .02, '#a7e08a'); },
  glass(g) { g.globalAlpha = .5; rr(g, -.075, -1.85, .15, 3.7, 0, '#d3efe9'); g.globalAlpha = 1; rr(g, -.075, -1.85, .04, 3.7, 0, '#8fbab1'); rr(g, -.09, -.2, .18, .1, 0, PAPER); rr(g, -.09, -.02, .18, .05, 0, PAPER); rr(g, -.1, 1.78, .2, .07, 0, '#6d6a63'); },
  tube(g) { rr(g, -.95, -.1, 1.9, .12, .03, '#8b877d'); rr(g, -.88, -.01, 1.76, .1, .05, '#fffbe6'); },
  board(g) { rr(g, -1.1, -.65, 2.2, 1.3, .04, '#8b9591'); rr(g, -1.03, -.58, 2.06, 1.14, .02, '#fffdf6'); text(g, 'MỤC TIÊU', -.5, -.4, .18, TOMATO, 900, .95); line(g, TEAL, .035, -.85, .3, -.5, .1, -.25, .2, .1, -.25, .3, -.1); poly(g, TEAL, .24, -.18, .42, -.2, .33, -.03); for (const y of [-.4, -.2, 0]) line(g, '#7a8f9a', .03, .5, y, .9, y); text(g, 'ai vẽ mèo?', .55, .4, .14, '#7a6a55', 700, .85); rr(g, -.4, .56, .8, .06, .02, '#6d6a63'); },
  tv(g) { rr(g, -1.05, -.625, 2.1, 1.25, .04, INK); rr(g, -.98, -.555, 1.96, 1.06, .01, '#1f4a55'); text(g, 'DOANH THU', -.35, -.36, .17, PAPER, 900, 1); [.2, .35, .3, .5, .15].forEach((v, i) => rr(g, -.8 + i * .24, .4 - v, .16, v, 0, i === 4 ? TOMATO : SUN)); text(g, 'tại mèo', .56, .28, .16, '#f0a868', 700, .7); el(g, .56, -.12, .2, .2, '#74a566'); g.globalAlpha = .12; poly(g, '#fff', -.98, -.55, -.2, -.55, -.7, .5, -.98, .5); g.globalAlpha = 1; },
  copier(g) { rr(g, -.75, -.75, 1.5, .22, .05, '#6d6a63'); rr(g, -.75, -.55, 1.5, 1.25, .05, '#e4dcca'); rr(g, .2, -.5, .5, .22, .03, '#24443f'); rr(g, -.65, -.35, .7, .1, .02, INK); rr(g, -.6, -.32, .55, .04, 0, '#fffaf0'); for (const y of [-.12, .16, .44]) { rr(g, -.66, y, 1.32, .23, .02, '#cfc4ad'); rr(g, -.15, y + .08, .3, .05, .02, '#7a6a55'); } for (const x of [-.6, .6]) el(g, x, .7, .06, .05, INK); },
  server(g) { rr(g, -.575, -1.25, 1.15, 2.5, .04, '#1f2628'); rr(g, -.5, -1.17, 1, 2.34, .02, '#2f3a3d'); for (let i = 0; i < 10; i++) { rr(g, -.45, -1.1 + i * .225, .9, .18, .02, '#46555a'); for (let k = 0; k < 4; k++) el(g, -.36 + k * .1, -1.01 + i * .225, .025, .025, (i * 3 + k * 5) % 7 < 3 ? '#8be06a' : (i + k) % 5 ? '#55b8d0' : TOMATO); rr(g, .1, -1.04 + i * .225, .28, .05, .01, '#1f2628'); } },
  vend(g) { rr(g, -.725, -1.3, 1.45, 2.6, .07, '#b63f1f'); rr(g, -.62, -1.18, .9, 1.7, .03, '#23363a'); const c = [SUN, TEAL, TOMATO, '#74a566', '#8fc3d2']; for (let r = 0; r < 4; r++) { for (let i = 0; i < 4; i++) rr(g, -.55 + i * .21, -1.1 + r * .42, .14, .26, .03, c[(i + r * 2) % 5]); rr(g, -.6, -.83 + r * .42, .86, .04, 0, '#7f999c'); } rr(g, .36, -1.1, .28, .32, .02, '#a7e08a'); for (let i = 0; i < 6; i++) rr(g, .37 + i % 2 * .14, -.7 + (i >> 1) * .14, .1, .09, .02, PAPER); rr(g, -.55, .7, .75, .3, .03, '#23363a'); text(g, 'GIẢI KHÁT', -.1, 1.14, .14, PAPER, 900, 1); },
  can(g) { rr(g, -.12, -.19, .24, .38, .05, TEAL); rr(g, -.12, -.06, .24, .12, 0, SUN); rr(g, -.09, -.19, .18, .04, .01, '#d5dcd8'); },
  sprk(g) { rr(g, -.06, -.16, .12, .14, 0, '#8b877d'); rr(g, -.14, -.04, .28, .07, .02, TOMATO); poly(g, '#a9b2ae', -.2, .1, .2, .1, .1, .04, -.1, .04); el(g, 0, .13, .05, .03, TOMATO); },
  balloon(g) { el(g, 0, 0, .28, .31, TOMATO); el(g, -.1, -.11, .06, .09, '#f0a08a', .5); poly(g, '#a83420', -.05, .31, .05, .31, 0, .25); line(g, '#7a6a55', .02, 0, .31, .05, .5, -.03, .75); },
  cart(g) { rr(g, -.74, .3, 1.46, .1, .03, '#5f6966'); line(g, '#5f6966', .07, .66, .3, .72, -.58); rr(g, -.62, -.12, .6, .42, .03, '#c8995f'); rr(g, .02, -.02, .5, .32, .03, '#dcb07a'); rr(g, -.5, -.5, .5, .38, .03, '#dcb07a'); rr(g, -.29, -.5, .08, .38, 0, '#b98148'); for (const x of [-.55, .5]) { el(g, x, .5, .12, .12, INK); el(g, x, .5, .05, .05, '#a9b2ae'); } },
  bike(g) { rr(g, -.09, .3, .18, .66, .08, INK); poly(g, TOMATO, -.22, -.4, .22, -.4, .27, .28, .1, .5, -.1, .5, -.27, .28); rr(g, -.07, .02, .14, .3, .03, '#a83420'); line(g, INK, .06, -.37, -.44, .37, -.44); rr(g, -.19, -.62, .38, .28, .1, '#3a3732'); el(g, 0, -.48, .11, .1, '#fff3c2'); for (const x of [-.32, .32]) { line(g, INK, .035, x, -.44, x * 1.05, -.78); el(g, x * 1.06, -.84, .08, .08, '#9fb7b4'); } rr(g, -.16, .56, .32, .14, .02, PAPER); text(g, '59-M3', 0, .66, .09, INK, 800); },
  cone(g) { rr(g, -.26, .27, .52, .08, .02, '#c4532b'); poly(g, '#ec7a35', -.18, .28, .18, .28, .05, -.36, -.05, -.36); poly(g, PAPER, -.125, .08, .125, .08, .085, -.12, -.085, -.12); },
  tire(g) { el(g, 0, 0, .42, .42, INK); el(g, 0, 0, .25, .25, '#8b9591'); el(g, 0, 0, .08, .08, INK); for (let i = 0; i < 5; i++) el(g, Math.cos(i * 1.257) * .16, Math.sin(i * 1.257) * .16, .035, .035, INK); },
  dumb(g) { rr(g, -.2, -.05, .4, .1, 0, '#a9b2ae'); for (const s of [-1, 1]) { rr(g, s > 0 ? .16 : -.28, -.17, .12, .34, .03, INK); rr(g, s > 0 ? .27 : -.36, -.12, .09, .24, .03, '#4b4741'); } },
  tread(g) { rr(g, -1.04, .42, 1.9, .2, .07, '#3a3732'); rr(g, -1, .38, 1.7, .08, .03, '#6d6a63'); line(g, '#8b9591', .09, .74, .45, .9, -.5); rr(g, .52, -.66, .5, .3, .05, INK); rr(g, .58, -.61, .38, .18, .02, '#a7e08a'); line(g, '#8b9591', .06, .86, -.28, .4, -.24); for (const x of [-.95, .75]) el(g, x, .62, .06, .05, INK); },
  mirror(g) { rr(g, -.95, -1.05, 1.9, 2.1, .06, '#8d5a32'); rr(g, -.86, -.96, 1.72, 1.92, .03, '#bfe0dc'); g.globalAlpha = .6; poly(g, '#fff', -.7, .9, -.35, .9, .5, -.9, .15, -.9); poly(g, '#fff', 0, .9, .12, .9, .82, -.6, .76, -.8); g.globalAlpha = 1; },
  kara(g) { rr(g, -.4, -.62, .8, 1.2, .08, INK); rr(g, -.33, -.55, .66, 1.06, .05, '#3a3732'); el(g, 0, .2, .28, .28, '#6d6a63'); el(g, 0, .2, .18, .18, INK); el(g, 0, .2, .07, .07, SUN); el(g, 0, -.3, .15, .15, '#6d6a63'); el(g, 0, -.3, .08, .08, INK); for (let i = 0; i < 3; i++) el(g, -.2 + i * .2, -.5, .03, .03, [TOMATO, SUN, '#8be06a'][i]); for (const x of [-.28, .28]) el(g, x, .6, .07, .05, '#5f6966'); },
  dish(g) { line(g, '#6d6a63', .08, 0, .1, 0, .6); rr(g, -.35, .58, .7, .1, .03, '#5f6966'); el(g, -.05, -.12, .62, .44, '#d5dcd8', -.5); el(g, .02, -.16, .5, .32, '#b9c4bf', -.5); line(g, INK, .04, .02, -.16, .42, -.5); el(g, .44, -.52, .07, .07, TOMATO); },
  grill(g) { for (const x of [-.32, .32]) line(g, '#4b4741', .07, x * .6, .1, x * 1.2, .5); g.beginPath(); g.arc(0, -.12, .5, 0, Math.PI); g.fillStyle = TOMATO; g.fill(); rr(g, -.55, -.17, 1.1, .08, .03, INK); for (const x of [-.3, -.05, .2]) { rr(g, x, -.27, .22, .1, .05, '#8c3b2a'); } line(g, '#c9a26a', .03, -.4, -.22, .5, -.22); el(g, -.1, .1, .05, .05, SUN); },
  tank(g) { rr(g, -.9, .48, 1.8, .1, .02, '#5f6966'); for (const x of [-.7, .7]) rr(g, x - .06, .55, .12, .17, 0, '#5f6966'); rr(g, -.98, -.66, 1.96, 1.16, .4, '#c3ccce'); for (const x of [-.5, 0, .5]) rr(g, x - .03, -.66, .06, 1.16, 0, '#9aa6a9'); rr(g, -.2, -.74, .4, .12, .04, '#8b9591'); text(g, 'NƯỚC', 0, .02, .26, TEAL, 900, .9); },
  bulbs(g) { g.beginPath(); g.moveTo(-1.1, -.18); g.quadraticCurveTo(0, .2, 1.1, -.18); g.strokeStyle = INK; g.lineWidth = .03; g.stroke(); for (let i = 0; i < 7; i++) { const x = -.96 + i * .32, y = -.16 + .19 * (1 - x * x / 1.2); el(g, x, y + .1, .075, .095, [SUN, '#f0a868', '#a7e08a', '#8fc3d2'][i % 4]); } },
  neon(g) { rr(g, -1.15, -.47, 2.3, .94, .1, '#3b2a38'); rr(g, -1.08, -.4, 2.16, .8, .08, '#4d3448'); text(g, 'CÓ CHUYỆN', 0, .02, .34, '#ff9ec4', 900, 2); rr(g, -.8, .22, 1.6, .05, .02, '#8be0e0'); },
  robot(g) { rr(g, -.36, .1, .72, .56, .16, '#e4e8ea'); rr(g, -.4, .6, .8, .16, .07, '#8a4a6e'); rr(g, -.08, -.1, .16, .24, 0, '#b9c4bf'); rr(g, -.38, -.72, .76, .64, .2, '#f4f6f7'); rr(g, -.3, -.6, .6, .38, .1, '#23363a'); for (const x of [-.13, .13]) el(g, x, -.42, .06, .08, '#8be0e0'); line(g, '#b9c4bf', .04, 0, -.72, 0, -.78); el(g, .02, .32, .07, .07, '#ff9ec4'); },
  bean(g) { g.beginPath(); g.moveTo(-.68, .4); g.bezierCurveTo(-.85, -.1, -.35, -.5, .05, -.38); g.bezierCurveTo(.5, -.3, .82, .1, .66, .4); g.closePath(); g.fillStyle = '#5d8478'; g.fill(); line(g, '#4a6d62', .04, -.35, .3, -.1, -.05, .3, -.12); },
};
export function drawItem(g, k) { g.save(); g.scale(K, K); DRAW[k](g); g.restore(); }
// Moving parts drawn over the cached picture.
export function drawLive(g, b, t) {
  g.scale(K, K);
  if (b.item === 'fan') { g.save(); g.translate(0, -.15); g.rotate(b.on === true ? t * 26 : .4); for (let i = 0; i < 3; i++) { g.rotate(T / 3); el(g, .15, 0, .16, .08, '#5d9a92', .3); } el(g, 0, 0, .06, .06, INK); g.restore(); }
  if (b.item === 'microwave' && b.on === true) { g.globalAlpha = .55 + .35 * Math.sin(t * 30); rr(g, -.54, -.3, .76, .56, .05, '#ffb13b'); g.globalAlpha = 1; }
  if (b.item === 'kara' && b.on === true) { const k = 1 + Math.sin(t * 26) * .12; el(g, 0, .2, .2 * k, .2 * k, TOMATO); }
  if (b.item === 'bike' && b.on === true && Math.sin(t * 18) > 0) el(g, 0, -.48, .16, .15, '#fff');
  if (b.item === 'vacuum' && b.on === true) el(g, 0, -.13, .09, .03, Math.sin(t * 14) > 0 ? TOMATO : SUN);
}
export const SHARDS = { mug: [TOMATO, '#e8714c'], tea: ['#e9c08e', PAPER], plant: ['#c4683a', LEAF, '#5a3a25'], monitor: ['#3a3732', '#dfeee6', '#6fa596'], laptop: ['#7b8481', '#24443f'], trophy: [SUN, '#5a3523'], picture: ['#8d5a32', '#f6dca6'], clock: [INK, PAPER], lamp: [TEAL, '#ffe9a8'], cooler: ['#8fc3d2', PAPER], cake: ['#fffaf0', '#f0a868', '#8c3b2a'], vase: ['#e9efe9', '#4a7fb0'], fan: [TEAL, '#d5e6de'], microwave: ['#4f5a57', '#24312e'], papers: ['#fffaf0'], phone: [INK, '#a7c9a0'], dlamp: [TOMATO, '#ffe9a8'], archive: ['#c8995f', '#dcb07a'], coffee: ['#4b4741', '#cfe3d8'], glass: ['#d3efe9', '#a9d5cd', '#ffffff'], tube: ['#fffbe6', '#8b877d'], tv: [INK, '#1f4a55', '#55b8d0'], balloon: [TOMATO, '#f0a08a'], mirror: ['#bfe0dc', '#ffffff', '#8d5a32'], tank: ['#c3ccce', '#9aa6a9'], bulbs: [SUN, '#8fc3d2', '#a7e08a'], neon: ['#ff9ec4', '#8be0e0', '#4d3448'] };
export const LIQUID = { mug: '#5b3420', tea: '#c98f57', cooler: '#8fc3d2', cake: '#f6d9b4', coffee: '#4a2a1a', tank: '#8fc3d2' };

export function drawBox(g, used) { const c = used ? .45 : 1; g.save(); g.globalAlpha = c; poly(g, '#b98148', -.5, -.12, .5, -.12, .46, .35, -.46, .35); poly(g, '#a26d38', -.5, -.12, -.66, -.3, -.58, -.34, -.38, -.12); poly(g, '#a26d38', .5, -.12, .66, -.3, .58, -.34, .38, -.12); rr(g, -.07, -.12, .14, .47, 0, '#d8a869'); text(g, '+1', .27, .13, .24, '#6d4320', 900); g.restore(); }

const COAT = {
  muop: { a: '#b98a55', b: '#8a5f35', belly: '#f1dfbf', eye: '#5c8a3c', stripes: 1 },
  bot: { a: '#fbf6ea', b: '#e5dac3', belly: '#ffffff', eye: '#4a88b0', fat: 1.16 },
  than: { a: '#35302f', b: '#1f1b1b', belly: '#48413f', eye: '#f5c542' },
  cam: { a: '#ec9340', b: '#cf7125', belly: '#fff0d8', eye: '#4f7a4a', stripes: 1 },
  tam: { a: '#fbf3e2', b: '#e3d5ba', belly: '#ffffff', eye: '#8a6a2c', patch: 1 },
  khoi: { a: '#8b989d', b: '#6b787e', belly: '#c3ccce', eye: '#e0a030' },
};
export const HATS = {
  nonla: { n: 'Nón lá', p: 40 }, tiec: { n: 'Mũ sinh nhật', p: 40 }, kinh: { n: 'Kính cận', p: 60 }, mam: { n: 'Mầm cây', p: 60 },
  tainghe: { n: 'Tai nghe họp', p: 90 }, cavat: { n: 'Cà vạt', p: 90 }, giay: { n: 'Mũ báo cáo', p: 120 }, vuong: { n: 'Vương miện', p: 200 }, the: { n: 'Thẻ số 000', p: 0, secret: true },
};
function hat(g, h) {
  if (h === 'nonla') { poly(g, '#e8cf94', -.46, -.16, 0, -.55, .46, -.16); poly(g, '#d5b670', 0, -.55, .46, -.16, .12, -.16); line(g, '#c09c52', .02, -.3, -.29, .3, -.29); }
  if (h === 'tiec') { poly(g, TEAL, -.17, -.24, .02, -.66, .17, -.24); line(g, SUN, .05, -.1, -.38, .12, -.36); el(g, .02, -.66, .06, .06, TOMATO); }
  if (h === 'mam') { line(g, LEAF, .04, 0, -.26, .01, -.42); el(g, -.09, -.46, .1, .055, '#74a566', .4); el(g, .11, -.48, .1, .055, LEAF, -.4); }
  if (h === 'giay') { poly(g, '#fffaf0', -.36, -.2, 0, -.56, .36, -.2); poly(g, '#e2d6bb', -.4, -.2, .4, -.2, .32, -.32, -.32, -.32); line(g, '#a99c80', .015, -.2, -.26, .16, -.26); }
  if (h === 'vuong') { poly(g, SUN, -.24, -.22, -.27, -.5, -.12, -.36, 0, -.55, .12, -.36, .27, -.5, .24, -.22); el(g, 0, -.3, .04, .04, TOMATO); }
  if (h === 'kinh') { g.strokeStyle = INK; g.lineWidth = .035; for (const s of [-.08, .17]) { g.beginPath(); g.arc(s, -.01, .11, 0, T); g.stroke(); } }
  if (h === 'tainghe') { g.beginPath(); g.arc(0, -.02, .34, Math.PI * 1.05, Math.PI * 1.95); g.strokeStyle = INK; g.lineWidth = .06; g.stroke(); rr(g, -.4, -.12, .13, .24, .05, TOMATO); rr(g, .27, -.12, .13, .24, .05, TOMATO); line(g, INK, .025, .33, .1, .24, .18, .14, .17); }
}
function head(g, id, o) {
  const c = COAT[id], up = o.mood === 'fly' ? .03 : 0;
  for (const s of [-1, 1]) { poly(g, id === 'tam' && s > 0 ? '#35302f' : id === 'tam' ? '#e2893c' : c.a, s * .3, -.02, s * .27 + (up ? -.06 : 0), -.38 + up, s * .04, -.22); poly(g, '#d99a7c', s * .24, -.13, s * .235 + (up ? -.05 : 0), -.29 + up, s * .12, -.19); }
  el(g, 0, 0, .32, .265, c.a);
  if (c.patch) { g.save(); g.beginPath(); g.ellipse(0, 0, .32, .265, 0, 0, T); g.clip(); el(g, .22, -.16, .19, .2, '#35302f'); el(g, -.25, -.17, .19, .17, '#e2893c'); g.restore(); }
  if (c.stripes) for (const x of [-.08, .02, .12]) line(g, c.b, .035, x, -.235, x, -.14);
  el(g, .05, .1, .15, .1, c.belly);
  const lx = (o.lx || 0) * .025, ly = (o.ly || 0) * .02;
  for (const x of [-.08, .17]) {
    if (o.blink || o.mood === 'happy') { g.beginPath(); g.arc(x, .01, .055, Math.PI * 1.1, Math.PI * 1.9); g.strokeStyle = id === 'than' ? c.eye : INK; g.lineWidth = .03; g.lineCap = 'round'; g.stroke(); continue; }
    const big = o.mood === 'aim' ? 1.25 : 1; el(g, x, -.01, .066 * big, .075 * big, id === 'bot' || c.patch ? '#fff' : '#fdf6e0'); el(g, x, -.01, .058 * big, .068 * big, c.eye); el(g, x + lx, -.01 + ly, (o.mood === 'aim' ? .05 : .026) * big, .056 * big, '#17110f'); el(g, x + lx + .015, -.035 + ly, .014, .014, '#fff');
  }
  poly(g, '#b0604a', .025, .065, .075, .065, .05, .095); const w = id === 'than' ? '#8a807c' : '#6b5546';
  g.beginPath(); g.moveTo(.05, .095); g.quadraticCurveTo(.03, .14, -.01, .125); g.moveTo(.05, .095); g.quadraticCurveTo(.07, .14, .11, .125); g.strokeStyle = w; g.lineWidth = .018; g.stroke();
  if (o.mood === 'fly') el(g, .05, .145, .035, .04, '#7c2f22');
  g.globalAlpha = .6; for (const s of [-1, 1]) { line(g, w, .01, .05 + s * .15, .08, .05 + s * .36, .05); line(g, w, .01, .05 + s * .15, .11, .05 + s * .35, .13); } g.globalAlpha = 1;
  if (o.hat && o.hat !== 'cavat' && o.hat !== 'the') hat(g, o.hat);
}
function tie(g, x, y) { poly(g, TOMATO, x - .05, y, x + .05, y, x + .025, y + .06, x - .025, y + .06); poly(g, '#b63f1f', x - .025, y + .06, x + .025, y + .06, x + .06, y + .24, x, y + .31, x - .06, y + .24); }
function badge(g, x, y) { line(g, TEAL, .03, x - .1, y - .02, x, y + .12, x + .1, y - .02); rr(g, x - .11, y + .1, .22, .27, .03, PAPER); rr(g, x - .11, y + .1, .22, .07, .02, TEAL); text(g, '000', x, y + .28, .1, INK, 900); }
// pose: sit | aim | fly. Feet are at y = .42; o.sq is squash after landing.
// Cardboard box the cat hides in
export function drawHide(g) { rr(g, -.62, -.2, 1.24, .64, .03, '#c8995f'); poly(g, '#a26d38', -.62, -.2, -.86, -.42, -.74, -.48, -.44, -.2); poly(g, '#a26d38', .62, -.2, .86, -.42, .74, -.48, .44, -.2); rr(g, -.08, -.2, .16, .64, 0, '#d8a869'); text(g, 'KHÔNG CÓ MÈO', 0, .16, .15, '#6d4320', 900, 1.1); }
export function drawCat(g, id, pose, t, o = {}) {
  const c = COAT[id], fat = c.fat || 1; g.save(); g.scale(o.face < 0 ? -1 : 1, 1); const leg = (...p) => line(g, c.a, .13, ...p), far = (...p) => line(g, c.b, .13, ...p);
  if (pose === 'fly') {
    g.rotate(Math.max(-1.1, Math.min(1.1, Math.atan2(o.vy || 0, Math.abs(o.vx || 0) + 3) * .85))); const k = Math.sin(t * 20) * .02;
    g.beginPath(); g.moveTo(-.34, -.02); g.bezierCurveTo(-.55, -.02, -.62, -.22 + k, -.82, -.16 + k * 3); g.strokeStyle = c.b; g.lineWidth = .1; g.lineCap = 'round'; g.stroke();
    far(-.28, .06, -.5, .2, -.62, .17); far(.2, .06, .42, .2, .56, .13); el(g, -.03, 0, .43, .215 * fat, c.a); el(g, 0, .09, .32, .11 * fat, c.belly);
    if (c.stripes) for (const x of [-.25, -.12, .01]) line(g, c.b, .045, x, -.19, x + .02, -.06); if (c.patch) { el(g, -.2, -.08, .14, .1, '#e2893c'); el(g, .06, -.12, .12, .07, '#35302f'); }
    leg(-.3, .08, -.46, .26, -.58, .27); leg(.22, .09, .4, .26, .54, .23); g.translate(.36, -.13); if (o.hat === 'cavat') tie(g, -.1, .2); if (o.hat === 'the') badge(g, -.1, .2); g.rotate(-.1); head(g, id, { ...o, mood: 'fly' });
  } else {
    const sq = 1 - (o.sq || 0), low = pose === 'aim'; g.translate(0, .42); g.scale(1 + (o.sq || 0) * .8, sq * (low ? .84 : 1 + Math.sin(t * 2.4) * .012)); g.translate(0, -.42);
    const s = Math.sin(t * (low ? 9 : 1.7)) * .12; g.beginPath(); g.moveTo(-.22, .34); g.bezierCurveTo(-.6, .4, -.62 + s, .02, -.46 + s, -.14); g.strokeStyle = c.b; g.lineWidth = .11; g.lineCap = 'round'; g.stroke();
    g.beginPath(); g.moveTo(-.36 * fat, .42); g.bezierCurveTo(-.46 * fat, .1, -.2, -.2, .06, -.2); g.bezierCurveTo(.26, -.14, .27 * fat, .14, .25 * fat, .42); g.closePath(); g.fillStyle = c.a; g.fill();
    if (c.stripes) for (const [x, y] of [[-.3, .12], [-.23, .0], [-.13, -.1]]) line(g, c.b, .045, x, y, x + .12, y + .06); if (c.patch) { el(g, -.2, .14, .13, .15, '#e2893c'); el(g, -.02, -.06, .1, .08, '#35302f'); }
    el(g, .14, .13, .1, .17, c.belly); far(.1, .2, .1, .37); leg(.21, .2, .21, .37); el(g, -.2, .36, .16, .075, c.b); el(g, -.18, .37, .15, .06, c.a); if (o.hat === 'cavat') tie(g, .13, -.03); if (o.hat === 'the') badge(g, .13, -.03);
    g.translate(.1, -.24); head(g, id, { ...o, mood: o.mood || (low ? 'aim' : 'sit') });
  }
  g.restore();
}

export function drawRoom(g, th, st, boxes, seed = 0) {
  const c = THEMES[th]; rr(g, 0, 0, 10, 13, 0, c.wall); rr(g, 0, 10.2, 10, 2.8, 0, c.low); rr(g, 0, 10.1, 10, .12, 0, c.line); g.globalAlpha = .35;
  if (th === 1) for (let y = 10.5; y < 13; y += .5) { line(g, c.line, .02, 0, y, 10, y); } if (th !== 2) for (let x = .5; x < 10; x += th === 1 ? .5 : 1.25) line(g, c.line, .03, x, 10.25, x, 13); g.globalAlpha = 1;
  // window with a warm evening, mirrored between rooms
  const wx = seed % 2 ? 5.9 : 1; rr(g, wx, 1.1, 3.1, 2.7, .08, c.edge); g.save(); rr(g, wx + .13, 1.23, 2.84, 2.44, 0, '#f7d79a'); g.clip(); el(g, wx + 2.1, 2.55, .42, .42, '#fff0c4'); [[.1, 1.1, .6], [.6, .7, .7], [1.2, 1.3, .55], [1.7, .55, .7], [2.3, .95, .8]].forEach(([x, h, w], i) => { rr(g, wx + x, 3.7 - h, w, h, 0, i % 2 ? '#d9a866' : '#cf9a5c'); for (let y = 3.8 - h; y < 3.6; y += .22) for (let q = .12; q < w - .1; q += .2) rr(g, wx + x + q, y, .08, .1, 0, '#f7d79a'); }); g.restore(); rr(g, wx + 1.5, 1.2, .1, 2.5, 0, c.edge); rr(g, wx - .12, 3.75, 3.34, .16, .03, c.edge);
  g.globalAlpha = .16; poly(g, '#fff6d8', wx + .3, 4.3, wx + 3, 4.3, wx + 4.4, 10.1, wx + 1.7, 10.1); g.globalAlpha = 1;
  const nx = seed % 2 ? 1.7 : 6.6; if (th === 0) { rr(g, nx, 8.4, 1.5, 1.15, .03, PAPER); text(g, 'DEADLINE', nx + .75, 8.62, .2, TOMATO, 900); for (let i = 0; i < 15; i++) rr(g, nx + .2 + i % 5 * .24, 8.82 + (i / 5 | 0) * .22, .15, .13, .02, i === 11 ? TOMATO : '#dccfb2'); }
  if (th === 1) { rr(g, nx, 8.5, 1.5, 1, .03, PAPER); text(g, 'AI ĂN SỮA CHUA', nx + .75, 8.75, .15, INK, 900, 1.35); text(g, 'CỦA TÔI?', nx + .75, 8.97, .19, TOMATO, 900); text(g, 'Tôi biết anh là ai', nx + .75, 9.25, .11, '#7a6a55', 600, 1.35); }
  if (th === 2) { rr(g, nx, 8.4, 1.7, 1.1, .03, PAPER); text(g, 'MÁY IN KHÔNG HỎNG.', nx + .85, 8.72, .13, INK, 900, 1.5); text(g, 'NÓ ĐANG SUY NGHĨ.', nx + .85, 9, .13, TEAL, 900, 1.5); }
  if (th === 3) for (const x of [.4, 8.1]) { rr(g, x, 10.6, 1.5, 1.9, .03, c.line); rr(g, x + .1, 10.7, 1.3, 1.7, .03, c.low); }
  rr(g, 0, 12.82, 10, .18, 0, c.edge);
  rr(g, 0, 0, 10, .4, 0, '#efe9da'); for (let i = 0; i < 10; i += 1.25) line(g, '#c9c2b0', .03, i, 0, i, .4); line(g, '#a9a292', .05, 0, .4, 10, .4); rr(g, 4.3, .08, 1.4, .22, .03, '#fff3c9');
  statics(g, st, c, 13);
}
export function statics(g, st, c, H) {
  for (const s of st) {
    const l = s.x - s.hw, w = s.hw * 2, top = s.y - s.hh;
    if (s.kind === 'desk') { g.globalAlpha = .13; rr(g, l + .1, top + .22, w, H - top - .3, 0, INK); g.globalAlpha = 1; rr(g, l + .15, top + .2, .18, H - top - .2, 0, c.leg); rr(g, l + w - .33, top + .2, .18, H - top - .2, 0, c.leg); if (w > 3.2) { rr(g, l + w - 1.5, top + .22, 1.15, 1.25, .03, c.edge); for (const y of [.32, .92]) { rr(g, l + w - 1.42, top + y, .99, .5, .03, c.top); rr(g, l + w - 1.05, top + y + .2, .25, .07, .03, c.leg); } } rr(g, l, top, w, .22, .05, c.top); rr(g, l, top + .15, w, .07, .03, c.edge); }
    if (s.kind === 'cab') { rr(g, l, top, w, H - top, .04, c.edge); const n = Math.max(1, Math.round(w / 1.2)), d = (w - .1) / n; for (let i = 0; i < n; i++) { rr(g, l + .1 + i * d, top + .34, d - .1, H - top - .6, .04, c.leg); rr(g, l + .16 + i * d, top + .4, d - .22, H - top - .72, .03, c.edge); rr(g, l + d * i + d - .25, top + .75, .07, .3, .03, SUN); } rr(g, l - .06, top, w + .12, .22, .04, c.top); }
    if (s.kind === 'duct') { for (const x of [l + .4, l + w - .4]) rr(g, x - .03, .4, .06, top - .4, 0, '#8b877d'); rr(g, l, top, w, .5, .08, '#a9b2ae'); rr(g, l, top + .32, w, .18, .06, '#8b9591'); for (let x = l + .8; x < l + w - .2; x += 1) rr(g, x, top - .03, .1, .56, .02, '#929c98'); }
    if (s.kind === 'sofa') { const f = H - top; rr(g, l, top - .75, w, .95, .2, '#3f6a5e'); rr(g, l - .12, top - .35, .5, f + .2, .16, '#345a50'); rr(g, l + w - .38, top - .35, .5, f + .2, .16, '#345a50'); rr(g, l + .3, top, w - .6, f - .2, .1, '#4f8072'); rr(g, l + w / 2 - .02, top + .05, .04, f - .4, 0, '#3f6a5e'); rr(g, l + .5, top - .62, .7, .6, .1, SUN); }
    if (s.kind === 'shelf') { g.globalAlpha = .13; rr(g, l + .12, top + .2, w - .05, .3, 0, INK); g.globalAlpha = 1; for (const x of [l + .35, l + w - .35]) poly(g, c.leg, x - .06, top + .2, x + .06, top + .2, x + .06, top + .55, x - .02, top + .55); rr(g, l, top, w, .2, .04, c.top); rr(g, l, top + .13, w, .07, .03, c.edge); }
  }
}
export function drawSprite(k, S, flat) {
  const T = ITEMS[k], pad = .25, c = document.createElement('canvas'); c.width = Math.ceil((T.w + pad * 2) * S); c.height = Math.ceil((T.h + pad * 2) * S);
  const g = c.getContext('2d'); g.scale(S, S); g.translate(T.w / 2 + pad, T.h / 2 + pad); drawItem(g, k);
  if (flat) { g.globalCompositeOperation = 'source-in'; g.fillStyle = INK; g.fillRect(-9, -9, 18, 18); } c.uw = T.w + pad * 2; c.uh = T.h + pad * 2; return c;
}
