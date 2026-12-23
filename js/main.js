(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const root = document.documentElement;
const LP = window.LP || {}, AN = LP.anim || {}, edit = !!window.LP_EDIT, on = k => AN[k] !== false;
const calm = edit || AN.on === false || matchMedia('(prefers-reduced-motion: reduce)').matches;
const X = window.LPx = {};
const G = window.gsap, ST = window.ScrollTrigger;
const motion = !!(G && ST) && !calm;
const small = () => innerWidth <= 900;
let lenis = null;
if (G && ST) { G.registerPlugin(ST); ST.config({ ignoreMobileResize: true }); }
if (motion) {
  root.classList.add('anim'); G.globalTimeline.timeScale(Math.max(.2, (AN.speed || 100) / 100));
  if (on('smooth') && window.Lenis && matchMedia('(pointer:fine)').matches) {
    lenis = new Lenis({ lerp: .12 });
    lenis.on('scroll', ST.update);
    G.ticker.add(t => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0);
  }
}
const goTo = el => { const y = el.id === 'top' ? 0 : el.getBoundingClientRect().top + scrollY ; lenis ? lenis.scrollTo(y, { duration: 1.1 }) : scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); };

/* ---------- eyes follow the pointer, blink, and ears twitch ---------- */
const eyes = $$('.eye').map(e => ({ svg: e.ownerSVGElement, p: $('.pupil', e), cx: +e.dataset.cx, cy: +e.dataset.cy, x: 0, y: 0 }));
let mx = innerWidth / 2, my = innerHeight * .7, blink = 1, heroOpen = 1, typing = null;
addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
const look = () => {
  let tx = mx, ty = my;
  if (typing && document.activeElement === typing) { const r = typing.getBoundingClientRect(); tx = r.left + 40; ty = r.top + r.height / 2; }
  let last = null, m = null, vis = false;
  for (const e of eyes) {
    if (e.svg !== last) { last = e.svg; const r = last.getBoundingClientRect(); vis = r.bottom > 0 && r.top < innerHeight; m = vis ? last.getScreenCTM() : null; }
    if (!vis || !m) continue;
    const sx = m.a * e.cx + m.e, sy = m.d * e.cy + m.f, dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1;
    const k = 14 * Math.min(1, d / 220) * (e.svg.id === 'logo' ? heroOpen : 1);
    e.x += (dx / d * k - e.x) * .16; e.y += (dy / d * k - e.y) * .16;
    e.p.setAttribute('transform', `translate(${e.x.toFixed(2)} ${(e.y + e.cy * (1 - blink)).toFixed(2)}) scale(1 ${blink.toFixed(3)})`);
  }
};
if (motion) {
  if (on('eyes')) G.ticker.add(look);
  const o = { v: 1 }, up = () => { blink = o.v; };
  const doBlink = () => { if (heroOpen > .9) G.timeline({ onUpdate: up }).to(o, { v: .06, duration: .08 }).to(o, { v: 1, duration: .16 }); G.delayedCall(2.4 + Math.random() * 3.5, doBlink); };
  if (on('eyes') && on('blink')) G.delayedCall(3, doBlink);
  $$('.face').forEach(f => f.addEventListener('pointerenter', () => G.fromTo($$('[data-l^=ear]', f), { rotation: 0 }, { rotation: i => i ? 14 : -14, duration: .12, yoyo: true, repeat: 3, ease: 'sine.inOut' })));
}
document.addEventListener('focusin', e => { typing = e.target.matches('input,select,textarea') ? e.target : null; });

