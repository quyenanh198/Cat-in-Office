// Accounts and saved progress. Everything outside /api/ is a static file and never reaches this code.
const DAY = 864e5, SESSION = 90 * DAY, MAX = 64 * 1024;
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const random = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const same = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const reply = (body, status = 200, headers = {}) => Response.json(body, { status, headers: { 'cache-control': 'no-store', ...headers } });
const cookie = (v, age) => `__Host-mq=${v}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;
class Fail extends Error { constructor(code, status) { super(code); this.status = status; } }
// 20 letters and digits without look-alikes: about 100 bits
const recovery = () => [...crypto.getRandomValues(new Uint8Array(20))].map(x => 'ABCDEFGHJKMNPQRSTVWXYZ23456789AB'[x & 31]).join('').replace(/.{5}(?=.)/g, '$&-');
const plain = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

async function limit(db, keys, max) {
  const now = Date.now();
  await db.prepare('DELETE FROM tries WHERE at < ?').bind(now - 9e5).run();
  for (const k of keys) {
    const r = await db.prepare('SELECT COUNT(*) n FROM tries WHERE k = ?').bind(k).first();
    if (r.n >= max) throw new Fail('slow', 429);
  }
  await db.batch(keys.map(k => db.prepare('INSERT INTO tries (k, at) VALUES (?, ?)').bind(k, now)));
}

async function open(db, id, email, extra = {}) {
  const t = random(32), now = Date.now();
  await db.batch([
    db.prepare('DELETE FROM sessions WHERE expires < ?').bind(now),
    db.prepare('INSERT INTO sessions (token, user_id, expires) VALUES (?, ?, ?)').bind(await sha(t), id, now + SESSION),
  ]);
  return reply({ email, ...extra }, 200, { 'set-cookie': cookie(t, SESSION / 1000) });
}

async function who(req, db) {
  const t = /(?:^|;\s*)__Host-mq=([0-9a-f]{64})/.exec(req.headers.get('cookie') || '')?.[1];
  if (!t) return null;
  return db.prepare('SELECT u.id, u.email, u.salt, u.hash, s.token FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.expires > ?').bind(await sha(t), Date.now()).first();
}

const saved = (db, id) => db.prepare('SELECT rev, data FROM saves WHERE user_id = ?').bind(id).first();

async function handle(req, env) {
  const db = env.DB, url = new URL(req.url), path = req.method + ' ' + url.pathname.slice(5);
  if (!db) { if (path === 'GET save') return reply({ email: null, off: true }); throw new Fail('off', 503); } // no database bound yet: the game still works, saving on the device
  if (path === 'GET save') {
    const u = await who(req, db); if (!u) return reply({ email: null });
    const s = await saved(db, u.id);
    return reply({ email: u.email, rev: s?.rev || 0, data: s ? JSON.parse(s.data) : null });
  }
  if (req.method === 'GET') throw new Fail('missing', 404);

  // Only this site may write: same origin and JSON
  if (req.headers.get('origin') !== url.origin || !(req.headers.get('content-type') || '').startsWith('application/json')) throw new Fail('origin', 403);
  const text = await req.text(); if (text.length > MAX) throw new Fail('big', 413);
  let b; try { b = JSON.parse(text); } catch { throw new Fail('json', 400); }
  if (!b || typeof b !== 'object') throw new Fail('json', 400);

  if (path === 'PUT save') {
    const u = await who(req, db); if (!u) throw new Fail('wrong', 401);
    if (!b.data || typeof b.data !== 'object' || !Number.isInteger(b.rev)) throw new Fail('json', 400);
    const d = JSON.stringify(b.data), now = Date.now();
    const r = b.rev
      ? await db.prepare('UPDATE saves SET rev = rev + 1, data = ?, at = ? WHERE user_id = ? AND rev = ?').bind(d, now, u.id, b.rev).run()
      : await db.prepare('INSERT INTO saves (user_id, rev, data, at) VALUES (?, 1, ?, ?) ON CONFLICT DO NOTHING').bind(u.id, d, now).run();
    if (r.meta.changes) return reply({ rev: b.rev + 1 });
    const s = await saved(db, u.id); // someone else saved first: hand back their copy to merge
    return reply({ error: 'stale', rev: s?.rev || 0, data: s ? JSON.parse(s.data) : null }, 409);
  }
  if (path === 'POST logout') {
    const u = await who(req, db); if (u) await db.prepare('DELETE FROM sessions WHERE token = ?').bind(u.token).run();
    return reply({}, 200, { 'set-cookie': cookie('', 0) });
  }

  const key = String(b.key || ''); if (!/^[A-Za-z0-9+/]{43}=$/.test(key)) throw new Fail('json', 400);
  const ip = 'ip:' + await sha(req.headers.get('cf-connecting-ip') || 'local');
  if (path === 'POST delete') {
    const u = await who(req, db); if (!u) throw new Fail('wrong', 401);
    await limit(db, ['id:' + u.id], 10);
    if (!same(await sha(u.salt + key), u.hash)) throw new Fail('wrong', 403);
    await db.batch([
      db.prepare('DELETE FROM saves WHERE user_id = ?').bind(u.id),
      db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(u.id),
      db.prepare('DELETE FROM users WHERE id = ?').bind(u.id),
    ]);
    return reply({}, 200, { 'set-cookie': cookie('', 0) });
  }

  const email = String(b.email || '').trim().toLowerCase();
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Fail('email', 400);
  if (path === 'POST register') {
    await limit(db, ['new:' + ip], 10);
    const salt = random(16), code = recovery();
    const r = await db.prepare('INSERT INTO users (email, salt, hash, recovery, at) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING').bind(email, salt, await sha(salt + key), await sha(salt + plain(code)), Date.now()).run();
    if (!r.meta.changes) throw new Fail('taken', 409);
    return open(db, r.meta.last_row_id, email, { recovery: code });
  }

  const u = await db.prepare('SELECT * FROM users WHERE email = ?').bind(email).first(), mail = 'm:' + await sha(email), none = 'x'.repeat(64);
  if (path === 'POST login' || path === 'POST reset') {
    // A whole office can share one address, so the address limit is wider than the per-account one
    await limit(db, [mail], 10); await limit(db, [ip], 60);
  }
  if (path === 'POST login') {
    if (!same(await sha((u?.salt || '') + key), u?.hash || none)) throw new Fail('wrong', 403);
    await db.prepare('DELETE FROM tries WHERE k = ?').bind(mail).run();
    return open(db, u.id, email);
  }
  if (path === 'POST reset') {
    if (!same(await sha((u?.salt || '') + plain(b.code)), u?.recovery || none)) throw new Fail('code', 403);
    const salt = random(16), code = recovery();
    await db.batch([
      db.prepare('UPDATE users SET salt = ?, hash = ?, recovery = ? WHERE id = ?').bind(salt, await sha(salt + key), await sha(salt + plain(code)), u.id),
      db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(u.id),
      db.prepare('DELETE FROM tries WHERE k = ?').bind(mail),
    ]);
    return open(db, u.id, email, { recovery: code });
  }
  throw new Fail('missing', 404);
}

export default {
  async fetch(req, env) {
    if (!new URL(req.url).pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    try { return await handle(req, env); } catch (e) {
      if (e instanceof Fail) return reply({ error: e.message }, e.status);
      console.error(e); return reply({ error: 'server' }, 500);
    }
  },
};
