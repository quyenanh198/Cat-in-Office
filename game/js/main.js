import { DT } from './physics.js';
import { Sim, VMAX, SPARE } from './sim.js';
import { ITEMS, CATS } from './items.js';
import { LEVELS, FLOORS } from './levels.js';
import { OFFICES } from './offices.js';
import { FACTIONS, NOTES, SAFE, CONTRACT } from './secrets.js';
import { STARS, OSTARS, BANK } from './targets.js';
import { make } from './gen.js';
import { View } from './view.js';
import { HATS, drawCat } from './art.js';
import * as P from './save.js';
import { sound, play } from './audio.js';
import * as A from './account.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids.filter(k => k != null)); return e; };
const icon = (n, cls = '') => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#i-' + n); s.append(u); if (cls) s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true'); return s; };
const starRow = n => { const d = el('span', { className: 'st' }, ...[1, 2, 3].map(i => icon('star', i <= n ? 'on' : ''))); d.setAttribute('aria-label', n + ' trên 3 sao'); return d; };
const dong = k => (k * 1000).toLocaleString('vi-VN') + ' ₫';
const quiet = matchMedia('(prefers-reduced-motion: reduce)');
const any = a => a[Math.floor(Math.random() * a.length)];

P.load(); sound(P.S.set.snd);
const view = new View($('#cv'));
let screen = 'home', game = null, sim, aim = null, drag = null, frozen = false, slow = 1, stop = 0, acc = 0, seen = 0, shown = 0, demoAt = 0, keys = null, hint = 0, toastT;

