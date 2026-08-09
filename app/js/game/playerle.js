/* Golevo — "Playerle": guess the daily mystery player using progressive clues. */
(function () {
  var PL = window.ARENA.playerle = window.ARENA.playerle || {};
  var G = window.ARENA.games;
  var t = function () { return window.ARENA.i18n.t.apply(null, arguments); };
  var MAX = 6;

  PL.render = function (el) {
    var players = window.ARENA.players;
    var clubs = window.ARENA.clubs;
    var countries = window.ARENA.countries;
    var target = players.daily();

    var options = [target];
    var pool = players.all.slice();
    var ti = pool.indexOf(target);
    if (ti >= 0) pool.splice(ti, 1);
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp; }
    options = options.concat(pool.slice(0, 7));
    // shuffle options
    for (var k = options.length - 1; k > 0; k--) { var m = Math.floor(Math.random() * (k + 1)); var x = options[k]; options[k] = options[m]; options[m] = x; }

    var head = G.header('players.title', { showScore: false });
    var body = head.body;
    el.innerHTML = '';
    el.appendChild(head.el);

    var attempts = 0;

    function clueLines(n) {
      var clues = [];
      if (n >= 1) clues.push('<div class="clue"><span class="clue-tag">' + t('players.pos') + '</span> ' + players.position(target.pos) + '</div>');
      if (n >= 2) clues.push('<div class="clue"><span class="clue-tag">' + t('players.country') + '</span> <img class="clue-flag" src="' + countries.flagUrl(target.cc) + '" alt=""/> ' + countries.name(target.cc) + '</div>');
      if (n >= 3) {
        var club = target.club ? clubs.byId(target.club) : null;
        clues.push('<div class="clue"><span class="clue-tag">' + t('players.club') + '</span> ' + (club ? clubs.badgeSvg(club, 22) + ' ' + club.name : t('players.freeAgent')) + '</div>');
      }
      if (n >= 4) clues.push('<div class="clue"><span class="clue-tag">' + t('players.num') + '</span> <b class="clue-num">' + target.num + '</b></div>');
      if (n >= 5) clues.push('<div class="clue"><span class="clue-tag">' + t('players.firstLetter') + '</span> <b>' + target.name[0].toUpperCase() + '</b></div>');
      return clues;
    }

    function draw() {
      var shown = Math.min(attempts + 1, 5);
      var html = '<div class="quiz-progress"><span>' + t('players.attempts') + ' ' + Math.min(attempts, MAX) + '/' + MAX + '</span>'
        + '<div class="quiz-bar"><i style="width:' + (100 * shown / 5) + '%"></i></div></div>'
        + '<div class="clue-card">' + clueLines(shown).join('') + '</div>';
      body.innerHTML = html;

      var grid = G.optionGrid([], null);
      options.forEach(function (p) {
        var b = document.createElement('button');
        b.className = 'opt-btn player-opt';
        var club = p.club ? clubs.byId(p.club) : null;
        b.innerHTML = '<span class="player-avatar">' + (club ? clubs.badgeSvg(club, 30) : '⚽') + '</span><span>' + p.name + '</span>';
        b.addEventListener('click', function () {
          if (b.disabled) return;
          if (p.id === target.id) { win(b); } else { lose(b); }
        });
        grid.appendChild(b);
      });
      body.appendChild(grid);
    }

    function win(btn) {
      btn.classList.add('is-correct');
      btn.disabled = true;
      window.ARENA.fx.correct();
      window.ARENA.profile.registerCorrect();
      window.ARENA.profile.addXp(40, 'playerle');
      window.ARENA.fx.win(); window.ARENA.fx.confetti(120);
      end(true);
    }
    function lose(btn) {
      attempts++;
      btn.classList.add('is-wrong');
      btn.disabled = true;
      window.ARENA.fx.wrong();
      if (attempts >= MAX) { end(false); return; }
      setTimeout(draw, 700);
    }
    function end(won) {
      var html = '<div class="game-end">'
        + '<div class="end-trophy">' + (won ? '⭐' : '🙈') + '</div>'
        + '<h3>' + t(won ? 'game.done' : 'game.lost') + '</h3>'
        + '<p class="game-result"><b>' + target.name + '</b></p>'
        + '<p class="arena-muted">' + t('game.player') + ': ' + target.name + ' · ' + (clubs.byId(target.club) ? clubs.byId(target.club).name : t('players.freeAgent')) + '</p>'
        + '<div class="arena-row" style="justify-content:center">'
        + '<button class="arena-btn" data-back>' + t('game.exit') + '</button>'
        + '</div></div>';
      body.innerHTML = html;
      body.querySelector('[data-back]').addEventListener('click', function () { window.ARENA.hub.show(); });
    }

    draw();
  };
})();
