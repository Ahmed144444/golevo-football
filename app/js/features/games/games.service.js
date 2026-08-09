/* Golevo — shared helpers for the mini-games. */
(function () {
  var G = window.ARENA.games = window.ARENA.games || {};
  var t = function () { return window.ARENA.i18n.t.apply(null, arguments); };

  /* Round header with back-to-hub + score. Returns { el, setScore } */
  G.header = function (titleKey, opts) {
    opts = opts || {};
    var wrap = document.createElement('div');
    wrap.className = 'game-shell';
    var html = '<div class="game-top">'
      + '<button class="arena-btn arena-btn--ghost game-back" type="button">← ' + t('game.back') + '</button>'
      + '<span class="game-title">' + t(titleKey) + '</span>'
      + (opts.showScore !== false ? '<span class="game-score">' + t('game.score') + ': <b>0</b></span>' : '')
      + '</div>'
      + '<div class="game-body"></div>';
    wrap.innerHTML = html;
    var body = wrap.querySelector('.game-body');
    var scoreEl = wrap.querySelector('.game-score b');
    wrap.querySelector('.game-back').addEventListener('click', function () {
      if (opts.onBack) opts.onBack();
      else { window.ARENA.hub.show(); }
    });
    function setScore(n) {
      if (scoreEl) scoreEl.textContent = String(n);
    }
    return { el: wrap, body: body, setScore: setScore };
  };

  /* Small toast for XP/badges at the top of the view. */
  G.toast = function (msg, type) {
    var old = document.querySelector('.game-toast');
    if (old) old.remove();
    var div = document.createElement('div');
    div.className = 'game-toast' + (type ? ' ' + type : '');
    div.innerHTML = msg;
    document.body.appendChild(div);
    setTimeout(function () { div.classList.add('out'); }, 2600);
    setTimeout(function () { div.remove(); }, 3100);
  };

  /* Countdown timer; calls onEnd() at 0. Returns a stop() fn. */
  G.countdown = function (seconds, el, onEnd) {
    var left = seconds;
    el.textContent = left;
    el.classList.remove('urgent');
    var int = setInterval(function () {
      left--;
      el.textContent = Math.max(0, left);
      if (left <= 3) el.classList.add('urgent');
      if (left <= 0) {
        clearInterval(int);
        if (onEnd) onEnd();
      }
    }, 1000);
    return function () { clearInterval(int); };
  };

  /* Mark an option button as correct/wrong with a brief flash. */
  G.feedback = function (btn, isCorrect) {
    btn.classList.add(isCorrect ? 'is-correct' : 'is-wrong');
    btn.disabled = true;
  };

  G.award = function (game, xp, correct, streak) {
    var res = window.ARENA.profile.addXp(xp, game);
    if (correct) window.ARENA.profile.registerCorrect();
    if (streak) window.ARENA.profile.registerStreak(streak);
    var earned = window.ARENA.profile.checkBadges();
    var msg = '+<b>' + xp + '</b> XP';
    if (earned.length) {
      msg += ' · ' + t('game.badgeEarned') + ': ' + earned.map(function (b) { return b.icon + ' ' + t(b.key); }).join(', ');
    }
    if (res.levelUp) msg += ' · ' + t('game.levelUp') + ' ' + res.level + '!';
    G.toast(msg, 'xp');
    if (res.levelUp) { window.ARENA.fx.win(); window.ARENA.fx.confetti(120); }
    /* Push the earned XP to the global boards (season + today). Offline-safe. */
    try {
      var pts = res.gained || xp;
      window.ARENA.auth.signIn().then(function (u) {
        window.ARENA.leaderboard.submitScore(u.uid, u.name, pts, 'season');
        window.ARENA.leaderboard.submitScore(u.uid, u.name, pts, 'daily');
      }).catch(function () {});
    } catch (e) {}
    return res;
  };

  /* Team badge from the club dataset, or a generated initials badge for any name. */
  G.teamBadge = function (teamName, size) {
    var clubs = window.ARENA.clubs || { all: [] };
    var hit = null;
    clubs.all.forEach(function (c) {
      if (!hit && (c.name === teamName || c.name.indexOf(teamName) === 0 || teamName.indexOf(c.name) === 0)) hit = c;
    });
    if (hit) return window.ARENA.clubs.badgeSvg(hit, size);
    var letters = (teamName || '?').replace(/[^A-Za-zÀ-ÿ ]/g, '').split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase() || '?';
    return '<svg viewBox="0 0 64 64" width="' + (size || 44) + '" height="' + (size || 44) + '" aria-hidden="true">'
      + '<circle cx="32" cy="32" r="30" fill="#1e293b"/>'
      + '<circle cx="32" cy="32" r="27" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="2"/>'
      + '<text x="32" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="system-ui">' + letters + '</text></svg>';
  };

  /* Build option buttons with disabled state once locked. */
  G.optionGrid = function (labels, onClick) {
    var grid = document.createElement('div');
    grid.className = 'opt-grid';
    labels.forEach(function (lab, i) {
      var b = document.createElement('button');
      b.className = 'opt-btn';
      b.innerHTML = lab;
      b.addEventListener('click', function () { if (!b.disabled) onClick(b, i); });
      grid.appendChild(b);
    });
    return grid;
  };
})();
