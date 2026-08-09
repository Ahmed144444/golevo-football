/* Golevo — Clash: head-to-head from real league standings. "Who finished higher?" */
(function () {
  var CL = window.ARENA.clash = window.ARENA.clash || {};
  var G = window.ARENA.games;
  var t = function () { return window.ARENA.i18n.t.apply(null, arguments); };

  /* Build 6 clash questions from standings: two teams from the same league
     separated by at least 2 places → "who finished higher?". */
  function buildQuestions(snap) {
    var rows = (snap && snap.standings) || [];
    var byLeague = {};
    rows.forEach(function (r) {
      if (!byLeague[r.league]) byLeague[r.league] = [];
      byLeague[r.league].push(r);
    });
    var out = [];
    Object.keys(byLeague).forEach(function (lg) {
      var list = byLeague[lg].sort(function (a, b) { return (a.pos || 0) - (b.pos || 0); });
      for (var i = 0; i + 1 < list.length; i++) {
        for (var j = i + 1; j < list.length && j <= i + 6; j++) {
          if (Math.abs(list[i].pos - list[j].pos) >= 2) {
            out.push({
              q: t('clash.prompt', { league: lg }),
              a: list[i], b: list[j],
              answer: list[i].pos < list[j].pos ? 0 : 1,
              why: t('clash.why', { a: list[i].team, posA: list[i].pos, b: list[j].team, posB: list[j].pos })
            });
          }
        }
      }
    });
    return out.sort(function () { return Math.random() - 0.5; }).slice(0, 6);
  }

  CL.render = function (el, opts) {
    opts = opts || {};
    var snap = window.ARENA._snapshot || null;
    if (!snap) {
      return window.ARENA.api.getSnapshot().then(function (s) {
        window.ARENA._snapshot = s;
        CL.render(el, opts);
      }).catch(function () { start(el, opts, []); });
    }
    start(el, opts, buildQuestions(snap));
  };

  function start(el, opts, qs) {
    var head = G.header('clash.title', { showScore: true });
    el.innerHTML = '';
    el.appendChild(head.el);
    if (!qs.length) {
      head.body.innerHTML = '<div class="game-end"><div class="end-trophy">🥊</div><h3>' + t('clash.empty') + '</h3></div>';
      return;
    }

    var state = { i: 0, score: 0, results: [] };

    function draw() {
      if (state.i >= qs.length) return finish();
      var q = qs[state.i];
      var html = '<div class="quiz-progress"><span>' + t('quiz.question') + ' ' + (state.i + 1) + '/' + qs.length + '</span>'
        + '<div class="quiz-bar"><i style="width:' + (100 * (state.i + 1) / qs.length) + '%"></i></div></div>'
        + '<p class="clash-prompt">' + q.q + '</p>'
        + '<div class="clash-box">'
        + clashBtn(q.a, 0, q)
        + '<span class="clash-vs">VS</span>'
        + clashBtn(q.b, 1, q)
        + '</div>';
      head.body.innerHTML = html;
      head.body.querySelectorAll('.clash-btn').forEach(function (b) {
        b.addEventListener('click', function () {
          if (b.disabled) return;
          var chosen = +b.getAttribute('data-side');
          var correct = chosen === q.answer;
          state.results.push(correct);
          if (correct) {
            state.score += 3;
            head.setScore(state.score);
            window.ARENA.profile.registerCorrect();
            window.ARENA.fx.correct();
          } else {
            window.ARENA.fx.wrong();
          }
          head.body.querySelectorAll('.clash-btn').forEach(function (x) {
            var side = +x.getAttribute('data-side');
            x.classList.add(side === q.answer ? 'is-correct' : (x === b && !correct ? 'is-wrong' : 'dim'));
            x.disabled = true;
          });
          head.body.querySelector('.clash-vs').innerHTML = '<span class="clash-result">' + (correct ? t('quiz.correct') : t('quiz.wrong')) + '</span>';
          var why = document.createElement('p');
          why.className = 'arena-muted clash-why';
          why.textContent = q.why;
          head.body.appendChild(why);
          var next = document.createElement('button');
          next.className = 'arena-btn';
          next.id = 'clash-next';
          next.textContent = t('quiz.next');
          head.body.appendChild(next);
          next.addEventListener('click', function () { state.i++; draw(); });
        });
      });
    }

    function clashBtn(row, side, q) {
      var badge = window.ARENA.games.teamBadge(row.team, 44);
      var posBadge = row.pos <= 4 ? ' 🏆' : '';
      return '<button class="clash-btn" data-side="' + side + '">'
        + '<span class="clash-badge">' + badge + '</span>'
        + '<b>' + row.team + posBadge + '</b>'
        + '<em>' + t('clash.pos', { pos: row.pos }) + '</em>'
        + '</button>';
    }

    function finish() {
      var res = window.ARENA.profile.addXp(10, 'clash');
      window.ARENA.profile.checkBadges();
      window.ARENA.fx.win();
      var html = '<div class="game-end"><div class="end-trophy">🥊</div>'
        + '<h3>' + t('clash.done') + '</h3>'
        + '<p class="game-result">' + state.score + ' ' + t('game.score').toLowerCase() + ' · ' + state.results.filter(Boolean).length + '/' + qs.length + '</p>'
        + '<p class="arena-muted">+10 XP' + (res.levelUp ? ' · ' + t('game.levelUp') + ' ' + res.level : '') + '</p>'
        + '<div class="arena-row" style="justify-content:center">'
        + '<button class="arena-btn" data-again>' + t('game.playAgain') + '</button>'
        + '<button class="arena-btn arena-btn--ghost" data-back>' + t('game.exit') + '</button></div></div>';
      head.body.innerHTML = html;
      head.body.querySelector('[data-again]').addEventListener('click', function () { CL.render(el, opts); });
      head.body.querySelector('[data-back]').addEventListener('click', function () { window.ARENA.hub.show(); });
    }

    draw();
  }
})();