// ---------- screens ----------
function layout() {
  const w = innerWidth, h = innerHeight, side = w >= 900 || w >= 600 && w > h; // same rule as the home screen in style.css
  view.dim = screen === 'home' && side;
  if (screen === 'play') view.layout(w, h, { x: 0, y: 72, w, h: h - 72 - (sim.W > 10 ? 88 : 62) });
  else if (side) { const x = Math.max(w * .05, 24) + Math.min(400, w * .38) + 24; view.layout(w, h, { x, y: 24, w: w - x + 40, h: h - 48 }); }
  else view.layout(w, h, { x: 0, y: 80, w, h: h * (h <= 620 ? .34 : .43) - 92 });
}
function hush() { clearTimeout(toastT); $('#toast').classList.remove('on'); }
function show(id) {
  hush();  screen = id; for (const s of ['home', 'map', 'cats', 'files', 'set', 'hud']) $('#' + s).hidden = s !== (id === 'play' ? 'hud' : id); $('#pause').hidden = $('#over').hidden = $('#note').hidden = true;
  if (id !== 'play') { game = null; ({ home, map, cats, files, set: settings })[id](); if (id === 'home') demo(); }
  layout(); for (const p of $$('.purse')) p.replaceChildren(String(P.fish()), icon('fish'));
}
const mark = i => 'v2:' + JSON.stringify(OFFICES[i].set).length;
function saved() { const r = P.run(); return r && OFFICES[r.i] && CATS[r.cat] && Array.isArray(r.log) && r.log.length && r.v === mark(r.i) ? r : null; }
function nextFloor() { let i = 0; while (i < 3 && P.openFloor(i + 1) && P.floorNotes(i).every(n => P.S.notes.includes(n))) i++; const fresh = OFFICES.findIndex((_, k) => P.openFloor(k) && !P.S.of[k]?.[0]); return fresh < 0 ? i : fresh; }
function nextRoom() { for (let i = 0; i < LEVELS.length; i++) if (P.open(i) && !P.passed(i)) return i; const low = LEVELS.findIndex((_, i) => P.open(i) && P.S.lv[i][0] < 3); return low < 0 ? 0 : low; }
function home() {
  const r = saved(), i = r ? r.i : nextFloor(), d = P.S.day[P.today()], s = P.streak();
  $('#b-play').replaceChildren(r ? 'Phá tiếp' : 'Vào văn phòng', el('small', { textContent: `Tầng ${i + 1}: ${OFFICES[i].n}${r ? `, còn ${OFFICES[i].jumps - r.log.filter(m => !m[1]).length + (r.extra || 0)} lượt` : ''}` })); $('#b-play').onclick = () => start({ kind: 'of', i, run: r });
  const left = Object.keys(NOTES).length - P.S.notes.length; $('#b-files').replaceChildren('Hồ sơ mật', el('small', { textContent: P.S.safe ? 'Đã mở két' : left ? `Còn ${left} ghi chú chưa tìm ra` : 'Đủ ghi chú, thử mở két' }));
  $('#b-day').replaceChildren('Phòng hôm nay', el('small', { textContent: d?.[0] ? `${d[0]} sao, ${s} ngày liền` : s ? `Đang giữ ${s} ngày liền` : 'Ai cũng chơi phòng này' })); $('#b-day').onclick = () => start({ kind: 'day' });
  $('#b-ot').replaceChildren('Tăng ca', el('small', { textContent: P.S.ot ? `Kỷ lục ${P.S.ot} phòng` : 'Phá tới khi hết lượt' })); $('#b-ot').onclick = () => start({ kind: 'ot', n: 0, pool: 5, total: 0, seed: Math.floor(Math.random() * BANK.length) });
  $('#mis').replaceChildren(el('h2', {}, 'Việc hôm nay', el('span', { className: 'purse' })), ...P.missions().map(m => el('div', { className: m.ok ? 'ok' : '' }, m.t, el('span', { textContent: m.ok ? 'Xong, +15 cá' : m.big ? `${(m.have / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}/${m.n / 1000}` : `${m.have}/${m.n}` }))));
}
function demo() { const i = Math.floor(Math.random() * 4); sim = new Sim({ ...OFFICES[i], jumps: 9, cat: [any([3, 12, 24])] }, P.S.cat, Math.random() * 1e6); view.use(sim, i, i); demoAt = 1.4; acc = 0; frozen = false; aim = drag = null; }
function map() {
  const list = FLOORS.map((f, k) => {
    let got = 0; for (let i = k * 6; i < k * 6 + 6; i++) got += P.S.lv[i]?.[0] || 0; const open = P.openFloor(k), o = P.S.of[k], ids = P.floorNotes(k), have = ids.filter(n => P.S.notes.includes(n)).length;
    return el('section', { className: 'floor f' + k }, el('h3', {}, `Tầng ${k + 1}: ${OFFICES[k].n}`, starRow(o?.[0] || 0)), el('p', { textContent: open ? `${have}/${ids.length} ghi chú mật${o?.[1] ? `. Kỷ lục ${dong(o[1])}` : ''}` : `Được 1 sao ở tầng ${k} để mở.` }),
      el('button', { className: 'go enter' + (open && !o?.[0] ? ' new' : ''), disabled: !open, textContent: 'Vào văn phòng', onclick: () => start({ kind: 'of', i: k, run: saved()?.i === k ? saved() : null }) }),
      el('p', { className: 'sub' }, `Thử thách nhỏ, ${got}/18 sao`),
      el('div', { className: 'wins' }, ...LEVELS.slice(k * 6, k * 6 + 6).map((l, j) => { const i = k * 6 + j, n = P.S.lv[i]?.[0] || 0, b = el('button', { disabled: !P.open(i), className: P.open(i) && !n ? 'new' : '', title: l.n, onclick: () => start({ kind: 'lv', i }) }, String(j + 1), n ? starRow(n) : null); b.setAttribute('aria-label', `Phòng ${j + 1}: ${l.n}${P.open(i) ? '' : ', chưa mở'}`); return b; })));
  });
  $('#floors').replaceChildren(...list.reverse()); requestAnimationFrame(() => $('#floors .new')?.scrollIntoView({ block: 'center' }));
}
function portrait(cat, hat, zoom = 1) {
  const c = el('canvas', { width: 440, height: 220 }), g = c.getContext('2d'); g.translate(220, 128 + (zoom > 1 ? 24 : 0)); g.scale(165 * zoom, 165 * zoom); drawCat(g, cat, 'sit', 1, { hat, face: 1, lx: 1 }); return c;
}
function cats() {
  const card = (id, T, on, canvas, use, off) => {
    const own = P.owns(id), b = own ? el('button', { className: 'pick', textContent: on ? (off ? 'Cất đi' : 'Đang chọn') : off ? 'Đeo' : 'Chọn', disabled: on && !off, onclick: use }) : el('button', { disabled: P.fish() < T.p, onclick: () => { if (P.buy(id)) { play('goal'); use(); } } }, 'Nhận nuôi: ' + T.p, icon('fish'));
    if (!own && off) b.replaceChildren('Lấy: ' + T.p, icon('fish'));
    return el('div', { className: 'cat' + (on ? ' on' : '') }, canvas, el('b', { textContent: T.n }), T.d ? el('p', {}, T.d + '.', el('br'), el('b', { textContent: T.sk + ': ', style: 'font-size:14px' }), T.sd) : null, b);
  };
  const set = (k, v) => { P.S[k] = v; P.S.at = Date.now(); P.save(); show('cats'); };
  $('#catlist').replaceChildren(...Object.entries(CATS).map(([id, T]) => card(id, T, P.S.cat === id, portrait(id, P.S.hat), () => set('cat', id))));
  $('#hatlist').replaceChildren(...Object.entries(HATS).filter(([id, T]) => !T.secret || P.S.safe).map(([id, T]) => card(id, T, P.S.hat === id, portrait(P.S.cat, id, 1.05), () => set('hat', P.S.hat === id ? '' : id), true)));
}
function files() {
  const has = i => P.S.notes.includes(i), cards = Object.entries(FACTIONS).map(([f, F]) => {
    const ids = P.inFile(f), n = ids.filter(has).length, all = n === ids.length, s = el('section', { className: 'file' }, el('h3', {}, F.n, el('span', { textContent: n + '/' + ids.length })), el('p', { textContent: F.d }),
      ...ids.map(i => has(i) ? el('details', {}, el('summary', { textContent: NOTES[i].by }), el('p', { textContent: NOTES[i].x })) : el('p', { className: 'lost', textContent: `Chưa thấy. Tầng ${NOTES[i].o + 1}, ${NOTES[i].w}.` })),
      all ? el('p', { className: 'end' }, el('b', { textContent: 'Bí mật: ' }), F.end, F.digit === undefined ? null : el('b', { textContent: ` Mặt sau ghi số ${F.digit}.` })) : null); s.style.setProperty('--c', F.c); return s;
  });
  const safe = el('section', { className: 'safe' }, el('h3', { textContent: 'Két của sếp Tùng' }));
  if (P.S.safe) safe.append(el('p', {}, el('b', { textContent: 'Hợp đồng lao động số 000' })), ...CONTRACT.map(t => el('p', { textContent: t })), el('p', {}, el('b', { textContent: 'Đã nhận: Thẻ số 000 và 200 cá khô.' })));
  else { const inp = el('input', { inputMode: 'numeric', maxLength: 4, autocomplete: 'off', placeholder: '0000' }), out = el('p', { textContent: 'Bốn con số. Mỗi phe giữ một số.' }); inp.setAttribute('aria-label', 'Mã két, 4 số'); const form = el('form', {}, inp, el('button', { className: 'go', textContent: 'Mở két' })); form.onsubmit = e => { e.preventDefault(); if (inp.value === SAFE) { P.S.safe = true; P.save(); play('goal'); show('files'); $('#filelist .safe').scrollIntoView(); } else { out.textContent = any(['Két im lặng. Có vẻ thất vọng.', 'Sai. Két không ăn cá khô.', 'Chưa đúng. Đọc lại bí mật của các phe xem.']); play('thud'); } }; safe.append(out, form); }
  $('#filelist').replaceChildren(...cards, safe);
}
function settings() { $('#s-snd').checked = P.S.set.snd; $('#s-shake').checked = P.S.set.shake; account(); A.probe().then(() => { if (A.acc.off) account(); }); }
$('#s-snd').onchange = e => { P.S.set.snd = e.target.checked; sound(e.target.checked); play('goal'); P.save(true); };
$('#s-shake').onchange = e => { P.S.set.shake = e.target.checked; P.save(true); };