/* ---------- hero: the logo wakes up, then you go in through its eye ---------- */
const logo = $('#logo'), laal = $('#laal'), EYE = [1180, 402], hero = $('.hero');
let cam = {}, camP = 0;
const setCam = () => {
  const vw = innerWidth, vh = logo.parentNode.clientHeight, a = vh / vw, tall = a > 1.05;
  laal.setAttribute('transform', tall ? 'translate(518 -292)' : '');
  const w0 = tall ? 967 / .9 : Math.max(1480 / .88, 323 / (.42 * a));
  const cx = tall ? 1345 : 1089, mid = tall ? 250 : 372, at = tall ? .34 : .4;
  cam = { a, w0, cx, cy: mid + (.5 - at) * w0 * a, w1: 40 / Math.hypot(1, a) };
};
const drawCam = () => {
  const w = cam.w0 * Math.pow(cam.w1 / cam.w0, camP), k = (w - cam.w1) / (cam.w0 - cam.w1);
  const x = EYE[0] + (cam.cx - EYE[0]) * k, y = EYE[1] + (cam.cy - EYE[1]) * k, h = w * cam.a;
  logo.setAttribute('viewBox', `${x - w / 2} ${y - h / 2} ${w} ${h}`);
};
if (logo) {
  setCam(); drawCam(); let vwWas = innerWidth;
  addEventListener('resize', () => { if (innerWidth === vwWas && small()) return; vwWas = innerWidth; setCam(); drawCam(); });
}
if (motion && hero) {
  const zoom = on('zoom'), st = { trigger: '.hero .stage', start: 'top top', end: '+=' + (AN.zoomLen || 170) + '%', pin: true, scrub: true };
  let tl = G.timeline();
  if (logo) {
    const L = $$('#logo .lt'), by = n => L.find(l => l.dataset.l === n), intro = AN.intro || 'drop', order = ['l1', 'a1', 'a2', 'l2', 'p', 'a3', 'n', 'd', 'a4'], glints = $$('#logo .glint');
    if (intro !== 'none') {
      tl = G.timeline({ delay: .15 });
      G.set($$('#logo .pupil circle'), { attr: { r: 0 } });
      order.forEach((n, i) => {
        const at = i * .055, el = by(n);
        if (intro === 'pop') tl.fromTo(el, { scale: 0 }, { scale: 1, duration: .7, ease: 'back.out(2.6)' }, at * 1.6);
        else if (intro === 'slide') tl.fromTo(el, { x: i % 2 ? 1900 : -1900 }, { x: 0, duration: .9, ease: 'expo.out' }, at * 1.4);
        else if (intro === 'spin') tl.fromTo(el, { scale: 0, rotation: i % 2 ? 260 : -260, transformOrigin: '50% 50%' }, { scale: 1, rotation: 0, duration: .9, ease: 'back.out(1.5)' }, at * 1.4);
        else if (intro === 'rise') tl.fromTo(el, { y: 700, opacity: 0 }, { y: 0, opacity: 1, duration: .9, ease: 'power4.out' }, at * 1.6);
        else tl.fromTo(el, { y: -700, scaleY: 1.3 }, { y: 0, scaleY: 1, duration: .5, ease: 'power3.in' }, at)
          .to(el, { scaleY: .8, scaleX: 1.1, duration: .09, ease: 'power1.out' }).to(el, { scaleY: 1, scaleX: 1, duration: .55, ease: 'elastic.out(1.1,.45)' });
      });
      tl.from([by('earL'), by('earR')], { scale: 0, y: 60, duration: .7, ease: 'elastic.out(1,.5)', stagger: .09 }, 1.05)
        .from(by('nose'), { scale: 0, duration: .5, ease: 'back.out(3)' }, 1.15)
        .to($$('#logo .pupil circle:not(.glint)'), { attr: { r: 24 }, duration: .45, ease: 'back.out(2.4)' }, 1.3)
        .to(glints, { attr: { r: 6 }, duration: .3 }, 1.5)
        .from(by('star'), { scale: 0, rotation: -180, transformOrigin: '50% 50%', duration: .9, ease: 'back.out(2)' }, 1.4)
        .from('.hero-copy', { yPercent: 40, autoAlpha: 0, duration: .7, ease: 'power3.out' }, 1);
    }
    L.forEach(l => l.addEventListener('pointerenter', () => { if (tl.isActive() || camP > .01) return; G.timeline({ overwrite: true }).to(l, { y: -34, scaleY: 1.12, duration: .16, ease: 'power2.out' }).to(l, { y: 0, scaleY: 1, duration: .7, ease: 'bounce.out' }); }));
    if (zoom) ST.create({ ...st, onUpdate: s => {
      if (s.progress > 0 && tl.isActive()) tl.progress(1);
      camP = G.parseEase('power1.in')(clamp(s.progress / .94, 0, 1)); heroOpen = 1 - clamp(s.progress * 4, 0, 1);
      glints.forEach(g => g.style.opacity = 1 - clamp((s.progress - .35) * 5, 0, 1)); drawCam();
    } });
  } else {
    tl.from('.hero-copy', { y: 60, autoAlpha: 0, duration: .9, ease: 'power3.out' }).from('.hm', { scale: 1.15, duration: 1.6, ease: 'power2.out' }, 0);
    if (zoom) G.to('.hero-media', { scale: 1.35, yPercent: 10, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }
  if (zoom && logo) G.to('.hero-copy', { y: -60, autoAlpha: 0, immediateRender: false, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=28%', scrub: true } });
}

/* ---------- social: posts burst past you, then the phone runs a month of content ---------- */
if (motion) $$('.social').forEach(sec => {
  const b = on('burst') ? $$('.burst img', sec) : [], li = $$('.s-steps li', sec), ch = $$('.s-chan li', sec), feed = $('.feed', sec), scr = $('.scr', sec), posts = $$('.post', sec), step = 3.28 / Math.max(1, li.length);
  const title = $('.s-title', sec) || document.createElement('i');
  const tl = G.timeline({ scrollTrigger: { trigger: $('.stage', sec), start: 'top top', end: '+=' + (AN.socialLen || 420) + '%', pin: true, scrub: .4, invalidateOnRefresh: true }, onUpdate: () => {
    const mid = scr.getBoundingClientRect(), y = mid.top + mid.height * .42;
    let on = 0; posts.forEach((p, i) => { if (p.getBoundingClientRect().top < y) on = i; });
    ch.forEach((c, i) => c.classList.toggle('on', i === on));
  } });
  b.forEach((im, i) => {
    const a = i / b.length * Math.PI * 2 + .5, at = (i * 5 % b.length) * .055;
    G.set(im, { xPercent: -50, yPercent: -50 });
    tl.fromTo(im, { x: () => Math.cos(a) * innerWidth * .05, y: () => Math.sin(a) * innerHeight * .05, scale: .08, rotation: 0 },
      { x: () => Math.cos(a) * innerWidth * .85, y: () => Math.sin(a) * innerHeight * .95, scale: 1.9, rotation: (i % 2 ? 1 : -1) * 14, duration: .8, ease: 'power2.in' }, at)
      .fromTo(im, { opacity: 0 }, { opacity: 1, duration: .12, ease: 'none' }, at).to(im, { opacity: 0, duration: .1, ease: 'none' }, at + .72);
  });
  tl.fromTo(title, { scale: .72 }, { scale: 1, duration: 1.1, ease: 'power1.out' }, 0)
    .to(title, { scale: 1.5, autoAlpha: 0, duration: .35, ease: 'power2.in' }, 1.25)
    .set($('.s-main', sec), { visibility: 'visible' }, 1.5)
    .from($('.phone', sec), { y: () => innerHeight, rotation: 16, duration: .6, ease: 'power3.out' }, 1.5)
    .from($('.s-chan', sec), { x: 120, autoAlpha: 0, duration: .4 }, 1.8)
    .to(feed, { y: () => -(feed.scrollHeight - scr.clientHeight), duration: 3, ease: 'none' }, 2.1);
  li.forEach((l, i) => {
    tl.fromTo(l, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: .22, ease: 'power2.out' }, 1.85 + i * step);
    if (i < li.length - 1) tl.to(l, { opacity: 0, y: -50, duration: .2, ease: 'power2.in' }, 1.85 + i * step + step - .2);
  });
});

/* headings gain weight as they arrive */
if (motion && on('headings')) $$('.h').filter(h => !h.closest('.apps') && !/font-weight/.test(($('#lp-styles') || {}).textContent && h.dataset.e ? ($('#lp-styles').textContent.split(`"${h.dataset.e}"`)[1] || '').split('}')[0] : '')).forEach(h => G.fromTo(h, { fontWeight: 400 }, { fontWeight: 800, ease: 'none', scrollTrigger: { trigger: h, start: 'top 95%', end: 'top 45%', scrub: true } }));

/* ---------- website deck ---------- */
if (motion) $$('.deck').forEach(deck => {
  const cards = $$('.site', deck);
  cards.forEach((c, i) => {
    $$('.tall', c).forEach(im => G.to(im, { y: () => -(im.offsetHeight - im.parentNode.clientHeight), ease: 'none', scrollTrigger: { trigger: c, start: 'top 60%', end: () => '+=' + innerHeight * 1.5, scrub: .5, invalidateOnRefresh: true } }));
    if (on('deck') && i < cards.length - 1) G.to(c, { scale: .92, rotation: i % 2 ? .8 : -.8, ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 90', scrub: true } });
  });
});
if (!on('deck')) root.classList.add('flat-deck');

/* ---------- apps: sideways gallery ---------- */
if (motion && on('sideways')) G.matchMedia().add('(min-width:901px)', () => { $$('.apps').forEach(sec => {
  const t = $('.track', sec), dist = () => Math.max(1, t.scrollWidth - innerWidth); $('.stage', sec).style.overflow = 'hidden';
  const run = G.to(t, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: $('.stage', sec), start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .3, invalidateOnRefresh: true } });
  $$('.ph', sec).forEach((p, i) => G.fromTo(p, { y: i % 2 ? 190 : -190 }, { y: 0, ease: 'none', scrollTrigger: { trigger: p.closest('.phones'), containerAnimation: run, start: 'left 95%', end: 'left 25%', scrub: true } }));
  $$('.shot img', sec).forEach(p => G.fromTo(p, { rotation: 5, scale: .86 }, { rotation: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: run, start: 'left 100%', end: 'left 45%', scrub: true } }));
}); });

/* ---------- design table: deal the prints, then let people move them ---------- */
$$('.table').forEach(table => {
  const figs = $$('figure', table); let z = 10;
  if (motion && on('deal') && figs.length) G.from(figs, { scrollTrigger: { trigger: table, start: 'top 62%' }, x: i => table.clientWidth / 2 - figs[i].offsetLeft - figs[i].offsetWidth / 2, y: i => table.clientHeight * .9 - figs[i].offsetTop, rotation: 0, duration: 1, ease: 'power3.out', stagger: .07, clearProps: 'transform' });
  if (!edit) figs.forEach(f => {
    let px, py, ox = 0, oy = 0, vx = 0, vy = 0, on = false, raf;
    const put = () => { f.style.translate = `${ox}px ${oy}px`; };
    f.addEventListener('pointerdown', e => { on = true; px = e.clientX; py = e.clientY; vx = vy = 0; cancelAnimationFrame(raf); f.style.zIndex = ++z; f.style.scale = 1.06; f.classList.add('held'); f.setPointerCapture(e.pointerId); if (e.pointerType === 'mouse') e.preventDefault(); });
    f.addEventListener('pointermove', e => { if (!on) return; vx = e.clientX - px; vy = e.clientY - py; ox += vx; oy += vy; px = e.clientX; py = e.clientY; put(); });
    const drop = () => { if (!on) return; on = false; f.style.scale = 1; f.classList.remove('held'); if (calm) return; const go = () => { vx *= .92; vy *= .92; ox += vx; oy += vy; const r = f.offsetWidth * .5; ox = clamp(ox, -f.offsetLeft - r, table.clientWidth - f.offsetLeft - r); oy = clamp(oy, -f.offsetTop - r, table.clientHeight - f.offsetTop - r); put(); if (Math.hypot(vx, vy) > .3) raf = requestAnimationFrame(go); }; go(); };
    f.addEventListener('pointerup', drop); f.addEventListener('pointercancel', drop);
  });
});

/* ---------- video ring, and the player it opens ---------- */
const lb = $('.lb');
const watch = v => { if (!lb) return; const y = (v.match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/) || [])[1], box = $('div', lb), m = document.createElement(y ? 'iframe' : 'video'); m.src = y ? `https://www.youtube-nocookie.com/embed/${y}?autoplay=1` : v; if (y) m.allow = 'autoplay; fullscreen'; else { m.controls = m.autoplay = m.playsInline = true; } box.replaceChildren(m); lb.showModal(); };
if (lb) lb.addEventListener('close', () => $('div', lb).replaceChildren());
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));
$$('.video').forEach(sec => {
  const wrap = $('.ringwrap', sec), ring = $('.ring', sec), fig = $$('figure', ring), n = fig.length; if (!n) return;
  const slots = Math.max(8, n), st = 360 / slots, max = (n - 1) * st, loop = n >= 8;
  let rot = 0, goal = 0, front = -1, drag = false, px = 0, moved = 0, seen = false, sy = scrollY, last = 0;
  const place = () => { const r = ring.offsetWidth / 2 / Math.tan(Math.PI / slots) + 26; fig.forEach((f, i) => f.style.transform = `rotateY(${-i * st}deg) translateZ(${-r}px)`); ring.dataset.r = r; };
  const now = $('.now', sec), cap = () => { const i = ((Math.round(rot / st) % slots) + slots) % slots; if (i === front || !fig[i]) return; front = i; const d = fig[i].dataset; $('b', now).textContent = d.t; $('span', now).textContent = d.d ? d.d + '.' : ''; const a = $('a', now), w = $('.watch', now); a.hidden = !d.u; if (d.u) a.href = d.u; w.hidden = !d.v; w.onclick = () => watch(d.v); };
  const paint = () => { ring.style.transform = `translateZ(${ring.dataset.r}px) rotateY(${rot}deg)`; cap(); };
  const lim = () => { if (!loop) goal = clamp(goal, 0, max); };
  place(); paint(); addEventListener('resize', () => { place(); paint(); });
  const tick = t => { if (!seen) return; const dt = last ? Math.min(50, t - last) / 1000 : 0; last = t; if (motion) { goal += (scrollY - sy) * .05 + (drag ? 0 : dt * (AN.ringAuto || 0)); } sy = scrollY; if (!drag && !(motion && AN.ringAuto > 0)) { const s = Math.round(goal / st) * st; goal += (s - goal) * .035; } lim(); rot += (goal - rot) * (calm ? 1 : .11); paint(); requestAnimationFrame(tick); };
  new IntersectionObserver(e => { const was = seen; seen = e[0].isIntersecting; sy = scrollY; last = 0; if (seen && !was) requestAnimationFrame(tick); }).observe(wrap);
  if (!edit) {
    wrap.addEventListener('pointerdown', e => { drag = true; moved = 0; px = e.clientX; wrap.setPointerCapture(e.pointerId); });
    wrap.addEventListener('pointermove', e => { if (!drag) return; moved += Math.abs(e.clientX - px); goal -= (e.clientX - px) * .09; px = e.clientX; });
    const end = () => { if (drag && moved < 6 && fig[front] && fig[front].dataset.v) watch(fig[front].dataset.v); drag = false; }; wrap.addEventListener('pointerup', end); wrap.addEventListener('pointercancel', () => { drag = false; });
  }
  const [a, b] = $$('.arrows button', sec); a.onclick = () => { goal = Math.round(goal / st) * st - st; lim(); }; b.onclick = () => { goal = Math.round(goal / st) * st + st; lim(); };
  sec.ringGo = i => { goal = rot = i * st; paint(); };
});

