/* Golevo — leaderboard controller: today / week / season tabs with your rank highlighted. */
(function () {
  var B = window.ARENA.leaderboard = window.ARENA.leaderboard || {};
  var S = window.ARENA.boardService;
  var MODELS = window.ARENA.boardModels;
  var t = function () { return window.ARENA.i18n.t.apply(null, arguments); };

  /* Render the full board into a container (loads the current period). */
  B.renderBoard = function (el) {
    el.innerHTML = '<div class="arena-status">' + t('loading') + '…</div>';
    var period = MODELS.PERIODS[0].key;
    window.ARENA.auth.signIn().then(function (me) {
      S.readTop(period, 25).then(function (rows) {
        draw(el, rows, period, me);
      }).catch(function () {
        el.innerHTML = '<div class="arena-panel"><h3>' + t('board.title') + '</h3><p class="arena-muted">' + t('board.empty') + '</p></div>';
      });
    });
  };

  function draw(el, rows, period, me) {
    var html = '<div class="arena-panel">'
      + '<div class="board-head">'
      + '<h3>' + t('board.title') + '</h3>'
      + (period === 'season' ? '<span class="board-season">' + MODELS.periodKey('season') + '</span>' : '')
      + '</div>'
      + '<div class="league-tabs board-tabs">'
      + MODELS.PERIODS.map(function (p) {
        return '<button class="league-tab' + (p.key === period ? ' active' : '') + '" data-period="' + p.key + '">' + t(p.label) + '</button>';
      }).join('')
      + '</div>';

    if (!rows.length) {
      html += '<p class="arena-muted">' + t('board.empty') + '</p>';
    } else {
      rows.forEach(function (r, i) {
        var meCls = me && r.uid === me.uid ? ' me' : '';
        var medal = i === 0 ? ' 🥇' : (i === 1 ? ' 🥈' : (i === 2 ? ' 🥉' : ''));
        html += '<div class="rank-row">'
          + '<span class="rank-num' + (i < 3 ? ' top' : '') + '">' + (i + 1) + '</span>'
          + '<span class="rank-name' + meCls + '">' + r.name + medal + '</span>'
          + '<span class="rank-score">' + r.score + '</span>'
          + '</div>';
      });
    }

    var myRank = S.myRank(rows, me && me.uid);
    if (myRank > 0) {
      html += '<p class="arena-muted" style="margin-block-start:10px">' + t('board.yourRank', { rank: myRank }) + '</p>';
    }
    html += '</div>';
    el.innerHTML = html;

    el.querySelectorAll('.board-tabs .league-tab').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-period');
        el.querySelector('.arena-status') && el.innerHTML;
        S.readTop(p, 25).then(function (rows2) {
          draw(el, rows2, p, me);
        });
      });
    });
  }

  /* Legacy simple render (fallback). */
  B.render = function (el, rows) {
    el.innerHTML = '<div class="arena-panel"><h3>' + t('board.title') + '</h3><p class="arena-muted">' + t('board.soon') + '</p></div>';
  };

  /* Data facade: keep the stable contract used across the app. */
  B.submitScore = S.submitScore;
  B.readTop = S.readTop;
})();
