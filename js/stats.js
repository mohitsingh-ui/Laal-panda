/* Counts visits for the admin panel. No names, no IP addresses, no cookies. */
(() => {
const S = (window.LP || {}).stats; if (!S || !S.url) return;
const call = (fn, body, keep) => fetch(`${S.url.replace(/\/+$/, '')}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: S.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: !!keep });
window.LPStats = { enquiry: d => call('lp_enquire', { d }).then(r => r.ok).catch(() => false) };
let mine = false; try { mine = localStorage.getItem('lp-admin') === '1'; } catch {}
if (mine || navigator.webdriver && !window.LP_TEST || navigator.doNotTrack === '1') return;
const rid = () => Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
const get = (st, k) => { try { let v = st.getItem(k); if (!v) { v = rid(); st.setItem(k, v); return [v, true]; } return [v, false]; } catch { return [rid(), true]; } };
const [visitor, fresh] = get(localStorage, 'lp-v'), [visit] = get(sessionStorage, 'lp-s');
let from = 'Direct'; const q = new URLSearchParams(location.search).get('utm_source');
try { if (q) from = q; else if (document.referrer) { const h = new URL(document.referrer).hostname.replace(/^www\./, ''); if (h !== location.hostname) from = /google\./.test(h) ? 'Google' : /instagram/.test(h) ? 'Instagram' : /facebook|fb\./.test(h) ? 'Facebook' : /linkedin|lnkd/.test(h) ? 'LinkedIn' : /youtu/.test(h) ? 'YouTube' : /whatsapp|wa\.me/.test(h) ? 'WhatsApp' : h; } } catch {}
const w = Math.min(screen.width, innerWidth), base = { visitor, visit, source: from, device: w < 700 ? 'Phone' : w < 1100 ? 'Tablet' : 'Computer', place: (Intl.DateTimeFormat().resolvedOptions().timeZone || '').replace('Calcutta', 'Kolkata') };
let Q = [], timer; const flush = keep => { clearTimeout(timer); timer = 0; if (!Q.length) return; const e = Q.splice(0, 30); call('lp_track', { b: base, e }, keep).catch(() => {}); };
const add = (kind, name, n) => { Q.push({ kind, name: String(name || '').slice(0, 80), n: n || 0 }); if (!timer) timer = setTimeout(flush, 2500); };
add('view', fresh ? 'new' : 'back');
const seen = new Set(), io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting && !seen.has(x.target.id)) { seen.add(x.target.id); add('section', x.target.id); } }), { rootMargin: '-45% 0px -45%' });
document.querySelectorAll('main section[id]').forEach(s => io.observe(s));
document.addEventListener('click', e => { const b = e.target.closest('a,button'); if (!b || b.closest('.flt,.days,.arrows,.x') || b.matches('.menu-b,[role=tab]')) return; const pk = b.dataset.pack, t = pk ? 'Book: ' + pk.split(',')[0] : (b.textContent || '').trim().replace(/\s+/g, ' ') || b.getAttribute('aria-label') || ''; if (t) add('click', t); }, true);
let from0 = Date.now(); const away = () => { if (document.visibilityState === 'hidden') { const s = Math.min(1800, Math.round((Date.now() - from0) / 1000)); if (s > 0) add('time', '', s); flush(true); } else from0 = Date.now(); };
document.addEventListener('visibilitychange', away);
})();
