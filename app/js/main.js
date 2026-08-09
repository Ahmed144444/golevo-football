/* Golevo — bootstrap: nav, language switcher, views (Predictions / Trivia / Standings / Board), rooms. */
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

  i18n.renderSwitcher(elLang, locale, currentPath);
  try { i18n.injectHreflang(locale, currentPath); } catch (e) {}

  var tabs = [
    { id: 'predictions', label: t('nav.predictions') },
    { id: 'trivia', label: t('nav.trivia') },
    { id: 'standings', label: t('nav.standings') },
    { id: 'board', label: t('nav.leaderboard') }
  ];

  var active = 'predictions';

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
    elView.innerHTML = '<div class="arena-status">' + t('loading') + '…</div>';
    snapshotLoaded().then(function (snap) {
      switch (view) {
        case 'predictions': renderPredictions(snap); break;
        case 'trivia': renderTrivia(snap); break;
        case 'standings': renderStandings(snap); break;
        case 'board': renderBoard(); break;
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
          window.ARENA.fb.hasConfig() && window.ARENA.fb.ensureUser().then(function (u) {
            window.ARENA.leaderboard.submitScore(u.uid, window.ARENA.fb.displayName(u), score, 'daily');
          }).catch(function () {});
        }
      });
    });
  }

  function renderStandings(snap) {
    var rows = snap.standings || [];
    if (!rows.length) {
      elView.innerHTML = '<div class="arena-panel"><h3>' + t('standings.title') + '</h3><p class="arena-muted">' + t('board.empty') + '</p></div>';
      return;
    }
    var html = '<div class="arena-panel"><h3>' + t('standings.title') + '</h3><table style="width:100%;border-collapse:collapse;font-size:14px">'
      + '<tr><th style="text-align:start">#</th><th style="text-align:start">' + t('standings.team') + '</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>Pts</th></tr>';
    rows.slice(0, 20).forEach(function (r) {
      html += '<tr style="border-top:1px solid var(--line)"><td>' + r.pos + '</td><td>' + r.team + '</td><td style="text-align:center">' + r.played + '</td><td style="text-align:center">' + r.won + '</td><td style="text-align:center">' + r.drawn + '</td><td style="text-align:center">' + r.lost + '</td><td style="text-align:center">' + r.gd + '</td><td style="text-align:center;font-weight:700">' + r.points + '</td></tr>';
    });
    html += '</table><p class="arena-muted" style="margin-block-start:8px">' + (snap.dataAsOf ? t('standings.asOf') + ' ' + snap.dataAsOf : '') + '</p></div>';
    elView.innerHTML = html;
  }

  function renderBoard() {
    if (!window.ARENA.fb.hasConfig()) {
      elView.innerHTML = '<div class="arena-panel"><h3>' + t('board.title') + '</h3><p class="arena-muted">' + t('board.soon') + '</p></div>';
      return;
    }
    elView.innerHTML = '<div class="arena-status">' + t('loading') + '…</div>';
    window.ARENA.leaderboard.readTop('daily', 20).then(function (rows) {
      window.ARENA.leaderboard.render(elView, rows);
    }).catch(function () {
      elView.innerHTML = '<div class="arena-panel"><h3>' + t('board.title') + '</h3><p class="arena-muted">' + t('board.soon') + '</p></div>';
    });
  }

  /* ---- Room flow (sidebar buttons + in-app tabs) ---- */
  var roomState = { code: null, players: null, myUid: null, name: null };

  function roomPanel() {
    var panel = document.createElement('div');
    panel.className = 'arena-panel';
    panel.id = 'room-panel';
    root.appendChild(panel);
    return panel;
  }

  function renderRoomHome(panel) {
    var html = '<h3>' + t('room.title') + '</h3>'
      + '<div class="arena-row">'
      + '<button class="arena-btn" data-room="create">' + t('room.create') + '</button>'
      + '<input class="arena-input" id="room-code-input" maxlength="4" placeholder="' + t('room.enterCode') + '"/>'
      + '<button class="arena-btn arena-btn--ghost" data-room="join">' + t('room.join') + '</button>'
      + '</div>'
      + '<div id="room-body"></div>';
    panel.innerHTML = html;
    panel.querySelector('[data-room="create"]').addEventListener('click', function () { createRoomFlow(panel); });
    panel.querySelector('[data-room="join"]').addEventListener('click', function () {
      var code = panel.querySelector('#room-code-input').value.trim().toUpperCase();
      if (code) joinRoomFlow(panel, code);
    });
  }

  function ensureName() {
    return window.ARENA.fb.ensureUser().then(function (u) {
      roomState.myUid = u.uid;
      roomState.name = window.ARENA.fb.displayName(u);
      return u;
    });
  }

  function createRoomFlow(panel) {
    ensureName().then(function () {
      snapshotLoaded().then(function (snap) {
        window.ARENA.rooms.createRoom(snap, 5, roomState.name).then(function (code) {
          roomState.code = code;
          openLobby(panel, true);
        });
      });
    }).catch(function (e) { panel.querySelector('#room-body').innerHTML = '<p class="arena-muted">' + t('error.room') + '</p>'; console.error(e); });
  }

  function joinRoomFlow(panel, code) {
    ensureName().then(function () {
      window.ARENA.rooms.joinRoom(code, roomState.name).then(function () {
        roomState.code = code;
        openLobby(panel, false);
      });
    }).catch(function (e) { panel.querySelector('#room-body').innerHTML = '<p class="arena-muted">' + t('error.room') + '</p>'; console.error(e); });
  }

  function openLobby(panel, isHost) {
    panel.querySelector('#room-body').innerHTML = '<div class="arena-status">' + t('loading') + '…</div>';
    window.ARENA.rooms.watchRoom(roomState.code, function (room) {
      if (!room) { panel.querySelector('#room-body').innerHTML = '<p class="arena-muted">' + t('error.room') + '</p>'; return; }
      if (room.status === 'playing' || room.status === 'results') { renderRoomRound(panel, room); return; }
      renderLobby(panel, room, isHost);
    });
  }

  function renderLobby(panel, room, isHost) {
    var players = room.players || {};
    var html = '<div class="room-code">' + roomState.code + '</div>'
      + '<p class="arena-muted" style="text-align:center">' + t('room.inviteHint') + '</p>'
      + '<div class="arena-share" style="justify-content:center">'
      + '<button class="arena-btn" id="room-share-wa">' + t('share.whatsapp') + '</button>'
      + '<button class="arena-btn arena-btn--ghost" id="room-copy">' + t('room.copy') + '</button>'
      + '</div>'
      + '<div class="room-players" style="margin-block:12px">';
    Object.keys(players).forEach(function (uid) {
      html += '<span class="room-player' + (uid === roomState.myUid ? ' me' : '') + '">' + players[uid].name + '</span>';
    });
    html += '</div>';
    if (isHost) {
      html += '<div style="text-align:center"><button class="arena-btn" id="room-start">' + t('room.start') + '</button></div>';
    } else {
      html += '<p class="arena-muted" style="text-align:center">' + t('room.waiting') + '</p>';
    }
    panel.querySelector('#room-body').innerHTML = html;
    var wa = document.getElementById('room-share-wa');
    if (wa) wa.addEventListener('click', function () {
      var url = 'https://' + cfg.domain + (cfg.blogs[locale].path === '/' ? '/' : cfg.blogs[locale].path) + '?room=' + roomState.code;
      window.open('https://wa.me/?text=' + encodeURIComponent(t('room.inviteText', { code: roomState.code, url: url })), '_blank');
    });
    var copy = document.getElementById('room-copy');
    if (copy) copy.addEventListener('click', function () { navigator.clipboard && navigator.clipboard.writeText(roomState.code); });
    var start = document.getElementById('room-start');
    if (start) start.addEventListener('click', function () { window.ARENA.rooms.startRoom(roomState.code); });
  }

  var roundStep = { idx: 0, answered: false };

  function renderRoomRound(panel, room) {
    var pack = (room.packs || {})[1] || [];
    var myAnswers = room.answers && room.answers[roomState.myUid] ? room.answers[roomState.myUid] : {};
    var answeredCount = Object.keys(myAnswers).length;

    if (room.status === 'results') { renderRoomResults(panel, room); return; }

    /* Count how many questions each player has answered to know if we're done. */
    var allDone = true;
    Object.keys(room.players || {}).forEach(function (uid) {
      if (window.ARENA.rooms.answersCount(room, uid) < pack.length) allDone = false;
    });

    var html = '<h3>' + t('room.title') + '</h3>';

    if (answeredCount < pack.length) {
      var q = pack[answeredCount];
      var qNum = answeredCount + 1;
      html += '<div class="quiz-progress"><span>' + t('quiz.question') + ' ' + qNum + '/' + pack.length + '</span>'
        + '<div class="quiz-bar"><i style="width:' + (100 * qNum / pack.length) + '%"></i></div></div>'
        + '<div class="quiz-question">' + q.q + '</div>'
        + '<div class="quiz-options">';
      q.options.forEach(function (o, idx) {
        html += '<button class="quiz-option" data-idx="' + idx + '">' + o + '</button>';
      });
      html += '</div>';
      panel.querySelector('#room-body').innerHTML = html;
      roundStep.answered = false;
      panel.querySelectorAll('.quiz-option').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (roundStep.answered) return;
          roundStep.answered = true;
          var idx = +btn.getAttribute('data-idx');
          window.ARENA.rooms.submitAnswer(roomState.code, qNum, idx).then(function () {
            var live = panel.querySelector('#room-body');
            if (live) live.innerHTML = '<div class="arena-status">' + t('room.waitingPlayers') + '</div>';
          }).catch(function () { roundStep.answered = false; });
        });
      });
      return;
    }

    /* I've answered everything — wait, or reveal if host and all players are done. */
    html += '<p class="arena-muted" style="text-align:center">' + t('room.waitingPlayers') + '</p>';
    if (room.players && room.players[roomState.myUid] && room.host === roomState.myUid && allDone) {
      html += '<div style="text-align:center;margin-block-start:12px"><button class="arena-btn" id="room-reveal">' + t('room.reveal') + '</button></div>';
    }
    panel.querySelector('#room-body').innerHTML = html;
    var reveal = document.getElementById('room-reveal');
    if (reveal) reveal.addEventListener('click', function () {
      window.ARENA.rooms.finishRoom(roomState.code);
    });
  }

  function renderRoomResults(panel, room) {
    var scores = window.ARENA.rooms.scoreRoom(room);
    var rows = Object.keys(scores).map(function (uid) {
      return { uid: uid, name: (room.players[uid] || {}).name || '?', score: scores[uid] };
    }).sort(function (a, b) { return b.score - a.score; });

    var html = '<h3>' + t('room.results') + '</h3>';
    rows.forEach(function (r, i) {
      var me = r.uid === roomState.myUid ? ' me' : '';
      html += '<div class="rank-row"><span class="rank-num' + (i < 3 ? ' top' : '') + '">' + (i + 1) + '</span>'
        + '<span class="rank-name' + me + '">' + r.name + '</span><span class="rank-score">' + r.score + '</span></div>';
    });
    html += '<div class="arena-share"><button class="arena-btn" id="room-rematch">' + t('room.rematch') + '</button></div>';
    panel.querySelector('#room-body').innerHTML = html;
    var rm = document.getElementById('room-rematch');
    if (rm) rm.addEventListener('click', function () {
      window.ARENA.rooms.createRoom(window.ARENA._snapshot || {}, 5, roomState.name).then(function (code) {
        roomState.code = code;
        openLobby(panel, true);
      });
    });
  }

  function wireSidebarActions() {
    document.querySelectorAll('[data-arena-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var panel = document.getElementById('room-panel') || roomPanel();
        panel.scrollIntoView({ behavior: 'smooth' });
        var action = btn.getAttribute('data-arena-action');
        if (action === 'create-room') { createRoomFlow(panel); }
        if (action === 'join-room') { renderRoomHome(panel); }
      });
    });
  }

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

  /* ---- Boot ---- */
  renderNav();
  show(active);
  wireSidebarActions();
  hideAdsForPremium();

  window.addEventListener('hashchange', function () {
    var v = window.location.hash.replace('#', '');
    if (tabs.some(function (x) { return x.id === v; }) && v !== active) show(v);
  });

  var roomFromUrl = new URLSearchParams(window.location.search).get('room');
  if (roomFromUrl) {
    var panel = roomPanel();
    joinRoomFlow(panel, roomFromUrl.toUpperCase());
  }
})();

