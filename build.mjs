// Makes the website in docs/ from the text files in content/.  Run: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
const cfg = JSON.parse(fs.readFileSync('site.json', 'utf8')), URL0 = cfg.url.replace(/\/$/, ''), OUT = 'docs', bad = [];
const read = f => fs.existsSync('content/' + f) ? fs.readFileSync('content/' + f, 'utf8').replace(/\r/g, '') : '';
const blocks = f => ('\n' + read(f)).split('\n# ').slice(1).map(b => b.trim().split('\n').map(l => l.trim()).filter(Boolean));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const slug = s => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------- read the lessons, and say clearly what is wrong with a line ----------
const DAYS = [];
for (const [f, l] of [['a1.txt', 'A1'], ['b1.txt', 'B1'], ['b2.txt', 'B2'], ['c1.txt', 'C1'], ['more.txt', 'C1+']]) for (const L of blocks(f)) {
  const o = { t: L[0], n: '', l, r: '', x: [], v: [], s: [], g: [] }, at = `content/${f}, "${L[0]}"`;
  for (const ln of L.slice(1)) {
    const k = ln.slice(0, 2), b = ln.slice(2).trim();
    if (k === 'n:') o.n = b; else if (k === 'r:') o.r = b; else if (k === 'x:') o.x = b.split(' | ').map(z => z.trim());
    else if (k === 'v:') o.v = b.split(';').map(z => { const i = z.indexOf('='); if (i < 0) bad.push(`${at}: शब्दमा = छुट्यो: ${z}`); return [z.slice(0, i).trim(), z.slice(i + 1).trim()] });
    else if (k === 's:') { const i = b.lastIndexOf(' | '); if (i < 0) bad.push(`${at}: वाक्यमा " | " छुट्यो: ${b}`); o.s.push([b.slice(0, i).trim(), b.slice(i + 3).trim()]) }
    else if (k === 'g:') { const a = b.split('|').map(z => z.trim()); if (a.length !== 5 || new Set(a.slice(1, 4)).size < 3) bad.push(`${at}: प्रश्नमा 5 भाग चाहिन्छ (प्रश्न|सही|गलत|गलत|कारण): ${b}`); o.g.push(a) }
    else bad.push(`${at}: यो line बुझिएन: ${ln}`);
  }
  if (!o.r || o.x.length !== 2 || o.v.length < 5 || o.s.length < 4 || o.g.length < 4) bad.push(`${at}: नियम, 2 भागको x:, कम्तीमा 5 शब्द, 4 वाक्य र 4 प्रश्न चाहिन्छ`);
  o.n ||= /^[\x20-\x7e]+$/.test(o.t) ? o.t : 'English lesson ' + (DAYS.length + 1); DAYS.push(o);
}
const SW = {}; for (const l of read('swaps.txt').trim().split('\n')) { const a = l.split(' | ').map(z => z.trim()); SW[a[0]] = a.slice(1) }
const VERBS = blocks('verbs.txt').map(L => {
  const o = { t: L[0], p: '', e: '', w: [], q: [] }, at = `content/verbs.txt, "${L[0]}"`;
  for (const l of L.slice(1)) if (l.startsWith('p:')) o.p = l.slice(2).trim(); else if (l.startsWith('e:')) o.e = l.slice(2).trim(); else if (l.startsWith('q:')) o.q.push(l.slice(2).trim().split('|').map(z => z.trim()));
    else { const a = l.split(' | ').map(z => z.trim()), i = a[0].indexOf('='), v = a[0].slice(0, i); if (a.length !== 5 || !/\*.+\*/.test(a[3]) || !a[1].toLowerCase().includes(v)) bad.push(`${at}: line मिलेन: ${l}`); if (SW[v]?.length !== 4) bad.push(`content/swaps.txt मा "${v}" छैन`); o.w.push([v, a[0].slice(i + 1), ...a.slice(1), ...(SW[v] || [])]) }
  if (o.w.length !== 6 || o.q.length !== 2) bad.push(`${at}: 6 क्रिया र 2 प्रश्न चाहिन्छ`); return o;
});
const MACH = read('machine.txt').trim().split('\n').map(l => l.split('|'));
const STORIES = blocks('stories.txt').map(L => ({ t: L[0], e: L.find(l => l.startsWith('e:')).slice(2).trim(), q: L.filter(l => l.startsWith('q:')).map(l => l.slice(2).trim().split('|').map(z => z.trim())) }));
if (bad.length) { console.error('\nसच्याउनुपर्ने कुरा:\n- ' + bad.join('\n- ') + '\n\nपुरानो website जस्ताको तस्तै छ।'); process.exit(1) }

