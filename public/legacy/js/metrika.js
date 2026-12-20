/* Яндекс Метрика — только после согласия на аналитику. */
(function () {
  if (document.documentElement.classList.contains('gb-in-preview')) return;

  var config = window.GEOBIT_CFG || {};
  var id = Number(config.metrikaId);
  var validId = Number.isSafeInteger(id) && id > 0;
  var script = null;
  var badge = null;
  var badgeLink = document.querySelector('.ya-badge');
  var enabled = false;

  function setMetrika(allowed) {
    if (!validId) return;
    window['disableYaCounter' + id] = !allowed;
    if (!allowed) {
      if (script) {
        try { window.ym(id, 'destruct'); } catch (error) {}
        script.remove();
        script = null;
      }
      return;
    }
    if (script) return;

    window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = Date.now();
    script = document.createElement('script');
    script.src = 'https://mc.yandex.ru/metrika/tag.js';
    script.async = true;
    document.head.appendChild(script);
    window.ym(id, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: false });
  }

  function setBadge(allowed) {
    if (!badgeLink || !config.yaBadge) return;
    if (!allowed) {
      if (badge) {
        badge.remove();
        badge = null;
      }
      badgeLink.style.display = '';
      return;
    }
    if (badge) return;
    badge = document.createElement('iframe');
    badge.src = 'https://yandex.ru/sprav/widget/rating-badge/' + encodeURIComponent(config.yaBadge) + '?type=rating&theme=dark';
    badge.width = '150';
    badge.height = '50';
    badge.title = 'Рейтинг GeoBit на Яндекс Картах';
    badge.loading = 'lazy';
    badge.className = 'ya-badge-frame';
    badgeLink.after(badge);
    badgeLink.style.display = 'none';
  }

  function apply(consent) {
    enabled = Boolean(consent && consent.analytics);
    setMetrika(enabled);
    setBadge(enabled);
  }

  window.geobitGoal = function (name) {
    try {
      if (enabled && script) window.ym(id, 'reachGoal', name);
    } catch (error) {}
  };
  document.addEventListener('click', function (event) {
    var link = event.target.closest?.('a[href]');
    if (!link) return;
    var href = link.getAttribute('href') || '';
    if (href.startsWith('tel:')) window.geobitGoal('click_phone');
    else if (href.startsWith('mailto:')) window.geobitGoal('click_email');
    else if (href.startsWith('/raschet/')) window.geobitGoal('click_estimate');
    else if (href.startsWith('/brif/')) window.geobitGoal('click_brief');
    else if (/t\.me\//.test(href)) window.geobitGoal('click_telegram');
    else if (/max\.ru\//.test(href)) window.geobitGoal('click_max');
    else if (/wa\.me\//.test(href)) window.geobitGoal('click_whatsapp');
  });

  apply(window.geobitConsent);
  document.addEventListener('cb:consent', function (event) { apply(event.detail); });
})();
