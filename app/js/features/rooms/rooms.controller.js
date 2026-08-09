/* Golevo — rooms controller: lobby, rounds, live results UI. Data via rooms.service.js. */
(function () {
  var UI = window.ARENA.roomsUi = {};
  var t = function () { return window.ARENA.i18n.t.apply(null, arguments); };
  var root = null;
  var roomState = { code: null, players: null, myUid: null, name: null };

  UI.attach = function (el) { root = el; };

  function roomPanel() {
    if (!root) return null;
    var panel = document.createElement('div');
    panel.className = 'arena-panel';
    panel.id = 'room-panel';
    root.appendChild(panel);
    return panel;
  }

  function snapshotLoaded() {
    return window.ARENA._snapshot ? Promise.resolve(window.ARENA._snapshot) : window.ARENA.api.getSnapshot().then(function (s) { window.ARENA._snapshot = s; return s; });
  }

  function ensureName() {
    return window.ARENA.auth.signIn().then(function (u) {
      roomState.myUid = u.uid;
      roomState.name = u.name;
      return u;
    });
  }

  function renderHome(panel) {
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
      var cfg = window.ARENA.config;
      var locale = (root && root.getAttribute('data-locale')) || cfg.defaultLang;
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

    html += '<p class="arena-muted" style="text-align:center">' + t('room.waitingPlayers') + '</p>';
    if (room.players && room.players[roomState.myUid] && room.host === roomState.myUid && allDone) {
      html += '<div style="text-align:center;margin-block-start:12px"><button class="arena-btn" id="room-reveal">' + t('room.reveal') + '</button></div>';
    }
    panel.querySelector('#room-body').innerHTML = html;
    var reveal = document.getElementById('room-reveal');
    if (reveal) reveal.addEventListener('click', function () { window.ARENA.rooms.finishRoom(roomState.code); });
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

  UI.wireSidebarActions = function () {
    if (!root) return;
    root.querySelectorAll('[data-arena-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var panel = document.getElementById('room-panel') || roomPanel();
        panel.scrollIntoView({ behavior: 'smooth' });
        var action = btn.getAttribute('data-arena-action');
        if (action === 'create-room') { createRoomFlow(panel); }
        if (action === 'join-room') { renderHome(panel); }
      });
    });
  };

  UI.openFromUrl = function (code) {
    var panel = roomPanel();
    if (panel) joinRoomFlow(panel, code.toUpperCase());
  };

  UI.createRoomFlow = createRoomFlow;
  UI.renderHome = renderHome;
})();
