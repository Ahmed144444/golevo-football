/* Golevo — "Daily Challenge": one featured match pick per day → streak.
   Past picks are auto-graded when a later snapshot contains the result. */
(function () {
  var DA = window.ARENA.daily = window.ARENA.daily || {};
  var G = window.ARENA.games;
  var t = function () { return window.ARENA.i18n.t.apply(null, arguments); };

  function todayStr() { return new Date().toISOString().slice(0, 10); }

  /* Grade any previously recorded picks that now have a final result. */
  function resolvePast(snapshot) {
    var d = window.ARENA.profile.load();
    if (!d.daily || !d.daily.history || !d.daily.history.length) return;
    var fixtures = (snapshot && snapshot.fixtures) || [];
    var changed = false;
    d.daily.history.forEach(function (h) {
      if (h.result) return;
      var f = fixtures.filter(function (x) { return String(x.id) === String(h.fixtureId); })[0];
      if (f && f.result) {
        var parts = f.result.split(':');
        var home = +parts[0], away = +parts[1];
        var res = home === away ? 'X' : (home > away ? '1' : '2');
        h.result = res;
        h.correct = h.pick === res;
        changed = true;
      }
    });
    if (changed) { try { localStorage.setItem('golevo.profile.v1', JSON.stringify(d)); } catch (e) {} }
  }

  DA.render = function (el) {
    var snap = window.ARENA._snapshot || window.ARENA.snapshot || null;
    if (!snap) {
      return window.ARENA.api.getSnapshot().then(function (s) {
        window.ARENA._snapshot = s;
        DA.render(el);
      }).catch(function () { draw(el, null); });
    }
    draw(el, snap);
  };

  function draw(el, snap) {
    if (snap) resolvePast(snap);

    var d = window.ARENA.profile.load();
    var st = window.ARENA.profile.dailyState();

    var head = G.header('daily.title', { showScore: false });
    var body = head.body;
    el.innerHTML = '';
    el.appendChild(head.el);

    var fixtures = (snap && snap.fixtures || []).filter(function (f) { return f && f.home && f.away; });
    var fixture = fixtures[0] || null;

    if (st.done) {
      var streak = d.daily.streak || 0;
      body.innerHTML = '<div class="game-end">'
        + '<div class="end-trophy">' + (streak >= 3 ? '🔥' : '📅') + '</div>'
        + '<h3>' + t('daily.done') + '</h3>'
        + '<p class="game-result">' + t('daily.streak') + ': ' + streak + '</p>'
        + '<div class="arena-row" style="justify-content:center"><button class="arena-btn" data-back>' + t('game.exit') + '</button></div>'
        + '</div>';
      body.querySelector('[data-back]').addEventListener('click', function () { window.ARENA.hub.show(); });
      return;
    }

    if (!fixture) {
      body.innerHTML = '<div class="game-end"><div class="end-trophy">⚽</div><h3>' + t('daily.noFixtures') + '</h3>'
        + '<div class="arena-row" style="justify-content:center"><button class="arena-btn" data-back>' + t('game.exit') + '</button></div></div>';
      body.querySelector('[data-back]').addEventListener('click', function () { window.ARENA.hub.show(); });
      return;
    }

    var html = '<div class="quiz-progress"><span>' + t('daily.title') + '</span><div class="quiz-bar"><i style="width:100%"></i></div></div>'
      + '<div class="daily-match">'
      + '<div class="dm-team"><span class="dm-badge">' + window.ARENA.games.teamBadge(fixture.home, 44) + '</span><b>' + fixture.home + '</b></div>'
      + '<div class="dm-vs">' + t('predictions.draw') + ' · ' + fixture.league + '</div>'
      + '<div class="dm-team"><span class="dm-badge">' + window.ARENA.games.teamBadge(fixture.away, 44) + '</span><b>' + fixture.away + '</b></div>'
      + '</div>'
      + '<p class="arena-muted" style="text-align:center">' + t('daily.hint') + '</p>'
      + '<div class="arena-row" style="justify-content:center">'
      + '<button class="arena-btn" data-pick="1">1</button>'
      + '<button class="arena-btn arena-btn--ghost" data-pick="X">X</button>'
      + '<button class="arena-btn arena-btn--ghost" data-pick="2">2</button>'
      + '</div>';
    body.innerHTML = html;
    body.querySelectorAll('[data-pick]').forEach(function (b) {
      b.addEventListener('click', function () {
        var pick = b.getAttribute('data-pick');
        b.classList.add('is-correct');
        var d2 = window.ARENA.profile.load();
        d2.daily = d2.daily || { date: '', done: false, history: [] };
        d2.daily.history = d2.daily.history || [];
        d2.daily.history.push({ date: todayStr(), fixtureId: fixture.id, pick: pick, result: null });
        var streak = 1;
        if (d2.daily.date === new Date(Date.now() - 86400000).toISOString().slice(0, 10)) streak = (d2.daily.streak || 0) + 1;
        d2.daily.date = todayStr();
        d2.daily.done = true;
        d2.daily.streak = streak;
        try { localStorage.setItem('golevo.profile.v1', JSON.stringify(d2)); } catch (e) {}
        window.ARENA.profile.registerStreak(streak);
        var res = window.ARENA.profile.addXp(25, 'daily');
        window.ARENA.profile.checkBadges();
        window.ARENA.fx.goal();
        G.toast('+<b>25</b> XP · ' + t('daily.streak') + ' ' + streak);
        body.innerHTML = '<div class="game-end"><div class="end-trophy">✅</div><h3>' + t('daily.picked') + '</h3>'
          + '<p class="game-result">' + t('daily.streak') + ': ' + streak + '</p>'
          + '<div class="arena-row" style="justify-content:center"><button class="arena-btn" data-back>' + t('game.exit') + '</button></div></div>';
        body.querySelector('[data-back]').addEventListener('click', function () { window.ARENA.hub.show(); });
      });
    });
  };
})();