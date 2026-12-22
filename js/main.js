(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const G = window.gsap, ST = window.ScrollTrigger;
const motion = !!(G && ST) && !calm;
const small = () => innerWidth <= 900;
let lenis = null;
if (G && ST) { G.registerPlugin(ST); ST.config({ ignoreMobileResize: true }); }
if (motion) {
  root.classList.add('anim');
  if (window.Lenis && matchMedia('(pointer:fine)').matches) {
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
  G.ticker.add(look);
  const o = { v: 1 }, up = () => { blink = o.v; };
  const doBlink = () => { if (heroOpen > .9) G.timeline({ onUpdate: up }).to(o, { v: .06, duration: .08 }).to(o, { v: 1, duration: .16 }); G.delayedCall(2.4 + Math.random() * 3.5, doBlink); };
  G.delayedCall(3, doBlink);
  $$('.face').forEach(f => f.addEventListener('pointerenter', () => G.fromTo($$('[data-l^=ear]', f), { rotation: 0 }, { rotation: i => i ? 14 : -14, duration: .12, yoyo: true, repeat: 3, ease: 'sine.inOut' })));
}
document.addEventListener('focusin', e => { typing = e.target.matches('input,select,textarea') ? e.target : null; });

/* ---------- hero: the logo wakes up, then you go in through its eye ---------- */
const logo = $('#logo'), laal = $('#laal'), EYE = [1180, 402];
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
setCam(); drawCam();
let vwWas = innerWidth;
addEventListener('resize', () => { if (innerWidth === vwWas && small()) return; vwWas = innerWidth; setCam(); drawCam(); });

if (motion) {
  const L = $$('#logo .lt'), by = n => L.find(l => l.dataset.l === n);
  G.set($$('#logo .pupil circle'), { attr: { r: 0 } });
  const tl = G.timeline({ delay: .15 });
  ['l1', 'a1', 'a2', 'l2', 'p', 'a3', 'n', 'd', 'a4'].forEach((n, i) => {
    tl.fromTo(by(n), { y: -700, scaleY: 1.3 }, { y: 0, scaleY: 1, duration: .5, ease: 'power3.in' }, i * .055)
      .to(by(n), { scaleY: .8, scaleX: 1.1, duration: .09, ease: 'power1.out' }).to(by(n), { scaleY: 1, scaleX: 1, duration: .55, ease: 'elastic.out(1.1,.45)' });
  });
  tl.from([by('earL'), by('earR')], { scale: 0, y: 60, duration: .7, ease: 'elastic.out(1,.5)', stagger: .09 }, 1.05)
    .from(by('nose'), { scale: 0, duration: .5, ease: 'back.out(3)' }, 1.15)
    .to($$('#logo .pupil circle:not(.glint)'), { attr: { r: 24 }, duration: .45, ease: 'back.out(2.4)' }, 1.3)
    .to($$('#logo .glint'), { attr: { r: 6 }, duration: .3 }, 1.5)
    .from(by('star'), { scale: 0, rotation: -180, transformOrigin: '50% 50%', duration: .9, ease: 'back.out(2)' }, 1.4)
    .from('.hero-copy', { yPercent: 40, autoAlpha: 0, duration: .7, ease: 'power3.out' }, 1);
  L.forEach(l => l.addEventListener('pointerenter', () => { if (tl.isActive() || camP > .01) return; G.timeline({ overwrite: true }).to(l, { y: -34, scaleY: 1.12, duration: .16, ease: 'power2.out' }).to(l, { y: 0, scaleY: 1, duration: .7, ease: 'bounce.out' }); }));
  const glints = $$('#logo .glint');
  ST.create({ trigger: '.hero .stage', start: 'top top', end: '+=170%', pin: true, scrub: true, onUpdate: s => {
    if (s.progress > 0 && tl.isActive()) tl.progress(1);
    camP = G.parseEase('power1.in')(clamp(s.progress / .94, 0, 1)); heroOpen = 1 - clamp(s.progress * 4, 0, 1);
    glints.forEach(g => g.style.opacity = 1 - clamp((s.progress - .35) * 5, 0, 1)); drawCam();
  } });
  G.to('.hero-copy', { y: -60, autoAlpha: 0, immediateRender: false, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=28%', scrub: true } });
}

/* ---------- social: posts burst past you, then the phone runs a month of content ---------- */
if (motion) {
  const b = $$('.burst img'), li = $$('.s-steps li'), ch = $$('.s-chan li'), feed = $('.feed'), scr = $('.scr'), posts = $$('.post');
  const tl = G.timeline({ scrollTrigger: { trigger: '.social .stage', start: 'top top', end: '+=420%', pin: true, scrub: .4, invalidateOnRefresh: true }, onUpdate: () => {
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
  tl.fromTo('.s-title', { scale: .72 }, { scale: 1, duration: 1.1, ease: 'power1.out' }, 0)
    .to('.s-title', { scale: 1.5, autoAlpha: 0, duration: .35, ease: 'power2.in' }, 1.25)
    .set('.s-main', { visibility: 'visible' }, 1.5)
    .from('.phone', { y: () => innerHeight, rotation: 16, duration: .6, ease: 'power3.out' }, 1.5)
    .from('.s-chan', { x: 120, autoAlpha: 0, duration: .4 }, 1.8)
    .to(feed, { y: () => -(feed.scrollHeight - scr.clientHeight), duration: 3, ease: 'none' }, 2.1);
  li.forEach((l, i) => {
    tl.fromTo(l, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: .22, ease: 'power2.out' }, 1.85 + i * .82);
    if (i < li.length - 1) tl.to(l, { opacity: 0, y: -50, duration: .2, ease: 'power2.in' }, 1.85 + i * .82 + .62);
  });
}

/* headings gain weight as they arrive */
if (motion) $$('.h').filter(h => !h.closest('.apps')).forEach(h => G.fromTo(h, { fontWeight: 400 }, { fontWeight: 800, ease: 'none', scrollTrigger: { trigger: h, start: 'top 95%', end: 'top 45%', scrub: true } }));

/* ---------- website deck ---------- */
if (motion) {
  const cards = $$('.site');
  cards.forEach((c, i) => {
    $$('.tall', c).forEach(im => G.to(im, { y: () => -(im.offsetHeight - im.parentNode.clientHeight), ease: 'none', scrollTrigger: { trigger: c, start: 'top 60%', end: () => '+=' + innerHeight * 1.5, scrub: .5, invalidateOnRefresh: true } }));
    if (i < cards.length - 1) G.to(c, { scale: .92, rotation: i % 2 ? .8 : -.8, ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 90', scrub: true } });
  });
}

/* ---------- apps: sideways gallery ---------- */
if (motion) {
  G.matchMedia().add('(min-width:901px)', () => {
    const t = $('.track'), dist = () => t.scrollWidth - innerWidth;
    const run = G.to(t, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.apps .stage', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .3, invalidateOnRefresh: true } });
    $$('.ph').forEach((p, i) => G.fromTo(p, { y: i % 2 ? 190 : -190 }, { y: 0, ease: 'none', scrollTrigger: { trigger: '.phones', containerAnimation: run, start: 'left 95%', end: 'left 25%', scrub: true } }));
    $$('.shot img').forEach(p => G.fromTo(p, { rotation: 5, scale: .86 }, { rotation: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: run, start: 'left 100%', end: 'left 45%', scrub: true } }));
  });
}

/* ---------- design table: deal the prints, then let people move them ---------- */
{
  const table = $('.table'), figs = $$('figure', table); let z = 10;
  if (motion) G.from(figs, { scrollTrigger: { trigger: table, start: 'top 62%' }, x: i => table.clientWidth / 2 - figs[i].offsetLeft - figs[i].offsetWidth / 2, y: i => table.clientHeight * .9 - figs[i].offsetTop, rotation: 0, duration: 1, ease: 'power3.out', stagger: .07, clearProps: 'transform' });
  figs.forEach(f => {
    let px, py, ox = 0, oy = 0, vx = 0, vy = 0, on = false, raf;
    const put = () => { f.style.translate = `${ox}px ${oy}px`; };
    f.addEventListener('pointerdown', e => { on = true; px = e.clientX; py = e.clientY; vx = vy = 0; cancelAnimationFrame(raf); f.style.zIndex = ++z; f.style.scale = 1.06; f.classList.add('held'); f.setPointerCapture(e.pointerId); if (e.pointerType === 'mouse') e.preventDefault(); });
    f.addEventListener('pointermove', e => { if (!on) return; vx = e.clientX - px; vy = e.clientY - py; ox += vx; oy += vy; px = e.clientX; py = e.clientY; put(); });
    const drop = () => { if (!on) return; on = false; f.style.scale = 1; f.classList.remove('held'); if (calm) return; const go = () => { vx *= .92; vy *= .92; ox += vx; oy += vy; const r = f.offsetWidth * .5; ox = clamp(ox, -f.offsetLeft - r, table.clientWidth - f.offsetLeft - r); oy = clamp(oy, -f.offsetTop - r, table.clientHeight - f.offsetTop - r); put(); if (Math.hypot(vx, vy) > .3) raf = requestAnimationFrame(go); }; go(); };
    f.addEventListener('pointerup', drop); f.addEventListener('pointercancel', drop);
  });
}

/* ---------- video ring ---------- */
{
  const wrap = $('.ringwrap'), ring = $('.ring'), fig = $$('figure', ring), n = fig.length, st = 360 / n;
  let rot = 0, goal = 0, front = -1, drag = false, px = 0, seen = false, sy = scrollY;
  const place = () => { const r = ring.offsetWidth / 2 / Math.tan(Math.PI / n) + 26; fig.forEach((f, i) => f.style.transform = `rotateY(${-i * st}deg) translateZ(${-r}px)`); ring.dataset.r = r; };
  const now = $('.now'), cap = () => { const i = ((Math.round(rot / st) % n) + n) % n; if (i === front) return; front = i; const d = fig[i].dataset; $('b', now).textContent = d.t; $('span', now).textContent = d.d + '.'; const a = $('a', now); a.hidden = !d.u; if (d.u) a.href = d.u; };
  const paint = () => { ring.style.transform = `translateZ(${ring.dataset.r}px) rotateY(${rot}deg)`; cap(); };
  place(); paint(); addEventListener('resize', () => { place(); paint(); });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; sy = scrollY; if (seen) requestAnimationFrame(tick); }).observe(wrap);
  const tick = () => { if (!seen) return; if (motion) { goal += (scrollY - sy) * .05; } sy = scrollY; if (!drag) { const s = Math.round(goal / st) * st; goal += (s - goal) * .035; } rot += (goal - rot) * (calm ? 1 : .11); paint(); requestAnimationFrame(tick); };
  wrap.addEventListener('pointerdown', e => { drag = true; px = e.clientX; wrap.setPointerCapture(e.pointerId); });
  wrap.addEventListener('pointermove', e => { if (!drag) return; goal -= (e.clientX - px) * .09; px = e.clientX; });
  const end = () => { drag = false; }; wrap.addEventListener('pointerup', end); wrap.addEventListener('pointercancel', end);
  const [a, b] = $$('.arrows button'); a.onclick = () => { goal = Math.round(goal / st) * st - st; }; b.onclick = () => { goal = Math.round(goal / st) * st + st; };
}

/* ears peek over the red sections */
if (motion) $$('.peek').forEach(p => G.fromTo($$('i', p), { yPercent: 0 }, { yPercent: -34, y: 0, ease: 'back.out(2.2)', duration: .7, stagger: .12, scrollTrigger: { trigger: p, start: 'top 78%', toggleActions: 'play none none reverse' } }));

/* ---------- services ---------- */
const toggleSv = (li, open) => { li.classList.toggle('open', open); $('button', li).setAttribute('aria-expanded', open); };
$$('.sv').forEach((li, i, all) => { $('button', li).onclick = () => { const o = !li.classList.contains('open'); all.forEach(x => toggleSv(x, x === li && o)); setTimeout(() => ST && ST.refresh(), 560); }; });
toggleSv($('.sv'), true);

/* ---------- process: a red panda tail grows down the page ---------- */
{
  const tail = $('.tail'), svg = $('svg', tail), NS = 'http://www.w3.org/2000/svg'; let mask, len, tip, path, t;
  const mk = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; };
  const grow = p => { if (!mask) return; mask.style.strokeDashoffset = len * (1 - p); const q = path.getPointAtLength(len * p); tip.setAttribute('cx', q.x); tip.setAttribute('cy', q.y); };
  const build = () => {
    svg.textContent = ''; const w = tail.clientWidth, h = tail.clientHeight, s = small(), sw = s ? 34 : clamp(w * .062, 54, 84);
    const cx = s ? 30 : w / 2, amp = s ? 11 : w * .075, pts = [[cx, 0]];
    $$('li', tail).forEach((l, i) => pts.push([cx + (i % 2 ? -1 : 1) * amp, l.offsetTop + l.offsetHeight / 2]));
    pts.push([cx, h - sw / 2]);
    let d = `M${pts[0]}`; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [x, y] = pts[i], m = (b + y) / 2; d += `C${a} ${m} ${x} ${m} ${x} ${y}`; }
    const defs = mk('defs', {}, svg), mm = mk('mask', { id: 'tm', maskUnits: 'userSpaceOnUse', x: 0, y: -100, width: w, height: h + 200 }, defs);
    mask = mk('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': sw, 'stroke-linecap': 'round' }, mm); len = mask.getTotalLength(); mask.style.strokeDasharray = len;
    const g = mk('g', { mask: 'url(#tm)' }, svg);
    path = mk('path', { d, fill: 'none', stroke: '#A00000', 'stroke-width': sw }, g);
    mk('path', { d, fill: 'none', stroke: '#FFB627', 'stroke-width': sw, 'stroke-dasharray': `${sw * .5} ${sw * 1.15}` }, g);
    tip = mk('circle', { r: sw / 2, fill: '#3A0505' }, svg); grow(t ? t.progress : 1);
  };
  build(); document.fonts && document.fonts.ready.then(build);
  if (motion) { t = ST.create({ trigger: tail, start: 'top 70%', end: 'bottom 75%', scrub: true, onUpdate: s => grow(s.progress), onRefresh: s => { build(); grow(s.progress); } }); grow(0); }
  else addEventListener('resize', build);
}
if (motion) $$('.merge path').forEach(p => { p.setAttribute('pathLength', 1); G.fromTo(p, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.merge', start: 'top 80%', end: 'bottom 60%', scrub: true } }); });

/* ---------- nav ---------- */
const menu = $('#menu'), mb = $('.menu-b');
const setMenu = o => { menu.hidden = !o; mb.textContent = o ? 'Close' : 'Menu'; mb.setAttribute('aria-expanded', o); lenis && (o ? lenis.stop() : lenis.start()); document.body.style.overflow = o ? 'hidden' : ''; };
mb.onclick = () => setMenu(menu.hidden);
addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mb.focus(); } });
let ly = 0; const nav = $('#nav');
const side = $('.side'), sideState = () => { side.classList.toggle('top', scrollY < innerHeight * .5); }; sideState();
addEventListener('scroll', () => { const y = scrollY; sideState(); if (Math.abs(y - ly) > 8) { nav.classList.toggle('up', y > ly && y > 300 && menu.hidden); ly = y; } }, { passive: true });
const links = $$('.nav nav a');
{ const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50%' }); links.forEach(a => io.observe($(a.hash))); }

/* ---------- packages: filter, and cards lean towards the pointer ---------- */
$$('.flt button').forEach((b, i, all) => { b.onclick = () => {
  all.forEach(x => x.setAttribute('aria-pressed', x === b));
  const show = $$('.pk').filter(c => { c.hidden = !(b.dataset.f === 'all' || c.dataset.g === b.dataset.f || c.dataset.g === 'all'); return !c.hidden; });
  if (motion) G.fromTo(show, { scale: .9, rotation: i => i % 2 ? 2 : -2 }, { scale: 1, rotation: 0, duration: .5, ease: 'back.out(2)', stagger: .04, clearProps: 'transform' });
  ST && ST.refresh();
}; });
if (motion && matchMedia('(hover:hover)').matches) $$('.pk').forEach(c => { const a = $('article', c);
  c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); a.style.transform = `rotateX(${((e.clientY - r.top) / r.height - .5) * -7}deg) rotateY(${((e.clientX - r.left) / r.width - .5) * 9}deg)`; });
  c.addEventListener('pointerleave', () => { a.style.transform = ''; }); });

/* ---------- forms ---------- */
const LP = window.LP, fE = $('#f-enquiry'), fC = $('#f-call'), tabs = { enquiry: $('#t-enquiry'), call: $('#t-call') };
const pack = {};
const label = k => $(`#f-enquiry .chip input[value=${k}]`).nextElementSibling.textContent;
const who = ks => ks.length && ks.every(k => LP.tanakHandles.includes(k)) ? LP.tanak : LP.mohit;
const tab = n => { for (const k in tabs) { const on = k === n; tabs[k].setAttribute('aria-selected', on); tabs[k].tabIndex = on ? 0 : -1; } fE.hidden = n !== 'enquiry'; fC.hidden = n !== 'call'; ST && ST.refresh(); };
for (const k in tabs) { tabs[k].onclick = () => tab(k); tabs[k].onkeydown = e => { if (/Arrow(Left|Right)/.test(e.key)) { const o = k === 'call' ? 'enquiry' : 'call'; tab(o); tabs[o].focus(); } }; }
const picked = () => $$('.chips input:checked', fE).map(i => i.value);
const keep = {};
const syncBudgets = () => {
  const box = $('#budgets'); $$('select', box).forEach(s => keep[s.name] = s.value); const ks = picked();
  box.innerHTML = ks.map(k => `<label>${label(k)}<select name="${k}">${[...(pack[k] ? [pack[k]] : []), ...LP.budgets[k]].map(b => `<option${(keep[k] || 'Not sure yet') === b ? ' selected' : ''}>${b}</option>`).join('')}</select></label>`).join('');
  $('.budgets').hidden = !ks.length; $('.who', fE).textContent = who(ks).name; if (ks.length) $('[data-for=service]', fE).textContent = '';
};
$('.chips', fE).addEventListener('change', syncBudgets);
const pick = k => { const i = $(`.chips input[value=${k}]`, fE); i.checked = true; syncBudgets(); };
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.classList.contains('skip')) return; const t = $(a.hash || '#top'); if (!t) return;
  e.preventDefault(); if (!menu.hidden) setMenu(false);
  const d = a.dataset; if (d.quote) { tab('enquiry'); pick(d.quote); } if (d.pack) { tab('enquiry'); pack[d.pack] = `${d.name} package, ${d.amt}`; pick(d.pack); $(`#budgets select[name=${d.pack}]`).value = pack[d.pack]; } if (d.call) { tab('call'); fC.service.value = d.call; callWho(); } if (d.tab) tab(d.tab);
  goTo(t); if (a.hash !== '#top') history.replaceState(null, '', a.hash);
});
/* days: the next ten working days, India time */
const ist = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })), days = [];
for (let i = 1; days.length < 10; i++) { const d = new Date(ist); d.setDate(d.getDate() + i); if (d.getDay()) days.push(d); }
const f = (d, o) => d.toLocaleDateString('en-IN', o);
$('.days').innerHTML = days.map(d => `<label class="chip"><input type="radio" name="day" value="${f(d, { weekday: 'long', day: 'numeric', month: 'long' })}"><span>${f(d, { weekday: 'short' })}<b>${d.getDate()}</b>${f(d, { month: 'short' })}</span></label>`).join('');
$('.slots').innerHTML = LP.slots.map(s => `<label class="chip"><input type="radio" name="slot" value="${s}"><span>${s}</span></label>`).join('');
const callWho = () => { $('.who', fC).textContent = who([fC.service.value]).name; }; fC.service.onchange = callWho; callWho();
const check = form => {
  let bad = null; const fail = (el, box, msg) => { box.textContent = msg; if (msg && !bad) bad = el; };
  const one = (n, test, msg) => { const i = form.elements[n]; if (!i) return; const ok = test(i.value.trim()), b = i.parentNode; b.classList.toggle('bad', !ok); i.setAttribute('aria-invalid', !ok); fail(i, $('.err', b), ok ? '' : msg); };
  if (form === fE) fail($('.chips input'), $('[data-for=service]', form), picked().length ? '' : 'Pick at least one service.');
  else for (const [n, m] of [['day', 'Pick a day.'], ['slot', 'Pick a time.']]) fail($(`input[name=${n}]`), $(`[data-for=${n}]`), form.elements[n].value ? '' : m);
  one('name', v => v.length > 1, 'Enter your name.');
  one('phone', v => v.replace(/\D/g, '').length >= 10, 'Enter a phone number with at least 10 digits.');
  one('email', v => !v || /^\S+@\S+\.\S+$/.test(v), 'Check the email address, or leave it empty.');
  if (bad) { bad.focus({ preventScroll: true }); bad.scrollIntoView({ block: 'center' }); } return !bad;
};
[fE, fC].forEach(fm => { fm.addEventListener('input', e => { const b = e.target.parentNode; if (b.classList.contains('bad')) { b.classList.remove('bad'); $('.err', b).textContent = ''; e.target.removeAttribute('aria-invalid'); } if (e.target.type === 'radio') $(`[data-for=${e.target.name}]`, fm).textContent = ''; }); });
const send = async (form, via, title, lines, to) => {
  const text = [title, '', ...lines.filter(l => l[1]).map(l => `${l[0]}: ${l[1]}`)].join('\n'), note = $('.note', form);
  if (LP.formEndpoint) {
    try { const r = await fetch(LP.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ subject: title, ...Object.fromEntries(lines), message: text }) }); if (!r.ok) throw 0; form.reset(); syncBudgets(); note.textContent = `Sent. ${to.name} will get back to you.`; return; }
    catch { note.textContent = 'That did not go through, so we are opening it as a message instead.'; }
  }
  const other = to === LP.mohit ? LP.tanak : LP.mohit;
  if (via === 'wa') { const u = `https://wa.me/${to.whatsapp}?text=${encodeURIComponent(text)}`; open(u, '_blank', 'noopener'); note.textContent = `WhatsApp is opening in a new tab. Press send there and it reaches ${to.name}.`; }
  else { location.href = `mailto:${to.email}?cc=${other.email}&subject=${encodeURIComponent(title)}&body=${encodeURIComponent(text)}`; note.textContent = `Your email app is opening. If it does not, write to ${to.email}.`; }
};
/* ---------- WhatsApp popup: opens by itself once per visit ---------- */
{
  const pop = $('#pop'), fab = $('.fab.wa'); let seen = false; try { seen = sessionStorage.getItem('lp-pop'); } catch {}
  const show = o => { pop.hidden = !o; fab.setAttribute('aria-expanded', o); if (o) try { sessionStorage.setItem('lp-pop', 1); } catch {} };
  fab.onclick = () => show(pop.hidden); $('.x', pop).onclick = () => { show(false); fab.focus(); };
  $$('[data-w]', pop).forEach(b => { b.onclick = () => { const k = b.dataset.w, to = who(k ? [k] : []); open(`https://wa.me/${to.whatsapp}?text=${encodeURIComponent(`Hi Laal Panda, I need help with ${k ? b.textContent.toLowerCase() : 'something'}.`)}`, '_blank', 'noopener'); show(false); }; });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) show(false); });
  if (!seen) setTimeout(() => { const f = document.activeElement; if (menu.hidden && !(f && f.matches('input,select,textarea'))) show(true); }, 9000);
}
const via = e => (e.submitter && e.submitter.dataset.via) || 'wa';
fE.addEventListener('submit', e => { e.preventDefault(); if (!check(fE)) return; const ks = picked(), v = n => fE.elements[n].value.trim();
  send(fE, via(e), 'New enquiry for Laal Panda', [['Services and budget', ks.map(k => `\n- ${label(k)}: ${fE.elements[k].value}`).join('')], ['When', v('when')], ['Name', v('name')], ['Business', v('business')], ['Phone', v('phone')], ['Email', v('email')], ['About the work', v('msg')]], who(ks)); });
fC.addEventListener('submit', e => { e.preventDefault(); if (!check(fC)) return; const k = fC.service.value;
  send(fC, via(e), 'Call request for Laal Panda', [['About', label(k)], ['Day', fC.day.value], ['Time', fC.slot.value + ' IST'], ['Name', fC.elements.name.value.trim()], ['Phone', fC.elements.phone.value.trim()]], who([k])); });

if (motion) { document.fonts && document.fonts.ready.then(() => ST.refresh()); addEventListener('load', () => { ST.refresh(); if (location.hash && $(location.hash)) goTo($(location.hash)); }); }
})();
