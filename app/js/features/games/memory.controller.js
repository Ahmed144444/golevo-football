/* Golevo — "Memory Match": find the flag pairs. 6 pairs, count moves. */
(function () {
  var MEM = window.ARENA.memory = window.ARENA.memory || {};
  var G = window.ARENA.games;
  var t = function () { return window.ARENA.i18n.t.apply(null, arguments); };
  var PAIRS = 6;

  MEM.render = function (el) {
    var C = window.ARENA.countries;
    var head = G.header('memory.title');
    var body = head.body;
    el.innerHTML = '';
    el.appendChild(head.el);

    var pool = C.random(PAIRS);
    var cards = [];
    pool.forEach(function (c) {
      cards.push(c.cc); cards.push(c.cc);
    });
    for (var i = cards.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = cards[i]; cards[i] = cards[j]; cards[j] = tmp; }

    var first = null, lock = false, matched = 0, moves = 0;

    body.innerHTML = ''
      + '<div class="quiz-progress"><span>' + t('memory.pairs') + ' 0/' + PAIRS + '</span>'
      + '<div class="quiz-bar"><i id="mem-bar" style="width:0%"></i></div>'
      + '<span id="mem-moves">0 ' + t('game.moves') + '</span></div>'
      + '<div class="mem-grid"></div>';

    var grid = body.querySelector('.mem-grid');
    var bar = body.querySelector('#mem-bar');
    var movesEl = body.querySelector('#mem-moves');
    var pairsEl = body.querySelector('.quiz-progress span');

    cards.forEach(function (cc, idx) {
      var card = document.createElement('button');
      card.className = 'mem-card';
      card.dataset.cc = cc;
      card.dataset.idx = idx;
      card.innerHTML = '<span class="mem-back">?</span><img class="mem-face" src="' + C.flagUrl(cc) + '" alt=""/>';
      card.addEventListener('click', function () {
        if (lock || card.classList.contains('open') || card.classList.contains('done')) return;
        openCard(card);
      });
      grid.appendChild(card);
    });

    function openCard(card) {
      card.classList.add('open');
      if (!first) { first = card; return; }
      moves++;
      movesEl.textContent = moves + ' ' + t('game.moves');
      lock = true;
      var a = first, b = card;
      first = null;
      if (a.dataset.cc === b.dataset.cc) {
        setTimeout(function () {
          a.classList.add('done'); b.classList.add('done');
          matched++;
          pairsEl.textContent = t('memory.pairs') + ' ' + matched + '/' + PAIRS;
          bar.style.width = (100 * matched / PAIRS) + '%';
          window.ARENA.fx.correct();
          lock = false;
          if (matched === PAIRS) finish();
        }, 350);
      } else {
        window.ARENA.fx.wrong();
        setTimeout(function () { a.classList.remove('open'); b.classList.remove('open'); lock = false; }, 800);
      }
    }

    function finish() {
      var xp = 30 + Math.max(0, 10 - moves) * 2;
      G.award('memory', xp, true, 1);
      window.ARENA.fx.win(); window.ARENA.fx.confetti(130);
      var html = '<div class="game-end">'
        + '<div class="end-trophy">🧠</div>'
        + '<h3>' + t('game.done') + '</h3>'
        + '<p class="game-result">' + t('memory.pairs') + ' ' + matched + '/' + PAIRS + ' · ' + moves + ' ' + t('game.moves') + ' · +' + xp + ' XP</p>'
        + '<div class="arena-row" style="justify-content:center">'
        + '<button class="arena-btn" data-replay>' + t('game.playAgain') + '</button>'
        + '<button class="arena-btn arena-btn--ghost" data-back>' + t('game.exit') + '</button>'
        + '</div></div>';
      body.innerHTML = html;
      body.querySelector('[data-replay]').addEventListener('click', function () { MEM.render(el); });
      body.querySelector('[data-back]').addEventListener('click', function () { window.ARENA.hub.show(); });
    }
  };
})();
