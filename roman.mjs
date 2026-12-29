// Hindi in English letters, the way people type it: मैं पानी पीता हूँ -> main paani peeta hoon
const C = { क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'n', च: 'ch', छ: 'chh', ज: 'j', झ: 'jh', ञ: 'n', ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n', त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n', प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm', य: 'y', र: 'r', ल: 'l', व: 'v', श: 'sh', ष: 'sh', स: 's', ह: 'h' };
const NK = { क: 'k', ख: 'kh', ग: 'g', ज: 'z', ड: 'd', ढ: 'dh', फ: 'f' }, V = { अ: 'a', आ: 'aa', इ: 'i', ई: 'ee', उ: 'u', ऊ: 'oo', ऋ: 'ri', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au', ऑ: 'o' };
const M = { 'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o' };
export function word(w, EX = {}) {
  w = w.normalize('NFD').normalize('NFC').replace(/[\u0958-\u095f]/g, c => ({ 'क़': 'क\u093c', 'ख़': 'ख\u093c', 'ग़': 'ग\u093c', 'ज़': 'ज\u093c', 'ड़': 'ड\u093c', 'ढ़': 'ढ\u093c', 'फ़': 'फ\u093c' })[c] || c); const key = w.normalize('NFC'); if (EX[key]) return EX[key];
  const S = []; // [consonants, vowel ('' none, 'ə' the unwritten a), nasal]
  for (let i = 0; i < w.length; i++) { const c = w[i];
    if (C[c]) { let r = C[c]; if (w[i + 1] === '\u093c') { r = NK[c] || r; i++ } S.push([r, 'ə', '']) } else if (V[c]) S.push(['', V[c], '']); else if (M[c]) S.at(-1)[1] = M[c]; else if (c === '्') S.at(-1)[1] = ''; else if (c === 'ं' || c === 'ँ') S.at(-1)[2] = 'n'; else if (c === 'ः') S.at(-1)[2] = 'h' }
  const n = S.length; if (n > 1 && S[n - 1][1] === 'ə' && !S[n - 1][2]) S[n - 1][1] = '';
  for (let i = n - 2; i > 0; i--) if (S[i][1] === 'ə' && !S[i][2] && S[i][0] && S[i - 1][1] && S[i + 1][1] && S[i + 1][0]) S[i][1] = ''; // a drops between vowel+consonant and consonant+vowel
  let o = ''; S.forEach(([c, v, z], i) => { const last = i === n - 1; if (v === 'ə') v = 'a'; if (last && !z && n > 1) v = v === 'aa' ? 'a' : v === 'ee' ? 'i' : v === 'oo' ? 'u' : v; if (last && z === 'n' && n > 1 && c) v = v === 'e' ? 'ei' : v === 'ee' ? 'i' : v; if (!c && i && v === 'e' && S[i - 1][1] !== 'u') v = 'ye'; if (z === 'n' && S[i + 1] && /^[pbm]/.test(S[i + 1][0])) z = 'm'; o += c + v + z });
  if (/[^aeiou][yv]$/.test(o)) o += 'a'; // vaakya, bhavishya
  return o.replace(/(?<!a)aha(?=[^aeiou])/g, 'ehe').replace(/(?<!a)ah(?=[^aeiouh])/g, 'eh').replace(/chchh?/g, 'cch').replace(/aaoo/g, 'aau');
}
export const roman = (t, EX) => { const s = t.replace(/[\u0900-\u0963\u0970-\u097f]+/g, w => word(w, EX)).replace(/।/g, '.').replace(/\s+([.?!,])/g, '$1'); return s.replace(/(^|[.?!] )([a-z])/g, (m, a, b) => a + b.toUpperCase()) };
