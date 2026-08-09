/* Golevo — "Penalty Shootout": stop the moving marker inside the goal zone. 5 kicks. */
(function () {
  var PEN = window.ARENA.penalty = window.ARENA.penalty || {};
  var G = window.ARENA.games;
  var t = function () { return window.ARENA.i18n.t.apply(null, arguments); };
  var KICKS = 5, ZONE_W = 0.3;

  PEN.render = function (el) {
    var head = G.header('penalties.title');
    var body = head.body;
    el.innerHTML = '';
    el.appendChild(head.el);

    var kick = 0, goals = 0, running = false;
    var zoneCenter = 0.5, marker = 0.5, dir = 1, speed = 0.045;
    var moveTimer = null;

    function draw() {
      body.innerHTML = ''
        + '<div class="quiz-progress"><span>' + t('penalties.kick') + ' ' + (kick + 1) + '/' + KICKS + '</span>'
        + '<div class="quiz-bar"><i style="width:' + (100 * (kick + 1) / KICKS) + '%"></i></div></div>'
        + '<div class="pen-box">'
        + '<div class="pen-goal"><div class="pen-keeper"></div><div class="pen-ball"></div></div>'
        + '<div class="pen-zone"></div>'
        + '<div class="pen-track"><div class="pen-marker"></div></div>'
        + '<button class="arena-btn pen-shoot" type="button">' + t('penalties.shoot') + '</button>'
        + '<p class="arena-muted pen-hint">' + t('penalties.hint') + '</p>'
        + '</div>';
      body.querySelector('.pen-shoot').addEventListener('click', shoot);
    }

    function markerEl() { return body.querySelector('.pen-marker'); }
    function zoneEl() { return body.querySelector('.pen-zone'); }

    function startMove() {
      running = true;
      var timer = setInterval(function () {
        marker += dir * speed;
        if (marker > 0.93) { marker = 0.93; dir = -1; }
        if (marker < 0.07) { marker = 0.07; dir = 1; }
        markerEl().style.left = (marker * 100) + '%';
      }, 24);
      return timer;
    }

    function shoot() {
      if (!running) return;
      running = false;
      clearInterval(moveTimer);
      var inZone = Math.abs(marker - zoneCenter) <= ZONE_W / 2;
      markerEl().style.left = (marker * 100) + '%';
      markerEl().classList.add('fired');
      var keeper = body.querySelector('.pen-keeper');
      keeper.classList.add('dive-' + (Math.random() < 0.5 ? 'l' : 'r'));
      if (inZone) {
        goals++;
        window.ARENA.fx.goal();
        markerEl().classList.add('goal');
        body.querySelector('.pen-ball').classList.add('score');
      } else {
        window.ARENA.fx.wrong();
        markerEl().classList.add('saved');
        keeper.classList.add('save');
      }
      setTimeout(function () {
        kick++;
        if (kick >= KICKS) finish();
        else { marker = 0.5; dir = Math.random() < 0.5 ? 1 : -1; draw(); moveTimer = startMove(); }
      }, 1200);
    }

    function finish() {
      clearInterval(moveTimer);
      var xp = goals * 8;
      G.award('penalty', xp, goals, goals);
      var perfect = goals === KICKS;
      var html = '<div class="game-end">'
        + '<div class="end-trophy">' + (perfect ? '🏆' : goals >= 3 ? '⚽' : '🥅') + '</div>'
        + '<h3>' + t('game.done') + '</h3>'
        + '<p class="game-result">' + goals + '/' + KICKS + ' ' + t('game.goals') + ' · +' + xp + ' XP</p>'
        + '<div class="arena-row" style="justify-content:center">'
        + '<button class="arena-btn" data-replay>' + t('game.playAgain') + '</button>'
        + '<button class="arena-btn arena-btn--ghost" data-back>' + t('game.exit') + '</button>'
        + '</div></div>';
      body.innerHTML = html;
      body.querySelector('[data-replay]').addEventListener('click', function () { PEN.render(el); });
      body.querySelector('[data-back]').addEventListener('click', function () { window.ARENA.hub.show(); });
      if (perfect) { window.ARENA.fx.win(); window.ARENA.fx.confetti(150); }
    }

    draw();
    moveTimer = startMove();
  };
})();
