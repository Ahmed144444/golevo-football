/* Golevo — bootstrap: nav, language switcher, theme toggle, views, rooms entry.
   View controllers live in app/js/features/*; this file only wires them. */
(function () {
  var cfg = window.ARENA.config;
  var i18n = window.ARENA.i18n;
  var t = i18n.t;

  var root = document.getElementById('app-root');
  if (!root) return;

  var locale = root.getAttribute('data-locale') || cfg.defaultLang;
  var dir = root.getAttribute('data-dir') || 'ltr';
  if (document.documentElement.getAttribute('dir') !== dir) document.documentElement.setAttribute('dir', dir);
  window.ARENA_LANG.current = i18n.setLocale(locale);

  var currentPath = window.location.pathname;

  var elNav = document.createElement('nav');
  elNav.className = 'app-nav';
  root.appendChild(elNav);

  var elLang = document.createElement('div');
  elLang.className = 'lang-switcher';
  root.appendChild(elLang);

  var elView = document.createElement('div');
  elView.id = 'arena-view';
  root.appendChild(elView);

  /* ---- Theme (dark by default, toggle persisted) ---- */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { window.localStorage.setItem('arena.theme', theme); } catch (e) {}
    var btn = document.getElementById('theme-toggle');
    if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
  }
  function initTheme() {
    var saved = null;
    try { saved = window.localStorage.getItem('arena.theme'); } catch (e) {}
    applyTheme(saved || 'dark');
    var btn = document.createElement('button');
    btn.id = 'theme-toggle';
    btn.className = 'theme-toggle';
    btn.title = t('theme.toggle');
    btn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(cur);
    });
    elLang.appendChild(btn);
  }

  i18n.renderSwitcher(elLang, locale, currentPath);
  initTheme();
  try { i18n.injectHreflang(locale, currentPath); } catch (e) {}

  var tabs = [
    { id: 'play', label: t('nav.play') },
    { id: 'standings', label: t('nav.standings') },
    { id: 'board', label: t('nav.leaderboard') }
  ];

  var active = 'play';

  function setActive(id) {
    active = id;
    elNav.querySelectorAll('a').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-view') === id);
    });
  }

  function renderNav() {
    elNav.innerHTML = tabs.map(function (tab) {
      return '<a href="#' + tab.id + '" data-view="' + tab.id + '">' + tab.label + '</a>';
    }).join('');
    elNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        window.location.hash = a.getAttribute('data-view');
        show(a.getAttribute('data-view'));
      });
    });
  }

  function snapshotLoaded() {
    return window.ARENA._snapshot ? Promise.resolve(window.ARENA._snapshot) : window.ARENA.api.getSnapshot().then(function (s) { window.ARENA._snapshot = s; return s; });
  }

  function show(view) {
    setActive(view);
    if (view === 'play') { window.ARENA.hub.show(); return; }
    elView.innerHTML = '<div class="arena-status">' + t('loading') + '…</div>';
    if (view === 'board') { renderBoard(); return; }
    snapshotLoaded().then(function (snap) {
      switch (view) {
        case 'predictions': renderPredictions(snap); break;
        case 'trivia': renderTrivia(snap); break;
        case 'standings': renderStandings(snap); break;
      }
    }).catch(function (err) {
      elView.innerHTML = '<div class="arena-panel"><h3>' + t('error.title') + '</h3><p class="arena-muted">' + t('error.data') + '</p></div>';
      console.error(err);
    });
  }

  function renderPredictions(snap) {
    window.ARENA.predictions.render(snap, elView, { locale: locale, limit: 12 });
  }

  function renderTrivia(snap) {
    var qs = window.ARENA.trivia.pickQuestionBank(snap, null, 10);
    if (!qs.length) {
      elView.innerHTML = '<div class="arena-panel"><h3>' + t('quiz.title') + '</h3><p class="arena-muted">' + t('board.empty') + '</p></div>';
      return;
    }
    elView.innerHTML = '<div class="arena-panel"><h3>' + t('quiz.title') + '</h3><p class="arena-muted">' + t('quiz.hint') + '</p><button class="arena-btn" id="quiz-start">' + t('quiz.start') + '</button></div>';
    document.getElementById('quiz-start').addEventListener('click', function () {
      window.ARENA.trivia.render(elView, qs, {
        onFinish: function (score, total, results) {
          window.ARENA.auth.signIn().then(function (u) {
            window.ARENA.leaderboard.submitScore(u.uid, u.name, score * 10, 'daily');
          }).catch(function () {});
        }
      });
    });
  }

  function renderStandings(snap) {
    window.ARENA.standings.render(elView, snap);
  }

  function renderBoard() {
    if (!window.ARENA.fb.hasConfig()) {
      window.ARENA.leaderboard.renderBoard(elView);
      return;
    }
    window.ARENA.leaderboard.renderBoard(elView);
  }

  /* ---- Boot ---- */
  window.ARENA.nav = { show: show, setActive: setActive };
  window.ARENA.hub.attach(elView);
  window.ARENA.roomsUi.attach(root);
  renderNav();
  show(active);
  window.ARENA.roomsUi.wireSidebarActions();
  hideAdsForPremium();

  window.addEventListener('hashchange', function () {
    var v = window.location.hash.replace('#', '');
    if (tabs.some(function (x) { return x.id === v; }) && v !== active) show(v);
  });

  var roomFromUrl = new URLSearchParams(window.location.search).get('room');
  if (roomFromUrl) window.ARENA.roomsUi.openFromUrl(roomFromUrl);

  /* ---- Premium: hide ads when flag active ---- */
  function hideAdsForPremium() {
    if (!window.ARENA.fb.hasConfig()) return;
    window.ARENA.fb.ensureUser().then(function (u) {
      return window.ARENA.fb.isPremium(u.uid);
    }).then(function (premium) {
      if (premium) {
        document.querySelectorAll('.ad-slot').forEach(function (slot) { slot.style.display = 'none'; });
        if (window.googletag && window.googletag.pubads) {
          try { window.googletag.pubads().clear(); } catch (e) {}
        }
      }
    }).catch(function () {});
  }
})();
