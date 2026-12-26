// Backdrop of the wide office floors: ceiling, windows, carpets, cubicles and what people stick on walls.
import { tr } from './lang.js';
import { INK, PAPER, SUN, TOMATO, LEAF, TEAL, rr, el, poly, line, text, statics } from './art.js';

const Z = {
  recept: { wall: '#e6dcc4', low: '#d3c5a5', floor: '#a9a08d', alt: '#b5ac99' }, open: { wall: '#d5dcc8', low: '#c0caae', floor: '#5f7571', alt: '#687f7a' }, meet: { wall: '#c2d2cc', low: '#a8bdb5', floor: '#6d6a63', alt: '#76736b' },
  pantry: { wall: '#f3dca4', low: '#eac982', floor: '#8aa898', alt: '#9ab6a7' }, lounge: { wall: '#cbd8b4', low: '#b4c597', floor: '#b98555', alt: '#c39060' }, hr: { wall: '#ecd0b2', low: '#dcb890', floor: '#7d6f64', alt: '#87796d' },
  print: { wall: '#d7d3c6', low: '#c2bdac', floor: '#66756f', alt: '#6f7e78' }, server: { wall: '#3d5a63', low: '#314a52', floor: '#28393f', alt: '#2e4147' }, it: { wall: '#bdd0cf', low: '#a2bab8', floor: '#5c6b65', alt: '#64746e' },
  sec: { wall: '#e4d3b6', low: '#b98a5c', floor: '#7a4035', alt: '#84483c' }, big: { wall: '#d3c3a8', low: '#9d6d44', floor: '#7a4035', alt: '#84483c' }, park: { wall: '#a9a79d', low: '#8f8d84', floor: '#6b6a64', alt: '#75746d' }, bay: { wall: '#b7b2a2', low: '#e0b548', floor: '#6b6a64', alt: '#75746d' }, wash: { wall: '#a8c0c0', low: '#86a5a6', floor: '#5f7175', alt: '#697b7f' },
  gym: { wall: '#d9c3a5', low: '#4b5c60', floor: '#2f3a3d', alt: '#374447' }, yoga: { wall: '#dfe2c6', low: '#c3caa2', floor: '#c39060', alt: '#cc9c6e' }, spa: { wall: '#e7cdb8', low: '#cfa98e', floor: '#8d6f5c', alt: '#977a67' },
  roof: { wall: '#0000', low: '#0000', floor: '#8b7f70', alt: '#94897a' }, rlob: { wall: '#d9bfcd', low: '#b88fa5', floor: '#5a4553', alt: '#64505e' }, ropen: { wall: '#e6d5da', low: '#cbb0ba', floor: '#6b5a66', alt: '#746471' }, rlab: { wall: '#4d3f55', low: '#3f3346', floor: '#2f2735', alt: '#372e3e' },
  boss: { wall: '#cda06c', low: '#7d4c2e', floor: '#35594f', alt: '#3c6359' },
};
function win(g, x, w, y = 1.7, h = 4.1) {
  rr(g, x - .12, y - .12, w + .24, h + .24, .05, '#6d6a63'); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const f = g.createLinearGradient(0, y, 0, y + h); f.addColorStop(0, '#2f5d78'); f.addColorStop(.6, '#d99a6a'); f.addColorStop(1, '#f7d79a'); g.fillStyle = f; g.fillRect(x, y, w, h);
  for (let i = 0; i * .8 < w + 1; i++) { const n = Math.abs(Math.sin((x + i) * 47.3)) , bh = .8 + n * 2.1, bx = x + i * .8 - .2; rr(g, bx, y + h - bh, .74, bh, 0, i % 2 ? '#41606b' : '#54717a'); for (let a = 0; a < 3; a++) for (let b = 0; b < bh / .3 - 1; b++) if ((a * 7 + b * 5 + i * 3) % 4 < 2) rr(g, bx + .1 + a * .2, y + h - bh + .15 + b * .3, .1, .14, 0, '#f8d98f'); }
  g.restore(); for (let i = 1; i * 1.7 < w; i++) rr(g, x + i * 1.7 - .04, y, .08, h, 0, '#6d6a63'); for (let i = 0; i < 5; i++) rr(g, x, y + i * .16, w, .1, 0, '#efe6d2'); rr(g, x - .2, y + h + .1, w + .4, .13, .03, '#8b877d');
}
function note(g, x, y, c, r = .06) { g.save(); g.translate(x, y); g.rotate(r); rr(g, -.17, -.17, .34, .34, .01, c); line(g, '#0003', .02, -.1, -.05, .1, -.05); line(g, '#0003', .02, -.1, .04, .06, .04); g.restore(); }
let plain = false; // offices people built: their own things hang where our signs would be
function sign(g, x, y, w, h, bg, ...rows) { if (plain) return; rr(g, x, y, w, h, .04, bg); const s = h / (rows.length + .35); rows.forEach(([t, c, z = .7], i) => text(g, t, x + w / 2, y + s * (i + .7), s * z, c, 900, w - .2)); }
function cubicle(g, x, w) { rr(g, x, 7.05, w, 3.8, .06, '#8fa79a'); rr(g, x + .1, 7.15, w - .2, 1.55, .03, '#a4baad'); rr(g, x, 7.05, w, .12, .04, '#6d877a'); note(g, x + .5, 7.6, SUN, -.1); note(g, x + .95, 7.7, '#f0a868'); rr(g, x + w - 1.2, 7.35, .8, .6, .02, PAPER); el(g, x + w - .8, 7.6, .13, .13, '#ec9340'); poly(g, '#ec9340', x + w - .92, 7.55, x + w - .9, 7.4, x + w - .82, 7.5); poly(g, '#ec9340', x + w - .68, 7.55, x + w - .7, 7.4, x + w - .78, 7.5); }
function dial(g, x, y, t) { rr(g, x, y, .62, .42, .05, '#fffaf0'); rr(g, x + .07, y + .07, .48, .2, .02, '#cfe3d8'); text(g, t, x + .31, y + .18, .17, INK, 900); el(g, x + .2, y + .34, .035, .035, TOMATO); el(g, x + .42, y + .34, .035, .035, '#4a88b0'); }
function cam(g, x) { rr(g, x - .05, .5, .1, .2, 0, INK); g.beginPath(); g.arc(x, .7, .2, 0, Math.PI); g.fillStyle = '#efe6d2'; g.fill(); el(g, x, .78, .07, .07, INK); }