/* ears peek over the red sections */
if (motion && on('earsPeek')) $$('.peek').forEach(p => G.fromTo($$('i', p), { yPercent: 0 }, { yPercent: -34, y: 0, ease: 'back.out(2.2)', duration: .7, stagger: .12, scrollTrigger: { trigger: p, start: 'top 78%', toggleActions: 'play none none reverse' } }));

/* ---------- services ---------- */
const toggleSv = (li, open) => { li.classList.toggle('open', open); $('button', li).setAttribute('aria-expanded', open); };
$$('.sv-list').forEach(L => { $$('.sv', L).forEach((li, i, all) => { $('button', li).onclick = () => { const o = !li.classList.contains('open'); all.forEach(x => toggleSv(x, x === li && o)); setTimeout(() => ST && ST.refresh(), 560); }; });
if ($('.sv', L)) toggleSv($('.sv', L), true); });

/* ---------- process: a red panda tail grows down the page ---------- */
$$('.tail').forEach((tail, ti) => {
  const svg = $('svg', tail), NS = 'http://www.w3.org/2000/svg'; let mask, len, tip, path, t;
  const mk = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; };
  const grow = p => { if (!mask) return; mask.style.strokeDashoffset = len * (1 - p); const q = path.getPointAtLength(len * p); tip.setAttribute('cx', q.x); tip.setAttribute('cy', q.y); };
  const build = () => {
    svg.textContent = ''; const w = tail.clientWidth, h = tail.clientHeight, s = small(), sw = s ? 34 : clamp(w * .062, 54, 84);
    const cx = s ? 30 : w / 2, amp = s ? 11 : w * .075, pts = [[cx, 0]];
    $$('li', tail).forEach((l, i) => pts.push([cx + (i % 2 ? -1 : 1) * amp, l.offsetTop + l.offsetHeight / 2]));
    pts.push([cx, h - sw / 2]);
    let d = `M${pts[0]}`; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [x, y] = pts[i], m = (b + y) / 2; d += `C${a} ${m} ${x} ${m} ${x} ${y}`; }
    const defs = mk('defs', {}, svg), mm = mk('mask', { id: 'tm' + ti, maskUnits: 'userSpaceOnUse', x: 0, y: -100, width: w, height: h + 200 }, defs);
    mask = mk('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': sw, 'stroke-linecap': 'round' }, mm); len = mask.getTotalLength(); mask.style.strokeDasharray = len;
    const g = mk('g', { mask: `url(#tm${ti})` }, svg);
    path = mk('path', { d, fill: 'none', stroke: 'var(--red)', 'stroke-width': sw }, g);
    mk('path', { d, fill: 'none', stroke: 'var(--sun)', 'stroke-width': sw, 'stroke-dasharray': `${sw * .5} ${sw * 1.15}` }, g);
    tip = mk('circle', { r: sw / 2, fill: 'var(--fur)' }, svg); grow(t ? t.progress : 1);
  };
  build(); document.fonts && document.fonts.ready.then(build);
  if (motion && on('tail')) { t = ST.create({ trigger: tail, start: 'top 70%', end: 'bottom 75%', scrub: true, onUpdate: s => grow(s.progress), onRefresh: s => { build(); grow(s.progress); } }); grow(0); }
  else addEventListener('resize', build);
});
if (motion) $$('.merge path').forEach(p => { p.setAttribute('pathLength', 1); G.fromTo(p, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: p.closest('.merge'), start: 'top 80%', end: 'bottom 60%', scrub: true } }); });

