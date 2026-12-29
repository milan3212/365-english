// Speaker buttons: read the English aloud with the phone's or computer's own voice
{
  const S = window.speechSynthesis; let on = null, t = 0;
  if (!S) document.querySelectorAll('.s').forEach(b => b.remove());
  else document.addEventListener('click', e => {
    const b = e.target.closest('.s'); if (!b) return; const was = on, busy = S.speaking; clearTimeout(t); S.cancel(); on?.classList.remove('on'); on = null; if (was === b) return;
    const u = new SpeechSynthesisUtterance(b.dataset.s), L = document.documentElement.dataset.voice || 'en-US', v = S.getVoices().filter(v => v.lang.slice(0, 2).toLowerCase() === L.slice(0, 2)); u.lang = L; u.rate = .9; u.voice = v.find(v => /en[-_]US/i.test(v.lang) && /natural|google|samantha/i.test(v.name)) || v.find(v => /en[-_]US/i.test(v.lang)) || v[0] || null;
    u.onend = u.onerror = () => { b.classList.remove('on'); if (on === b) on = null }; on = b; b.classList.add('on'); t = setTimeout(() => S.speak(u), busy ? 90 : 0);
  });
}
