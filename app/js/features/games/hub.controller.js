/* Golevo — Games Hub controller: profile card, live ticker, AI pick of the day,
   freshness banner and the mini-game grid. */
(function () {
  var H = window.ARENA.hub = window.ARENA.hub || {};
  var t = function () { return window.ARENA.i18n.t.apply(null, arguments); };
  var elView = null;

  H.attach = function (el) { elView = el; };

  var GAMES = [
    { id: 'daily', icon: '📅', titleKey: 'daily.title', descKey: 'games.dailyDesc', xp: '+25', go: function (el) { window.ARENA.daily.render(el); } },
    { id: 'predictions', icon: '⚽', titleKey: 'predictions.title', descKey: 'games.predictionsDesc', xp: '+3', go: function (el) { window.ARENA.nav.show('predictions'); } },
    { id: 'rapid', icon: '⚡', titleKey: 'rapid.title', descKey: 'games.rapidDesc', xp: '+20', go: function (el) { window.ARENA.rapid.render(el); } },
    { id: 'trivia', icon: '🧠', titleKey: 'quiz.title', descKey: 'games.triviaDesc', xp: '+10', go: function (el) { window.ARENA.nav.show('trivia'); } },
    { id: 'clash', icon: '🥊', titleKey: 'clash.title', descKey: 'games.clashDesc', xp: '+10', go: function (el) { window.ARENA.clash.render(el); } },
    { id: 'flags', icon: '🚩', titleKey: 'flags.title', descKey: 'games.flagsDesc', xp: '+10', go: function (el) { window.ARENA.flags.render(el); } },
    { id: 'clubGame', icon: '🛡️', titleKey: 'clubs.title', descKey: 'games.clubsDesc', xp: '+10', go: function (el) { window.ARENA.clubGame.render(el); } },
    { id: 'playerle', icon: '⭐', titleKey: 'players.title', descKey: 'games.playersDesc', xp: '+40', go: function (el) { window.ARENA.playerle.render(el); } },
    { id: 'penalty', icon: '🥅', titleKey: 'penalties.title', descKey: 'games.penaltiesDesc', xp: '+8', go: function (el) { window.ARENA.penalty.render(el); } },
    { id: 'memory', icon: '🧩', titleKey: 'memory.title', descKey: 'games.memoryDesc', xp: '+30', go: function (el) { window.ARENA.memory.render(el); } }
  ];

  H.show = function () {
    if (!elView) return;
    window.ARENA.nav.setActive('play');
    elView.innerHTML = '<div class="arena-status">' + t('loading') + '…</div>';
    window.ARENA.api.getSnapshot().then(function (snap) {
      window.ARENA._snapshot = snap;
      draw(snap);
    }).catch(function () { draw(null); });
  };

  function draw(snap) {
    if (!elView) return;
    var html = '<div class="hub-profile">' + window.ARENA.profile.renderCard() + '</div>';
    if (snap) html += freshnessBanner(snap);
    if (snap) html += liveTicker(snap);
    if (snap) html += pickOfDayCard(snap);
    html += '<h3 class="hub-title">' + t('games.title') + '</h3>'
      + '<p class="arena-muted hub-hint">' + t('games.hint') + '</p>'
      + '<div class="hub-grid">';
    GAMES.forEach(function (g) {
      html += '<button class="game-card" data-game="' + g.id + '">'
        + '<span class="game-card-icon">' + g.icon + '</span>'
        + '<span class="game-card-body"><b>' + t(g.titleKey) + '</b><em>' + t(g.descKey) + '</em></span>'
        + '<span class="game-card-xp">' + g.xp + ' XP</span>'
        + '</button>';
    });
    html += '</div>';
    elView.innerHTML = html;
    var profEl = elView.querySelector('.hub-profile');
    if (profEl) window.ARENA.profile.renderCard(profEl);
    elView.querySelectorAll('.game-card').forEach(function (card) {
      card.addEventListener('click', function () {
        var id = card.getAttribute('data-game');
        var g = GAMES.filter(function (x) { return x.id === id; })[0];
        if (g) { window.ARENA.fx.click(); g.go(elView); }
      });
    });
    wireTicker();
  }

  function freshnessBanner(snap) {
    var stale = window.ARENA.api.isStale(snap, 24);
    if (!stale) return '';
    var ago = window.ARENA.api.timeAgo(snap.dataAsOf);
    return '<div class="stale-banner">'
      + '<span>⚠️ ' + t('live.stale', { ago: ago }) + '</span>'
      + '<button class="arena-btn arena-btn--ghost arena-btn--sm" data-refresh="snap">' + t('live.refresh') + '</button>'
      + '</div>';
  }

  /* Today's matches with kickoff times, live countdowns and results. */
  function liveTicker(snap) {
    var fixtures = ((snap.fixtures) || []).slice().sort(function (a, b) {
      return new Date(a.date) - new Date(b.date);
    });
    var now = Date.now();
    var items = fixtures.filter(function (f) {
      var k = new Date(f.date).getTime();
      return k >= now - 12 * 3600 * 1000 && k <= now + 36 * 3600 * 1000;
    });
    if (!items.length) {
      return '<div class="live-box"><div class="live-head"><span class="live-dot"></span> ' + t('live.title') + '</div>'
        + '<p class="arena-muted">' + t('live.noMatches') + '</p></div>';
    }
    var rows = items.map(function (f) {
      var k = new Date(f.date).getTime();
      var time = new Date(f.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      var ai = window.ARENA.predictions ? window.ARENA.predictions.aiPick(f, snap) : null;
      var aiBadge = ai && !f.result ? '<span class="ai-chip">' + t('live.aiPick', { pick: ai.pick }) + '</span>' : '';
      var status;
      if (f.result) {
        status = '<span class="live-result">' + f.result + ' <b>FT</b></span>';
      } else if (k <= now) {
        status = '<span class="live-status">' + t('live.inProgress') + '</span>';
      } else {
        status = '<span class="live-count" data-kick="' + k + '">--:--</span>';
      }
      return '<div class="live-row">'
        + '<span class="live-time">' + time + '</span>'
        + '<span class="live-teams">' + f.home + ' <i>vs</i> ' + f.away + '</span>'
        + aiBadge + status
        + '</div>';
    }).join('');
    return '<div class="live-box">'
      + '<div class="live-head"><span class="live-dot"></span> ' + t('live.title') + '</div>'
      + rows
      + '<button class="arena-btn arena-btn--ghost arena-btn--sm live-refresh">' + t('live.refresh') + '</button>'
      + '</div>';
  }

  function wireTicker() {
    function tick() {
      document.querySelectorAll('.live-count').forEach(function (el) {
        var kick = +el.getAttribute('data-kick');
        el.textContent = window.ARENA.util.duration(new Date(kick).toISOString());
      });
    }
    tick();
    setInterval(tick, 1000);
    var refresh = document.querySelector('.live-refresh');
    if (refresh) refresh.addEventListener('click', function () {
      window.ARENA.api.refreshSnapshot().then(function (snap) { window.ARENA._snapshot = snap; draw(snap); }).catch(function () {});
    });
    var sb = document.querySelector('[data-refresh="snap"]');
    if (sb) sb.addEventListener('click', function () {
      window.ARENA.api.refreshSnapshot().then(function (snap) { window.ARENA._snapshot = snap; draw(snap); }).catch(function () {});
    });
  }

  function pickOfDayCard(snap) {
    var pod = window.ARENA.predictionsService.pickOfDay(snap);
    if (!pod) return '';
    var f = pod.fixture, ai = pod.ai;
    return '<div class="pod-card" data-go="predictions">'
      + '<div class="pod-head">' + t('predictions.pod') + ' · ' + t('live.aiPick', { pick: ai.pick }) + ' ' + ai.confidence + '%</div>'
      + '<div class="pod-body">'
      + '<span class="pod-team">' + f.home + '</span>'
      + '<span class="pod-pick">' + ai.pick + '</span>'
      + '<span class="pod-team">' + f.away + '</span>'
      + '</div>'
      + '<div class="pod-meta">' + t('predictions.aiScore', { score: ai.score, conf: ai.confidence }) + '</div>'
      + '</div>';
  }
})();