// ---------- account ----------
function account(mode = '', msg = '', bad = true) {
  const box = $('#acc'), note = msg ? el('p', { className: bad ? 'err' : '', textContent: msg }) : null, go = (m, t, f) => el('button', { textContent: t, type: 'button', onclick: f || (() => account(m)) });
  const field = (n, name, type, ac, min) => el('label', {}, n, el('input', { name, type, autocomplete: ac, required: true, minLength: min || 1 }));
  const form = (t, fields, act) => { const b = el('button', { className: 'go', textContent: t }), f = el('form', {}, ...fields, b); f.onsubmit = async e => { e.preventDefault(); b.disabled = true; b.textContent = 'Đang gửi'; const v = Object.fromEntries(new FormData(f)); try { await act(v); } catch (x) { b.disabled = false; b.textContent = t; box.querySelector('.err')?.remove(); f.before(el('p', { className: 'err', textContent: x.message })); } }; return f; };
  const code = c => box.replaceChildren(el('p', { textContent: 'Đây là mã khôi phục. Game không gửi email, nên khi quên mật khẩu chỉ có mã này mở lại được. Mã chỉ hiện một lần.' }), el('div', { className: 'code', textContent: c }), el('div', { className: 'alt' }, go('', 'Chép mã', e => copy(c, e.target)), go('', 'Tôi đã cất mã')));
  const email = field('Email', 'email', 'email', 'username'), pw = (n, ac) => field(n, 'pw', 'password', ac, ac === 'new-password' ? 10 : 1);
  if (A.acc.off) return box.replaceChildren(el('p', { textContent: 'Đồng bộ nhiều máy sắp mở. Hiện tại tiến độ được lưu trên trình duyệt này.' }));
  if (A.acc.email) {
    if (mode === 'del') return box.replaceChildren(el('p', { textContent: 'Xoá tài khoản và bản lưu trên máy chủ. Không lấy lại được. Tiến độ trên máy này vẫn còn.' }), form('Xoá tài khoản', [pw('Nhập mật khẩu để xác nhận', 'current-password')], async v => { await A.remove(v.pw); account('', 'Đã xoá tài khoản.', false); }), el('div', { className: 'alt' }, go('', 'Giữ lại')));
    return box.replaceChildren(...[el('p', { textContent: `Đang đồng bộ với ${A.acc.email}.` }), note || (A.acc.err ? el('p', { className: 'err', textContent: A.acc.err }) : null), el('div', { className: 'alt' }, go('', 'Đăng xuất', async e => { e.target.disabled = true; try { await A.logout(); account('', 'Đã đăng xuất. Tiến độ nằm trong tài khoản, máy này đã được dọn.', false); } catch (x) { account('', x.message); } }), go('del', 'Xoá tài khoản'))].filter(Boolean));
  }
  const body = mode === 'in' ? [form('Đăng nhập', [email, pw('Mật khẩu', 'current-password')], async v => { await A.login(v.email, v.pw); show('set'); }), el('div', { className: 'alt' }, go('up', 'Tạo tài khoản'), go('reset', 'Quên mật khẩu'))]
    : mode === 'up' ? [form('Tạo tài khoản', [email, pw('Mật khẩu, ít nhất 10 ký tự', 'new-password')], async v => code(await A.register(v.email, v.pw))), el('div', { className: 'alt' }, go('in', 'Đã có tài khoản'))]
    : mode === 'reset' ? [form('Đặt mật khẩu mới', [email, field('Mã khôi phục', 'code', 'text', 'off'), pw('Mật khẩu mới, ít nhất 10 ký tự', 'new-password')], async v => code(await A.reset(v.email, v.code, v.pw))), el('div', { className: 'alt' }, go('in', 'Quay lại đăng nhập'))]
    : [el('p', { textContent: 'Không cần tài khoản để chơi. Tạo một cái nếu muốn chơi tiếp trên máy khác.' }), el('div', { className: 'alt' }, go('up', 'Tạo tài khoản'), go('in', 'Đăng nhập'))];
  box.replaceChildren(...[note || (A.acc.err ? el('p', { className: 'err', textContent: A.acc.err }) : null), ...body].filter(Boolean));
}
A.onSync(() => { if (screen === 'home') home(); if (screen === 'map') map(); });
async function copy(t, b) { const old = b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = 'Đã chép'; } catch { b.textContent = 'Không chép được'; } setTimeout(() => { b.textContent = old; }, 1600); }

