// Makes the website in docs/ from the text files in content/.  Run: node build.mjs
// Nepali site: docs/   Hindi site: docs/hi/   Learn Hindi in English: docs/learn-hindi/   Files for the Claude app: claude-app/
import fs from 'node:fs';
import { roman } from './roman.mjs';
const cfg = JSON.parse(fs.readFileSync('site.json', 'utf8')), ROOT = cfg.url.replace(/\/$/, ''), OUT = 'docs', bad = [];
const read = f => fs.existsSync('content/' + f) ? fs.readFileSync('content/' + f, 'utf8').replace(/\r/g, '') : '';
const blocks = f => ('\n' + read(f)).split('\n# ').slice(1).map(b => b.trim().split('\n').map(l => l.trim()).filter(Boolean));
const cells = l => l.split(' | ').map(z => z.trim()), NE = /[ऀ-ॿ]/, bare = s => s.replace(/\*/g, '');

// ---------- read the lessons, and say clearly what is wrong with a line ----------
const LEVELS = [['a1.txt', 'A1'], ['b1.txt', 'B1'], ['b2.txt', 'B2'], ['c1.txt', 'C1'], ['more.txt', 'C1+']], DAYS = [];
for (const [f, l] of LEVELS) for (const L of blocks(f)) {
  const o = { t: L[0], n: '', l, r: '', x: [], v: [], s: [], g: [], f }, at = `content/${f}, "${L[0]}"`;
  for (const ln of L.slice(1)) {
    const k = ln.slice(0, 2), b = ln.slice(2).trim();
    if (k === 'n:') o.n = b; else if (k === 'r:') o.r = b; else if (k === 'x:') o.x = cells(b);
    else if (k === 'v:') o.v = b.split(';').map(z => { const i = z.indexOf('='); if (i < 0) bad.push(`${at}: शब्दमा = छुट्यो: ${z}`); return [z.slice(0, i).trim(), z.slice(i + 1).trim()] });
    else if (k === 's:') { const i = b.lastIndexOf(' | '); if (i < 0) bad.push(`${at}: वाक्यमा " | " छुट्यो: ${b}`); o.s.push([b.slice(0, i).trim(), b.slice(i + 3).trim()]) }
    else if (k === 'g:') { const a = b.split('|').map(z => z.trim()); if (a.length !== 5 || new Set(a.slice(1, 4)).size < 3) bad.push(`${at}: प्रश्नमा 5 भाग चाहिन्छ (प्रश्न|सही|गलत|गलत|कारण): ${b}`); o.g.push(a) }
    else bad.push(`${at}: यो line बुझिएन: ${ln}`);
  }
  if (!o.r || o.x.length !== 2 || o.v.length < 5 || o.s.length < 4 || o.g.length < 4) bad.push(`${at}: नियम, 2 भागको x:, कम्तीमा 5 शब्द, 4 वाक्य र 4 प्रश्न चाहिन्छ`);
  o.n ||= /^[\x20-\x7e]+$/.test(o.t) ? o.t : 'English lesson ' + (DAYS.length + 1); DAYS.push(o);
}
const SW = {}; for (const l of read('swaps.txt').trim().split('\n')) { const a = cells(l); SW[a[0]] = a.slice(1) }
// daily.txt and verbs.txt: 6 lines "word=meaning | sentence | meaning | pattern sentence with *word* | meaning" + two more sentences (in daily.txt on the same line, for verbs in swaps.txt)
const six = f => blocks(f).map(L => {
  const o = { t: L[0], n: '', p: '', e: '', w: [], q: [], d: [] }, at = `content/${f}, "${L[0]}"`;
  for (const l of L.slice(1)) {
    const k = l.slice(0, 2), b = l.slice(2).trim();
    if (k === 'p:') o.p = b; else if (k === 'e:') o.e = b; else if (k === 'n:') o.n = b; else if (k === 'q:') o.q.push(b.split('|').map(z => z.trim())); else if (k === 'd:') o.d.push(cells(b));
    else {
      const a = cells(l), i = a[0].indexOf('='), v = a[0].slice(0, i); if (a.length === 5) a.push(...(SW[v] || []));
      if (a.length !== 9) bad.push(a.length === 5 ? `content/swaps.txt मा "${v}" छैन वा पूरा छैन` : `${at}: line मिलेन: ${l}`);
      else if (i < 1 || !/\*.+\*/.test(a[3]) || !a[1].toLowerCase().includes(v.toLowerCase())) bad.push(`${at}: पहिलो वाक्यमा "${v}" र तेस्रोमा *तारा* चाहिन्छ: ${l}`);
      o.w.push([v, a[0].slice(i + 1), ...a.slice(1)]);
    }
  }
  if (o.w.length !== 6 || o.q.length !== 2) bad.push(`${at}: 6 line र 2 प्रश्न चाहिन्छ`);
  if (o.d.length % 2 || o.d.some(x => x.length !== 2)) bad.push(`${at}: कुराकानी (d:) जोडीमा हुनुपर्छ, हरेकमा "English | अर्थ"`); if (!o.d.length) delete o.d;
  const all = o.w.flatMap(w => [w[2], bare(w[4] || '')]); for (const q of o.q) { if (q.length !== 4 || new Set(q).size < 4) bad.push(`${at}: q: मा 4 भाग चाहिन्छ (अवस्था|सही|गलत|गलत)`); q.slice(1).forEach(s => all.includes(s) || bad.push(`${at}: q: को "${s}" यो पाठमा सिकाइएको छैन`)) }
  return o;
});
const LIFE = six('daily.txt'), VERBS = six('verbs.txt');
{ const seen = {}; for (const [a, f] of [[LIFE, 'daily.txt'], [VERBS, 'verbs.txt']]) for (const o of a) for (const w of o.w) { const k = f + w[0].toLowerCase(); if (seen[k]) bad.push(`content/${f}: "${w[0]}" दुई पटक छ`); seen[k] = 1 } }
const MROWS = read('machine.txt').trim().split('\n').map(l => l.split('|'));
const machNe = m => { const [b, g, p, ob, inf, cmd, fut, con, past, sub] = m; return [b, g, p, `${ob} ${cmd}।`, `कृपया ${ob} ${inf}ुहोस्।`, `${ob} न${cmd}।`, `${ob} ${inf} सक्छौ?`, `म ${ob} ${fut}।`, `म ${ob} ${inf} चाहन्छु।`, `${sub === 'म' ? 'म' : 'मैले'} ${ob} ${inf}ुपर्छ।`, `म ${ob} ${con}।`, `${sub} ${ob} ${past}।`] };
const STORIES = blocks('stories.txt').map(L => ({ t: L[0], e: L.find(l => l.startsWith('e:')).slice(2).trim(), q: L.filter(l => l.startsWith('q:')).map(l => l.slice(2).trim().split('|').map(z => z.trim())) }));

