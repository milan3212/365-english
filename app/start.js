// One page, several courses. The reader picks one here, and its words, lessons and app are loaded into this same page.
// A course is a folder in c/: verbs.js (everyday lessons, verbs, page words), lessons.js (days, stories) and app.js
{
  const C = [ // folder, language the reader knows, language to learn, what the card says, its colour
    ['ne-en', 'नेपाली', 'English', 'मलाई नेपाली आउँछ, English सिक्नु छ।', '#1450b4'],
    ['en-hi', 'English', 'हिन्दी', 'I know English, I want to learn Hindi.', '#b0172f'],
    ['hi-en', 'हिन्दी', 'English', 'मुझे हिंदी आती है, English सीखनी है।', '#0b6670']];
  const KEY = 'p365c', BASE = window.BASE || '', Q = (document.currentScript.src.split('?')[1] || ''), D = document, $ = s => D.querySelector(s), box = $('#pick'), own = window.C0 || 'ne-en', T0 = D.title;
  const has = c => C.some(x => x[0] === c); let now = '', busy = false;
  const saved = () => { let c = ''; try { c = localStorage.getItem(KEY) } catch (e) {} c ||= window.claude?.hot?.data?.c; return has(c) ? c : '' };
  const file = f => new Promise((ok, no) => { const s = D.createElement('script'); s.src = f + (Q ? '?' + Q : ''); s.onload = () => { s.remove(); ok() }; s.onerror = () => { s.remove(); no() }; D.body.append(s) });
  function show() {
    $('#pc').innerHTML = C.map(([c, a, b, t, k]) => `<button data-c="${c}" style="--k:${k}" ${c === now ? 'aria-current="true"' : ''}><b>${a} <i aria-hidden="true">→</i> ${b}</b><span>${t}</span></button>`).join('');
    $('#px').hidden = !now; $('#pe').hidden = true; if (!box.open) box.showModal(); ($('#pc [aria-current]') || $('#ph')).focus();
  }
  async function open(c) {
    if (busy) return; if (c === now) return box.close(); busy = true; box.classList.add('w');
    try { localStorage.setItem(KEY, c) } catch (e) {}
    if (window.C0 && now && c !== own) return location.assign(BASE || './'); // the Hindi pages have their own front page; other courses open on the main one
    try {
      window.STOP?.(); if (now) location.hash = 'today'; window.CID = c;
      for (const f of ['verbs', 'lessons']) await file(`${BASE}c/${c}/${f}.js`);
      const w = window.WORDS, x = C.find(z => z[0] === c); D.documentElement.lang = c.slice(0, 2); D.title = c === own ? T0 : w.t[0];
      D.querySelectorAll('[data-t]').forEach((e, i) => e.textContent = w.t[i]); D.querySelectorAll('[data-l]').forEach((e, i) => e.setAttribute('aria-label', w.l[i]));
      D.documentElement.style.setProperty('--op', `"${w.op}"`); D.documentElement.style.setProperty('--cl', `"${w.cl}"`);
      const b = $('#cs'); b.innerHTML = `${x[1]} → ${x[2]}`; b.hidden = false; const m = $('#more'); if (m) m.hidden = c !== own;
      await file(`${BASE}c/${c}/app.js`); now = c; box.close();
    } catch (e) { now = ''; show(); $('#pe').hidden = false }
    busy = false; box.classList.remove('w');
  }
  window.PICK = show; $('#cs').onclick = show; $('#px').onclick = () => box.close();
  box.addEventListener('cancel', e => { if (!now) e.preventDefault() }); box.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) open(b.dataset.c) });
  const deep = /^#(dincharya|kriya|day|katha)-\d+$/.test(location.hash), c = window.C0 || (deep ? own : saved());
  if (c) open(c); else show();
}
