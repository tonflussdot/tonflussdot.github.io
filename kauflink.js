// Anzeigen-Kennung (utm_*) an die Kauf-Links weiterreichen. Kein Cookie, kein Speichern.
(() => {
  const q = new URLSearchParams(location.search);
  const utm = [...q].filter(([k]) => /^utm_(source|medium|campaign|content)$/.test(k));
  if (utm.length) document.querySelectorAll('a[data-checkout]').forEach(a => {
    const u = new URL(a.href); utm.forEach(([k, v]) => u.searchParams.set(k, v.slice(0, 80))); a.href = u.href;
  });
  const b = document.getElementById('toPc'), msg = document.getElementById('toPcMsg');
  if (!b) return;
  b.addEventListener('click', async () => {
    const url = 'https://tonflussdot.github.io/';
    const text = 'TonFluss am PC ansehen';
    if (navigator.share) { try { await navigator.share({ title: 'TonFluss', text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    location.href = 'mailto:?subject=' + encodeURIComponent(text) + '&body=' + encodeURIComponent(url);
    if (msg) msg.textContent = 'Oder am PC öffnen: tonflussdot.github.io';
  });
})();
