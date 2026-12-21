(function () {
  var root = document.documentElement;
  if (root.classList.contains('gb-in-preview')) return;

  var bar = document.getElementById('gb-cookie-bar');
  var dialog = document.getElementById('gb-cookie-settings');
  if (!bar || !dialog) return;

  var form = dialog.querySelector('form');
  var analytics = form.elements.namedItem('analytics');
  var chat = form.elements.namedItem('pref');
  var key = 'gb_consent_v1';
  var cookie = 'gb_consent';
  var config = window.GEOBIT_CFG || {};
  var current = null;
  var chatScript = null;

  function parse(value) {
    try {
      var data = JSON.parse(value || 'null');
      if (data && typeof data.analytics === 'boolean' && typeof data.pref === 'boolean') {
        return { analytics: data.analytics, pref: data.pref };
      }
    } catch (error) {}
    return null;
  }

  function readConsent() {
    try {
      var stored = parse(localStorage.getItem(key));
      if (stored) return stored;
    } catch (error) {}

    try {
      var match = document.cookie.match(/(?:^|;\s*)gb_consent=v1-a([01])p([01])(?:;|$)/);
      if (match) return { analytics: match[1] === '1', pref: match[2] === '1' };
    } catch (error) {}

    // Сохраняем прежний отказ. Подключение внутреннего счётчика требует нового выбора.
    try {
      var old = parse(localStorage.getItem('cb_consent'));
      if (old && !old.analytics && !old.pref) return old;
    } catch (error) {}
    return null;
  }

  function writeCookie(consent) {
    var secure = location.protocol === 'https:' ? '; Secure' : '';
    var value = consent ? 'v1-a' + Number(consent.analytics) + 'p' + Number(consent.pref) : '';
    try {
      document.cookie = cookie + '=' + value + '; Path=/; SameSite=Lax; Max-Age=' + (consent ? 15552000 : 0) + secure;
    } catch (error) {}
  }

  function clearAnalyticsStorage() {
    try { sessionStorage.removeItem('gb_v'); sessionStorage.removeItem('gb_campaign'); } catch (error) {}
    try {
      Object.keys(localStorage).filter(function (key) { return /^gb_read_\d+$/.test(key); })
        .forEach(function (key) { localStorage.removeItem(key); });
    } catch (error) {}
    try { localStorage.removeItem('gb_seen'); } catch (error) {}
    try {
      document.cookie.split(';').forEach(function (item) {
        var name = item.split('=')[0].trim();
        if (!/^_ym_[\w-]+$/.test(name)) return;
        var expired = name + '=; Path=/; Max-Age=0';
        document.cookie = expired;
        document.cookie = expired + '; Domain=' + location.hostname;
      });
    } catch (error) {}
  }

  function applyConsent(consent) {
    var previous = current;
    current = consent;
    writeCookie(consent);
    window.geobitConsent = consent;
    root.dataset.analyticsConsent = consent && consent.analytics ? 'granted' : 'denied';
    bar.hidden = Boolean(consent);
    var revokeAnalytics = previous && previous.analytics && (!consent || !consent.analytics);
    var revokeChat = previous && previous.pref && (!consent || !consent.pref);

    document.dispatchEvent(new CustomEvent('cb:consent', { detail: consent }));
    if (!consent || !consent.analytics) clearAnalyticsStorage();

    if ((revokeAnalytics && config.metrikaId) || (revokeChat && chatScript)) {
      // Перезагрузка завершает работу сторонних скриптов и их уже созданных виджетов.
      if (revokeChat && chatScript) chatScript.remove();
      location.reload();
      return;
    }

    if (consent && consent.pref && config.chatSrc && !chatScript) {
      chatScript = document.createElement('script');
      chatScript.id = 'gb-chat-widget';
      chatScript.src = config.chatSrc;
      chatScript.async = true;
      document.body.appendChild(chatScript);
    }
  }

  function saveConsent(consent) {
    try { localStorage.setItem(key, JSON.stringify(consent)); } catch (error) {}
    if (dialog.open) dialog.close();
    applyConsent(consent);
  }

  document.addEventListener('click', function (event) {
    var button = event.target.closest?.('[data-cookie-settings], [data-cookie-action]');
    if (!button) return;
    event.preventDefault();

    if (button.hasAttribute('data-cookie-settings')) {
      analytics.checked = Boolean(current && current.analytics);
      chat.checked = Boolean(current && current.pref);
      if (!dialog.open) dialog.showModal();
      return;
    }

    var action = button.dataset.cookieAction;
    if (action === 'accept' || action === 'reject') {
      saveConsent({ analytics: action === 'accept', pref: action === 'accept' });
    } else if (action === 'cancel') {
      dialog.close();
    }
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    saveConsent({ analytics: analytics.checked, pref: chat.checked });
  });

  window.addEventListener('storage', function (event) {
    if (event.storageArea !== localStorage || (event.key !== key && event.key !== null)) return;
    applyConsent(parse(event.newValue));
  });

  window.addEventListener('pageshow', function (event) {
    if (event.persisted) applyConsent(readConsent());
  });

  applyConsent(readConsent());
})();
