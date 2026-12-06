(() => {
  const panel = document.querySelector('#ads-consent');
  const settings = document.querySelector('#ads-consent-settings');
  const destination = panel.dataset.conversion;
  if (!/^AW-\d+\/[\w-]+$/.test(destination)) return;

  const key = 'tonfluss-ads-consent-v1';
  const tagId = destination.split('/')[0];
  const denied = {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied'
  };
  const granted = { ...denied, ad_storage: 'granted', ad_user_data: 'granted' };
  let choice;
  let loaded = false;
  try { choice = localStorage.getItem(key); } catch { /* Session-only choice. */ }

  function loadTag() {
    if (loaded) {
      gtag('consent', 'update', granted);
      return;
    }
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag('consent', 'default', denied);
    gtag('consent', 'update', granted);
    gtag('js', new Date());
    gtag('config', tagId, { send_page_view: false, allow_ad_personalization_signals: false });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + tagId;
    document.head.append(script);
  }

  settings.hidden = false;
  panel.hidden = choice === 'allow' || choice === 'deny';
  if (choice === 'allow') loadTag();
  settings.addEventListener('click', () => {
    panel.hidden = false;
    panel.querySelector('button').focus();
  });
  panel.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-choice]');
    if (!button) return;
    choice = button.dataset.choice;
    try { localStorage.setItem(key, choice); } catch { /* Session-only choice. */ }
    if (choice === 'allow') loadTag();
    else if (loaded) gtag('consent', 'update', denied);
    panel.hidden = true;
    settings.focus();
  });
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-checkout]');
    if (!link || choice !== 'allow' || event.defaultPrevented) return;
    const conversion = { send_to: destination };
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.target === '_blank') {
      gtag('event', 'conversion', conversion);
      return;
    }
    event.preventDefault();
    let redirected = false;
    const goToCheckout = () => {
      if (redirected) return;
      redirected = true;
      window.location.assign(link.href);
    };
    setTimeout(goToCheckout, 500);
    gtag('event', 'conversion', { ...conversion, event_callback: goToCheckout, event_timeout: 500 });
  });
})();