// ---------- Hindi: the same lessons in the same order, content/hi/, only the Nepali parts. "English == हिन्दी" also changes the English ----------
const swap = (en, c) => { const i = c.indexOf(' == '); return i < 0 ? [en, c] : [c.slice(0, i).trim(), c.slice(i + 4).trim()] };
function pairUp(base, f, fn, dir = 'hi') {
  const H = blocks(dir + '/' + f); if (H.length !== base.length) bad.push(`content/${dir}/${f}: ${H.length} पाठ छन्, content/${f} मा ${base.length}। छुटेको: ${base.slice(H.length).map(o => o.t).join(', ') || 'क्रम हेर्नुहोस्'}`);
  return base.map((o, i) => H[i] ? fn(o, H[i], `content/${dir}/${f}, "${H[i][0]}"`) : o);
}
const take = L => { const m = { w: [] }; for (const l of L.slice(1)) { const k = /^[a-z]:/.test(l) ? l[0] : 'w', b = k === 'w' ? l : l.slice(2).trim(); (m[k] ||= []).push(b) } return m };
const day2 = (o, L, at) => {
  const m = take(L), h = { ...o, t: L[0], r: m.r?.[0] || '', x: m.x ? cells(m.x[0]) : o.x }, v = (m.v?.[0] || '').split(';').map(z => z.trim()), s = m.s || [], g = m.g || [];
  if (!h.r || v.length !== o.v.length || s.length !== o.s.length || g.length !== o.g.length) bad.push(`${at}: r:, ${o.v.length} शब्द, ${o.s.length} वाक्य र ${o.g.length} कारण चाहिन्छ (अहिले ${v.length}, ${s.length}, ${g.length})`);
  h.v = o.v.map((x, i) => [x[0], v[i]]); h.s = o.s.map((x, i) => swap(x[0], s[i] || '')); h.g = o.g.map((x, i) => { const [q, y] = swap(x[0], g[i] || ''); return [q, x[1], x[2], x[3], y] }); return h;
};
const six2 = (o, L, at) => {
  const m = take(L), q = m.q || [], d = m.d || []; if (m.w.length !== 6 || q.length !== 2 || !m.e || d.length !== (o.d || []).length) { bad.push(`${at}: e:, 6 line, 2 q: र ${(o.d || []).length} d: चाहिन्छ (अहिले ${m.w.length}, ${q.length}, ${d.length})`); return o }
  const h = { ...o, t: L[0], p: m.p?.[0] || o.p, e: m.e[0], q: o.q.map((x, i) => [q[i], ...x.slice(1)]) };
  h.w = o.w.map((w, i) => { const c = cells(m.w[i]); if (c.length !== 5) bad.push(`${at}: 5 भाग चाहिन्छ (अर्थ | 4 वाक्य): ${m.w[i]}`); return [w[0], c[0], ...[0, 1, 2, 3].flatMap(k => swap(w[2 + 2 * k], c[k + 1] || ''))] });
  const nw = {}; o.w.forEach((w, i) => [2, 4].forEach(k => nw[bare(w[k])] = bare(h.w[i][k]))); h.q = h.q.map(x => [x[0], ...x.slice(1).map(y => nw[y] || y)]); // where the English was changed, the questions follow
  if (o.d) h.d = o.d.map((x, i) => swap(x[0], d[i])); return h;
};
const HI = { LIFE: pairUp(LIFE, 'daily.txt', six2), VERBS: pairUp(VERBS, 'verbs.txt', six2), DAYS: LEVELS.flatMap(([f]) => pairUp(DAYS.filter(d => d.f === f), f, day2)) };
const HROWS = read('hi/machine.txt').trim().split('\n').map(l => l.split('|'));
const machHi = (m, i) => {
  const h = HROWS[i]; if (h?.length !== 8 || h[0] !== m[0]) { bad.push(`content/hi/machine.txt line ${i + 1}: "${m[0]}" चाहिन्छ, 8 भाग`); return m } const [, ob, inf, cmd, pol, st, fut, past] = h, ne = past.startsWith('ने '), z = past.at(-1);
  const must = inf.slice(0, -1) + (ne && z === 'े' ? 'े हैं' : ne && (z === 'ी' || z === 'ई') ? 'ी है' : 'ा है'); // पानी लाना है, चाय पीनी है, बर्तन धोने हैं
  return [m[0], m[1], m[2], `${ob} ${cmd}।`, `कृपया ${ob} ${pol}।`, `${ob} मत ${cmd}।`, `क्या तुम ${ob} ${st} सकते हो?`, `मैं ${ob} ${fut}।`, `मैं ${ob} ${inf} चाहता हूँ।`, `मुझे ${ob} ${must}।`, `मैं ${ob} ${st} रहा हूँ।`, `${ne ? 'मैंने' : 'मैं'} ${ob} ${ne ? past.slice(3) : past}।`];
};
// same answer twice in one question would be unfair: every column of a lesson must differ
for (const [nm, S] of [['', { LIFE, VERBS, DAYS }], ['hi/', HI]]) {
  for (const [f, a] of [['daily.txt', S.LIFE], ['verbs.txt', S.VERBS]]) for (const o of a) { const at = `content/${nm}${f}, "${o.t}"`; for (const k of [2, 3, 4, 5]) if (new Set(o.w.map(w => bare(w[k] || ''))).size < 6) bad.push(`${at}: दुई line मा उही वाक्य वा अर्थ छ (भाग ${k})`); for (const w of o.w) { if (w.length !== 10 || w.some(z => !z)) bad.push(`${at}: "${w[0]}" पूरा छैन`); if (new Set([w[2], w[6], w[8]]).size < 3 || new Set([w[3], w[7], w[9]]).size < 3) bad.push(`${at}: "${w[0]}" का वाक्य दोहोरिए`); [w[0], w[2], w[4], w[6], w[8]].forEach(z => NE.test(z) && bad.push(`${at}: English हुनुपर्नेमा देवनागरी: ${z}`)); [w[1], w[3], w[5], w[7], w[9]].forEach(z => NE.test(z || '') || bad.push(`${at}: अर्थ छुट्यो: ${w[0]} / ${z}`)) } }
  for (const d of S.DAYS) { const at = `content/${nm}${d.f}, "${d.t}"`; if (new Set(d.v.map(v => v[1])).size < d.v.length || new Set(d.s.map(v => v[1])).size < d.s.length) bad.push(`${at}: दुई शब्द वा वाक्यको अर्थ उही छ`); d.s.forEach(x => NE.test(x[0]) && bad.push(`${at}: English हुनुपर्नेमा देवनागरी: ${x[0]}`)) }
}
const MACH = MROWS.map(machNe), HMACH = MROWS.map(machHi);

