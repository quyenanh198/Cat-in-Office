// Optional account. The password never leaves the browser: it is stretched here and only the result is sent.
import * as P from './save.js';
import { tr } from './lang.js';

const FLAG = 'meoquay.acc';
const get = () => { try { return localStorage.getItem(FLAG) || ''; } catch { return ''; } };
export const acc = { email: get(), err: '', off: false };
const MSG = {
  taken: 'Email này đã có tài khoản. Thử đăng nhập.', wrong: 'Email hoặc mật khẩu không đúng.', code: 'Mã khôi phục không đúng.',
  slow: 'Thử nhiều lần quá. Đợi 15 phút rồi thử lại.', email: 'Email chưa đúng định dạng.', big: 'Dữ liệu lưu quá lớn.',
};
const OFF = 'Chưa kết nối được máy chủ. Tiến độ vẫn lưu trên máy này.';

async function call(method, path, body) {
  let r;
  try { r = await fetch('/api/' + path, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body && JSON.stringify(body) }); } catch { throw Error(tr(OFF)); }
  const j = await r.json().catch(() => null); if (!j) throw Error(tr(OFF));
  if (!r.ok) throw Object.assign(Error(tr(MSG[j.error] || OFF)), { code: j.error, data: j });
  return j;
}
async function stretch(email, pw) {
  const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(pw.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt: e.encode('meo-quay:' + email) }, k, 256);
  return btoa(String.fromCharCode(...new Uint8Array(b)));
}
// Asks once per visit whether this server has accounts switched on
let asked;
export const probe = () => asked ||= call('GET', 'save').then(j => { acc.off = !!j.off; }, () => { asked = null; });
const tidy = s => s.trim().toLowerCase();
function enter(j) { acc.email = j.email; acc.err = ''; try { localStorage.setItem(FLAG, j.email); } catch { /* private mode */ } }
function leave() { acc.email = ''; try { localStorage.removeItem(FLAG); } catch { /* private mode */ } }

export async function register(email, pw) { email = tidy(email); const j = await call('POST', 'register', { email, key: await stretch(email, pw) }); enter(j); await sync(); return j.recovery; }
export async function login(email, pw) { email = tidy(email); enter(await call('POST', 'login', { email, key: await stretch(email, pw) })); await sync(); }
export async function reset(email, code, pw) { email = tidy(email); const j = await call('POST', 'reset', { email, code, key: await stretch(email, pw) }); enter(j); await sync(); return j.recovery; }
// Leaving clears this device, so the last changes must reach the server first.
export async function logout() { if (!await sync()) throw Error(acc.err || OFF); await call('POST', 'logout', {}); leave(); P.wipe(); }
export async function remove(pw) { await call('POST', 'delete', { key: await stretch(acc.email, pw) }); leave(); }

let running = null, timer, done = () => {};
export const onSync = f => { done = f; };
// A call made while a sync is running waits for it, then runs again to pick up newer progress.
export function sync() { const p = (running || Promise.resolve()).then(run); running = p; return p; }
async function run() {
  if (!acc.email) return false;
  let ok = false;
  try {
    let j = await call('GET', 'save');
    if (j.email === null) { leave(); throw Error(tr('Phiên đăng nhập đã hết. Đăng nhập lại để đồng bộ.')); }
    for (let i = 0; i < 4 && !ok; i++) {
      const m = P.merge(P.S, j.data || {}); P.replace(m);
      if (j.data && JSON.stringify(P.clean(j.data)) === JSON.stringify(m)) { ok = true; break; }
      try { await call('PUT', 'save', { rev: j.rev, data: m }); ok = true; } catch (e) { if (e.code !== 'stale') throw e; j = e.data; }
    }
    acc.err = ok ? '' : tr(OFF);
  } catch (e) { acc.err = e.message; }
  done(); return ok;
}
P.onSave(() => { if (acc.email) { clearTimeout(timer); timer = setTimeout(sync, 2500); } });
