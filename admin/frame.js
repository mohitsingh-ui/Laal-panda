/* Runs inside the preview: click to edit, drag to move. */
(() => {
const P = parent.LPA; if (!P) return;
const $$ = (s, r = document) => [...r.querySelectorAll(s)], q = s => CSS.escape(s);
const css = document.createElement('style'); css.textContent = `
.edit *{cursor:default}.edit [data-e]{cursor:text}.edit [data-img],.edit [data-btn]{cursor:pointer}.edit .table figure{cursor:move;touch-action:none}
.edit .sv .body{grid-template-rows:1fr!important}.edit .sv .body>div{visibility:visible!important}.edit .sec.off{opacity:.32}
.edit .site{position:relative;top:0}.edit .s-chan li a{opacity:1}
.lp-h{outline:2px dashed #2B6BFF!important;outline-offset:3px}.lp-s{outline:3px solid #2B6BFF!important;outline-offset:3px}
[contenteditable]{outline:3px solid #0B7A4B!important;outline-offset:4px;cursor:text!important;user-select:text!important;-webkit-user-select:text!important}
#lp-bar{position:absolute;z-index:9999;display:flex;gap:2px;background:#1d2433;color:#fff;border-radius:10px;padding:4px;font:600 14px/1 system-ui;box-shadow:0 8px 24px rgba(0,0,0,.35)}#lp-bar b{padding:9px 8px;font-weight:600;white-space:nowrap;max-width:170px;overflow:hidden;text-overflow:ellipsis}#lp-bar button{min-width:34px;height:32px;padding:0 7px;border-radius:7px;color:#fff;font:600 15px/1 system-ui;cursor:pointer}#lp-bar button:hover{background:#3a4560}#lp-bar .grip{cursor:grab;touch-action:none}
#lp-line{position:absolute;z-index:9998;background:#2B6BFF;border-radius:4px;pointer-events:none}#lp-size{position:absolute;z-index:9999;width:20px;height:20px;border-radius:50%;background:#2B6BFF;border:3px solid #fff;cursor:nwse-resize;touch-action:none}
.lp-drop{outline:4px solid #0B7A4B!important}`; document.head.append(css);
let hov, sel, bar, sizer, editing;
const find = t => t.closest && (t.closest('[data-e],[data-img],[data-btn],[data-item],[data-goto],[data-sec]'));
const info = t => { const g = a => { const x = t.closest(`[data-${a}]`); return x ? x.dataset[a] : ''; }; const im = t.closest('[data-img]'); return { e: g('e'), img: im ? im.dataset.e : '', btn: g('btn'), item: g('item'), sec: g('sec'), goto: g('goto') }; };
addEventListener('pointermove', e => { const t = find(e.target); if (t === hov || editing) return; hov && hov.classList.remove('lp-h'); hov = t; t && t.classList.add('lp-h'); });
document.addEventListener('click', e => { if (e.target.closest('#lp-bar,.arrows')) return; e.preventDefault(); e.stopPropagation(); if (editing && editing.contains(e.target)) return; const t = find(e.target); if (!t) return; const i = info(e.target), twice = sel && i.e && sel.dataset.e === i.e; P.pick(i); if (i.e && !i.img && (twice || e.detail > 1)) type(e.target.closest('[data-e]')); }, true);
document.addEventListener('submit', e => e.preventDefault(), true);
const type = el => {
  if (!el || editing === el) return; stop(); editing = el; el.setAttribute('contenteditable', 'plaintext-only'); if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true'; el.focus(); const r = getSelection(); r.selectAllChildren(el);
  el.oninput = () => P.typed(el.dataset.e, el.innerText.replace(/\n$/, ''));
  el.onkeydown = ev => { ev.stopPropagation(); if (ev.key === 'Escape') stop(); if (ev.key === ' ' && el.closest('button,summary')) { ev.preventDefault(); document.execCommand('insertText', false, ' '); } if (ev.key === 'Enter' && !ev.shiftKey && !/\/(text|a|lead|why|title)$/.test(el.dataset.e)) { ev.preventDefault(); stop(); } };
  el.onkeyup = ev => { if (ev.key === ' ') ev.preventDefault(); }; el.onpaste = ev => { ev.preventDefault(); document.execCommand('insertText', false, ev.clipboardData.getData('text/plain')); }; el.onblur = stop;
};
const stop = () => { if (!editing) return; const e = editing; editing = null; e.removeAttribute('contenteditable'); e.oninput = e.onkeydown = e.onblur = e.onkeyup = null; P.typedEnd(); };
const box = el => { const r = el.getBoundingClientRect(); return { l: r.left + scrollX, t: r.top + scrollY, w: r.width, h: r.height }; };
const place = () => { if (!bar || !sel) return; const own = bar.host.isConnected ? bar.host : sel, b = box(own); const top = b.t - 48; bar.style.top = Math.max(scrollY + 6, top < scrollY + 6 ? Math.min(b.t + 8, b.t + b.h - 44) : top) + 'px'; bar.style.left = Math.max(6, Math.min(innerWidth - bar.offsetWidth - 10, b.l)) + 'px'; if (sizer) { sizer.style.left = b.l + b.w - 10 + 'px'; sizer.style.top = b.t + b.h - 10 + 'px'; } };
addEventListener('scroll', () => { place(); P.scrolled(scrollY); }, { passive: true }); addEventListener('resize', place);
document.querySelectorAll('.apps .stage').forEach(s => s.addEventListener('scroll', place, { passive: true }));
const mk = (t, title, f, c) => { const b = document.createElement('button'); b.textContent = t; b.title = title; b.setAttribute('aria-label', title); if (c) b.className = c; if (f) b.onclick = f; return b; };
const tools = (host, path, name, isSec) => {
  bar && bar.remove(); sizer && sizer.remove(); sizer = null; bar = document.createElement('div'); bar.id = 'lp-bar'; bar.host = host;
  const g = mk('⠿', 'Drag to move', null, 'grip'), n = document.createElement('b'); n.textContent = name; bar.append(g, n, mk('↑', 'Move up', () => P.nudge(path, -1)), mk('↓', 'Move down', () => P.nudge(path, 1)), mk('⧉', 'Duplicate', () => P.dup(path)), mk('+', isSec ? 'Add a section below' : 'Add another', () => P.addAfter(path)), mk(P.isOff(path) ? 'Show' : 'Hide', 'Show or hide', () => P.toggle(path)), mk('✕', 'Delete', () => P.del(path)));
  document.body.append(bar); drag(g, host, path, isSec);
  if (host.closest('.table') && !isSec) { sizer = document.createElement('div'); sizer.id = 'lp-size'; document.body.append(sizer); let x, w; sizer.onpointerdown = e => { sizer.setPointerCapture(e.pointerId); x = e.clientX; w = host.offsetWidth; const T = host.parentNode.clientWidth; sizer.onpointermove = m => { const v = Math.max(5, Math.min(90, (w + m.clientX - x) / T * 100 / (innerWidth <= 900 ? 1.5 : 1))); host.style.setProperty('--w', v); host.dataset.w = v.toFixed(1); place(); }; sizer.onpointerup = () => { sizer.onpointermove = null; if (host.dataset.w) P.set(path + '/w', +host.dataset.w, 1); }; }; }
  place();
};
const drag = (grip, host, path, isSec) => { grip.onpointerdown = e => {
  e.preventDefault(); grip.setPointerCapture(e.pointerId); const base = path.replace(/\/[^/]*$/, ''), sibs = isSec ? $$('[data-sec]') : $$('[data-item]').filter(x => x.dataset.item.replace(/\/[^/]*$/, '') === base), line = document.createElement('div'); line.id = 'lp-line'; document.body.append(line); host.style.opacity = .45; let to = -1, raf, y = 0;
  const roll = () => { if (y < 70) scrollBy(0, -14); else if (y > innerHeight - 70) scrollBy(0, 14); raf = requestAnimationFrame(roll); }; raf = requestAnimationFrame(roll);
  grip.onpointermove = m => { y = m.clientY; let best = 1e9; sibs.forEach((s, i) => { const b = box(s), X = m.clientX + scrollX, Y = m.clientY + scrollY, row = !isSec && sibs.length > 1 && Math.abs(box(sibs[0]).t - box(sibs[1]).t) < 20; [0, 1].forEach(end => { const lx = row ? b.l + end * b.w : b.l + b.w / 2, ly = row ? b.t + b.h / 2 : b.t + end * b.h, d = Math.hypot((X - lx) * (row ? 1 : .2), Y - ly); if (d < best) { best = d; to = i + end; line.style.cssText = row ? `left:${lx - 3}px;top:${b.t}px;width:6px;height:${b.h}px` : `left:${b.l}px;top:${ly - 3}px;width:${b.w}px;height:6px`; } }); }); };
  grip.onpointerup = grip.onpointercancel = () => { cancelAnimationFrame(raf); line.remove(); host.style.opacity = ''; grip.onpointermove = null; const from = sibs.indexOf(host); if (to >= 0 && to !== from && to !== from + 1) P.move(path, (isSec ? sibs[to] && sibs[to].dataset.sec : sibs[to] && sibs[to].dataset.item) || null); };
}; };
/* prints on the table are dragged straight away */
$$('.table figure').forEach(f => { let x, y, l, t, go; f.addEventListener('pointerdown', e => { if (e.button) return; x = e.clientX; y = e.clientY; l = f.offsetLeft; t = f.offsetTop; go = false; f.setPointerCapture(e.pointerId); f.onpointermove = m => { const dx = m.clientX - x, dy = m.clientY - y; if (!go && Math.hypot(dx, dy) < 5) return; go = true; const T = f.parentNode, k = innerWidth <= 900 ? .88 : 1; f.style.setProperty('--x', (l + dx) / T.clientWidth * 100 / k); f.style.setProperty('--y', (t + dy) / T.clientHeight * 100); place(); }; }); f.addEventListener('pointerup', () => { f.onpointermove = null; if (go) P.setMany(f.dataset.item, { x: +parseFloat(f.style.getPropertyValue('--x')).toFixed(1), y: +parseFloat(f.style.getPropertyValue('--y')).toFixed(1) }); }); });
/* drop a photo from the computer onto any photo */
let over; addEventListener('dragover', e => { e.preventDefault(); const t = e.target.closest && e.target.closest('[data-img]'); if (t !== over) { over && over.classList.remove('lp-drop'); over = t; t && t.classList.add('lp-drop'); } });
addEventListener('drop', e => { e.preventDefault(); if (over && e.dataTransfer.files[0]) P.dropFile(over.dataset.e, e.dataTransfer.files[0]); over && over.classList.remove('lp-drop'); over = null; });
addEventListener('keydown', e => { if (editing) return; if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? P.redo() : P.undo(); } });
window.LPF = {
  select(path, scroll) {
    sel && sel.classList.remove('lp-s'); bar && bar.remove(); bar = null; sizer && sizer.remove(); sizer = null; if (!path) { sel = null; return; }
    let el = document.querySelector(`[data-e="${q(path)}"],[data-btn="${q(path)}"],[data-item="${q(path)}"],[data-sec="${q(path)}"],[data-goto="${q(path)}"]`); if (!el) { sel = null; return; }
    sel = el; el.classList.add('lp-s'); const it = el.closest('[data-item]'), sc = el.closest('[data-sec]'); const ring = el.closest('.ring figure'); if (ring) ring.closest('.video').ringGo($$('figure', ring.parentNode).indexOf(ring));
    if (it) tools(it, it.dataset.item, P.nameOf(it.dataset.item)); else if (sc) tools(sc, sc.dataset.sec, P.nameOf(sc.dataset.sec), true);
    if (scroll) { const r = el.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 20) scrollBy({ top: r.top - Math.max(80, (innerHeight - r.height) / 2), behavior: scroll === 2 ? 'auto' : 'smooth' }); const st = el.closest('.apps .stage'); if (st && it) st.scrollLeft += it.getBoundingClientRect().left - 60; }
    setTimeout(place, 50);
  },
  text(path, v) { $$(`[data-e="${q(path)}"]`).forEach(e => { if (e !== editing) e.innerText = v; }); place(); },
  css(id, v) { const s = document.getElementById(id); if (s) s.textContent = v; setTimeout(place, 60); },
  pop: o => window.LPx.pop && window.LPx.pop(o), tab: n => window.LPx.tab && window.LPx.tab(n)
};
P.ready(window);
})();