// ---------- "Learn Hindi": the Hindi lessons turned around. Hindi in English letters is what is learned, the English sentence is its meaning. content/en/ holds the notes in English ----------
const EX = Object.fromEntries([...read('en/roman.txt').matchAll(/([^\s,=]+)=([^,\n]+)/g)].map(m => [m[1].normalize('NFC'), m[2].trim()])), DV = {};
const inHi = t => { const h = t.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+([।?!,])/g, '$1').trim(), o = roman(h, EX); if (NE.test(o)) bad.push(`roman.mjs: "${h}" English अक्षरमा भएन`); DV[o] = h; return o }, low = t => /^[A-Z]{2}/.test(t) ? t : t[0].toLowerCase() + t.slice(1);
const turn = (base, hi, f) => pairUp(base, f, (o, L, at) => {
  const m = take(L), h = hi[base.indexOf(o)], q = m.q || []; if (!m.p || !m.e || q.length !== 2) { bad.push(`${at}: p:, e: र 2 q: चाहिन्छ`); return o }
  const w = h.w.map(x => { const k = inHi(x[1]), z = [low(k), x[0]]; DV[z[0]] = DV[k]; for (const i of [2, 4, 6, 8]) z.push(inHi(x[i + 1]), bare(x[i])); return z });
  for (const l of m.x || []) { const [k, n, a, b] = cells(l), i = h.w.findIndex(x => x[0] === k); if (i < 0 || !b || n < 1 || n > 4) { bad.push(`${at}: x: मिलेन: ${l}`); continue } w[i][2 * n] = inHi(a); w[i][2 * n + 1] = b }
  for (const x of w) { if (new Set([x[2], x[6], x[8]]).size < 3) bad.push(`${at}: "${x[1]}" का हिन्दी वाक्य एउटै भए। x: line थप्नुहोस्`) } for (const k of [2, 3, 4, 5]) if (new Set(w.map(x => x[k])).size < 6) bad.push(`${at}: दुई line मा उही वाक्य छ (भाग ${k})`);
  const find = en => { for (const x of w) for (const i of [2, 4]) if (x[i + 1] === en) return x[i]; bad.push(`${at}: "${en}" को हिन्दी भेटिएन`); return en };
  return { t: L[0], n: L[0], p: m.p[0], e: m.e[0], w, q: h.q.map((x, i) => [q[i], ...x.slice(1).map(find)]), ...(h.d ? { d: h.d.map(x => [inHi(x[1]), x[0]]) } : {}) };
}, 'en');
const EN = { LIFE: turn(LIFE, HI.LIFE, 'daily.txt'), VERBS: turn(VERBS, HI.VERBS, 'verbs.txt'), DAYS: [], STORIES: [] }, EMACH = HMACH.map(m => [...m.slice(0, 3), ...m.slice(3).map(inHi)]);

