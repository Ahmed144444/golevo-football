/* Golevo — i18n: locale-aware string lookup.
   Language dictionaries are defined in app/js/lang/<code>.js as window.ARENA_LANG. */
(function () {
  var dicts = window.ARENA_LANG = window.ARENA_LANG || {};

  function setLocale(code) {
    var d = dicts[code] || dicts.en || {};
    return d;
  }

  function t(key, params) {
    var d = dicts.current || dicts.en || {};
    var s = d[key] || dicts.en[key] || key;
    if (params) {
      Object.keys(params).forEach(function (k) {
        s = s.split('{' + k + '}').join(String(params[k]));
      });
    }
    return s;
  }

  function pick(list, code) {
    var map = {};
    list.forEach(function (i) { map[i.code] = i; });
    return map[code] || map.en;
  }

  /* Build the language switcher <nav> for the current page. */
  function renderSwitcher(el, currentLang, currentPath) {
    if (!el) return;
    var cfg = window.ARENA.config;
    var out = '';
    Object.keys(cfg.blogs).forEach(function (code) {
      var b = cfg.blogs[code];
      var active = code === currentLang ? ' class="active"' : '';
      out += '<a' + active + ' data-lang="' + code + '" href="#">' + b.flag + '</a>';
    });
    el.innerHTML = out;
    el.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var code = a.getAttribute('data-lang');
        var target = siblingUrl(currentLang, code, currentPath);
        if (target) window.location.href = target;
      });
    });
  }

  /* Resolve the same content page on a sibling language blog (used by the switcher and for
     dynamic hreflang injection). Path map is fetched from the snapshot's `pageMap`. */
  function siblingUrl(fromLang, toLang, currentPath) {
    var cfg = window.ARENA.config;
    var current = cfg.blogs[fromLang].path;
    var target = cfg.blogs[toLang].path;
    var rel = currentPath.indexOf(current) === 0
      ? currentPath.slice(current.length)
      : currentPath.replace(/^\//, '');
    return 'https://' + cfg.domain + (target === '/' ? '/' : target) + rel.replace(/^\//, '');
  }

  /* Inject sibling <link rel=alternate hreflang> tags into <head>. */
  function injectHreflang(currentLang, currentPath) {
    var cfg = window.ARENA.config;
    var head = document.head;
    Object.keys(cfg.blogs).forEach(function (code) {
      var href = siblingUrl(currentLang, code, currentPath);
      var link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = code;
      link.href = href;
      head.appendChild(link);
    });
    var xd = document.createElement('link');
    xd.rel = 'alternate';
    xd.hreflang = 'x-default';
    xd.href = siblingUrl(currentLang, 'en', currentPath);
    head.appendChild(xd);
  }

  window.ARENA.i18n = { setLocale: setLocale, t: t, pick: pick, renderSwitcher: renderSwitcher, siblingUrl: siblingUrl, injectHreflang: injectHreflang };
})();

