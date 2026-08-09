/* Golevo — "Guess the Flag": 8 rounds, flag image → pick country. */
(function () {
  var FL = window.ARENA.flags = window.ARENA.flags || {};
  var G = window.ARENA.games;
  var t = function () { return window.ARENA.i18n.t.apply(null, arguments); };
  var ROUNDS = 8, SECONDS = 10;

  FL.render = function (el) {
    var C = window.ARENA.countries;
    var head = G.header('flags.title');
    var body = head.body;
    el.innerHTML = '';
    el.appendChild(head.el);

    var score = 0, idx = 0, correctCount = 0;
    var stopTimer = null;

    function round() {
      body.innerHTML = '';
      if (idx >= ROUNDS) return finish();

      var pick = C.random(4); // 1 correct + 3 distractor countries
      var cc = pick[0].cc;
      var names = pick.map(function (c) { return C.name(c.cc); });
      var correctLabel = names[0];

      var html = '<div class="quiz-progress"><span>' + t('quiz.question') + ' ' + (idx + 1) + '/' + ROUNDS + '</span>'
        + '<div class="quiz-bar"><i style="width:' + (100 * (idx + 1) / ROUNDS) + '%"></i></div>'
        + '<span class="room-timer">' + SECONDS + '</span></div>'
        + '<div class="flag-stage"><img class="flag-img" src="' + C.flagUrl(cc) + '" alt="flag" loading="lazy"/></div>';
      body.innerHTML = html;
      var timerEl = body.querySelector('.room-timer');
      stopTimer = G.countdown(SECONDS, timerEl, function () { timeout(); });

      var grid = G.optionGrid(names, function (btn, i) {
        var chose = names[i];
        stopTimer();
        if (chose === correctLabel) { ok(btn); } else { bad(btn, correctLabel); }
      });
      body.appendChild(grid);
      grid.querySelectorAll('button').forEach(function (b, i) {
        b.innerHTML = '<span class="flag-option-name">' + names[i] + '</span>';
      });
    }

    function ok(btn) {
      score += 10;
      correctCount++;
      G.feedback(btn, true);
      window.ARENA.fx.correct();
      head.setScore(score);
      next();
    }
    function bad(btn, correctLabel) {
      window.ARENA.fx.wrong();
      G.feedback(btn, false);
      var c = body.querySelector('.opt-btn'); // no-op keep
      var correctBtns = body.querySelectorAll('.opt-btn');
      correctBtns.forEach(function (b) { if (b.textContent.trim() === correctLabel) b.classList.add('is-correct'); });
      next();
    }
    function timeout() {
      window.ARENA.fx.wrong();
      next();
    }
    function next() { setTimeout(function () { idx++; round(); }, 900); }

    function finish() {
      var xp = correctCount * 10;
      G.award('flag', xp, correctCount, correctCount);
      window.ARENA.profile.renderCard && window.ARENA.profile.renderCard();
      var best = correctCount === ROUNDS;
      var html = '<div class="game-end">'
        + '<div class="end-trophy">' + (best ? '🏆' : '⚽') + '</div>'
        + '<h3>' + t('game.done') + '</h3>'
        + '<p class="game-result">' + correctCount + '/' + ROUNDS + ' · +' + xp + ' XP</p>'
        + '<div class="arena-row" style="justify-content:center">'
        + '<button class="arena-btn" data-replay>' + t('game.playAgain') + '</button>'
        + '<button class="arena-btn arena-btn--ghost" data-back>' + t('game.exit') + '</button>'
        + '</div></div>';
      body.innerHTML = html;
      body.querySelector('[data-replay]').addEventListener('click', function () { FL.render(el); });
      body.querySelector('[data-back]').addEventListener('click', function () { window.ARENA.hub.show(); });
      if (best) { window.ARENA.fx.win(); window.ARENA.fx.confetti(140); }
    }

    round();
  };
})();
