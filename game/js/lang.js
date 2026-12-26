// Vietnamese is the source text; en.js maps each sentence to English. {0}, {1} are filled in after the lookup.
import { EN } from './en.js';

const KEY = 'meoquay.lang', pick = () => { try { const v = localStorage.getItem(KEY); if (v === 'vi' || v === 'en') return v; } catch { /* no storage */ } return globalThis.navigator?.language?.toLowerCase().startsWith('vi') ? 'vi' : 'en'; };
export const lang = globalThis.document ? pick() : 'vi';
export const LOC = lang === 'en' ? 'en-US' : 'vi-VN';
export const missing = new Set();
export function tr(s, ...v) {
  let o = s; if (lang === 'en') { o = EN[s]; if (o === undefined) { o = s; if (/\p{L}/u.test(s)) missing.add(s); } }
  return v.length ? o.replace(/\{(\d)\}/g, (_, i) => v[i]) : o;
}
export function setLang(v) { try { localStorage.setItem(KEY, v); } catch { /* no storage */ } location.reload(); }
// Translates the fixed text of index.html in place
export function page() {
  document.documentElement.lang = lang; if (lang === 'vi') return;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const s = n.data.trim(); if (s && n.parentElement.tagName !== 'SCRIPT' && !n.parentElement.closest('[data-raw]')) n.data = n.data.replace(s, () => tr(s)); }
  for (const e of document.querySelectorAll('[aria-label],[placeholder]')) for (const a of ['aria-label', 'placeholder']) if (e.hasAttribute(a)) e.setAttribute(a, tr(e.getAttribute(a)));
}
