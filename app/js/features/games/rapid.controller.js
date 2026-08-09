/* Golevo — Rapid Fire: 10 rapid questions, 8 seconds each, streak multiplier. */
(function () {
  var RF = window.ARENA.rapid = window.ARENA.rapid || {};
  var G = window.ARENA.games;
  var t = function () { return window.ARENA.i18n.t.apply(null, arguments); };

  RF.render = function (el, opts) {
    opts = opts || {};
    var snap = window.ARENA._snapshot || null;
    if (!snap) {
      return window.ARENA.api.getSnapshot().then(function (s) {
        window.ARENA._snapshot = s;
        RF.render(el, opts);
      }).catch(function () { start(el, opts, []); });
    }
    var bank = (snap.questionBank || []).slice();
    var qs = bank.sort(function () { return Math.random() - 0.5; }).slice(0, 10);
    start(el, opts, qs);
  };

  function start(el, opts, qs) {
    var head = G.header('rapid.title', { showScore: true });
    el.innerHTML = '';
    el.appendChild(head.el);
    if (!qs.length) {
      head.body.innerHTML = '<div class="game-end"><div class="end-trophy">⚡</div><h3>' + t('rapid.empty') + '</h3></div>';
      return;
    }

    var state = { i: 0, score: 0, streak: 0, best: 0, timer: null };

    function draw() {
      if (state.i >= qs.length) return finish();
      var q = qs[state.i];
      var html = '<div class="quiz-progress"><span>' + t('quiz.question') + ' ' + (state.i + 1) + '/' + qs.length + '</span>'
        + '<div class="quiz-bar"><i style="width:' + (100 * (state.i + 1) / qs.length) + '%"></i></div>'
        + '<span class="room-timer rapid-timer">8s</span></div>'
        + '<div class="rapid-streak">' + t('rapid.streak') + ': ' + state.streak + '</div>'
        + '<div class="quiz-question">' + q.q + '</div>'
        + '<div class="quiz-options">';
      q.options.forEach(function (o, idx) {
        html += '<button class="quiz-option rapid-opt" data-idx="' + idx + '">' + o + '</button>';
      });
      html += '</div>';
      head.body.innerHTML = html;

      var left = 8;
      var timerEl = head.body.querySelector('.rapid-timer');
      state.timer = setInterval(function () {
        left--;
        if (timerEl) timerEl.textContent = left + 's';
        if (left <= 3 && timerEl) timerEl.classList.add('urgent');
        if (left <= 0) { clearInterval(state.timer); submit(q, -1); }
      }, 1000);

      head.body.querySelectorAll('.rapid-opt').forEach(function (btn) {
        btn.addEventListener('click', function () {
          clearInterval(state.timer);
          submit(q, +btn.getAttribute('data-idx'));
        });
      });
    }

    function submit(q, chosen) {
      var correct = chosen === q.answer;
      var earned = 0;
      if (correct) {
        state.streak++;
        state.best = Math.max(state.best, state.streak);
        earned = 2 + Math.min(5, state.streak - 1);
        state.score += earned;
        window.ARENA.profile.registerCorrect();
        if (state.streak >= 3) window.ARENA.fx.goal();
        else window.ARENA.fx.correct();
      } else {
        state.streak = 0;
        window.ARENA.fx.wrong();
      }
      head.setScore(state.score);
      var html = '<div class="quiz-question">' + q.q + '</div>'
        + '<div class="quiz-options">';
      q.options.forEach(function (o, idx) {
        var cls = 'quiz-option';
        if (idx === q.answer) cls += ' correct';
        if (idx === chosen && !correct) cls += ' wrong';
        html += '<div class="' + cls + '">' + o + '</div>';
      });
      html += '</div>'
        + (correct ? '<p class="arena-muted">+' + earned + ' pts' + (state.streak >= 2 ? ' · 🔥 x' + state.streak : '') + '</p>' : '<p class="arena-muted">' + t('quiz.wrong') + '</p>')
        + '<button class="arena-btn" id="rapid-next">' + t('quiz.next') + '</button>';
      head.body.innerHTML = html;
      document.getElementById('rapid-next').addEventListener('click', function () {
        state.i++;
        draw();
      });
    }

    function finish() {
      clearInterval(state.timer);
      window.ARENA.profile.registerStreak(state.best);
      var res = window.ARENA.profile.addXp(20, 'rapid');
      window.ARENA.profile.checkBadges();
      window.ARENA.fx.win();
      var html = '<div class="game-end"><div class="end-trophy">⚡</div>'
        + '<h3>' + t('rapid.done') + '</h3>'
        + '<p class="game-result">' + state.score + ' ' + t('game.score').toLowerCase() + ' · ' + t('rapid.best') + ' ' + state.best + '</p>'
        + '<p class="arena-muted">+20 XP' + (res.levelUp ? ' · ' + t('game.levelUp') + ' ' + res.level : '') + '</p>'
        + '<div class="arena-row" style="justify-content:center">'
        + '<button class="arena-btn" data-again>' + t('game.playAgain') + '</button>'
        + '<button class="arena-btn arena-btn--ghost" data-back>' + t('game.exit') + '</button></div></div>';
      head.body.innerHTML = html;
      head.body.querySelector('[data-again]').addEventListener('click', function () { RF.render(el, opts); });
      head.body.querySelector('[data-back]').addEventListener('click', function () { window.ARENA.hub.show(); });
    }

    draw();
  }
})();
