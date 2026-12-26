// Who works late, and what they do about it. Runs inside Sim, step by step, so a saved run replays the same way.
import { DT } from './physics.js';
import { CATR } from './items.js';

// do: what a person does when something breaks nearby. Lines are 'say' (break), 'hit' (something landed on them).
export const PEOPLE = {
  guard: { n: 'Chú Sáu bảo vệ', say: ['Ai đó?', 'Lại tầng này nữa hả?', 'Nghe như ly. Hay là bình.'], hit: ['Úi! Cái đèn của tôi!', 'Ai ném vậy?'], got: ['Bắt được rồi nha, 000.', 'Về chỗ cũ ngồi.', 'Chú không thấy gì hết. Đi đi.'], calm: ['Chà, ai để gấu bông ở đây.', 'Con thú bông này nhìn quen quen.'] },
  loan: { n: 'Loan marketing', do: 'film', say: ['Khoan, để em quay!', 'Cái này lên xu hướng nè!', 'Mèo ơi nhìn vô đây!'], hit: ['Rớt điện thoại em rồi!'] },
  phuc: { n: 'Phúc IT', do: 'flee', say: ['Không phải lỗi hệ thống!', 'Tắt đi bật lại không được đâu!', 'Tại anh Đạt rút dây!'], hit: ['Em mất kết nối rồi.'] },
  hanh: { n: 'Hạnh kế toán', do: 'freeze', say: ['Cái đó chưa khấu hao xong!', 'Ghi vô sổ. Ghi hết vô sổ.', 'Tại bên IT!'], hit: ['Khoản này ai ký?'] },
  van: { n: 'Vân nhân sự', do: 'flee', say: ['Cái này không có trong quy chế!', 'Mọi người bình tĩnh nghỉ việc!', 'Tại bạn thực tập!'], hit: ['Tính vào tai nạn lao động nha.'] },
  dat: { n: 'Đạt kinh doanh', do: 'flee', say: ['Khách mà thấy là chết!', 'Em đang họp với khách!', 'Tại máy lạnh!'], hit: ['Mất deal rồi!'] },
  tung: { n: 'Sếp Tùng', do: 'freeze', say: ['Tôi không thấy gì hết.', 'Tốt. Ý tôi là, trời ơi.', 'Ai duyệt cái này?'], hit: ['Họp. Ngày mai. Tất cả.'] },
  rival: { n: 'Người của Có Chuyện', do: 'flee', say: ['Bên kia gửi mèo qua kìa!', 'Báo cho sếp mình liền!', 'Đừng để nó thấy hồ sơ!'], hit: ['Em xin về bên kia làm.'] },
};
export const SIGHT = 6.4, EYE = 2.7, SPREAD = .42;
const RADIUS = { guard: 9.5, other: 6.5 };

export function hire(level) {
  const g = level.guard, L = (level.who || []).map(([id, x, name]) => ({ id, name, x, x0: x, dir: x % 2 > 1 ? 1 : -1, st: 'idle', left: 1 + x % 3, quiet: 0 }));
  if (g) L.push({ id: 'guard', x: g[1] - 1, a: g[0], b: g[1], dir: -1, st: 'walk', left: 0, seen: 0, quiet: 0 });
  return L;
}
// Moves staff a little aside when something on a desk would hide their face
export function settle(people, items, W, H) {
  const hid = x => items.filter(i => Math.abs(i.x - x) < i.hw + .4 && i.y + i.hh > H - 3.4 && i.y - i.hh < H - 2.5).length;
  for (const p of people) if (p.id !== 'guard') { let best = 9; for (const d of [0, .5, -.5, 1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5]) { const x = p.x0 + d, n = hid(x); if (x > 1 && x < W - 1 && n < best) { best = n; p.x = x; } } p.x0 = p.x; }
}
// Does the torch light the cat? The cone points slightly up, high shelves stay dark.
export function lit(p, c, H, reach = SIGHT) {
  if (p.id !== 'guard' || !['walk', 'look', 'hurry'].includes(p.st)) return false;
  const dx = (c.x - p.x) * p.dir, dy = c.y - (H - EYE); return dx > .2 && dx < reach && Math.abs(Math.atan2(dy, dx)) < SPREAD;
}
const go = (p, st, left) => { p.st = st; p.left = left; };
function talk(sim, p, k) { if (p.quiet > 0 && k !== 'hit' && k !== 'got') return; p.quiet = 4; sim.emit('say', { p, w: k, i: Math.floor(sim.rand() * 1e6), x: p.x, y: sim.H - 3.7 }); }
export function noise(sim, x) {
  for (const p of sim.people) {
    const d = Math.abs(p.x - x), g = p.id === 'guard'; if (d > (g ? RADIUS.guard : RADIUS.other) || p.st === 'daze') continue;
    if (g) { if (p.st === 'nap' || p.st === 'smug' || p.st === 'lure') continue; p.to = Math.max(p.a, Math.min(p.b, x)); go(p, 'hurry', 4); talk(sim, p, 'say'); continue; }
    const act = PEOPLE[p.id].do; talk(sim, p, 'say'); p.dir = act === 'flee' ? Math.sign(p.x - x) || 1 : Math.sign(x - p.x) || 1; go(p, act, act === 'film' ? 6 : 2.6); if (act === 'film') sim.film = sim.t + 6;
  }
}
export function lure(sim, x) { for (const p of sim.people) if (p.st !== 'daze') { p.to = x; go(p, 'lure', 6); } }