/* ---------- nav ---------- */
const menu = $('#menu'), mb = $('.menu-b');
const setMenu = o => { menu.hidden = !o; mb.textContent = o ? 'Close' : 'Menu'; mb.setAttribute('aria-expanded', o); lenis && (o ? lenis.stop() : lenis.start()); document.body.style.overflow = o ? 'hidden' : ''; };
mb.onclick = () => setMenu(menu.hidden);
addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mb.focus(); } });
let ly = 0; const nav = $('#nav');
X.menu = setMenu;
const side = $('.side'), sideState = () => { side.classList.toggle('top', scrollY < innerHeight * .5); }; sideState();
addEventListener('scroll', () => { const y = scrollY; sideState(); if (Math.abs(y - ly) > 8) { nav.classList.toggle('up', y > ly && y > 300 && menu.hidden); ly = y; } }, { passive: true });
const links = $$('.nav nav a');
{ const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50%' }); links.forEach(a => { const t = a.hash && a.hash.length > 1 && document.getElementById(a.hash.slice(1)); if (t) io.observe(t); }); }

/* ---------- packages: filter, and cards lean towards the pointer ---------- */
$$('.packs').forEach(sec => $$('.flt button', sec).forEach((b, i, all) => { b.onclick = () => {
  all.forEach(x => x.setAttribute('aria-pressed', x === b));
  const show = $$('.pk', sec).filter(c => { c.hidden = !(b.dataset.f === 'all' || c.dataset.g === b.dataset.f || c.dataset.g === 'all'); return !c.hidden; });
  if (motion) G.fromTo(show, { scale: .9, rotation: i => i % 2 ? 2 : -2 }, { scale: 1, rotation: 0, duration: .5, ease: 'back.out(2)', stagger: .04, clearProps: 'transform' });
  ST && ST.refresh();
}; }));
if (motion && on('tilt') && matchMedia('(hover:hover)').matches) $$('.pk').forEach(c => { const a = $('article', c);
  c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); a.style.transform = `rotateX(${((e.clientY - r.top) / r.height - .5) * -7}deg) rotateY(${((e.clientX - r.left) / r.width - .5) * 9}deg)`; });
  c.addEventListener('pointerleave', () => { a.style.transform = ''; }); });

