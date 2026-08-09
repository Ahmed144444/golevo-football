/* Golevo — trivia engine: timed questions, scoring, explanations, shareable results. */
(function () {
  var t = function () { return window.ARENA.i18n.t.apply(null, arguments); };

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function pickQuestionBank(snapshot, category, limit) {
    var bank = (snapshot.questionBank || []).filter(function (q) {
      return !category || q.category === category;
    });
    return shuffle(bank).slice(0, limit || 10);
  }

  function render(el, questions, opts) {
    opts = opts || {};
    var state = {
      q: questions.slice(),
      i: 0,
      score: 0,
      time: opts.secondsPerQuestion || 15,
      timer: null,
      results: []
    };

    function clearTimer() {
      if (state.timer) { clearInterval(state.timer); state.timer = null; }
    }

    function drawQuestion() {
      var q = state.q[state.i];
      var html = '<div class="arena-panel">'
        + '<div class="quiz-progress">'
        + '<span>' + t('quiz.question') + ' ' + (state.i + 1) + '/' + state.q.length + '</span>'
        + '<div class="quiz-bar"><i style="width:' + (100 * (state.i + 1) / state.q.length) + '%"></i></div>'
        + '<span class="room-timer">' + state.time + 's</span>'
        + '</div>'
        + '<div class="quiz-question">' + q.q + '</div>'
        + '<div class="quiz-options">';
      q.options.forEach(function (o, idx) {
        html += '<button class="quiz-option" data-idx="' + idx + '">' + o + '</button>';
      });
      html += '</div></div>';
      el.innerHTML = html;

      var timeLeft = state.time;
      var timerEl = el.querySelector('.room-timer');
      state.timer = setInterval(function () {
        timeLeft--;
        if (timerEl) timerEl.textContent = timeLeft + 's';
        if (timeLeft <= 3 && timerEl) timerEl.classList.add('urgent');
        if (timeLeft <= 0) { clearTimer(); submit(q, -1); }
      }, 1000);

      el.querySelectorAll('.quiz-option').forEach(function (btn) {
        btn.addEventListener('click', function () {
          clearTimer();
          submit(q, +btn.getAttribute('data-idx'));
        });
      });
    }

    function submit(q, chosen) {
      var correct = chosen === q.answer;
      if (correct) state.score++;
      state.results.push({ q: q, chosen: chosen, correct: correct });
      var html = '<div class="arena-panel">'
        + '<div class="quiz-question">' + q.q + '</div>'
        + '<div class="quiz-options">';
      q.options.forEach(function (o, idx) {
        var cls = 'quiz-option';
        if (idx === q.answer) cls += ' correct';
        if (idx === chosen && !correct) cls += ' wrong';
        html += '<div class="' + cls + '">' + o + '</div>';
      });
      html += '</div>'
        + '<div class="quiz-explain">' + (correct ? t('quiz.correct') : t('quiz.wrong')) + (q.why ? ' — ' + q.why : '') + '</div>'
        + '<button class="arena-btn" id="quiz-next">' + t('quiz.next') + '</button></div>';
      el.innerHTML = html;
      var next = document.getElementById('quiz-next');
      if (next) next.addEventListener('click', function () { advance(); });
    }

    function advance() {
      state.i++;
      if (state.i >= state.q.length) { finish(); } else { drawQuestion(); }
    }

    function finish() {
      clearTimer();
      var pct = Math.round(100 * state.score / state.q.length);
      var html = '<div class="arena-panel" style="text-align:center">'
        + '<h3>' + t('quiz.done') + '</h3>'
        + '<p style="font-size:44px;font-weight:800;color:var(--brand-2)">' + state.score + '/' + state.q.length + '</p>'
        + '<p class="arena-muted">' + t('quiz.result', { pct: pct }) + '</p>'
        + '<div class="arena-share" style="justify-content:center">'
        + '<button class="arena-btn" id="quiz-share-wa">' + t('share.whatsapp') + '</button>'
        + '<button class="arena-btn arena-btn--ghost" id="quiz-share-tw">' + t('share.twitter') + '</button>'
        + '</div></div>';
      el.innerHTML = html;
      var msg = t('quiz.shareText', { score: state.score, total: state.q.length, pct: pct });
      document.getElementById('quiz-share-wa').addEventListener('click', function () {
        window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank');
      });
      document.getElementById('quiz-share-tw').addEventListener('click', function () {
        window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent(msg), '_blank');
      });
      if (opts.onFinish) opts.onFinish(state.score, state.q.length, state.results);
    }

    drawQuestion();
  }

  window.ARENA.trivia = { render: render, pickQuestionBank: pickQuestionBank };
})();