// ---------- the app's and the pages' own words in Hindi: content/hi/ui.txt, "नेपाली => हिन्दी" ----------
// the same for "Learn Hindi": content/en/ui.txt, "नेपाली => English"
const js = fs.readFileSync('app/app.js', 'utf8'), html = fs.readFileSync('app/index.html', 'utf8'), pages = fs.readFileSync('pages.mjs', 'utf8'), unused = [];
function words(dir) {
  const UI = new Map(read(dir + '/ui.txt').split('\n').filter(l => l.includes('=>') || l.startsWith('~ ')).map(l => { if (l[0] === '~') return [l.slice(2).trim(), null]; const i = l.indexOf('=>'); return [l.slice(0, i).trim(), l.slice(i + 2).trim().replace(/'/g, '’')] })), miss = new Set(), used = new Set();
  const CH = /[^'"`<>\n{}$[\]]*[ऀ-ॿ][^'"`<>\n{}$[\]]*/g;
  const tr = src => src.replace(/\[ऀ-ॿ\]/g, '\u0001').replace(CH, m => { const k = m.trim(); used.add(k); if (!UI.has(k)) { miss.add(k); return m } const h = UI.get(k); return h == null ? m : m.replace(k, () => h) }).replace(/\u0001/g, '[ऀ-ॿ]');
  const o = { js: tr(js), html: tr(html), pages: tr(pages) }; if (miss.size) bad.push(`content/${dir}/ui.txt मा यी शब्द चाहिन्छ ("नेपाली => ${dir === 'hi' ? 'हिन्दी' : 'English'}", वा त्यहाँ नदेखिने भए "~ नेपाली"):\n    ` + [...miss].join('\n    ')); unused.push(...[...UI.keys()].filter(k => !used.has(k)).map(k => `${dir}: ${k}`)); return o;
}
const W2 = words('hi'), W3 = words('en');
if (process.argv.includes('--unused')) console.log(unused.join('\n'));
if (bad.length) { console.error('\nसच्याउनुपर्ने कुरा:\n- ' + [...new Set(bad)].join('\n- ') + '\n\nपुरानो website जस्ताको तस्तै छ।'); process.exit(1) }

// ---------- write everything ----------
fs.rmSync(OUT, { recursive: true, force: true }); fs.rmSync('claude-app', { recursive: true, force: true }); for (const d of ['hi', 'learn-hindi']) fs.mkdirSync(`${OUT}/${d}`, { recursive: true }); fs.mkdirSync('claude-app');
const J = a => '[\n' + a.map(o => JSON.stringify(o)).join(',\n') + '\n]', strip = a => a.map(({ n, f, ...d }) => d);
// c/<course>/ holds one course; the website and the Claude app load it into the same page
const wordsOf = h => { const all = (r, s = h) => [...s.matchAll(r)].map(m => m[1]); return { t: all(/ data-t[^>]*>([^<]*)</g), l: all(/ data-l aria-label="([^"]*)"/g), op: all(/--op:"([^"]*)"/g)[0], cl: all(/--cl:"([^"]*)"/g)[0] } };
const pack = (c, S, M, V, w) => { for (const r of [OUT, 'claude-app']) { const dir = `${r}/c/${c}`; fs.mkdirSync(dir, { recursive: true }); data(dir, S, M, V, w.html); fs.writeFileSync(dir + '/app.js', w.js) } };
const data = (dir, S, M, V, h) => { fs.writeFileSync(dir + '/lessons.js', `window.DAYS=${J(strip(S.DAYS))};\nwindow.STORIES=${J(S.STORIES || STORIES)};\n`); fs.writeFileSync(dir + '/verbs.js', `window.LIFE=${J(strip(S.LIFE))};\nwindow.VERBS=${J(strip(S.VERBS))};\nwindow.MACH=${J(M)};\nwindow.DV=${JSON.stringify(V)};\nwindow.WORDS=${JSON.stringify(wordsOf(h))};\n`) };
const stamp = Date.now().toString(36), ALTS = [['ne', ROOT], ['hi', ROOT + '/hi'], ['x-default', ROOT]], base = { cfg, ALTS, stamp, STORIES };
const load = src => import('data:text/javascript;base64,' + Buffer.from(src).toString('base64')).then(m => m.default);
const P1 = (await load(pages))({ ...base, lang: 'ne', CID: 'ne-en', OUT, URL0: ROOT, as: '', other: { lang: 'hi', up: 'hi/', label: 'हिन्दी', long: 'हिन्दी में English सीखें' }, MORE: [['learn-hindi/', 'Learn Hindi in English']], app: { html }, LIFE, DAYS, VERBS }); pack('ne-en', { LIFE, DAYS, VERBS }, MACH, {}, { js, html });
const P2 = (await load(W2.pages))({ ...base, lang: 'hi', CID: 'hi-en', OUT: OUT + '/hi', URL0: ROOT + '/hi', as: '../', other: { lang: 'ne', up: '../', label: 'नेपाली', long: 'नेपालीमा English सिक्नुहोस्' }, MORE: [['../learn-hindi/', 'Learn Hindi in English']], app: W2, ...HI }); pack('hi-en', HI, HMACH, {}, W2);
const P3 = (await load(W3.pages))({ ...base, cfg: { ...cfg, name: '365 Days Hindi' }, ALTS: [], lang: 'en', CID: 'en-hi', COURSE: 'hi', SEG: { din: 'daily-phrases/', kr: 'verbs/', sh: 'words/' }, DV, TL: 'hi-Latn', OUT: OUT + '/learn-hindi', URL0: ROOT + '/learn-hindi', as: '../', other: { lang: 'ne', up: '../', label: 'नेपाली → English', long: 'नेपालीमा English सिक्नुहोस्' }, MORE: [['../hi/', 'हिन्दी में English सीखें']], app: W3, ...EN }); pack('en-hi', EN, EMACH, DV, { js: W3.js.replaceAll('lang="en"', 'lang="hi-Latn"'), html: W3.html });
for (const r of [OUT, 'claude-app']) fs.copyFileSync('app/start.js', r + '/start.js'); fs.writeFileSync('claude-app/index.html', html);
fs.writeFileSync(OUT + '/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...P1, ...P2.map(u => 'hi/' + u), ...P3.map(u => 'learn-hindi/' + u)].map(u => `<url><loc>${ROOT}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(OUT + '/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${ROOT}/sitemap.xml\n`); fs.writeFileSync(OUT + '/.nojekyll', '');
for (const f of fs.readdirSync('static')) fs.copyFileSync('static/' + f, f === 'share-hi.png' ? OUT + '/hi/share.png' : f === 'share-learn-hindi.png' ? OUT + '/learn-hindi/share.png' : `${OUT}/${f}`);
console.log(`तयार: ${LIFE.length} दिनचर्या पाठ, ${VERBS.length} क्रिया पाठ, ${DAYS.length} grammar पाठ, ${STORIES.length} कथा। नेपाली ${P1.length} पाना, हिन्दी ${P2.length} पाना, Learn Hindi ${P3.length} पाना।`);