// ---------- playing ----------
const GOSSIP = ['Chị Hạnh kế toán|Tiếng gì trên đó vậy mọi người?', 'Anh Phúc IT|Ai rút dây mạng của em?', 'Bảo vệ|Camera tầng đó đang bảo trì ạ.', 'Nhóm "Trưa ăn gì"|Kệ đi, đặt cơm chưa?', 'Chị Vân nhân sự|Có ai thấy con mèo không?', 'Bạn thực tập|Em không làm gì hết nha.', 'Sếp Tùng|Họp gấp. Nội dung: mèo.', 'Cô Ba tạp vụ|Tôi mới lau xong mà!'];
const CAUSE = ['Động đất cục bộ, đúng một phòng.', 'Gió. Cửa sổ đang đóng.', 'Đồ vật tự nguyện rời vị trí.', 'Trọng lực tăng đột ngột.', 'Con mèo có mặt nhưng không liên quan.', 'Đang chờ con mèo giải trình.', 'Phong thuỷ.', 'Ai đó chuyển phát nhầm một con mèo.', 'Lỗi hệ thống. Đã khởi động lại hệ thống.'];
const FAILS = ['Mèo ngồi liếm chân. Món cần hất vẫn còn nguyên.', 'Văn phòng vẫn chạy bình thường. Thật đáng lo.', 'Món đó vẫn đứng yên, và nó biết.'];
function toast(s) { const [a, b] = s.split('|'), t = $('#toast'); t.replaceChildren(el('b', { textContent: a }), b); t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
function start(g) {
  let lv, theme, stars, name; const run = g.run; delete g.run;
  if (g.kind === 'of') { stars = OSTARS[g.i].slice(1); lv = { ...OFFICES[g.i], need: OSTARS[g.i][0] }; theme = g.i; name = lv.n; } else
  if (g.kind === 'lv') { lv = LEVELS[g.i]; theme = g.i / 6 | 0; stars = STARS[g.i]; name = lv.n; }
  else { const k = g.kind === 'day' ? (P.dayNo(g.date ||= P.today()) * 97) % BANK.length : (g.seed + g.n * 37) % BANK.length, [s, a, b] = BANK[k]; lv = make(s); theme = lv.theme; stars = [a, b]; g.i = s; name = g.kind === 'day' ? 'Phòng hôm nay' : 'Tăng ca, phòng ' + (g.n + 1); if (g.kind === 'ot') lv = { ...lv, jumps: g.pool }; }
  game = { ...g, lv, stars, name, tally: {} }; sim = new Sim(lv, run?.cat || P.S.cat, 7); unread = []; acc = 0; slow = 1; stop = 0; frozen = false; aim = drag = keys = null; seen = shown = 0; hint = !P.S.st.ruin ? 1 : 0;
  for (const b of sim.items) if (b.note && !P.S.notes.includes(b.note)) b.peek = true;
  view.use(sim, theme, g.i);
  if (run) { sim.replay(run); for (const e of sim.ev.splice(0)) { if (e.k === 'ruin') tally(e); if (e.k === 'break') view.event(e); } view.parts = []; view.pops = []; view.shake = 0; view.cam = view.goal(); } else if (g.kind === 'of') P.run(null);
  show('play'); $('#pan').parentElement.hidden = sim.W <= 10; $('#where').textContent = name; const [m1, m2] = $$('#meter s'); m1.style.left = stars[0] / stars[1] * 88 + '%'; m2.style.left = '88%'; $('#meter').hidden = g.kind === 'ot';
  $('#p-say').textContent = lv.say || (g.kind === 'ot' ? 'Lượt thừa được mang sang phòng sau.' : 'Hất hết món có khoanh đỏ.'); if (g.kind === 'of') $('#p-say').textContent = 'Phá gì cũng được. Món nào ló góc giấy là có ghi chú mật. Rời phòng lúc nào cũng được, lần sau phá tiếp'; hud(); tip(run ? 'Mèo đã quay lại hiện trường.' : g.kind === 'of' && !P.S.notes.length ? 'Kéo rồi thả để nhảy. Tìm món ló góc giấy.' : lv.say || $('#p-say').textContent);
}
function tip(s) { $('#tip').textContent = s; }
function hud() {
  const n = sim.jumps, all = Math.max(n, Math.min(8, n + sim.used)), j = $('#jumps'), key = n + '/' + all; if (j.dataset.k !== key) { j.dataset.k = key; j.setAttribute('aria-label', `Còn ${n} lượt nhảy`); j.replaceChildren(...(all > 6 || game.kind === 'of' ? [icon('paw'), el('b', { textContent: String(n) })] : [...Array(all)].map((_, i) => icon('paw', i < n ? '' : 'no')))); }
  if (game.kind === 'of') { const ids = P.floorNotes(game.i); $('#where').textContent = `${game.name}, ${ids.filter(i => P.S.notes.includes(i)).length}/${ids.length} ghi chú`; }
  $('#b-end').hidden = !(sim.won && sim.state === 'aim'); const [a, b] = game.stars, em = $('#meter em'); em.style.width = Math.min(100, sim.score / b * 88) + '%'; const [m1, m2] = $$('#meter s'); m1.className = sim.score >= a ? 'on' : ''; m2.className = sim.score >= b ? 'on' : '';
}
function grade() { return !sim.won ? 0 : 1 + (sim.score >= game.stars[0]) + (sim.score >= game.stars[1]); }
let unread = [];
function readNotes(then) {
  const box = $('#note'), i = unread.shift(); if (!i) { box.hidden = true; then?.(); return; }
  const N = NOTES[i], F = FACTIONS[N.f], ids = P.inFile(N.f), n = ids.filter(k => P.S.notes.includes(k)).length, last = n === ids.length && !unread.some(k => NOTES[k].f === N.f), ok = el('button', { className: 'go', textContent: 'Cất vào hồ sơ', onclick: () => readNotes(then) });
  const c = box.firstElementChild; c.style.setProperty('--c', F.c); c.replaceChildren(...[el('p', { className: 'tag', textContent: `${F.n}, ${n}/${ids.length}` }), el('h2', { id: 'n-h', textContent: N.by }), el('p', { className: 'txt', textContent: N.x }), last ? el('p', { className: 'end' }, el('b', { textContent: 'Đủ hồ sơ, lộ bí mật: ' }), F.end, F.digit === undefined ? null : el('b', { textContent: ` Mặt sau ghi số ${F.digit}.` })) : null, ok].filter(Boolean)); box.hidden = false; ok.focus({ preventScroll: true }); if (last) play('goal');
}
function finish() {
  if (unread.length) { readNotes(finish); return; }
  hush();  const n = grade(), won = n > 0, g = game, c = {}, total = Object.values(sim.counts).reduce((a, b) => a + b, 0); let first = false, before = P.fish();
  for (const [k, v] of Object.entries(sim.counts)) if (ITEMS[k]) c[k] = v; const broke = Object.values(c).reduce((a, b) => a + b, 0); Object.assign(c, { '*': broke, combo: sim.best, money: sim.score, win: +won, three: +(n === 3) });
  const st = P.S.st; st.ruin += broke; st.score += sim.score; st.combo = Math.max(st.combo, sim.best); const top = (o = [0, 0]) => { first = won && sim.score > o[1] && o[1] > 0; return [Math.max(o[0], n), won ? Math.max(o[1], sim.score) : o[1]]; };
  if (g.kind === 'of') { P.S.of[g.i] = top(P.S.of[g.i]); P.run(null); } if (g.kind === 'lv') P.S.lv[g.i] = top(P.S.lv[g.i]); if (g.kind === 'day') P.S.day[g.date] = top(P.S.day[g.date]); if (g.kind === 'ot' && won) P.S.ot = Math.max(P.S.ot, g.n + 1);
  const done = P.count(c); P.save(); report(n, done, P.fish() - before, first);
}
function report(n, done, got, best) {
  const g = game, won = n > 0, rows = Object.entries(g.tally).sort((a, b) => b[1][1] - a[1][1]), more = rows.splice(5), sum = more.reduce((s, r) => [s[0] + r[1][0], s[1] + r[1][1]], [0, 0]);
  const tr = (a, b) => el('tr', {}, el('td', { textContent: a }), el('td', { textContent: b })), btn = (t, f, cls = '') => el('button', { textContent: t, className: cls, onclick: f });
  const again = () => start(g.kind === 'ot' ? { ...g, n: 0, pool: 5, total: 0, seed: Math.floor(Math.random() * BANK.length) } : g), next = g.kind === 'lv' && g.i + 1 < LEVELS.length && P.open(g.i + 1), up = g.kind === 'of' && g.i < 3 && P.openFloor(g.i + 1), acts = [];
  if (up) acts.push(btn(`Lên tầng ${g.i + 2}`, () => start({ kind: 'of', i: g.i + 1 }), 'go'));
  if (won && g.kind === 'ot') acts.push(btn('Phòng tiếp theo', () => start({ kind: 'ot', n: g.n + 1, pool: Math.min(8, sim.jumps + 3), total: g.total + sim.score, seed: g.seed }), 'go')); else if (won && next) acts.push(btn('Phòng tiếp theo', () => start({ kind: 'lv', i: g.i + 1 }), 'go')); else if (!won) acts.push(btn(g.kind === 'ot' ? 'Ca mới' : 'Thử lại', again, 'go'));
  if (won && g.kind !== 'ot') acts.push(btn('Chơi lại', again)); if (g.kind === 'of') acts.push(btn('Xem hồ sơ mật', () => show('files'))); if (won) acts.push(btn('Chép biên bản', e => copy(share(n), e.target))); acts.push(btn('Về trang đầu', () => show('home'))); if (!won) acts.push(btn('Xem các tầng', () => show('map')));
  const why = won ? 'Nguyên nhân: ' + any(CAUSE) : g.kind === 'ot' ? `Hết lượt ở phòng ${g.n + 1}. Tổng thiệt hại ${dong(g.total + sim.score)}.` : any(FAILS);
  const box = $('#over .report'); box.replaceChildren(...[el('h2', { id: 'r-h', textContent: won ? 'Biên bản thiệt hại' : 'Chưa đủ thiệt hại' }), el('p', { className: 'sub', textContent: g.name + (best ? '. Kỷ lục mới!' : '') }), g.kind === 'ot' ? null : starRow(n),
    el('table', {}, ...rows.map(([k, v]) => tr(`${v[0]} ${ITEMS[k].n}`, dong(v[1]))), ...(more.length ? [tr(`${sum[0]} món khác`, dong(sum[1]))] : []), ...(sim.spare ? [tr(`Còn dư ${sim.spare} lượt nhảy`, dong(sim.spare * SPARE))] : []), tr('Tổng cộng', dong(sim.score))),
    el('p', { className: 'why', textContent: why }), g.kind === 'of' ? el('p', { className: 'why', textContent: `Ghi chú mật ở tầng này: ${P.floorNotes(g.i).filter(i => P.S.notes.includes(i)).length}/6.` }) : null, got > 0 || done.length ? el('div', { className: 'got', textContent: [got > 0 ? `Nhận ${got} cá khô` : '', ...done.map(m => 'Xong việc: ' + m.t)].filter(Boolean).join('. ') }) : null, el('div', { className: 'acts' }, ...acts)].filter(Boolean));
  box.querySelectorAll('.st svg').forEach((s, i) => { s.style.animationDelay = .25 + i * .18 + 's'; if (i < n) setTimeout(() => play('star', i), 250 + i * 180); }); $('#over').hidden = false; box.querySelector('.go,button').focus({ preventScroll: true });
}
function share(n) { const g = game, d = new Date(P.dayNo(g.date || P.today()) * 864e5).toLocaleDateString('vi-VN', { timeZone: 'UTC' }); return `CAT IN OFFICE - CHAOS${g.kind === 'day' ? ', ' + d : ''}\n${g.name}: ${g.kind === 'ot' ? '' : '★'.repeat(n) + '☆'.repeat(3 - n) + ' '}\nThiệt hại: ${dong(sim.score + (g.total || 0))}\nChuỗi dài nhất: ${sim.best} món\nThủ phạm: ${CATS[sim.cat.cat].n}\n${location.origin}`; }

function tally(e) { const t = game.tally[e.b.item] ||= [0, 0]; t[0]++; t[1] += e.pts; }
function keep() { if (game?.kind === 'of' && sim.state === 'aim' && sim.log.length) P.run({ v: mark(game.i), i: game.i, cat: sim.cat.cat, n: sim.n, log: sim.log, extra: sim.jumps + sim.used - OFFICES[game.i].jumps }); }
const LAND = { glass: ['glass', 'tube', 'dlamp', 'tv', 'coffee', 'mug', 'tea', 'vase', 'monitor', 'laptop', 'lamp', 'cooler', 'picture', 'clock', 'plant'] };
function events() {
  for (const e of sim.ev.splice(0)) {
    view.event(e); if (screen !== 'play') continue;
    if (e.k === 'ruin') { tally(e); play(e.broken && LAND.glass.includes(e.b.item) ? 'glass' : 'fall', Math.min(12, e.combo)); if (e.pts >= 300 || e.combo >= 3) stop = Math.max(stop, .045); hint = 0; }
    if (e.k === 'note' && P.found(e.id)) { unread.push(e.id); stop = .12; slow = .3; play('box'); for (const b of sim.items) if (b.note === e.id) b.peek = false; }
    if (e.k === 'goal' && game.kind === 'of') { play('goal'); tip('Đủ 1 sao. Cứ phá tiếp!'); if (Math.random() < .7) toast(any(GOSSIP)); }
    else if (e.k === 'goal') { stop = .09; slow = .25; play('goal'); if (Math.random() < .7) setTimeout(() => screen === 'play' && $('#over').hidden && toast(any(GOSSIP)), 700); tip(sim.jumps ? 'Xong việc chính. Phá thêm, hoặc giữ lượt để được cộng tiền.' : 'Xong việc chính!'); }
    if (e.k === 'boom') { stop = .07; play('boom'); } if (e.k === 'act' && e.a === 'rocket') play('hiss'); if (['land', 'thud', 'jump', 'skill', 'box'].includes(e.k)) play(e.k); if (e.k === 'slam') play('thud');
    if (e.k === 'jump') { $('#toast').classList.remove('on'); tip(CATS[sim.cat.cat].sk + ': chạm khi đang bay'); } if (e.k === 'skill') tip(''); if (e.k === 'ready') { keep(); if (unread.length) readNotes(() => cv.focus()); if (game.kind === 'of') tip(sim.jumps === 1 ? 'Lượt cuối!' : ''); else if (!sim.won) tip(sim.left < sim.goals ? `Còn ${sim.left} món khoanh đỏ` : sim.jumps === 1 ? 'Lượt cuối!' : ''); }
    if (e.k === 'over') setTimeout(() => game && screen === 'play' && sim.state === 'over' && $('#over').hidden && finish(), 450); hud();
  }
}

// ---------- input ----------
const paused = () => screen === 'play' && (!$('#pause').hidden || !$('#boss').hidden || !$('#over').hidden || !$('#note').hidden);
const canAim = () => screen === 'play' && !paused() && (sim.state === 'aim' && sim.jumps > 0 || frozen), canSkill = () => screen === 'play' && !paused() && sim.state === 'fly' && sim.skill && !sim.ground;
function pull(e) { unpan(); const k = VMAX / Math.min(3.4 * view.s, 190); let x = (drag.x - e.clientX) * k, y = (drag.y - e.clientY) * k; const v = Math.hypot(x, y); if (v > VMAX) { x *= VMAX / v; y *= VMAX / v; } aim = v < 2.2 ? null : [x, y]; }
function fire() { const a = aim; aim = null; if (!a) return; unpan(); if (frozen) { frozen = false; sim.tap(...a); } else sim.jump(...a); }
function skill() { if (sim.cat.cat === 'tam') { frozen = true; tip('Kéo để ngắm lại'); view.event({ k: 'skill', id: 'muop', x: sim.cat.x, y: sim.cat.y }); } else sim.tap(); }
const cv = $('#cv'), pan = $('#pan');
function unpan() { view.pan = null; }
pan.oninput = () => { view.pan = pan.value / 1000 * (view.W - view.vis); };
cv.addEventListener('wheel', e => { if (screen !== 'play' || sim.W <= 10 || paused()) return; view.pan = Math.max(0, Math.min(view.W - view.vis, (view.pan ?? view.cam) + (e.deltaX + e.deltaY) / view.s)); }, { passive: true });
cv.onpointerdown = e => { if (e.button || drag) return; e.preventDefault(); cv.focus({ preventScroll: true }); if (canSkill() && !frozen) { skill(); if (!frozen) return; } if (canAim()) { drag = { x: e.clientX, y: e.clientY, id: e.pointerId }; keys = null; try { cv.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } } };
cv.onpointermove = e => { if (drag?.id === e.pointerId) pull(e); };
cv.onpointerup = e => { if (drag?.id !== e.pointerId) return; pull(e); drag = null; fire(); }; cv.onpointercancel = () => { drag = aim = null; };
addEventListener('keydown', e => {
  if (e.target.matches?.('input') || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key.toLowerCase() === 'b') { boss(); return; } if (!$('#boss').hidden) return;
  if (e.key === 'Escape') { if (screen === 'play') { if ($('#over').hidden && $('#note').hidden) pause(); } else show('home'); return; }
  if (screen !== 'play' || paused() || e.target.matches?.('button')) return; const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
  if (d && canAim()) { e.preventDefault(); unpan(); keys ||= { a: sim.cat.face > 0 ? 60 : 120, v: 15 }; keys.a = Math.max(-20, Math.min(200, keys.a - d[0] * 3)); keys.v = Math.max(5, Math.min(VMAX, keys.v + d[1] * .7)); const r = keys.a * Math.PI / 180; aim = [Math.cos(r) * keys.v, -Math.sin(r) * keys.v]; }
  if (e.key === ' ') { e.preventDefault(); if (e.repeat) return; if (canSkill() && !frozen) skill(); else if (canAim()) { fire(); keys = null; } }
});
function pause(on = $('#pause').hidden) { $('#pause').hidden = !on; drag = aim = null; if (on) $('#p-go').focus(); else cv.focus(); }
function boss() { const b = $('#boss'); b.hidden = !b.hidden; drag = aim = null; document.title = b.hidden ? 'Cat in Office - Chaos' : 'Tổng hợp chi phí Q4'; sound(b.hidden && P.S.set.snd); if (!b.hidden) b.querySelector('button').focus(); }
$('#b-pause').onclick = () => pause(true); $('#p-go').onclick = () => pause(false); $('#p-re').onclick = () => start(game.kind === 'ot' ? { ...game, n: 0, pool: 5, total: 0 } : game); $('#p-out').onclick = () => show(game.kind === 'lv' ? 'map' : 'home'); $('#b-files').onclick = () => show('files'); $('#b-end').onclick = () => sim.won && sim.state === 'aim' && sim.end();
for (const b of $$('[data-boss]')) b.onclick = boss; for (const b of $$('[data-home]')) b.onclick = () => show('home'); $('#b-map').onclick = () => show('map'); $('#b-cats').onclick = () => show('cats'); $('#b-set').onclick = () => show('set');
document.addEventListener('click', e => e.target.closest('button') && play('click')); addEventListener('resize', layout); document.addEventListener('visibilitychange', () => { last = 0; });
{ const rows = ['Văn phòng phẩm', 'Điện, nước', 'Internet', 'Thuê mặt bằng', 'Đào tạo', 'Tiếp khách', 'Vận chuyển', 'Bảo trì', 'Phần mềm', 'Cà phê', 'Ly tách thay thế', 'Khác'], t = $('#boss table'), n = i => (i * 7919 % 890 + 110) * 1e4, f = v => v.toLocaleString('vi-VN'); t.append(el('tr', {}, ...['', 'A', 'B', 'C', 'D', 'E'].map(x => el('th', { textContent: x }))), el('tr', {}, el('th', { textContent: '1' }), ...['Hạng mục', 'Tháng 10', 'Tháng 11', 'Tháng 12', 'Ghi chú'].map(x => el('td', { textContent: x })))); [...rows, 'Tổng'].forEach((r, i) => { const v = k => r === 'Tổng' ? rows.reduce((s, _, j) => s + n(j * 3 + k + 5), 0) : n(i * 3 + k + 5); t.append(el('tr', {}, el('th', { textContent: String(i + 2) }), el('td', { textContent: r }), ...[0, 1, 2].map(k => el('td', { textContent: f(v(k)) })), el('td', { textContent: r === 'Ly tách thay thế' ? 'Cần giải trình' : '' }))); }); for (let i = 15; i < 40; i++) t.append(el('tr', {}, el('th', { textContent: String(i) }), ...[0, 1, 2, 3, 4].map(() => el('td', { textContent: '\u00a0' })))); }

// ---------- loop ----------
let last = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; if (screen !== 'play' && screen !== 'home' || !$('#boss').hidden) return;
  const hold = paused() && $('#over').hidden; if (!hold) {
    if (screen === 'home') { if (quiet.matches) acc = 0; else { if (sim.state === 'aim' && (demoAt -= dt) < 0) { const a = -Math.PI * (.12 + Math.random() * .76), v = 14 + Math.random() * 5; sim.jump(Math.cos(a) * v, Math.sin(a) * v); demoAt = 1.6; } if (sim.state === 'over' && (demoAt -= dt) < -1) demo(); } }
    if (stop > 0) stop -= dt; else if (!frozen && !(screen === 'home' && quiet.matches)) { slow += (1 - slow) * Math.min(1, dt * 3); acc += dt * slow; while (acc >= DT) { sim.step(); acc -= DT; } }
    events(); view.tick(dt * (stop > 0 ? .15 : slow), aim); if (screen === 'play' && sim.W > 10 && document.activeElement !== pan) pan.value = view.cam / Math.max(.01, view.W - view.vis) * 1000; if (screen === 'play' && shown !== sim.score) { shown = Math.abs(sim.score - shown) < 8 ? sim.score : shown + (sim.score - shown) * Math.min(1, dt * 14); $('#score').textContent = dong(Math.round(shown / 5) * 5); } if (screen === 'play' && !shown) $('#score').textContent = '0 ₫';
  }
  view.calm = quiet.matches || !P.S.set.shake; view.draw({ aim, hat: P.S.hat, skill: canSkill(), hint: hint && canAim() && !aim });
}
show('home'); requestAnimationFrame(frame); if (A.acc.email) A.sync();
if (['localhost', '127.0.0.1'].includes(location.hostname)) window.dbg = { get sim() { return sim; }, get game() { return game; }, view, P, A, start, show, demo };