const DECOR = {
  recept(g, x) { rr(g, x + 3, 2.1, 4.2, 1.75, .06, TEAL); text(g, 'VÔ SỰ', x + 5.1, 2.72, .85, SUN, 900, 3.9); text(g, 'CÔNG TY CỔ PHẦN', x + 5.1, 3.4, .27, PAPER, 800, 3.9); sign(g, x + 3.3, 4.5, 3.6, 1.2, PAPER, ['SỐ NGÀY KHÔNG SỰ CỐ', INK, .55], ['0', TOMATO, 1.1]); cam(g, x + 7.2); },
  open(g, x) { win(g, x + .8, 3.6); win(g, x + 9.6, 3.6); cubicle(g, x + .7, 5.2); cubicle(g, x + 6.7, 5); sign(g, x + 4.9, 3.6, 2, .9, PAPER, ['HÔM NAY LÀ', INK], ['DEADLINE', TOMATO, .8]); dial(g, x + 12.6, 6.6, '18°'); rr(g, x + 5.9, .5, 1.2, .42, .04, '#2f7a4c'); text(g, 'LỐI RA', x + 6.5, .72, .26, PAPER, 900); },
  meet(g, x) { win(g, x + 7.6, 1.9, 1.7, 3.2); sign(g, x + .7, 5.8, 3.2, 1, PAPER, ['HỌP XONG NHỚ', INK, .6], ['HẸN HỌP TIẾP', TOMATO, .7]); dial(g, x + 4.4, 6.1, '27°'); },
  pantry(g, x) { g.globalAlpha = .4; for (let i = 0; i < 24; i++) line(g, '#d3a24c', .02, x + i * .5, 6.2, x + i * .5, 10.8); for (let i = 0; i < 9; i++) line(g, '#d3a24c', .02, x, 6.4 + i * .5, x + 12, 6.4 + i * .5); g.globalAlpha = 1; for (let i = 0; i < 4; i++) { rr(g, x + 3 + i * 1.35, 1.2, 1.28, 1.9, .04, '#5d8478'); rr(g, x + 3.1 + i * 1.35, 1.3, 1.08, 1.7, .03, '#6f988b'); el(g, x + 4.05 + i * 1.35, 2.7, .05, .05, SUN); } sign(g, x + .3, 4.2, 2.3, 1.4, PAPER, ['AI ĂN SỮA CHUA', INK, .5], ['CỦA TÔI?', TOMATO, .8], ['Tôi biết anh là ai', '#7a6a55', .42]); sign(g, x + 9, 6.6, 2.3, .8, TOMATO, ['KHÔNG HÂM CÁ', PAPER, .42]); },
  lounge(g, x) { win(g, x + .9, 4.4, 1.7, 3.2); sign(g, x + 6, 5.6, 2.3, 1.1, LEAF, ['NGHỈ NGƠI', PAPER, .6], ['CÓ KIỂM SOÁT', SUN, .5]); },
  hr(g, x) { win(g, x + 1.4, 3.6, 1.7, 2.9); cubicle(g, x + .8, 5.6); sign(g, x + 6.2, 5.4, 1.8, 1.9, PAPER, ['LẮNG NGHE', INK, .48], ['THẤU HIỂU', INK, .48], ['TRỪ LƯƠNG', TOMATO, .52]); dial(g, x + 7.3, 4.4, '27°'); cam(g, x + .8); },
  print(g, x) { sign(g, x + 5.2, 2, 4, 1.5, PAPER, ['MÁY IN KHÔNG HỎNG.', INK, .42], ['NÓ ĐANG SUY NGHĨ.', TEAL, .45]); for (const i of [0, 1, 2]) { rr(g, x + 9.75 + i * .35, 8.3 - i % 2 * .2, .2, .5 + i % 2 * .2, .03, '#f6e6c0'); el(g, x + 9.85 + i * .35, 8.18 - i % 2 * .2, .06, .12, SUN); } rr(g, x + 9.6, 8.8, 1.2, .12, 0, '#8d5a32'); note(g, x + 1.6, 7.2, SUN); note(g, x + 2.1, 7.4, '#b9cfc4', -.1); },
  server(g, x) { for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + 1 + i * 1.7, .5); g.bezierCurveTo(x + 1.6 + i * 1.7, 3, x + .4 + i * 1.7, 5, x + 1.7 + i * 1.7, 8); g.strokeStyle = ['#d9512c', '#4a88b0', '#f2b33d', '#74a566'][i]; g.lineWidth = .07; g.stroke(); } sign(g, x + 3.2, 5.2, 2.6, 1.3, SUN, ['CẤM MÈO', INK, .75], ['(cả ăn vụng)', INK, .42]); dial(g, x + 6.8, 6.2, '18°'); cam(g, x + 8.3); },
  it(g, x) { cubicle(g, x + .7, 5.4); cubicle(g, x + 6.9, 4.8); sign(g, x + 9.8, 3.5, 1.9, 1.5, INK, ['TẮT ĐI', '#a7e08a', .55], ['BẬT LẠI', '#a7e08a', .55], ['CHƯA?', SUN, .5]); },
  sec(g, x) { win(g, x + 3.2, 4.4, 1.7, 3); sign(g, x + .5, 5.4, 2, 1.1, PAPER, ['SẾP ĐANG BẬN', INK, .5], ['(ngủ trưa)', '#7a6a55', .45]); panels(g, x, 9); cam(g, x + 8); },
  big(g, x) { panels(g, x, 11); sign(g, x + 3.5, 5.6, 4, 1.1, TEAL, ['TẦM NHÌN 2050', SUN, .62], ['chưa nhìn thấy gì', PAPER, .45]); },
  boss(g, x) { panels(g, x, 12); win(g, x + 8.6, 3, 1.7, 2.8); rr(g, x + 10.2, 9.1, 1.5, 1.7, .06, '#4b4741'); rr(g, x + 10.32, 9.22, 1.26, 1.46, .04, '#5f5a52'); el(g, x + 10.95, 9.95, .28, .28, '#a9b2ae'); el(g, x + 10.95, 9.95, .2, .2, '#4b4741'); line(g, SUN, .05, x + 10.95, 9.95, x + 10.95, 9.8); rr(g, x + 11.35, 9.75, .08, .4, .03, SUN); dial(g, x + 7.6, 6.6, '25°'); },
  park(g, x) { for (const k of [2, 9.2]) { rr(g, x + k, .4, .8, 10.4, 0, '#bdbab0'); rr(g, x + k, 7.6, .8, 1.3, 0, SUN); for (let i = 0; i < 3; i++) poly(g, INK, x + k, 7.9 + i * .4, x + k + .8, 7.65 + i * .4, x + k + .8, 7.8 + i * .4, x + k, 8.05 + i * .4); text(g, k < 3 ? 'B1' : 'B2', x + k + .4, 6.9, .5, TEAL, 900); } sign(g, x + 4.4, 2, 3.8, 1.5, TEAL, ['HẦM XE', PAPER, .75], ['MẤT VÉ: 50K', SUN, .5]); for (let i = 0; i < 9; i++) line(g, '#d8d5ca', .05, x + 3.4 + i * 1.2, 10.5, x + 3.2 + i * 1.2, 10.95); cam(g, x + 12); },
  bay(g, x) { rr(g, x + .8, 1.4, 4, 3.4, .05, '#8b877d'); for (let i = 0; i < 9; i++) rr(g, x + .9, 1.5 + i * .37, 3.8, .3, 0, i % 2 ? '#9d998e' : '#a9a59a'); sign(g, x + 5.4, 3.6, 2.9, 1.2, SUN, ['GIAO HÀNG', INK, .65], ['TRÀ SỮA BẤM 2', INK, .5]); },
  wash(g, x) { for (let i = 0; i < 18; i++) line(g, '#ffffff33', .03, x + i * .5, 6.4, x + i * .5, 10.8); sign(g, x + 1.2, 3, 2.9, 1.1, PAPER, ['RỬA XE', TEAL, .7], ['mèo tự tắm', '#7a6a55', .45]); g.beginPath(); g.arc(x + 7, 7.6, .5, 0, 7); g.strokeStyle = TEAL; g.lineWidth = .16; g.stroke(); },
  gym(g, x) { win(g, x + .8, 2.6, 1.7, 3); sign(g, x + 7.8, 6.2, 3.4, 1.1, TOMATO, ['KHÔNG ĐAU', PAPER, .6], ['KHÔNG ĐI LÀM', SUN, .6]); rr(g, x + 3, 7.3, 10.6, .12, 0, SUN); },
  yoga(g, x) { win(g, x + 1, 4.4, 1.7, 2.8); el(g, x + 7.4, 7.9, .9, .9, '#c9a26a'); el(g, x + 7.4, 7.9, .62, .62, '#dfe2c6'); sign(g, x + .8, 6.4, 2.8, .8, LEAF, ['HÍT VÀO, ĐỪNG HÉT RA', PAPER, .5]); },
  spa(g, x) { for (let i = 0; i < 7; i++) rr(g, x + .3 + i * 1.25, 7.6, 1.1, 3.1, .03, '#0000001a'); sign(g, x + 5.6, 1.6, 2.4, 1.3, PAPER, ['XÔNG HƠI', TOMATO, .6], ['45°', TOMATO, .8]); dial(g, x + .7, 4.4, '45°'); },
  roof(g, x) { for (let i = 0; i < 26; i++) { rr(g, x + .2 + i * 1.25, 8.6, .12, 2.2, 0, '#6d6a63'); } rr(g, x, 8.5, 32, .16, 0, '#8b877d'); rr(g, x, 9.9, 32, .8, 0, '#a59a8a'); sign(g, x + 14.2, 6.3, 3.6, 1.3, TOMATO, ['TIỆC TẤT NIÊN', SUN, .7], ['ai say tự chịu', PAPER, .45]); },
  rlob(g, x) { sign(g, x + 2.6, 5, 4, .9, '#8a4a6e', ['VÔ SỰ LÀM GÌ, TA LÀM NẤY', PAPER, .5]); cam(g, x + 7.8); },
  ropen(g, x) { win(g, x + 5.4, 3.2, 1.9, 2.4); cubicle(g, x + .6, 5.2); cubicle(g, x + 7.9, 4.8); sign(g, x + 5.9, 6.4, 1.8, 1, PAPER, ['CHÉP', TOMATO, .8], ['CHO KHÉO', INK, .55]); },
  rlab(g, x) { for (let i = 0; i < 4; i++) line(g, ['#ff9ec4', '#8be0e0', '#ff9ec4', SUN][i], .06, x + 1 + i * 1.6, .5, x + 1.3 + i * 1.6, 8); sign(g, x + 3, 6.7, 3.4, .8, SUN, ['MẬT. ĐỪNG ĐỌC.', INK, .6]); dial(g, x + 8.8, 6, '18°'); cam(g, x + 7.4); },
};
function sky(g, W, H) { const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#1f3a52'); f.addColorStop(.55, '#8a6a7a'); f.addColorStop(1, '#f0b078'); g.fillStyle = f; g.fillRect(0, 0, W, H); el(g, W - 4, 2, .9, .9, '#fff0c4'); for (let i = 0; i < 40; i++) el(g, Math.abs(Math.sin(i * 91.7)) * W, Math.abs(Math.sin(i * 37.3)) * 4, .03, .03, '#fff'); for (let i = 0; i < W; i += 1.7) { const n = Math.abs(Math.sin(i * 12.3)), h = 2.2 + n * 3.6; rr(g, i, H - h - 1, 1.6, h + 1, 0, i % 3.4 ? '#2f4a5c' : '#3a566a'); for (let a = 0; a < 4; a++) for (let b = 0; b < h / .5; b++) if ((a * 5 + b * 3 + Math.round(i)) % 4 < 2) rr(g, i + .15 + a * .35, H - h - .8 + b * .5, .16, .22, 0, '#f8d98f'); } }
function panels(g, x, w) { for (let i = .3; i < w - 1; i += 1.55) { rr(g, x + i, 7.7, 1.25, 2.8, .04, '#0000001c'); rr(g, x + i + .08, 7.78, 1.09, 2.64, .03, '#ffffff14'); } }

export function drawOffice(g, lv, st) {
  const { W, H } = lv; plain = lv.sign !== undefined; if (lv.sky) sky(g, W, H);
  for (const [k, x, w] of lv.zones) {
    const c = Z[k]; rr(g, x, 0, w + .02, H, 0, c.wall); rr(g, x, 7.4, w + .02, H - 7.4, 0, c.low); line(g, '#0002', .05, x, 7.4, x + w, 7.4); if (!(plain && k === 'recept')) DECOR[k](g, x);
    rr(g, x, H - .32, w + .02, .32, 0, c.floor); for (let i = 0; i < w; i += 2) rr(g, x + i, H - .32, 1, .32, 0, c.alt); rr(g, x, H - .44, w + .02, .12, 0, '#00000030'); for (let i = 1.2; i < w; i += 5) { rr(g, x + i, 9.9, .3, .22, .03, '#fffaf0'); el(g, x + i + .1, 10.01, .025, .035, INK); el(g, x + i + .2, 10.01, .025, .035, INK); }
    if (x) { rr(g, x - .13, 0, .26, H - 4.44, 0, '#8b877d'); rr(g, x - .13, H - 4.56, .26, .12, 0, '#6d6a63'); }
  }
  if (plain) { rr(g, .7, 1.2, 4.6, 1.5, .06, TEAL); text(g, lv.sign || tr('VÔ SỰ'), 3, 1.98, .8, SUN, 900, 4.2, true); }
  if (!lv.sky) {
  rr(g, 0, 0, W, .45, 0, '#efe9da'); for (let i = 0; i < W; i += 1.2) line(g, '#c9c2b0', .03, i, 0, i, .45); line(g, '#a9a292', .06, 0, .45, W, .45);
  for (let i = 2.6; i < W; i += 6) { rr(g, i, .08, 1, .26, .03, '#c9c2b0'); for (let k = 0; k < 4; k++) line(g, '#8b877d', .03, i + .12, .13 + k * .055, i + .88, .13 + k * .055); }
  }
  statics(g, st, { top: '#d9b184', edge: '#a8774a', leg: '#5d5a53' }, H);
}
