/* Golevo — Games Hub: profile card + grid of mini-game cards. */
(function () {
  var H = window.ARENA.hub = window.ARENA.hub || {};
  var t = function () { return window.ARENA.i18n.t.apply(null, arguments); };
  var elView = null;

  H.attach = function (el) { elView = el; };

  var GAMES = [
    { id: 'daily', icon: '📅', titleKey: 'daily.title', descKey: 'games.dailyDesc', xp: '+25', go: function (el) { window.ARENA.daily.render(el); } },
    { id: 'predictions', icon: '⚽', titleKey: 'predictions.title', descKey: 'games.predictionsDesc', xp: '+3', go: function (el) { window.ARENA.nav.show('predictions'); } },
    { id: 'trivia', icon: '🧠', titleKey: 'quiz.title', descKey: 'games.triviaDesc', xp: '+10', go: function (el) { window.ARENA.nav.show('trivia'); } },
    { id: 'flags', icon: '🚩', titleKey: 'flags.title', descKey: 'games.flagsDesc', xp: '+10', go: function (el) { window.ARENA.flags.render(el); } },
    { id: 'clubGame', icon: '🛡️', titleKey: 'clubs.title', descKey: 'games.clubsDesc', xp: '+10', go: function (el) { window.ARENA.clubGame.render(el); } },
    { id: 'playerle', icon: '⭐', titleKey: 'players.title', descKey: 'games.playersDesc', xp: '+40', go: function (el) { window.ARENA.playerle.render(el); } },
    { id: 'penalty', icon: '🥅', titleKey: 'penalties.title', descKey: 'games.penaltiesDesc', xp: '+8', go: function (el) { window.ARENA.penalty.render(el); } },
    { id: 'memory', icon: '🧩', titleKey: 'memory.title', descKey: 'games.memoryDesc', xp: '+30', go: function (el) { window.ARENA.memory.render(el); } }
  ];

  H.show = function () {
    if (!elView) return;
    window.ARENA.nav.setActive('play');
    var html = '<div class="hub-profile">' + window.ARENA.profile.renderCard() + '</div>'
      + '<h3 class="hub-title">' + t('games.title') + '</h3>'
      + '<p class="arena-muted hub-hint">' + t('games.hint') + '</p>'
      + '<div class="hub-grid">';
    GAMES.forEach(function (g, i) {
      html += '<button class="game-card" data-game="' + g.id + '">'
        + '<span class="game-card-icon">' + g.icon + '</span>'
        + '<span class="game-card-body"><b>' + t(g.titleKey) + '</b><em>' + t(g.descKey) + '</em></span>'
        + '<span class="game-card-xp">' + g.xp + ' XP</span>'
        + '</button>';
    });
    html += '</div>';
    elView.innerHTML = html;
    elView.querySelectorAll('.game-card').forEach(function (card) {
      card.addEventListener('click', function () {
        var id = card.getAttribute('data-game');
        var g = GAMES.filter(function (x) { return x.id === id; })[0];
        if (g) { window.ARENA.fx.click(); g.go(elView); }
      });
    });
  };
})();
