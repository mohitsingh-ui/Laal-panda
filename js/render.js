/* Turns content.json into the page. The admin panel and scripts/build.mjs both use this file. */
(function (root, make) { if (typeof module !== 'undefined' && module.exports) module.exports = make(require('./logo.js')); else root.LPRender = make(root.LPLogo); })(this, function (D) {
'use strict';
const VER = '5';
const PAL = ['red', 'fur', 'white', 'blush', 'sun', 'leaf', 'sky', 'pink', 'lilac'];
const FONTS = {
  'Baloo 2': null, 'Anek Latin': null,
  'Poppins': 'Poppins:wght@400;600;700;800', 'Montserrat': 'Montserrat:wght@400;600;700;800', 'Outfit': 'Outfit:wght@400;600;700;800', 'Nunito': 'Nunito:wght@400;600;700;800',
  'Quicksand': 'Quicksand:wght@400;600;700', 'Fredoka': 'Fredoka:wght@400;600;700', 'Rubik': 'Rubik:wght@400;600;700;800', 'Inter': 'Inter:wght@400;600;700;800', 'Work Sans': 'Work+Sans:wght@400;600;700;800',
  'Bricolage Grotesque': 'Bricolage+Grotesque:wght@400;600;700;800', 'Archivo Black': 'Archivo+Black', 'Bebas Neue': 'Bebas+Neue', 'Anton': 'Anton', 'Playfair Display': 'Playfair+Display:wght@400;600;700;800', 'Fraunces': 'Fraunces:wght@400;600;700;800', 'Lora': 'Lora:wght@400;600;700', 'Caveat': 'Caveat:wght@400;600;700', 'Mukta': 'Mukta:wght@400;600;700;800', 'Hind': 'Hind:wght@400;600;700'
};
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => { u = String(u || '').trim(); if (!u) return ''; if (/^(https?:|mailto:|tel:|upi:|#|\/|\.)/i.test(u)) return u; if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return ''; return 'https://' + u; };
const col = v => !v ? '' : PAL.includes(v) ? `var(--${v})` : /^#[0-9a-f]{3,8}$/i.test(v) ? v : '';
const num = (v, d) => { const n = parseFloat(v); return isFinite(n) ? n : d; };
const isVideo = u => /\.(mp4|webm|mov|m4v)(\?|$)/i.test(u || '');
const ytId = u => (String(u || '').match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/) || [])[1];

function render(C, opt) {
  opt = opt || {};
  const edit = !!opt.edit, A = opt.asset || (p => p), css = [], qrs = [], fonts = new Set([C.theme.disp, C.theme.body]);
  const visible = C.sections.filter(s => edit || !s.hidden), used = {};
  const people = C.people, person = id => people.find(p => p.id === id) || people[0] || { name: '', whatsapp: '', phone: '', email: '' };
  /* path helpers: every editable thing carries data-e so the admin can find it */
  const e = path => { const st = C.styles && C.styles[path]; if (st && !used[path]) { used[path] = 1; style(path, st); } return edit || st ? ` data-e="${esc(path)}"` : ''; };
  const style = (path, s) => {
    const r = [], sel = `[data-e="${path.replace(/["\\]/g, '')}"]`;
    if (col(s.color)) r.push(`color:${col(s.color)}!important`);
    if (s.size) r.push(`font-size:${num(s.size, 16)}px!important`);
    if (s.weight) r.push(`font-weight:${num(s.weight, 400)}!important`);
    if (s.align && /^(left|center|right)$/.test(s.align)) r.push(`text-align:${s.align}!important`, s.align === 'center' ? 'margin-inline:auto!important' : '');
    if (s.font && s.font in FONTS) { fonts.add(s.font); r.push(`font-family:"${s.font}",sans-serif!important`); }
    if (s.italic) r.push('font-style:italic!important');
    if (s.upper) r.push('text-transform:uppercase!important');
    if (s.track) r.push(`letter-spacing:${num(s.track, 0) / 100}em!important`);
    if (s.lead) r.push(`line-height:${num(s.lead, 1)}!important`);
    if (s.wide) r.push(`max-width:${num(s.wide, 100)}%!important`);
    if (r.length) css.push(`${sel}{${r.filter(Boolean).join(';')}}`);
    if (s.sizeM) css.push(`@media(max-width:900px){${sel}{font-size:${num(s.sizeM, 16)}px!important}}`);
  };
  const t = (tag, path, v, attr) => (v == null || v === '') && !edit ? '' : `<${tag}${attr ? ' ' + attr : ''}${e(path)}>${esc(v).replace(/\n/g, '<br>')}</${tag}>`;
  const dim = p => { const d = C.media && C.media[p]; return d ? ` width="${num(d[0], 0)}" height="${num(d[1], 0)}"` : ''; };
  const img = (path, p, alt, attr) => {
    if (!p) return edit ? `<span class="noimg" data-img${e(path)}>Add a photo</span>` : '';
    if (isVideo(p)) return `<video src="${esc(A(p))}" muted loop playsinline autoplay${attr ? ' ' + attr : ''}${edit ? ' data-img' : ''}${e(path)}></video>`;
    return `<img src="${esc(A(p))}" alt="${esc(alt)}"${dim(p)} loading="lazy" decoding="async"${attr ? ' ' + attr : ''}${edit ? ' data-img' : ''}${e(path)}>`;
  };
  /* what a button does */
  const act = (a, name) => {
    a = a || { t: 'none' }; const p = person(a.person);
    switch (a.t) {
      case 'enquiry': return `href="#${contactId}" data-do="enquiry"${a.service ? ` data-service="${esc(a.service)}"` : ''}${name && a.pack !== false && name.pack ? ` data-pack="${esc(name.pack)}"` : ''}`;
      case 'call': return `href="#${contactId}" data-do="call"${a.service ? ` data-service="${esc(a.service)}"` : ''}`;
      case 'whatsapp': return `href="https://wa.me/${esc(String(a.number || p.whatsapp).replace(/\D/g, ''))}${a.msg ? '?text=' + encodeURIComponent(a.msg.replace(/\{package\}/g, name && name.pack || '')) : ''}" target="_blank" rel="noopener"`;
      case 'email': return `href="mailto:${esc(a.email || p.email)}${a.subject ? '?subject=' + encodeURIComponent(a.subject.replace(/\{package\}/g, name && name.pack || '')) : ''}"`;
      case 'phone': return `href="tel:${esc(String(a.number || p.phone).replace(/[^\d+]/g, ''))}"`;
      case 'link': return `href="${esc(safeUrl(a.url) || '#')}"${a.same ? '' : ' target="_blank" rel="noopener"'}`;
      case 'section': return `href="#${esc(a.to || 'top')}"`;
      case 'qr': { const k = JSON.stringify(a, (n, v) => n === 'service' ? undefined : v); let i = qrs.findIndex(x => x[0] === k); if (i < 0) i = qrs.push([k, qrBox('qr' + (qrs.length + 1), a)]) - 1; return `href="#qr${i + 1}" data-do="qr" data-qr="qr${i + 1}"${name && name.pack ? ` data-pack="${esc(name.pack)}"` : ''}`; }
      default: return 'href="#" data-do="none"';
    }
  };
  const upiLink = a => `upi://pay?pa=${encodeURIComponent(a.upi || '')}&pn=${encodeURIComponent(a.payee || 'Laal Panda')}${num(a.amount, 0) ? '&am=' + num(a.amount, 0) : ''}&cu=INR`;
  const qrBox = (id, a) => {
    const link = a.make === 'upi' ? upiLink(a) : a.make === 'link' ? safeUrl(a.url) : '';
    const pic = a.make === 'image' ? (a.img ? `<img src="${esc(A(a.img))}" alt="QR code">` : '') : link && opt.qr ? opt.qr(link) : '';
    return `<dialog class="qr" id="${id}" aria-label="${esc(a.title || 'Scan to continue')}"><button class="x" data-close aria-label="Close">×</button><h2>${esc(a.title || 'Scan to continue')}</h2><p class="qr-p"></p><div class="qr-c">${pic || '<p>Add a QR code in the admin panel.</p>'}</div>${a.text ? `<p>${esc(a.text).replace(/\n/g, '<br>')}</p>` : ''}${a.make === 'upi' && a.upi ? `<p class="upi">${esc(a.upi)}</p><a class="btn upi-app" href="${esc(link)}"><span>Open my UPI app</span></a>` : ''}${a.after ? `<a class="btn line shot-w" href="https://wa.me/${esc(String(person(a.person).whatsapp).replace(/\D/g, ''))}?text=${encodeURIComponent('Hi, I have paid for my booking. Here is my screenshot.')}" target="_blank" rel="noopener"><span>Send screenshot on WhatsApp</span></a>` : ''}</dialog>`;
  };
  const btn = (path, b, cls, name) => {
    if (!b || !b.label) return '';
    const bg = col(b.bg), fg = col(b.fg), st = (bg ? `--b:${bg};--e:${bg};` : '') + (fg ? `--t:${fg};` : '');
    return `<a class="btn ${b.look || cls || ''}" ${act(b.a, name)}${st ? ` style="${st}"` : ''}${edit ? ` data-btn="${esc(path)}"` : ''}><span${e(path + '/label')}>${esc(b.label || 'Button')}</span></a>`;
  };
  const link = (path, b, cls) => !b || !b.label ? '' : `<a${cls ? ` class="${cls}"` : ''} ${act(b.a)}${edit ? ` data-btn="${esc(path)}"` : ''}><span${e(path + '/label')}>${esc(b.label || 'Link')}</span></a>`;
  const it = (path, extra) => edit ? ` data-item="${esc(path)}"` + (extra || '') : '';
  const h2 = (s, cls) => t('h2', s.id + '/title', s.title, `class="h ${cls == null ? 'big' : cls}"`);
  const lead = s => t('p', s.id + '/lead', s.lead, 'class="lead"');
  const list = (s, key, f) => (s[key] || []).filter(x => edit || !x.off).map((x, i) => f(x, `${s.id}/${key}/${x.id}`, i)).join('');
  const contact = visible.find(s => s.type === 'contact'), contactId = contact ? contact.id : 'contact';

  /* logo pieces */
  const lt = n => `<path class="lt" data-l="${n}" d="${D[n]}"/>`;
  const pup = [[1002.5, 401, 1010, 392], [1180, 402, 1187.5, 393]].map(q => `<g class="eye" data-cx="${q[0]}" data-cy="${q[1]}"><g class="pupil"><circle cx="${q[0]}" cy="${q[1]}" r="24"/><circle class="glint" cx="${q[2]}" cy="${q[3]}" r="6"/></g></g>`).join('');
  const all = Object.values(D).join(''), faceD = ['earL', 'p', 'nose', 'a3', 'earR'].map(k => D[k]).join('');
  const face = cls => `<svg class="face ${cls || ''}" viewBox="855 206 472 334" aria-hidden="true"><g><path data-l="earL" d="${D.earL}"/><path data-l="earR" d="${D.earR}"/></g><path d="${D.p}${D.a3}${D.nose}" fill-rule="evenodd"/>${pup}</svg>`;
  const peek = '<div class="peek" aria-hidden="true"><i></i><i></i></div>';

  const T = {
    hero: s => {
      const m = s.media || 'logo';
      const bg = m === 'logo' ? `<svg id="logo" aria-hidden="true" focusable="false" viewBox="230 60 1720 700" preserveAspectRatio="xMidYMid meet"><g id="laal">${['l1', 'a1', 'a2', 'l2'].map(lt).join('')}</g><g id="panda">${['earL', 'earR', 'p', 'a3', 'n', 'd', 'a4', 'nose', 'star'].map(lt).join('')}${pup}</g></svg>`
        : `<div class="hero-media">${s.image ? img(s.id + '/image', s.image, '', 'class="hm"').replace(' loading="lazy"', '') : img(s.id + '/image', '')}<div class="shade" style="opacity:${num(s.shade, 35) / 100}"></div></div>`;
      return ['hero' + (m === 'logo' ? '' : ' has-media'), `<div class="stage">${bg}<div class="hero-copy"><h1><span class="sr">${esc(C.site.name)}. </span><span${e(s.id + '/title')}>${esc(s.title).replace(/\n/g, '<br>')}</span></h1><div class="acts">${btn(s.id + '/btn1', s.btn1)}${btn(s.id + '/btn2', s.btn2, 'line')}</div></div></div>`];
    },
    social: s => ['social', `<div class="stage"><div class="burst" aria-hidden="true">${(s.burst || []).filter(b => b.image && !isVideo(b.image)).map(b => `<img src="${esc(A(b.image))}" alt="" loading="lazy">`).join('')}</div>${t('h2', s.id + '/title', s.title, 'class="s-title"')}<div class="s-main"><ol class="s-steps">${list(s, 'steps', (x, p) => `<li${it(p)}>${t('h3', p + '/title', x.title)}${t('p', p + '/text', x.text)}</li>`)}</ol><div class="phone"><div class="scr"><div class="feed">${list(s, 'posts', (x, p) => `<article class="post"${it(p)}><header><i>${esc((x.name || '?')[0])}</i>${t('b', p + '/name', x.name)}</header>${img(p + '/image', x.image, (x.caption || '') + ' for ' + (x.name || ''))}${t('p', p + '/caption', x.caption)}</article>`)}</div></div></div><div class="s-chan">${t('p', s.id + '/chanTitle', s.chanTitle)}<ul>${(s.posts || []).filter(x => !x.off).map(x => `<li><a href="${esc(safeUrl(x.url) || '#')}" target="_blank" rel="noopener"><b>${esc(x.name)}</b><span>${esc(x.caption)}</span></a></li>`).join('')}</ul></div></div></div>`],
    ledger: s => ['ledger', `<div class="wrap">${h2(s, '')}<ul>${list(s, 'items', (x, p) => `<li${it(p)}><h3>${safeUrl(x.url) ? `<a href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener"${e(p + '/name')}>${esc(x.name)}</a>` : `<span class="nm"${e(p + '/name')}>${esc(x.name)}</span>`}</h3>${t('span', p + '/tag', x.tag, 'class="tg"') || '<span></span>'}${t('p', p + '/text', x.text) || '<p></p>'}${t('time', p + '/date', x.date)}</li>`)}</ul>${btn(s.id + '/btn', s.btn, 'white')}</div>`],
    deck: s => ['web', `<div class="wrap">${h2(s)}${lead(s)}<div class="deck">${list(s, 'items', (x, p) => { const d = C.media && C.media[x.image], tall = d && d[1] / d[0] > 1.2; return `<article class="site${x.mobile ? ' has-mob' : ''}" style="--c:${col(x.color) || 'var(--blush)'};color:${col(x.text2) || 'var(--fur)'}"${it(p)}><div class="view"><div class="browser"><div class="bar"><i></i><i></i><i></i>${t('span', p + '/domain', x.domain)}</div><div class="screen">${img(p + '/image', x.image, x.title + ' website', tall ? 'class="tall"' : '')}</div></div>${x.mobile ? `<div class="mob">${img(p + '/mobile', x.mobile, x.title + ' on a phone', 'class="tall"')}</div>` : ''}</div><div class="info">${t('h3', p + '/title', x.title)}${t('p', p + '/text', x.text)}${t('p', p + '/role', x.role, 'class="role"')}${btn(p + '/btn', x.btn)}</div></article>`; })}</div></div>`],
    apps: s => ['apps', `<div class="stage"><div class="track"><div class="pan intro">${h2(s)}${lead(s)}</div>${list(s, 'items', (x, p) => { const cap = `<figcaption>${t('b', p + '/title', x.title)}${t('span', p + '/text', x.text)} ${link(p + '/btn', x.btn)}</figcaption>`;
      if (x.kind === 'phones') return `<figure class="pan phones"${it(p)}><div>${(x.shots || []).map(q => `<div class="ph">${img(`${p}/shots/${q.id}/image`, q.image, x.title + ' screen')}</div>`).join('')}</div>${cap}</figure>`;
      if (x.kind === 'pulse') return `<figure class="pan ride"${it(p)}><div class="sig" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b><b></b><b></b><b></b></div>${cap}</figure>`;
      return `<figure class="pan shot${x.fit === 'contain' ? ' tight' : ''}"${it(p)}>${img(p + '/image', x.image, x.title)}${cap}</figure>`; })}${s.btn && s.btn.label ? `<div class="pan end">${btn(s.id + '/btn', s.btn, 'white')}</div>` : ''}</div></div>`],
    table: s => ['design', `<div class="wrap">${h2(s)}${lead(s)}</div><div class="table" data-table="${esc(s.id)}">${list(s, 'items', (x, p) => `<figure class="${x.cut ? 'cut' : ''}" style="--w:${num(x.w, 20)};--x:${num(x.x, 10)};--y:${num(x.y, 10)};--r:${num(x.r, 0)}deg"${it(p)}>${img(p + '/image', x.image, x.alt, 'draggable="false"')}</figure>`)}</div>`],
    ring: s => ['video', `${h2(s)}<div class="ringwrap"><div class="ring">${list(s, 'items', (x, p) => `<figure data-t="${esc(x.title)}" data-d="${esc(x.text)}" data-u="${esc(safeUrl(x.url))}" data-v="${esc(x.video ? (ytId(x.video) ? x.video : A(x.video)) : '')}"${it(p)}>${img(p + '/image', x.image || (ytId(x.video) ? `https://i.ytimg.com/vi/${ytId(x.video)}/hqdefault.jpg` : isVideo(x.video) ? x.video : ''), (x.title || '') + '. ' + (x.text || ''), 'draggable="false"')}${x.video ? '<i class="play" aria-hidden="true"></i>' : ''}</figure>`)}</div></div><div class="now" aria-live="polite"><b></b><span></span><button class="watch" hidden>Watch</button><a href="#" target="_blank" rel="noopener" hidden>Open it</a></div><div class="arrows"><button aria-label="Previous">‹</button><button aria-label="Next">›</button></div>`],
    packs: s => { const cats = s.cats || []; return ['packs', `<div class="wrap">${h2(s)}${lead(s)}${cats.length ? `<div class="flt" role="group" aria-label="Filter packages"><button aria-pressed="true" data-f="all">${esc(s.allLabel || 'All')}</button>${cats.map(c => `<button aria-pressed="false" data-f="${esc(c.id)}">${esc(c.label)}</button>`).join('')}</div>` : ''}<ul class="pk-list" style="--n:${num(s.cols, 3)}">${list(s, 'items', (x, p) => { const nm = { pack: x.title + (x.price ? `, ${(x.priceLabel || 'price').toLowerCase()} ${x.price}${x.unit ? ' ' + x.unit : ''}` : '') };
      return `<li class="pk" data-g="${esc(x.cat || 'all')}" style="--c:${col(x.color) || 'var(--sun)'};color:${col(x.text2) || 'var(--fur)'}"${it(p)}><i class="e"></i><i class="e"></i><article>${x.badge ? t('em', p + '/badge', x.badge, 'class="bdg"') : ''}${x.image || '' ? `<div class="pk-pic">${img(p + '/image', x.image, x.title)}</div>` : ''}${t('h3', p + '/title', x.title)}${x.price ? `<p class="amt">${t('small', p + '/priceLabel', x.priceLabel)}${x.old ? t('s', p + '/old', x.old) : ''}${t('b', p + '/price', x.price)}${x.unit ? t('span', p + '/unit', x.unit) : ''}</p>` : ''}${x.text ? t('p', p + '/text', x.text, 'class="mix"') : ''}${x.features ? `<ul>${x.features.split('\n').map((l, i) => l.trim() ? `<li${e(p + '/features#' + i)}>${esc(l)}</li>` : '').join('')}</ul>` : ''}${x.why ? `<p class="why">${t('b', p + '/whyLabel', x.whyLabel)} ${t('span', p + '/why', x.why)}</p>` : ''}<div class="acts">${btn(p + '/btn', x.btn && x.btn.own ? x.btn : Object.assign({}, s.book, x.btn, { a: s.book && Object.assign({}, s.book.a, { service: x.service }) }), '', nm)}${link(p + '/btn2', x.btn2, 'ask')}</div></article></li>`; })}</ul></div>`]; },
    services: s => ['services', `${s.ears === false ? '' : peek}<div class="wrap">${h2(s)}<ul class="sv-list">${list(s, 'items', (x, p) => `<li class="sv"${it(p)}><h3><button aria-expanded="false" aria-controls="sv-${esc(s.id + x.id)}"><span${e(p + '/title')}>${esc(x.title)}</span><i aria-hidden="true"></i></button></h3><div class="body" id="sv-${esc(s.id + x.id)}"><div><div class="in">${t('p', p + '/text', x.text)}<div class="acts">${btn(p + '/btn1', x.btn1, 'white')}${btn(p + '/btn2', x.btn2, 'line')}</div>${x.image || edit ? `<div class="pic${x.fit === 'contain' ? ' fit' : ''}">${img(p + '/image', x.image, '')}</div>` : ''}</div></div></div></li>`)}</ul></div>`],
    process: s => ['process', `<div class="wrap">${h2(s)}<div class="tail"><svg aria-hidden="true"></svg><ol>${list(s, 'items', (x, p) => `<li${it(p)}>${t('h3', p + '/title', x.title)}${t('p', p + '/text', x.text)}</li>`)}</ol></div></div>`],
    about: s => ['about', `<div class="wrap">${h2(s)}${lead(s)}<div class="duo">${list(s, 'items', (x, p) => `<article style="background:${col(x.color) || 'var(--pink)'}"${it(p)}>${x.image ? `<div class="por">${img(p + '/image', x.image, x.name)}</div>` : ''}${t('h3', p + '/name', x.name)}${t('p', p + '/role', x.role, 'class="role"')}${t('p', p + '/text', x.text)}${btn(p + '/btn', x.btn)}</article>`)}</div>${s.merge === false ? '' : `<div class="merge" aria-hidden="true"><svg viewBox="0 0 1000 260" preserveAspectRatio="none"><path d="M250 0C250 150 500 90 500 260"/><path d="M750 0C750 150 500 90 500 260"/></svg></div><p class="now-us"><svg aria-hidden="true"><use href="#word"/></svg>${t('span', s.id + '/note', s.note)}</p>`}</div>`],
    faq: s => ['faq', `<div class="wrap">${h2(s)}<div class="qs">${list(s, 'items', (x, p) => `<details${edit ? ' open' : ''}${it(p)}><summary><span${e(p + '/q')}>${esc(x.q)}</span><i aria-hidden="true"></i></summary><div>${t('p', p + '/a', x.a)}</div></details>`)}</div></div>`],
    contact: s => { const F = s, sv = C.services, dir = s.people === false ? '' : `<ul class="direct">${people.map(p => `<li${edit ? ` data-goto="people"` : ''}><b>${esc(p.name)}</b>${p.phone ? `<a href="tel:${esc(p.phone.replace(/[^\d+]/g, ''))}">${esc(p.phone)}</a>` : ''}${p.email ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : ''}</li>`).join('')}</ul>`;
      const send = (a, b) => `<div class="send">${F.direct && C.stats && C.stats.url ? `<button class="btn" data-via="save"><span>${esc(F.sendSave || 'Send')}</span></button>` : ''}${F.wa !== false ? `<button class="btn" data-via="wa"><span>${esc(a)}</span></button>` : ''}${F.mail !== false ? `<button class="btn line" data-via="mail"><span>${esc(b)}</span></button>` : ''}</div>`;
      const two = `<div class="two"><label>${esc(F.lName)}<input name="name" autocomplete="name" required><span class="err"></span></label>`, ph = `<label>${esc(F.lPhone)}<input name="phone" type="tel" autocomplete="tel" inputmode="tel" required><span class="err"></span></label>`;
      return ['contact', `${s.ears === false ? '' : peek}<div class="wrap"><div class="c-side">${h2(s)}${lead(s)}${s.face === false ? '' : face('big')}${dir}</div><div class="card"${edit ? ' data-goto="form"' : ''}>${F.callOn === false ? '' : `<div class="tabs" role="tablist"><button role="tab" id="t-enquiry" aria-controls="f-enquiry" aria-selected="true">${esc(F.tab1)}</button><button role="tab" id="t-call" aria-controls="f-call" aria-selected="false" tabindex="-1">${esc(F.tab2)}</button></div>`}
<form id="f-enquiry" novalidate><fieldset><legend>${esc(F.lNeed)}</legend><div class="chips">${sv.map(x => `<label class="chip"><input type="checkbox" name="service" value="${esc(x.id)}"><span>${esc(x.name)}</span></label>`).join('')}</div><p class="err" data-for="service"></p></fieldset><fieldset class="budgets" hidden><legend>${esc(F.lBudget)}</legend><div id="budgets"></div></fieldset><label>${esc(F.lWhen)}<select name="when">${String(F.when || '').split('\n').filter(Boolean).map(o => `<option>${esc(o)}</option>`).join('')}</select></label>${two}<label>${esc(F.lBusiness)}<input name="business" autocomplete="organization"></label></div><div class="two">${ph}<label>${esc(F.lEmail)}<input name="email" type="email" autocomplete="email"><span class="err"></span></label></div><label>${esc(F.lMsg)}<textarea name="msg" rows="4" placeholder="${esc(F.pMsg)}"></textarea></label>${send(F.send1, F.send2)}<p class="note" role="status">${esc(F.note1).replace('{name}', '<b class="who"></b>')}</p></form>
${F.callOn === false ? '' : `<form id="f-call" hidden novalidate><label>${esc(F.lAbout)}<select name="service">${sv.map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</select></label><fieldset><legend>${esc(F.lDay)}</legend><div class="days"></div><p class="err" data-for="day"></p></fieldset><fieldset><legend>${esc(F.lTime)}</legend><div class="slots"></div><p class="err" data-for="slot"></p></fieldset>${two}${ph}</div>${send(F.call1, F.call2)}<p class="note" role="status">${esc(F.note2).replace('{name}', '<b class="who"></b>')}</p></form>`}</div></div>`]; },
    text: s => ['tx al-' + (s.align || 'center'), `<div class="wrap">${h2(s)}${lead(s)}<div class="acts">${btn(s.id + '/btn1', s.btn1)}${btn(s.id + '/btn2', s.btn2, 'line')}</div></div>`],
    split: s => ['split' + (s.side === 'right' ? ' rev' : ''), `<div class="wrap"><div class="sp-pic">${img(s.id + '/image', s.image, s.title)}</div><div>${h2(s, '')}${lead(s)}<div class="acts">${btn(s.id + '/btn1', s.btn1)}${btn(s.id + '/btn2', s.btn2, 'line')}</div></div></div>`],
    gallery: s => ['gal', `<div class="wrap">${h2(s)}${lead(s)}<div class="gal-g" style="--n:${num(s.cols, 3)}">${list(s, 'items', (x, p) => `<figure${it(p)}>${safeUrl(x.url) ? `<a href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener">${img(p + '/image', x.image, x.caption)}</a>` : img(p + '/image', x.image, x.caption)}${t('figcaption', p + '/caption', x.caption)}</figure>`)}</div></div>`],
    film: s => { const y = ytId(s.video); return ['film', `<div class="wrap">${h2(s)}${lead(s)}<div class="fr" style="aspect-ratio:${s.shape === 'tall' ? '9/16;max-width:420px' : '16/9'}">${y ? `<iframe src="https://www.youtube-nocookie.com/embed/${y}" title="${esc(s.title)}" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>` : s.video ? `<video src="${esc(A(s.video))}" controls playsinline preload="metadata"${s.image ? ` poster="${esc(A(s.image))}"` : ''}></video>` : edit ? '<span class="noimg">Add a YouTube link or upload a video</span>' : ''}</div></div>`]; },
    quotes: s => ['quo', `<div class="wrap">${h2(s)}<ul>${list(s, 'items', (x, p) => `<li style="background:${col(x.color) || 'var(--blush)'}"${it(p)}>${t('blockquote', p + '/text', x.text)}<div>${x.image ? img(p + '/image', x.image, x.name) : ''}<p>${t('b', p + '/name', x.name)}${t('span', p + '/role', x.role)}</p></div></li>`)}</ul></div>`],
    strip: s => ['strip', `<div class="mq" style="--sp:${num(s.speed, 30)}s"><div>${list(s, 'items', (x, p) => `<span${it(p)}>${x.image ? img(p + '/image', x.image, x.text) : t('b', p + '/text', x.text)}</span>`)}</div>${edit ? '' : `<div aria-hidden="true">${list(s, 'items', x => `<span>${x.image ? `<img src="${esc(A(x.image))}" alt="">` : `<b>${esc(x.text)}</b>`}</span>`)}</div>`}</div>`],
    embed: s => ['emb', `<div class="wrap">${h2(s)}${lead(s)}${/^https:\/\//.test(s.url || '') ? `<iframe src="${esc(s.url)}" title="${esc(s.title || 'Embedded page')}" loading="lazy" style="height:${num(s.height, 450)}px"></iframe>` : edit ? '<span class="noimg">Paste an embed link, for example a Google Map</span>' : ''}</div>`]
  };
  const secs = visible.map(s => {
    if (!T[s.type]) return ''; const [cls, body] = T[s.type](s), st = [];
    if (col(s.bg)) st.push(`--sbg:${col(s.bg)}`); if (col(s.color)) st.push(`--sfg:${col(s.color)}`);
    if (s.padT != null && s.padT !== '') st.push(`--pt:${num(s.padT, 100) / 100}`); if (s.padB != null && s.padB !== '') st.push(`--pb:${num(s.padB, 100) / 100}`);
    return `<section class="sec ${cls}${s.hideOn ? ' no-' + esc(s.hideOn) : ''}${s.hidden ? ' off' : ''}" id="${esc(s.id)}"${st.length ? ` style="${st.join(';')}"` : ''}${s.enter && s.enter !== 'none' ? ` data-enter="${esc(s.enter)}"` : ''}${edit ? ` data-sec="${esc(s.id)}"` : ''}>${body}</section>`;
  }).join('\n\n');
  const hi = visible.findIndex(s => s.type === 'hero'), after = visible[hi + 1];
  const th = C.theme, vars = PAL.filter(k => /^#[0-9a-f]{3,8}$/i.test(th[k] || '')).map(k => `--${k}:${th[k]}`);
  const fam = f => `"${f in FONTS ? f : 'Baloo 2'}",system-ui,sans-serif`;
  vars.push(`--disp:${fam(th.disp)}`, `--body:${fam(th.body)}`, `--hs:${num(th.hscale, 100) / 100}`, `--ps:${num(th.pscale, 100) / 100}`, `--rad:${num(th.radius, 100) / 100}`, `--btnr:${th.btn === 'square' ? '4px' : th.btn === 'round' ? '16px' : '99px'}`, `--pupil:${after ? col(after.bg) || 'var(--fur)' : 'var(--fur)'}`);
  const navL = C.nav.links.map(l => link(`nav/links/${l.id}`, l)).join(''), ft = C.footer, wa = C.whatsapp, bar = C.bar || {};
  /* text of the footer, nav, popup */
  const WA = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" d="M4 28l1.7-6.1A12 12 0 1 1 10.2 26.4Z"/><path fill="currentColor" d="M11.6 9.5c.6-.5 1.4-.3 1.7.4l.9 2c.2.5.1 1-.3 1.4l-.8.8c.9 1.8 2.2 3.1 4 4l.9-.9c.4-.4.9-.5 1.4-.2l1.9 1c.7.3.9 1.1.4 1.7-1 1.3-2.5 1.9-4.1 1.3-3.7-1.3-6.2-3.8-7.4-7.4-.5-1.6.1-3.1 1.4-4.1Z"/></svg>';
  const CAL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" d="M4 6.5h16V20H4ZM4 11h16M8.500 3.500v4M15.500 3.500v4"/></svg>';
  const chrome = {
    bar: bar.on || edit && bar.text && bar.on ? `<div class="annc" style="background:${col(bar.bg) || 'var(--sun)'};color:${col(bar.color) || 'var(--fur)'}"${edit ? ' data-goto="bar"' : ''}>${t('span', 'bar/text', bar.text)} ${bar.btn && bar.btn.label ? link('bar/btn', bar.btn) : ''}</div>` : '',
    nav: `<header class="nav" id="nav"${edit ? ' data-goto="nav"' : ''}><a class="mark" href="#top" aria-label="${esc(C.site.name)}, back to top">${C.nav.logo ? `<img src="${esc(A(C.nav.logo))}" alt="">` : '<svg class="m-face" aria-hidden="true"><use href="#face"/></svg>'}</a><nav aria-label="Main">${navL}</nav>${link('nav/cta', C.nav.cta, 'nav-cta')}<button class="menu-b" aria-expanded="false" aria-controls="menu">Menu</button></header><div class="menu" id="menu" hidden>${C.nav.links.map(l => `<a ${act(l.a)}>${esc(l.label)}</a>`).join('')}${C.nav.extra && C.nav.extra.label ? `<a ${act(C.nav.extra.a)}>${esc(C.nav.extra.label)}</a>` : ''}</div>`,
    footer: `<footer${edit ? ' data-goto="footer"' : ''} style="--sbg:${col(ft.bg) || 'var(--red)'};--sfg:${col(ft.color) || '#fff'}"><div class="wrap">${t('p', 'footer/text', ft.text)}<nav aria-label="Footer">${ft.links.map(l => link(`footer/links/${l.id}`, l)).join('')}</nav></div>${t('p', 'footer/credit', ft.credit, 'class="credit wrap"')}${ft.logo === false ? '' : `<svg class="word-live" viewBox="345 208 1488 330" aria-hidden="true"><path fill-rule="evenodd" d="${all}"/>${pup}</svg>`}</footer>`,
    side: `<aside class="side" aria-label="Contact us now"${edit ? ' data-goto="whatsapp"' : ''}>${wa.on === false ? '' : `<div class="pop" id="pop" hidden><button class="x" aria-label="Close">×</button><p>${t('b', 'whatsapp/title', wa.title)}${t('span', 'whatsapp/text', wa.text)}</p><div>${wa.options.map(o => `<a ${act({ t: 'whatsapp', person: o.person, msg: o.msg })}>${esc(o.label)}</a>`).join('')}</div></div>`}${wa.call && wa.call.label && wa.callOn !== false ? `<a class="fab call" ${act(wa.call.a)}>${CAL}<span>${esc(wa.call.label)}</span></a>` : ''}${wa.on === false ? '' : `<button class="fab wa" aria-expanded="false" aria-controls="pop">${WA}<span>${esc(wa.label)}</span></button>`}</aside>`
  };
  const gf = [...fonts].map(f => FONTS[f]).filter(Boolean);
  const LP = { anim: C.anim, people, services: C.services, whatsapp: { on: wa.on !== false, auto: wa.auto !== false, delay: num(wa.delay, 9) }, form: contact ? { slots: String(contact.slots || '').split('\n').map(x => x.trim()).filter(Boolean), days: num(contact.days, 10), off: contact.offDays || [0], subject: C.site.name } : null, stats: C.stats && C.stats.url && !edit && !opt.play ? { url: C.stats.url, key: C.stats.key } : null };
  const U = C.site.url, abs = p => /^https?:/.test(p) ? p : U + p, faqs = visible.filter(s => s.type === 'faq' && !s.hidden).flatMap(s => s.items).filter(x => !x.off && x.q && x.a);
  const J = o => JSON.stringify(o).replace(/</g, '\\u003c');
  const ld = [{ '@context': 'https://schema.org', '@type': 'ProfessionalService', name: C.site.name, url: U, logo: U + 'assets/brand/laal-panda-logo.png', description: C.site.desc, areaServed: 'IN', telephone: people[0] && people[0].phone, email: people[0] && people[0].email }];
  if (faqs.length) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(x => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) });
  return `<!DOCTYPE html>
<html lang="en"${edit ? ' class="js edit"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(C.site.title)}</title>
<meta name="description" content="${esc(C.site.desc)}">
<meta name="theme-color" content="${esc(th.red)}">
<link rel="canonical" href="${esc(U)}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(C.site.name)}"><meta property="og:description" content="${esc(C.site.desc)}"><meta property="og:url" content="${esc(U)}"><meta property="og:image" content="${esc(abs(C.site.share))}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${esc(A(C.site.favicon))}">
<link rel="preload" href="fonts/baloo-2-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
${gf.length ? `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${gf.map(f => 'family=' + f).join('&amp;')}&amp;display=swap">\n` : ''}<link rel="stylesheet" href="css/style.css?v=${VER}">
<style id="lp-theme">:root{${vars.join(';')}}</style>
<style id="lp-styles">${css.join('\n')}</style>
<script>document.documentElement.classList.add('js')</script>
${edit || opt.play ? '' : ld.map(o => `<script type="application/ld+json">${J(o)}</script>`).join('\n')}
</head>
<body class="${th.ears === false ? 'no-ears' : ''}">
<a class="skip" href="#main">Skip to content</a>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="word" viewBox="345 208 1488 330"><path fill-rule="evenodd" d="${all}"/></symbol><symbol id="face" viewBox="855 206 472 334"><path fill-rule="evenodd" d="${faceD}"/></symbol></svg>
${chrome.bar}${chrome.nav}
<main id="main">
${secs}
</main>
${chrome.footer}
${chrome.side}
${qrs.map(x => x[1]).join('')}
<dialog class="lb" aria-label="Video"><button class="x" data-close aria-label="Close">×</button><div></div></dialog>
<script>window.LP=${J(LP)};${edit ? 'window.LP_EDIT=1;' : ''}</script>
<script src="js/vendor/gsap.min.js"></script><script src="js/vendor/ScrollTrigger.min.js"></script><script src="js/vendor/lenis.min.js"></script>
<script src="js/main.js?v=${VER}"></script>
${LP.stats ? `<script src="js/stats.js?v=${VER}" defer></script>` : ''}${edit ? '<script src="admin/frame.js"></script>' : ''}
</body>
</html>
`;
}
return { render, FONTS, PAL, col, esc, isVideo, ytId, VER };
});