/* ---------- how a section arrives ---------- */
if (motion) $$('[data-enter]').forEach(sec => {
  if (sec.matches('.hero,.social,.apps')) return;
  const k = sec.dataset.enter, el = [...((sec.querySelector(':scope > .wrap') || sec).children)].filter(x => !x.matches('.peek')), c = { rise: { y: 90, autoAlpha: 0 }, fade: { autoAlpha: 0 }, pop: { scale: .6, autoAlpha: 0 }, left: { x: -160, autoAlpha: 0 }, right: { x: 160, autoAlpha: 0 }, zoom: { scale: 1.5, autoAlpha: 0 }, spin: { rotation: -12, y: 80, autoAlpha: 0 } }[k];
  if (c && el.length) G.from(el, { ...c, duration: .9, ease: k === 'pop' ? 'back.out(1.8)' : 'power3.out', stagger: .12, clearProps: 'all', scrollTrigger: { trigger: sec, start: 'top 72%' } });
});

/* ---------- things that float over the page ---------- */
if (motion && AN.ambient && AN.ambient !== 'none') {
  const cv = document.createElement('canvas'), x = cv.getContext('2d'), kind = AN.ambient, st = getComputedStyle(root), cols = ['--red', '--sun', '--pink', '--leaf', '--sky'].map(v => st.getPropertyValue(v)); cv.className = 'amb'; document.body.append(cv);
  let W, H; const size = () => { const d = Math.min(2, devicePixelRatio); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); }; size(); addEventListener('resize', size);
  const P = Array.from({ length: small() ? 14 : 26 }, (_, i) => ({ x: Math.random(), y: Math.random(), s: .4 + Math.random() * .8, p: Math.random() * 6.3, c: cols[i % cols.length] }));
  G.ticker.add((t, dt) => { x.clearRect(0, 0, W, H); for (const q of P) { const up = kind === 'bubbles', v = dt / 1000 * .05 * q.s; q.y += up ? -v : v; if (q.y > 1.05) q.y = -.05; if (q.y < -.05) q.y = 1.05; const X = (q.x + Math.sin(t * .6 + q.p) * .02) * W, Y = q.y * H, r = 9 * q.s; x.save(); x.translate(X, Y); x.globalAlpha = .75; x.fillStyle = x.strokeStyle = kind === 'snow' ? '#fff' : q.c; x.beginPath();
    if (kind === 'stars') { x.rotate(t * .4 + q.p); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; x.lineTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3); x.quadraticCurveTo(0, 0, Math.cos(a + Math.PI / 2) * r * 1.3, Math.sin(a + Math.PI / 2) * r * 1.3); } x.fill(); }
    else if (kind === 'confetti') { x.rotate(t * 1.2 + q.p); x.scale(1, Math.cos(t * 2 + q.p)); x.fillRect(-r / 2, -r, r, r * 1.6); }
    else if (kind === 'bubbles') { x.lineWidth = 2; x.arc(0, 0, r * 1.5, 0, 7); x.stroke(); }
    else { x.arc(0, 0, r * .5, 0, 7); x.fill(); } x.restore(); } });
}

