// Gemeinsame Logik aller Varianten: Hörproben, Sprach-Tabs, Wellenformen, Einblenden
(function () {
  const PLAY = 'M8 5v14l11-7z', PAUSE = 'M6 5h4v14H6zm8 0h4v14h-4z';
  const audio = new Audio(); audio.preload = 'none';
  let cur = null;
  const status = document.getElementById('audio-status');

  // Wellenform je Stimme (gleichbleibend, aus dem Namen berechnet)
  document.querySelectorAll('.wv').forEach(el => {
    const n = +(el.dataset.bars || 32); let h = 0;
    for (const c of (el.dataset.seed || 'x')) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    for (let i = 0; i < n; i++) {
      h = (h * 1103515245 + 12345) >>> 0;
      const v = 18 + (h % 82) * (0.55 + 0.45 * Math.sin(i / n * Math.PI));
      const b = document.createElement('i'); b.style.height = Math.round(v) + '%'; el.appendChild(b);
    }
  });

  function sync() {
    document.querySelectorAll('[data-src]').forEach(b => {
      const on = b === cur && !audio.paused && !audio.ended;
      b.setAttribute('aria-pressed', String(on)); b.classList.toggle('playing', on);
      const p = b.querySelector('svg path'); if (p) p.setAttribute('d', on ? PAUSE : PLAY);
    });
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-src]'); if (!b) return;
    if (status) status.textContent = '';
    if (b === cur && !audio.paused) { audio.pause(); return; }
    if (b !== cur) { cur?.style.removeProperty('--p'); cur = b; audio.src = b.dataset.src; }
    try { await audio.play(); } catch (err) { if (err.name !== 'AbortError' && status) status.textContent = 'Die Hörprobe konnte nicht geladen werden.'; }
  });
  ['playing', 'pause', 'ended', 'error'].forEach(ev => audio.addEventListener(ev, sync));
  audio.addEventListener('timeupdate', () => { if (cur && isFinite(audio.duration)) cur.style.setProperty('--p', (audio.currentTime / audio.duration * 100) + '%'); });
  audio.addEventListener('ended', () => cur?.style.removeProperty('--p'));

  // Tabs
  document.querySelectorAll('[role=tablist]').forEach(list => {
    const tabs = [...list.querySelectorAll('[role=tab]')];
    const sel = t => tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
    tabs.forEach((t, i) => { t.onclick = () => sel(t); t.onkeydown = e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]; sel(n); n.focus(); } }; });
  });

  // Einblenden
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll('.rv').forEach(el => io.observe(el));

  // Navigation + mobile Kaufleiste
  const nav = document.querySelector('nav'), bar = document.getElementById('buybar');
  addEventListener('scroll', () => {
    nav?.classList.toggle('solid', scrollY > 20);
    bar?.classList.toggle('show', scrollY > innerHeight * .8 && scrollY < document.body.scrollHeight - innerHeight * 1.5);
  }, { passive: true });
})();
