// The pages of the website, written in Nepali. The Hindi site is this same file with every Nepali text swapped for its line in content/hi/ui.txt.
import fs from 'node:fs';
import path from 'node:path';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const slug = s => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// lang, OUT folder, URL0 address of this language, as = path from this language's root to the shared files, ALTS = [[language, address]], other = the other language
// COURSE 'hi' is the site that teaches Hindi in English: no grammar days or stories, DV gives the Hindi script of a sentence
export default function make({ cfg, lang, COURSE = '', SEG = { din: 'dincharya/', kr: 'kriya/', sh: 'shabda/' }, DV = {}, TL = 'en', MORE = [], OUT, URL0, as, ALTS, other, stamp, app, LIFE, DAYS, VERBS, STORIES }) {
const PAGES = [], fit = t => t.length > 62 ? t.replace(' | ' + cfg.name, '') : t;
const put = (f, s) => { f = path.join(OUT, f); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s) };
const bare = s => s.replace(/\*/g, ''), hl = s => esc(s).replace(/\*(.+?)\*/g, '<b>$1</b>'), cap = s => s[0].toUpperCase() + s.slice(1);
const short = s => { if (s.length <= 155) return s; const c = s.slice(0, 152); return c.slice(0, c.lastIndexOf(' ')) + '…' };
const say = s => `<button class="s" data-s="${esc(DV[s] || s)}" aria-label="सुन्ने"></button>`;
const dv = t => DV[t] ? `<p class="dv" lang="hi">${DV[t]}</p>` : '';
const line = (en, ne, h) => `<li><div><p class="en" lang="${TL}">${h || esc(en)}</p>${dv(en)}<p>${esc(ne)}</p></div>${say(en)}</li>`;
// en, meaning, en, meaning, … -> rows
const rows = a => a.reduce((h, _, i) => i % 2 ? h : h + line(a[i], a[i + 1]), '');
const head = (p, up) => `<!DOCTYPE html>
<html lang="${lang}"${COURSE ? ' data-voice="hi-IN"' : ''}>
<head>
<meta charset="utf-8">
<title>${esc(fit(p.title))}</title>
<meta name="description" content="${esc(short(p.desc))}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<link rel="canonical" href="${URL0}/${p.url}">${(p.url === '404.html' ? [] : ALTS).map(([l, u]) => `<link rel="alternate" hreflang="${l}" href="${u}/${p.url}">`).join('')}
<meta property="og:type" content="${p.url ? 'article' : 'website'}"><meta property="og:site_name" content="${esc(cfg.name)}"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(short(p.desc))}"><meta property="og:url" content="${URL0}/${p.url}"><meta property="og:image" content="${URL0}/share.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}${as}icon-192.png"><link rel="apple-touch-icon" href="${up}${as}icon-192.png"><link rel="manifest" href="${up}manifest.webmanifest"><meta name="theme-color" content="#1450b4">`;
function page(p) { // p: url (ends with /), title, desc, h1, crumbs [[name, url]], body, app (deep link), prev, next
  const up = '../'.repeat(p.url.split('/').length - 1), href = u => up + u, C = [['सुरु', ''], ...p.crumbs, [p.h1, p.url]];
  const ld = [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: C.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${URL0}/${u}` })) }, { '@context': 'https://schema.org', '@type': 'LearningResource', name: p.title, description: short(p.desc), inLanguage: [lang, 'en'], isAccessibleForFree: true, learningResourceType: 'Lesson', ...(p.level ? { educationalLevel: p.level } : {}), url: `${URL0}/${p.url}` }];
  PAGES.push(p.url);
  put(p.url + 'index.html', `${head(p, up)}
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anek+Devanagari:wght@700;800&family=Mukta:wght@400;600;700&display=swap">
<link rel="stylesheet" href="${up}${as}pages.css">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
<header><a class="brand" href="${href('')}">${esc(cfg.name)}</a><nav><a href="${href(SEG.din)}">दिनचर्या</a><a href="${href(SEG.kr)}">क्रिया</a>${DAYS.length ? `<a href="${href('grammar/')}">Grammar</a>` : ''}${STORIES.length ? `<a href="${href('katha/')}">कथा</a>` : ''}<a href="${href(SEG.sh)}">शब्द</a><a class="lg" hreflang="${other.lang}" href="${href(other.up + (COURSE ? '' : p.url))}">${other.label}</a></nav></header>
<main>
<p class="crumb">${C.slice(0, -1).map(([n, u]) => `<a href="${href(u)}">${esc(n)}</a>`).join(' › ')}</p>
<h1>${esc(p.h1)}</h1>
${p.body(href)}
${p.app ? `<p class="cta"><a href="${href('#' + p.app)}">यो पाठ app मा बोलेर अभ्यास गर्नुहोस्</a><span>नि:शुल्क, खाता खोल्नु पर्दैन।</span></p>` : ''}
${p.prev || p.next ? `<nav class="pn">${p.prev ? `<a href="${href(p.prev[1])}"><small>अघिल्लो</small>${esc(p.prev[0])}</a>` : '<span></span>'}${p.next ? `<a href="${href(p.next[1])}"><small>अर्को</small>${esc(p.next[0])}</a>` : ''}</nav>` : ''}
</main>
<footer><a href="${href('')}">App खोल्ने</a><a href="${href(SEG.din)}">रोज बोलिने वाक्य</a><a href="${href(SEG.kr)}">${VERBS.length * 6} क्रिया</a>${DAYS.length ? `<a href="${href('grammar/')}">${DAYS.length} grammar पाठ</a>` : ''}${STORIES.length ? `<a href="${href('katha/')}">${STORIES.length} कथा</a>` : ''}<a href="${href(SEG.sh)}">शब्द सूची</a></footer>
<script src="${up}${as}listen.js"></script>
</body>
</html>
`);
}
const qa = (q, a, why) => `<details><summary>${q}</summary><p><b lang="${TL}">${esc(a)}</b>${DV[a] ? ` <span lang="hi">${DV[a]}</span>` : ''}${why ? ' ' + esc(why) : ''}</p></details>`;
const vu = i => `${SEG.kr}${i + 1}-${VERBS[i].w.slice(0, 3).map(w => slug(w[0])).join('-')}/`, vn = i => VERBS[i].w.slice(0, 3).map(w => w[0]).join(', ');
const lu = i => `${SEG.din}${i + 1}-${slug(LIFE[i].n || LIFE[i].w.slice(0, 2).map(w => w[0]).join(' '))}/`;
const du = i => `grammar/${i + 1}-${slug(DAYS[i].n)}/`, su = i => `katha/${i + 1}-${slug(STORIES[i].t)}/`;
const LV = { A1: 'सुरुवाती', B1: 'मध्यम', B2: 'राम्रो', C1: 'उच्च', 'C1+': 'उच्च, थप' };

LIFE.forEach((v, i) => page({
  url: lu(i), crumbs: [['दिनचर्या', SEG.din]], app: `dincharya-${i + 1}`, level: 'A1', h1: `${v.t}: English मा के भन्ने?`, title: `${v.t}: English वाक्य र कुराकानी | ${cfg.name}`,
  desc: `${v.t}: English वाक्य, अर्थसहित। ${v.w.slice(0, 3).map(w => `${w[2]} (${w[3]})`).join(' ')}`, prev: i && [LIFE[i - 1].t, lu(i - 1)], next: LIFE[i + 1] && [LIFE[i + 1].t, lu(i + 1)],
  body: () => `<p class="lead">६ काम, तिनबाट बन्ने वाक्य र एउटा छोटो कुराकानी। वाक्य ठूलो स्वरमा ३ पटक भन्नुहोस्।</p>
${v.w.map(w => `<h2><span lang="${TL}">${esc(cap(w[0]))}</span> = ${esc(w[1])}</h2><ul class="li">${line(w[2], w[3])}${rows(w.slice(6))}</ul>`).join('\n')}
<h2>वाक्यको ढाँचा: ${esc(v.p)}</h2><p>${esc(v.e)}</p><ul class="li">${v.w.map(w => line(bare(w[4]), w[5], hl(w[4]))).join('')}</ul>
${v.d ? `<h2>कुराकानी</h2><ul class="li">${v.d.map((l, k) => `<li class="${k % 2 ? 'b' : 'a'}"><div><p class="en" lang="${TL}">${k % 2 ? 'B' : 'A'}: ${esc(l[0])}</p>${dv(l[0])}<p>${esc(l[1])}</p></div>${say(l[0])}</li>`).join('')}</ul>` : ''}
<h2>यस्तो बेला के भन्ने?</h2>${v.q.map(q => qa(esc(q[0]), q[1])).join('')}`
}));
VERBS.forEach((v, i) => page({
  url: vu(i), crumbs: [['क्रिया', SEG.kr]], app: `kriya-${i + 1}`, level: 'A1', h1: `${cap(vn(i))}: नेपाली अर्थ र वाक्य`, title: `${cap(vn(i))} को नेपाली अर्थ र वाक्य | ${cfg.name}`,
  desc: `${v.w.map(w => `${w[0]} = ${w[1]}`).join(', ')}। नेपाली अर्थसहित दैनिक बोलिने English वाक्य।`, prev: i && [cap(vn(i - 1)), vu(i - 1)], next: VERBS[i + 1] && [cap(vn(i + 1)), vu(i + 1)],
  body: () => `<p class="lead">${esc(v.t)}: ६ क्रिया र तिनबाट बन्ने छोटा वाक्य। वाक्य ठूलो स्वरमा ३ पटक भन्नुहोस्।</p>
${v.w.map(w => `<h2><span lang="${TL}">${esc(cap(w[0]))}</span> = ${esc(w[1])}</h2><ul class="li">${line(w[2], w[3])}${line(w[6], w[7])}${line(w[8], w[9])}</ul>`).join('\n')}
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
page({ url: SEG.din, crumbs: [], h1: 'रोज बोलिने English वाक्य: उठेदेखि सुत्दासम्म', title: `दैनिक जीवनमा बोलिने English वाक्य, अर्थसहित | ${cfg.name}`, desc: `बिहान उठेदेखि राति सुत्दासम्म घर, बस, काम, पसल र साथीसँग बोलिने English वाक्य, अर्थ र कुराकानीसहित, ${LIFE.length} पाठमा।`,
  body: h => `<p class="lead">सुरुमा यही सिक्नुहोस्: रोज दोहोरिने काम, रोज बोलिने वाक्य। हरेक पाठको अन्त्यमा छोटो कुराकानी छ।</p>${cards(LIFE.map((v, i) => `<li><a href="${h(lu(i))}"><b>${esc(v.t)}</b><span lang="en">${esc(v.w.map(w => w[0]).join(', '))}</span></a></li>`))}` });
page({ url: SEG.kr, crumbs: [], h1: `${VERBS.length * 6} English क्रिया नेपाली अर्थसहित`, title: `${VERBS.length * 6} English क्रिया (verbs) नेपाली अर्थसहित | ${cfg.name}`, desc: `घर, पसल, बस, phone र company मा चाहिने ${VERBS.length * 6} English क्रिया, नेपाली अर्थ र वाक्यसहित।`,
  body: h => `<p class="lead">Come here, Bring water, Get on the bus: एउटा क्रिया जाने पनि कुरा भन्न सकिन्छ। यहाँ रोज चाहिने क्रिया ${VERBS.length} पाठमा छन्।</p>${cards(VERBS.map((v, i) => `<li><a href="${h(vu(i))}"><b>${esc(v.t)}</b><span lang="en">${esc(v.w.map(w => w[0]).join(', '))}</span></a></li>`))}` });
if (DAYS.length) page({ url: 'grammar/', crumbs: [], h1: 'English grammar नेपालीमा', title: `English grammar नेपालीमा: ${DAYS.length} पाठ | ${cfg.name}`, desc: `${DAYS.length} वटा English grammar पाठ नेपालीमा: tense, modal, passive, conditional, email र interview, उदाहरण र प्रश्नसहित।`,
  body: h => `<p class="lead">सुरुवातीदेखि उच्च तहसम्म ${DAYS.length} पाठ। हरेकमा नियम, ५ वाक्यसम्म उदाहरण, नयाँ शब्द र जाँच्ने प्रश्न छन्।</p>${[...new Set(DAYS.map(d => d.l))].map(l => `<h2>${LV[l] || l} (${l})</h2>${cards(DAYS.map((d, i) => d.l === l ? `<li><a href="${h(du(i))}"><b lang="en">${esc(d.n)}</b><span>${esc(d.s[0][0])}</span></a></li>` : ''))}`).join('')}` });
if (STORIES.length) page({ url: 'katha/', crumbs: [], h1: 'सजिला English कथा', title: `छोटा र सजिला English कथा, प्रश्नोत्तरसहित | ${cfg.name}`, desc: `नेपालीका लागि ${STORIES.length} छोटा English कथा, सजिलोदेखि गाह्रोसम्म, सुन्ने बटन र प्रश्नोत्तरसहित।`,
  body: h => `<p class="lead">सजिलोबाट सुरु भएर बिस्तारै गाह्रो हुँदै जान्छन्।</p>${cards(STORIES.map((s, i) => `<li><a href="${h(su(i))}"><b lang="en">${esc(s.t)}</b><span lang="en">${esc(s.e.slice(0, 70).replace(/\s\S*$/, ''))}…</span></a></li>`))}` });
const seen = new Set(), WL = [...LIFE.flatMap((v, i) => v.w.map(w => [w[0], w[1], lu(i)])), ...VERBS.flatMap((v, i) => v.w.map(w => [w[0], w[1], vu(i)])), ...DAYS.flatMap((d, i) => d.v.map(v => [...v, du(i)]))].filter(w => !seen.has(w[0].toLowerCase()) && seen.add(w[0].toLowerCase())).sort((a, b) => a[0].toLowerCase() < b[0].toLowerCase() ? -1 : 1);
page({ url: SEG.sh, crumbs: [], h1: 'English शब्द नेपाली अर्थसहित', title: `${WL.length} English शब्द नेपाली अर्थसहित (A–Z) | ${cfg.name}`, desc: `दैनिक जीवन, काम र पढाइमा चाहिने ${WL.length} English शब्द र तिनको नेपाली अर्थ, A देखि Z सम्म।`,
  body: h => { const L = [...new Set(WL.map(w => w[0][0].toUpperCase()))]; return `<p class="lead">${WL.length} शब्द, अक्षरअनुसार। शब्द थिचे त्यसको पाठ खुल्छ।</p><p class="az">${L.map(l => `<a href="#${l}">${l}</a>`).join('')}</p>${L.map(l => `<h2 id="${l}">${l}</h2><dl>${WL.filter(w => w[0][0].toUpperCase() === l).map(w => `<div><dt lang="en"><a href="${h(w[2])}">${esc(w[0])}</a></dt><dd>${esc(w[1])}</dd></div>`).join('')}</dl>`).join('')}` } });

// ---------- the app itself, as the front page ----------
const N = LIFE.length + VERBS.length + DAYS.length, home = { url: '', title: `${cfg.name}: नेपालीबाट English बोल्न सिक्ने नि:शुल्क app`, desc: `नेपालीका लागि नि:शुल्क English कोर्स: रोज बोलिने वाक्य, कुराकानी, ${VERBS.length * 6} ${DAYS.length ? `क्रिया र ${DAYS.length} grammar पाठ। खाता खोल्नु पर्दैन, phone मै चल्छ।` : 'क्रिया। खाता खोल्नु पर्दैन, phone मै चल्छ।'}` };
let html = app.html.replace(/<!DOCTYPE html>[\s\S]*?<meta name="viewport"[^>]*>/, () => head(home, '') + (cfg.google ? `\n<meta name="google-site-verification" content="${esc(cfg.google)}">` : '') + `\n<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Course', name: cfg.name, description: home.desc, inLanguage: [lang, 'en'], isAccessibleForFree: true, url: URL0 + '/', provider: { '@type': 'Organization', name: cfg.name, url: URL0 + '/' } })}</script>`)
  .replace(/<script src="(lessons|verbs|app)\.js"><\/script>/g, (m, f) => `${f === 'lessons' ? `<script>window.SITE=1;${COURSE ? `window.COURSE='${COURSE}';` : ''}window.ALT=${JSON.stringify([[other.up, other.label], ...MORE])}</script>\n` : ''}<script src="${f}.js?${stamp}"></script>`)
  .replace('<main class="wrap" id="v"></main>', () => `<main class="wrap" id="v"></main>
<style>#more{background:var(--tint);border-top:1px solid var(--line)}.foc #more{display:none}#more h2{margin-top:0}#more ul{list-style:none;margin:0 0 26px;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(155px,1fr));gap:2px 20px}#more a{color:var(--sky);font-weight:600;display:block;padding:8px 0;text-decoration:none}#more a:hover{text-decoration:underline}</style>
<section id="more"><div class="wrap"><h2>नेपालीबाट English बोल्न सिक्नुहोस्</h2><p>यो नेपाली भाषामा बनेको नि:शुल्क English कोर्स हो। पहिले उठेदेखि सुत्दासम्म रोज बोलिने वाक्य र कुराकानी सिकिन्छ: घर, बस, काम, खाना, बजार, साथी। त्यसपछि ${VERBS.length * 6} ${DAYS.length ? `क्रिया र ${DAYS.length} grammar पाठ पालैपालो आउँछन्, सुरुवातीदेखि उच्च तहसम्म। हरेक पाठमा सुन्ने, ३ पटक भन्ने र प्रश्नको अभ्यास हुन्छ। अहिले` : 'क्रिया, छोटा पाठमा। हरेक पाठमा सुन्ने, ३ पटक भन्ने र प्रश्नको अभ्यास हुन्छ। अहिले'} ${N} पाठ तयार छन्, नयाँ थपिँदै जान्छन्।</p><p>${[[other.up, other.long], ...MORE].map(a => `<a href="${a[0]}">${a[1]}</a>`).join('')}</p>
<h2><a href="${SEG.din}">रोज बोलिने English वाक्य</a></h2><ul>${LIFE.map((v, i) => `<li><a href="${lu(i)}">${esc(v.t)}</a></li>`).join('')}</ul>
<h2><a href="${SEG.kr}">${VERBS.length * 6} क्रिया, नेपाली अर्थसहित</a></h2><ul>${VERBS.map((v, i) => `<li><a href="${vu(i)}">${esc(cap(vn(i)))}</a></li>`).join('')}</ul>${DAYS.length ? `
<h2><a href="grammar/">Grammar नेपालीमा</a></h2><ul>${DAYS.map((d, i) => `<li><a href="${du(i)}">${esc(d.n)}</a></li>`).join('')}</ul>` : ''}${STORIES.length ? `
<h2><a href="katha/">सजिला English कथा</a></h2><ul>${STORIES.map((s, i) => `<li><a href="${su(i)}">${esc(s.t)}</a></li>`).join('')}</ul>` : ''}<p><a href="${SEG.sh}">${WL.length} English शब्द नेपाली अर्थसहित, A देखि Z</a></p></div></section>`);
put('index.html', html); PAGES.unshift(''); put('app.js', app.js);
put('manifest.webmanifest', JSON.stringify({ name: cfg.name, short_name: COURSE ? '365 Hindi' : '365 English', lang, start_url: './', scope: './', display: 'standalone', background_color: '#1450b4', theme_color: '#1450b4', icons: [192, 512].map(n => ({ src: `${as}icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose: 'any maskable' })) }, null, 1));
if (!as) put('404.html', `${head({ ...home, title: 'पाना भेटिएन | ' + cfg.name, url: '404.html' }, URL0 + '/')}<meta name="robots" content="noindex"><link rel="stylesheet" href="${URL0}/pages.css"></head><body><main><h1>यो पाना भेटिएन</h1><p class="lead">ठेगाना फेरिएको हुन सक्छ।</p><p class="cta"><a href="${URL0}/">सुरुको पानामा जाने</a></p></main></body></html>`);
return PAGES;
}
