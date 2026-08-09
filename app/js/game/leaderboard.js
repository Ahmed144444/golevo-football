/* Golevo — leaderboards (Firebase RTDB). Periods: daily, weekly, alltime. */
(function () {
  var t = function () { return window.ARENA.i18n.t.apply(null, arguments); };

  function periodKey(period, now) {
    var d = now || new Date();
    if (period === 'daily') {
      return d.toISOString().slice(0, 10);
    }
    if (period === 'weekly') {
      var start = new Date(d);
      start.setDate(d.getDate() - ((d.getDay() + 6) % 7));
      return start.toISOString().slice(0, 10);
    }
    return 'alltime';
  }

  /* Submit/merge a player's best score into a period leaderboard. */
  function submitScore(uid, name, score, period) {
    return window.ARENA.fb.whenReady().then(function (f) {
      var ref = f.db.ref('leaderboard/' + period + '/' + periodKey(period));
      var entry = ref.child(uid);
      return entry.transaction(function (cur) {
        if (!cur || score > (cur.score || 0)) return { name: name, score: score, at: Date.now() };
        return cur;
      });
    });
  }

  /* Read top N entries for a period, sorted desc. */
  function readTop(period, n, now) {
    return window.ARENA.fb.whenReady().then(function (f) {
      return f.db.ref('leaderboard/' + period + '/' + periodKey(period, now))
        .orderByChild('score').limitToLast(n || 20).once('value')
        .then(function (snap) {
          var rows = [];
          snap.forEach(function (child) {
            rows.push({ uid: child.key, name: child.val().name, score: child.val().score });
          });
          return rows.reverse();
        });
    });
  }

  function render(el, rows, opts) {
    opts = opts || {};
    if (!rows || !rows.length) {
      el.innerHTML = '<div class="arena-panel"><h3>' + t('board.title') + '</h3><p class="arena-muted">' + t('board.empty') + '</p></div>';
      return;
    }
    var html = '<div class="arena-panel"><h3>' + t('board.title') + '</h3>';
    rows.forEach(function (r, i) {
      html += '<div class="rank-row">'
        + '<span class="rank-num' + (i < 3 ? ' top' : '') + '">' + (i + 1) + '</span>'
        + '<span class="rank-name">' + r.name + '</span>'
        + '<span class="rank-score">' + r.score + '</span>'
        + '</div>';
    });
    html += '</div>';
    el.innerHTML = html;
  }

  window.ARENA.leaderboard = { submitScore: submitScore, readTop: readTop, render: render };
})();

