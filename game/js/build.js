// The office builder: a form next to a live preview.
import { MODS, PICK, MAXPARTS, clean, fresh, level, pack, part } from './custom.js';
import { ITEMS } from './items.js';
import { drawSprite } from './art.js';
import { tr } from './lang.js';
import * as P from './save.js';

let d, open = null;
export const design = () => d;
export const link = () => location.origin + '/#o=' + pack(clean(d));
// ui: { el, preview(level, x), copy }
export function build(root, ui) {
  const { el } = ui; d = clean(P.S.mine?.d) || fresh(); open = null;
  const store = () => { const c = clean(d); if (c) { P.S.mine = { at: Date.now(), d: c }; P.save(); } };
  const thumb = k => { if (k === '-') return el('i', { className: 'none' }); const c = drawSprite(k, 88 / (Math.max(ITEMS[k].w, ITEMS[k].h) + .5), false); c.setAttribute('aria-hidden', 'true'); return c; };
  const name = k => k === '-' ? tr('để trống') : tr(ITEMS[k].n), change = x => { store(); ui.preview(level(clean(d)), x); };
  const text = (label, max, v, set) => { const i = el('input', { maxLength: max, value: v, autocomplete: 'off' }); i.oninput = () => { set(i.value); change(); }; return el('label', {}, label, i); };
  function parts() {
    const list = d.z.map(([k, items], j) => {
      const at = 6 + 8 * j + 4, sel = el('select', {}, ...Object.entries(MODS).map(([m, M]) => el('option', { value: m, textContent: M.n, selected: m === k }))); sel.setAttribute('aria-label', tr('Khu số {0}', j + 1)); sel.onchange = () => { d.z[j] = part(sel.value); open = null; draw(at); };
      const slots = el('div', { className: 'slots' }, ...items.map((v, s) => { const on = open?.[0] === j && open[1] === s, b = el('button', { type: 'button', className: on ? 'on' : '' }, thumb(v)); b.setAttribute('aria-label', name(v)); b.setAttribute('aria-expanded', on); b.onclick = () => { open = on ? null : [j, s]; draw(at); }; return b; }));
      const pal = open?.[0] === j ? el('div', { className: 'slots pal' }, ...PICK[MODS[k].slots[open[1]]].map(v => { const b = el('button', { type: 'button', title: name(v) }, thumb(v)); b.setAttribute('aria-label', name(v)); b.onclick = () => { items[open[1]] = v; open = null; draw(at); }; return b; })) : null;
      const rm = el('button', { type: 'button', textContent: 'Bỏ khu này', disabled: d.z.length < 2, onclick: () => { d.z.splice(j, 1); open = null; draw(); } });
      return el('section', { className: 'part' }, el('div', { className: 'top' }, sel, rm), slots, pal);
    });
    if (d.z.length < MAXPARTS) list.push(el('button', { type: 'button', textContent: 'Thêm một khu', onclick: () => { d.z.push(part(Object.keys(MODS).find(k => !d.z.some(p => p[0] === k)))); draw(6 + 8 * d.z.length - 4); } })); return list;
  }
  const box = el('div'), draw = x => { box.replaceChildren(...parts()); change(x); };
  const guard = el('input', { type: 'checkbox', checked: d.g }); guard.onchange = () => { d.g = guard.checked; change(); };
  root.replaceChildren(text('Tên văn phòng', 28, d.n, v => { d.n = v; }), text('Bảng hiệu ở cửa', 14, d.s, v => { d.s = v; }),
    el('fieldset', {}, el('legend', { textContent: 'Đồng nghiệp ở lại tăng ca' }), ...[0, 1, 2].map(i => { const f = text(tr('Người {0}', i + 1), 16, d.p[i] || '', v => { d.p[i] = v; for (let k = 0; k < 3; k++) d.p[k] ||= ''; }); return f; })),
    el('label', { className: 'tick' }, guard, 'Có bảo vệ đi tuần'), box); draw(2);
}