export function live(sim) {
  const { cat: c, W, H } = sim, fast = sim.state === 'fly' && Math.hypot(c.vx, c.vy);
  for (const p of sim.people) {
    p.left -= DT; p.quiet -= DT; const g = p.id === 'guard', slow = sim.ally === 'l' && g ? .55 : 1; let v = 0;
    if (p.st !== 'daze') {
      let hurt = fast > 7 && Math.abs(c.x - p.x) < .5 + CATR && c.y > H - 3.3;
      if (!hurt) for (const b of sim.items) if (!b.asleep && !b.pinned && b.m > .35 && Math.abs(b.x - p.x) < .4 + Math.min(.7, b.hw) && b.y > H - 3.5 && Math.hypot(b.vx, b.vy) > 4.5) { hurt = true; break; }
      if (hurt) { go(p, 'daze', 5); p.seen = 0; talk(sim, p, 'hit'); sim.emit('bonk', { p, x: p.x, y: H - 3 }); if (!p.hurt) { p.hurt = true; sim.gain(g ? 1500 : 800, p.x, H - 3.4); } continue; }
    }
    if (p.st === 'lure') { const d = p.to - p.x; if (Math.abs(d) > .4) { p.dir = Math.sign(d); v = 3; } }
    if (g) {
      if (p.st === 'walk') { v = 1.7 * slow; if (p.dir > 0 ? p.x >= p.b : p.x <= p.a) { go(p, 'look', 1.3); v = 0; } else if (sim.ally === 'n' && (p.awake = (p.awake || 0) + DT) > 7) { p.awake = 0; go(p, 'nap', 5); } }
      else if (p.st === 'hurry') { const d = p.to - p.x; if (Math.abs(d) > .5) { p.dir = Math.sign(d); v = 3.4 * slow; } if (Math.abs(d) <= .5 || p.left <= 0) go(p, 'look', 1.6); }
      else if (p.left <= 0) { if (p.st === 'look') p.dir = p.x >= p.b - .3 ? -1 : p.x <= p.a + .3 ? 1 : -p.dir; go(p, 'walk', 0); }
      const see = !(sim.hide > 0) && sim.cool < sim.t && lit(p, c, H, SIGHT * (sim.ally === 'l' ? .6 : 1));
      if (see && fast > 1.5) p.seen += DT; else p.seen = Math.max(0, p.seen - DT * .7);
      if (see && !fast) { p.toy = (p.toy || 0) + DT; if (p.toy > 1.2) { p.toy = -9; talk(sim, p, 'calm'); } }
      if (p.seen > .24) { p.seen = 0; go(p, 'smug', 2.2); talk(sim, p, 'got'); sim.grab(); }
    } else {
      if (p.st === 'flee') v = 4.2;
      else if (p.st === 'stroll') { v = 1.1; if (Math.abs(p.x - p.x0) > 1.6) p.dir = Math.sign(p.x0 - p.x); }
      if (p.left <= 0) { if (p.st === 'idle') { p.dir = Math.abs(p.x - p.x0) > 1.6 ? Math.sign(p.x0 - p.x) : -p.dir; go(p, 'stroll', 1.2); } else go(p, 'idle', 2.5); }
    }
    if (p.left <= 0 && p.st === 'daze') go(p, g ? 'walk' : 'idle', 2);
    p.v = v; p.x = Math.max(.8, Math.min(W - .8, p.x + p.dir * v * DT));
  }
}