// ---------- pages ----------
fs.rmSync(OUT, { recursive: true, force: true }); const PAGES = [], fit = t => t.length > 62 ? t.replace(' | ' + cfg.name, '') : t;
const put = (f, s) => { f = path.join(OUT, f); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s) };
const bare = s => s.replace(/\*/g, ''), hl = s => esc(s).replace(/\*(.+?)\*/g, '<b>$1</b>'), cap = s => s[0].toUpperCase() + s.slice(1);
const short = s => { if (s.length <= 155) return s; const c = s.slice(0, 152); return c.slice(0, c.lastIndexOf(' ')) + '…' };
const say = s => `<button class="s" data-s="${esc(s)}" aria-label="सुन्ने"></button>`;
const line = (en, ne, h) => `<li><div><p class="en" lang="en">${h || esc(en)}</p><p>${esc(ne)}</p></div>${say(en)}</li>`;
const head = (p, up) => `<!DOCTYPE html>
<html lang="ne">
<head>
<meta charset="utf-8">
<title>${esc(fit(p.title))}</title>
<meta name="description" content="${esc(short(p.desc))}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<link rel="canonical" href="${URL0}/${p.url}">
<meta property="og:type" content="${p.url ? 'article' : 'website'}"><meta property="og:site_name" content="${esc(cfg.name)}"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(short(p.desc))}"><meta property="og:url" content="${URL0}/${p.url}"><meta property="og:image" content="${URL0}/share.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}icon-192.png"><link rel="apple-touch-icon" href="${up}icon-192.png"><link rel="manifest" href="${up}manifest.webmanifest"><meta name="theme-color" content="#1450b4">`;
function page(p) { // p: url (ends with /), title, desc, h1, crumbs [[name, url]], body, app (deep link), prev, next
  const up = '../'.repeat(p.url.split('/').length - 1), href = u => up + u, C = [['सुरु', ''], ...p.crumbs, [p.h1, p.url]];
  const ld = [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: C.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${URL0}/${u}` })) }, { '@context': 'https://schema.org', '@type': 'LearningResource', name: p.title, description: short(p.desc), inLanguage: ['ne', 'en'], isAccessibleForFree: true, learningResourceType: 'Lesson', ...(p.level ? { educationalLevel: p.level } : {}), url: `${URL0}/${p.url}` }];
  PAGES.push(p.url);
  put(p.url + 'index.html', `${head(p, up)}
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anek+Devanagari:wght@700;800&family=Mukta:wght@400;600;700&display=swap">
<link rel="stylesheet" href="${up}pages.css">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
<header><a class="brand" href="${href('')}">${esc(cfg.name)}</a><nav><a href="${href('kriya/')}">क्रिया</a><a href="${href('grammar/')}">Grammar</a><a href="${href('katha/')}">कथा</a><a href="${href('shabda/')}">शब्द</a></nav></header>
<main>
<p class="crumb">${C.slice(0, -1).map(([n, u]) => `<a href="${href(u)}">${esc(n)}</a>`).join(' › ')}</p>
<h1>${esc(p.h1)}</h1>
${p.body(href)}
${p.app ? `<p class="cta"><a href="${href('#' + p.app)}">यो पाठ app मा बोलेर अभ्यास गर्नुहोस्</a><span>नि:शुल्क, खाता खोल्नु पर्दैन।</span></p>` : ''}
${p.prev || p.next ? `<nav class="pn">${p.prev ? `<a href="${href(p.prev[1])}"><small>अघिल्लो</small>${esc(p.prev[0])}</a>` : '<span></span>'}${p.next ? `<a href="${href(p.next[1])}"><small>अर्को</small>${esc(p.next[0])}</a>` : ''}</nav>` : ''}
</main>
<footer><a href="${href('')}">App खोल्ने</a><a href="${href('kriya/')}">${VERBS.length * 6} क्रिया</a><a href="${href('grammar/')}">${DAYS.length} grammar पाठ</a><a href="${href('katha/')}">${STORIES.length} कथा</a><a href="${href('shabda/')}">शब्द सूची</a></footer>
<script src="${up}listen.js"></script>
</body>
</html>
`);
}
const qa = (q, a, why) => `<details><summary>${q}</summary><p><b lang="en">${esc(a)}</b>${why ? ' ' + esc(why) : ''}</p></details>`;
const vu = i => `kriya/${i + 1}-${VERBS[i].w.slice(0, 3).map(w => slug(w[0])).join('-')}/`, vn = i => VERBS[i].w.slice(0, 3).map(w => w[0]).join(', ');
const du = i => `grammar/${i + 1}-${slug(DAYS[i].n)}/`, su = i => `katha/${i + 1}-${slug(STORIES[i].t)}/`;
const LV = { A1: 'सुरुवाती', B1: 'मध्यम', B2: 'राम्रो', C1: 'उच्च', 'C1+': 'उच्च, थप' };

VERBS.forEach((v, i) => page({
  url: vu(i), crumbs: [['क्रिया', 'kriya/']], app: `kriya-${i + 1}`, level: 'A1', h1: `${cap(vn(i))}: नेपाली अर्थ र वाक्य`, title: `${cap(vn(i))} को नेपाली अर्थ र वाक्य | ${cfg.name}`,
  desc: `${v.w.map(w => `${w[0]} = ${w[1]}`).join(', ')}। नेपाली अर्थसहित दैनिक बोलिने English वाक्य।`, prev: i && [cap(vn(i - 1)), vu(i - 1)], next: VERBS[i + 1] && [cap(vn(i + 1)), vu(i + 1)],
  body: () => `<p class="lead">${esc(v.t)}: ६ क्रिया र तिनबाट बन्ने छोटा वाक्य। वाक्य ठूलो स्वरमा ३ पटक भन्नुहोस्।</p>
${v.w.map(w => `<h2><span lang="en">${esc(cap(w[0]))}</span> = ${esc(w[1])}</h2><ul class="li">${line(w[2], w[3])}${line(w[6], w[7])}${line(w[8], w[9])}</ul>`).join('\n')}
<h2>वाक्यको ढाँचा: ${esc(v.p)}</h2><p>${esc(v.e)}</p><ul class="li">${v.w.map(w => line(bare(w[4]), w[5], hl(w[4]))).join('')}</ul>
<h2>यस्तो बेला के भन्ने?</h2>${v.q.map(q => qa(esc(q[0]), q[1])).join('')}`
}));
DAYS.forEach((d, i) => page({
  url: du(i), crumbs: [['Grammar', 'grammar/']], app: `day-${i + 1}`, level: d.l, h1: `${d.n}: नेपालीमा नियम र उदाहरण`, title: `${d.n} नेपालीमा: नियम, उदाहरण | ${cfg.name}`, desc: `${d.r} उदाहरण: ${d.s[0][0]} (${d.s[0][1]})`,
  prev: i && [DAYS[i - 1].n, du(i - 1)], next: DAYS[i + 1] && [DAYS[i + 1].n, du(i + 1)],
  body: () => `<p class="lead">${esc(d.r)}</p><div class="xy"><p class="x"><small>यसो नभन्ने</small>${esc(d.x[0])}</p><p class="y"><small>यसो भन्ने</small>${esc(d.x[1])}</p></div>
<h2>उदाहरण वाक्य</h2><ul class="li">${d.s.map(s => line(...s)).join('')}</ul>
<h2>यो पाठका शब्द</h2><ul class="li">${d.v.map(s => line(...s)).join('')}</ul>
<h2>आफैं जाँच्नुहोस्</h2>${d.g.map(g => { const o = g.slice(1, 4).sort(); return qa(`<span lang="en">${esc(g[0].replace('___', '_____'))}</span> <small>(${o.map(z => z === '–' ? 'केही लाग्दैन' : esc(z)).join(' / ')})</small>`, g[1] === '–' ? 'केही लाग्दैन।' : g[1], g[4]) }).join('')}`
}));
STORIES.forEach((s, i) => page({
  url: su(i), crumbs: [['कथा', 'katha/']], app: `katha-${i + 1}`, h1: s.t, title: `${s.t}: सजिलो English कथा | ${cfg.name}`, desc: `नेपालीका लागि छोटो English कथा र प्रश्नोत्तर: ${s.e}`, prev: i && [STORIES[i - 1].t, su(i - 1)], next: STORIES[i + 1] && [STORIES[i + 1].t, su(i + 1)],
  body: () => `<p>पहिले सुन्नुहोस्, अनि पढ्नुहोस्। ${say(s.e)}</p><p class="story" lang="en">${esc(s.e)}</p><h2>कथा बुझियो?</h2>${s.q.map(q => qa(`<span lang="en">${esc(q[0])}</span>`, q[1])).join('')}`
}));
const cards = a => `<ul class="cards">${a.join('')}</ul>`;
page({ url: 'kriya/', crumbs: [], h1: `${VERBS.length * 6} English क्रिया नेपाली अर्थसहित`, title: `${VERBS.length * 6} English क्रिया (verbs) नेपाली अर्थसहित | ${cfg.name}`, desc: `घर, पसल, बस, phone र company मा चाहिने ${VERBS.length * 6} English क्रिया, नेपाली अर्थ र वाक्यसहित।`,
  body: h => `<p class="lead">Come here, Bring water, Get on the bus: एउटा क्रिया जाने पनि कुरा भन्न सकिन्छ। यहाँ रोज चाहिने क्रिया ${VERBS.length} पाठमा छन्।</p>${cards(VERBS.map((v, i) => `<li><a href="${h(vu(i))}"><b>${esc(v.t)}</b><span lang="en">${esc(v.w.map(w => w[0]).join(', '))}</span></a></li>`))}` });
page({ url: 'grammar/', crumbs: [], h1: 'English grammar नेपालीमा', title: `English grammar नेपालीमा: ${DAYS.length} पाठ | ${cfg.name}`, desc: `${DAYS.length} वटा English grammar पाठ नेपालीमा: tense, modal, passive, conditional, email र interview, उदाहरण र प्रश्नसहित।`,
  body: h => `<p class="lead">सुरुवातीदेखि उच्च तहसम्म ${DAYS.length} पाठ। हरेकमा नियम, ५ वाक्यसम्म उदाहरण, नयाँ शब्द र जाँच्ने प्रश्न छन्।</p>${[...new Set(DAYS.map(d => d.l))].map(l => `<h2>${LV[l] || l} (${l})</h2>${cards(DAYS.map((d, i) => d.l === l ? `<li><a href="${h(du(i))}"><b lang="en">${esc(d.n)}</b><span>${esc(d.s[0][0])}</span></a></li>` : ''))}`).join('')}` });
page({ url: 'katha/', crumbs: [], h1: 'सजिला English कथा', title: `छोटा र सजिला English कथा, प्रश्नोत्तरसहित | ${cfg.name}`, desc: `नेपालीका लागि ${STORIES.length} छोटा English कथा, सजिलोदेखि गाह्रोसम्म, सुन्ने बटन र प्रश्नोत्तरसहित।`,
  body: h => `<p class="lead">सजिलोबाट सुरु भएर बिस्तारै गाह्रो हुँदै जान्छन्।</p>${cards(STORIES.map((s, i) => `<li><a href="${h(su(i))}"><b lang="en">${esc(s.t)}</b><span lang="en">${esc(s.e.slice(0, 70).replace(/\s\S*$/, ''))}…</span></a></li>`))}` });
const seen = new Set(), WL = [...VERBS.flatMap((v, i) => v.w.map(w => [w[0], w[1], vu(i)])), ...DAYS.flatMap((d, i) => d.v.map(v => [...v, du(i)]))].filter(w => !seen.has(w[0].toLowerCase()) && seen.add(w[0].toLowerCase())).sort((a, b) => a[0].toLowerCase() < b[0].toLowerCase() ? -1 : 1);
page({ url: 'shabda/', crumbs: [], h1: 'English शब्द नेपाली अर्थसहित', title: `${WL.length} English शब्द नेपाली अर्थसहित (A–Z) | ${cfg.name}`, desc: `दैनिक जीवन, काम र पढाइमा चाहिने ${WL.length} English शब्द र तिनको नेपाली अर्थ, A देखि Z सम्म।`,
  body: h => { const L = [...new Set(WL.map(w => w[0][0].toUpperCase()))]; return `<p class="lead">${WL.length} शब्द, अक्षरअनुसार। शब्द थिचे त्यसको पाठ खुल्छ।</p><p class="az">${L.map(l => `<a href="#${l}">${l}</a>`).join('')}</p>${L.map(l => `<h2 id="${l}">${l}</h2><dl>${WL.filter(w => w[0][0].toUpperCase() === l).map(w => `<div><dt lang="en"><a href="${h(w[2])}">${esc(w[0])}</a></dt><dd>${esc(w[1])}</dd></div>`).join('')}</dl>`).join('')}` } });

// ---------- the app itself, as the front page ----------
const J = a => '[\n' + a.map(o => JSON.stringify(o)).join(',\n') + '\n]';
put('lessons.js', `const DAYS=${J(DAYS.map(({ n, ...d }) => d))};\nconst STORIES=${J(STORIES)};\n`); put('verbs.js', `const VERBS=${J(VERBS)};\nconst MACH=${J(MACH)};\n`); fs.copyFileSync('app/app.js', OUT + '/app.js');
const N = VERBS.length + DAYS.length, home = { url: '', title: `${cfg.name}: नेपालीबाट English बोल्न सिक्ने नि:शुल्क app`, desc: `नेपालीका लागि नि:शुल्क English कोर्स: ${VERBS.length * 6} क्रिया, ${DAYS.length} grammar पाठ, कथा र बोल्ने अभ्यास। खाता खोल्नु पर्दैन, phone मै चल्छ।` };
const stamp = Date.now().toString(36); let html = fs.readFileSync('app/index.html', 'utf8');
html = html.replace(/<!DOCTYPE html>[\s\S]*?<meta name="viewport"[^>]*>/, () => head(home, '') + (cfg.google ? `\n<meta name="google-site-verification" content="${esc(cfg.google)}">` : '') + `\n<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Course', name: cfg.name, description: home.desc, inLanguage: ['ne', 'en'], isAccessibleForFree: true, url: URL0 + '/', provider: { '@type': 'Organization', name: cfg.name, url: URL0 + '/' } })}</script>`)
  .replace('</claude-header>', '</claude-header>').replace('<div class="num" id="hd">365 दिन</div>', '<div class="num" id="hd">365 दिन</div>')
  .replace(/<script src="(lessons|verbs|app)\.js"><\/script>/g, (m, f) => `${f === 'lessons' ? '<script>window.SITE=1</script>\n' : ''}<script src="${f}.js?${stamp}"></script>`)
  .replace('<main class="wrap" id="v"></main>', () => `<main class="wrap" id="v"></main>
<style>#more{background:var(--tint);border-top:1px solid var(--line)}.foc #more{display:none}#more h2{margin-top:0}#more ul{list-style:none;margin:0 0 26px;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(155px,1fr));gap:2px 20px}#more a{color:var(--sky);font-weight:600;display:block;padding:8px 0;text-decoration:none}#more a:hover{text-decoration:underline}</style>
<section id="more"><div class="wrap"><h2>नेपालीबाट English बोल्न सिक्नुहोस्</h2><p>यो नेपाली भाषामा बनेको नि:शुल्क English कोर्स हो। पहिले रोज चाहिने 120 क्रिया सिकिन्छ: Come here, Bring water, Get on the bus। त्यसपछि ${VERBS.length * 6 - 120} थप क्रिया र ${DAYS.length} grammar पाठ पालैपालो आउँछन्, सुरुवातीदेखि उच्च तहसम्म। हरेक पाठमा सुन्ने, ३ पटक भन्ने र प्रश्नको अभ्यास हुन्छ। अहिले ${N} पाठ तयार छन्, नयाँ थपिँदै जान्छन्।</p>
<h2><a href="kriya/">${VERBS.length * 6} क्रिया, नेपाली अर्थसहित</a></h2><ul>${VERBS.map((v, i) => `<li><a href="${vu(i)}">${esc(cap(vn(i)))}</a></li>`).join('')}</ul>
<h2><a href="grammar/">Grammar नेपालीमा</a></h2><ul>${DAYS.map((d, i) => `<li><a href="${du(i)}">${esc(d.n)}</a></li>`).join('')}</ul>
<h2><a href="katha/">सजिला English कथा</a></h2><ul>${STORIES.map((s, i) => `<li><a href="${su(i)}">${esc(s.t)}</a></li>`).join('')}</ul><p><a href="shabda/">${WL.length} English शब्द नेपाली अर्थसहित, A देखि Z</a></p></div></section>`);
put('index.html', html); PAGES.unshift('');
put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map(u => `<url><loc>${URL0}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
put('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${URL0}/sitemap.xml\n`); put('.nojekyll', '');
put('manifest.webmanifest', JSON.stringify({ name: cfg.name, short_name: '365 English', lang: 'ne', start_url: './', scope: './', display: 'standalone', background_color: '#1450b4', theme_color: '#1450b4', icons: [192, 512].map(n => ({ src: `icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose: 'any maskable' })) }, null, 1));
put('404.html', `${head({ ...home, title: 'पाना भेटिएन | ' + cfg.name, url: '404.html' }, URL0 + '/')}<meta name="robots" content="noindex"><link rel="stylesheet" href="${URL0}/pages.css"></head><body><main><h1>यो पाना भेटिएन</h1><p class="lead">ठेगाना फेरिएको हुन सक्छ।</p><p class="cta"><a href="${URL0}/">सुरुको पानामा जाने</a></p></main></body></html>`);
for (const f of fs.readdirSync('static')) fs.copyFileSync('static/' + f, `${OUT}/${f}`);
console.log(`तयार: ${VERBS.length} क्रिया पाठ, ${DAYS.length} grammar पाठ, ${STORIES.length} कथा, जम्मा ${PAGES.length} पाना।`);