/* ---------- forms ---------- */
const people = LP.people || [], fE = $('#f-enquiry'), fC = $('#f-call'), svc = LP.services || [], byId = id => people.find(p => p.id === id) || people[0] || { name: '', whatsapp: '', email: '' };
const label = k => (svc.find(s => s.id === k) || {}).name || k;
const who = ks => { const h = [...new Set(ks.map(k => (svc.find(s => s.id === k) || {}).person))]; return h.length === 1 ? byId(h[0]) : people[0] || byId(); };
const html = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const name = (form, p) => $$('.who', form).forEach(b => b.textContent = p.name);
const pack = {}, keep = {}, tabs = { enquiry: $('#t-enquiry'), call: $('#t-call') };
const tab = n => { if (!fE || !fC) return; for (const k in tabs) { const o = k === n; tabs[k].setAttribute('aria-selected', o); tabs[k].tabIndex = o ? 0 : -1; } fE.hidden = n !== 'enquiry'; fC.hidden = n !== 'call'; ST && ST.refresh(); };
X.tab = tab;
if (fC) for (const k in tabs) { tabs[k].onclick = () => tab(k); tabs[k].onkeydown = e => { if (/Arrow(Left|Right)/.test(e.key)) { const o = k === 'call' ? 'enquiry' : 'call'; tab(o); tabs[o].focus(); } }; }
const picked = () => $$('.chips input:checked', fE).map(i => i.value);
const budgets = k => { const s = svc.find(s => s.id === k); return String(s && s.budgets || '').split('\n').filter(Boolean); };
const syncBudgets = () => {
  const box = $('#budgets'); $$('select', box).forEach(s => keep[s.dataset.k] = s.value); const ks = picked(), rows = ks.map(k => { const o = [...(pack[k] ? [pack[k]] : []), ...budgets(k)], sel = o.includes(keep[k]) ? keep[k] : o[o.length - 1]; return o.length ? `<label>${html(label(k))}<select data-k="${html(k)}">${o.map(b => `<option${b === sel ? ' selected' : ''}>${html(b)}</option>`).join('')}</select></label>` : ''; }).join('');
  box.innerHTML = rows; $('.budgets', fE).hidden = !rows; name(fE, who(ks)); if (ks.length) $('[data-for=service]', fE).textContent = '';
};
const pick = (k, p) => { const i = $$('.chips input', fE).find(x => x.value === k); if (i) { i.checked = true; } if (p) { if (i) { pack[k] = p; keep[k] = p; $$('#budgets select').forEach(s => { if (s.dataset.k === k) s.remove(); }); } else fE.elements.msg.value = p + '\n' + fE.elements.msg.value; } syncBudgets(); };
const callWho = () => name(fC, who([fC.elements.service.value]));
document.addEventListener('click', e => {
  if (edit) return;
  const a = e.target.closest('a[href^="#"]'); if (!a || a.classList.contains('skip')) return; const d = a.dataset;
  if (d.do === 'none') return e.preventDefault();
  if (d.do === 'qr') { e.preventDefault(); const q = document.getElementById(d.qr); if (q) { const w = $('.shot-w', q); $('.qr-p', q).textContent = d.pack || ''; if (w) w.href = w.href.replace(/text=.*/, 'text=' + encodeURIComponent(`Hi, I have paid for ${d.pack || 'my booking'}. Here is my screenshot.`)); q.showModal(); } return; }
  const form = d.do === 'enquiry' || d.do === 'call';
  if (form && !fE) { e.preventDefault(); const p = who(d.service ? [d.service] : []); open(`https://wa.me/${p.whatsapp}?text=${encodeURIComponent(d.pack ? 'Hi, I want to book: ' + d.pack : 'Hi, I would like to talk about my project.')}`, '_blank', 'noopener'); return; }
  const id = a.getAttribute('href').slice(1) || 'top', t = document.getElementById(id) || (id === 'top' && $('main section')); if (!t) return;
  e.preventDefault(); if (menu && !menu.hidden) setMenu(false);
  if (d.do === 'enquiry') { tab('enquiry'); if (d.service) pick(d.service, d.pack); else if (d.pack) pick('', d.pack); }
  if (d.do === 'call') { tab(fC ? 'call' : 'enquiry'); if (d.service) { if (fC) { fC.elements.service.value = d.service; callWho(); } else pick(d.service); } }
  goTo(t); if (id !== 'top') history.replaceState(null, '', '#' + id);
});
if (fE) {
  $('.chips', fE).addEventListener('change', syncBudgets); name(fE, who([]));
  const F = LP.form || {};
  if (fC) {
    /* the next working days, India time */
    const ist = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })), days = [], off = F.off || [];
    for (let i = 1; days.length < (F.days || 10) && i < 90; i++) { const d = new Date(ist); d.setDate(d.getDate() + i); if (!off.includes(d.getDay())) days.push(d); }
    const f = (d, o) => d.toLocaleDateString('en-IN', o);
    $('.days').innerHTML = days.map(d => `<label class="chip"><input type="radio" name="day" value="${f(d, { weekday: 'long', day: 'numeric', month: 'long' })}"><span>${f(d, { weekday: 'short' })}<b>${d.getDate()}</b>${f(d, { month: 'short' })}</span></label>`).join('');
    $('.slots').innerHTML = (F.slots || []).map(s => `<label class="chip"><input type="radio" name="slot" value="${html(s)}"><span>${html(s)}</span></label>`).join('');
    fC.elements.service.onchange = callWho; callWho();
  }
  const check = form => {
    let bad = null; const fail = (el, box, msg) => { box.textContent = msg; if (msg && !bad) bad = el; };
    const one = (n, test, msg) => { const i = form.elements[n]; if (!i) return; const ok = test(i.value.trim()), b = i.parentNode; b.classList.toggle('bad', !ok); i.setAttribute('aria-invalid', !ok); fail(i, $('.err', b), ok ? '' : msg); };
    if (form === fE) { if (svc.length) fail($('.chips input', fE), $('[data-for=service]', form), picked().length ? '' : 'Pick at least one service.'); }
    else for (const [n, m] of [['day', 'Pick a day.'], ['slot', 'Pick a time.']]) fail($(`input[name=${n}]`), $(`[data-for=${n}]`), form.elements[n] && form.elements[n].value ? '' : m);
    one('name', v => v.length > 1, 'Enter your name.');
    one('phone', v => v.replace(/\D/g, '').length >= 10, 'Enter a phone number with at least 10 digits.');
    one('email', v => !v || /^\S+@\S+\.\S+$/.test(v), 'Check the email address, or leave it empty.');
    if (bad) { bad.focus({ preventScroll: true }); bad.scrollIntoView({ block: 'center' }); } return !bad;
  };
  [fE, fC].filter(Boolean).forEach(fm => fm.addEventListener('input', e => { const b = e.target.parentNode; if (b.classList.contains('bad')) { b.classList.remove('bad'); $('.err', b).textContent = ''; e.target.removeAttribute('aria-invalid'); } if (e.target.type === 'radio') $(`[data-for=${e.target.name}]`, fm).textContent = ''; }));
  const send = async (form, via, title, lines, to) => {
    lines = lines.filter(l => l[1]); const text = [title, '', ...lines.map(l => `${l[0]}: ${l[1]}`)].join('\n'), note = $('.note', form);
    const save = window.LPStats ? window.LPStats.enquiry({ kind: form === fE ? 'enquiry' : 'call', via, to: to.name, lines }) : Promise.resolve(false);
    if (via === 'save') { note.textContent = 'Sending…'; if (await save) { form.reset(); if (form === fE) syncBudgets(); note.textContent = `Sent. ${to.name} will get back to you.`; return; } note.textContent = 'That did not go through, so WhatsApp is opening with your details instead.'; via = 'wa'; }
    if (via === 'wa') { open(`https://wa.me/${to.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener'); note.textContent = `WhatsApp is opening in a new tab. Press send there and it reaches ${to.name}.`; }
    else { const cc = people.filter(p => p !== to && p.email).map(p => p.email).join(','); location.href = `mailto:${to.email}?${cc ? `cc=${cc}&` : ''}subject=${encodeURIComponent(title)}&body=${encodeURIComponent(text)}`; note.textContent = `Your email app is opening. If it does not, write to ${to.email}.`; }
  };
  const via = e => (e.submitter && e.submitter.dataset.via) || ($('[data-via]', e.target) || { dataset: { via: 'wa' } }).dataset.via, sub = F.subject || 'the website';
  fE.addEventListener('submit', e => { e.preventDefault(); if (!check(fE)) return; const ks = picked(), v = n => fE.elements[n].value.trim();
    send(fE, via(e), 'New enquiry for ' + sub, [['Services and budget', ks.map(k => { const s = $$('#budgets select').find(x => x.dataset.k === k); return `\n- ${label(k)}${s ? ': ' + s.value : ''}`; }).join('')], ['When', v('when')], ['Name', v('name')], ['Business', v('business')], ['Phone', v('phone')], ['Email', v('email')], ['About the work', v('msg')]], who(ks)); });
  if (fC) fC.addEventListener('submit', e => { e.preventDefault(); if (!check(fC)) return; const k = fC.elements.service.value;
    send(fC, via(e), 'Call request for ' + sub, [['About', label(k)], ['Day', fC.elements.day.value], ['Time', fC.elements.slot.value + ' IST'], ['Name', fC.elements.name.value.trim()], ['Phone', fC.elements.phone.value.trim()]], who([k])); });
}
/* ---------- WhatsApp popup: opens by itself once per visit ---------- */
const pop = $('#pop'), fab = $('.fab.wa');
if (pop && fab) {
  const W = LP.whatsapp || {}; let seen = false; try { seen = sessionStorage.getItem('lp-pop'); } catch {}
  const show = o => { pop.hidden = !o; fab.setAttribute('aria-expanded', o); if (o && !edit) try { sessionStorage.setItem('lp-pop', 1); } catch {} }; X.pop = show;
  if (!edit) {
    fab.onclick = () => show(pop.hidden); $('.x', pop).onclick = () => { show(false); fab.focus(); };
    $$('a', pop).forEach(b => b.addEventListener('click', () => setTimeout(show, 50, false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) show(false); });
    if (!seen && W.auto) setTimeout(() => { const f = document.activeElement; if (menu.hidden && !$('dialog[open]') && !(f && f.matches('input,select,textarea'))) { show(true); const y = scrollY, away = () => { if (Math.abs(scrollY - y) > innerHeight * .8) { show(false); removeEventListener('scroll', away); } }; addEventListener('scroll', away, { passive: true }); } }, (W.delay || 9) * 1000);
  }
}

if (motion) { document.fonts && document.fonts.ready.then(() => ST.refresh()); addEventListener('load', () => { ST.refresh(); const t = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (t) goTo(t); }); }
})();
