/* Golevo — profile: XP, levels, badges, streaks, personal stats (localStorage). */
(function () {
  var P = window.ARENA.profile = window.ARENA.profile || {};
  var KEY = 'golevo.profile.v1';
  var t = function () { return window.ARENA.i18n.t.apply(null, arguments); };

  var def = {
    xp: 0,
    stats: { games: 0, correct: 0, best: 0, flag: 0, club: 0, penalty: 0, memory: 0, playerle: 0, daily: 0 },
    badges: {},
    daily: { date: '', done: false, correct: false },
    lastStreak: 0
  };

  function load() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!d) { d = JSON.parse(JSON.stringify(def)); }
    if (!d.stats) d.stats = JSON.parse(JSON.stringify(def.stats));
    if (!d.badges) d.badges = {};
    if (!d.daily) d.daily = { date: '', done: false };
    return d;
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }

  function todayStr() { return new Date().toISOString().slice(0, 10); }
  function yesterdayStr() { return new Date(Date.now() - 86400000).toISOString().slice(0, 10); }

  function levelFromXp(xp) { return Math.floor(xp / 100) + 1; }
  function xpForLevel(lv) { return (lv - 1) * 100; }

  function levelTitle(lv) {
    var titles = ['Rookie', 'Striker', 'Playmaker', 'Star Player', 'Captain', 'Superstar', 'Legend', 'Icon'];
    return titles[Math.min(lv - 1, titles.length - 1)] || 'Icon';
  }

  /* Award XP; returns { levelUp, level } when crossing a threshold. */
  function addXp(pts, game) {
    var d = load();
    var before = levelFromXp(d.xp);
    d.xp += pts;
    d.stats.games = (d.stats.games || 0) + 1;
    if (game) d.stats[game] = (d.stats[game] || 0) + 1;
    save(d);
    var after = levelFromXp(d.xp);
    return { levelUp: after > before, level: after, xp: d.xp, stats: d.stats };
  }

  function registerCorrect() {
    var d = load();
    d.stats.correct = (d.stats.correct || 0) + 1;
    save(d);
  }

  function registerStreak(n) {
    var d = load();
    if (n > (d.stats.best || 0)) { d.stats.best = n; save(d); }
  }

  var badgeDefs = [
    { id: 'first_win',  icon: '🎯', key: 'badge.firstWin',   test: function (d) { return (d.stats.games || 0) >= 1; } },
    { id: 'streak3',    icon: '🔥', key: 'badge.streak3',    test: function (d) { return (d.stats.best || 0) >= 3; } },
    { id: 'streak10',   icon: '⚡', key: 'badge.streak10',   test: function (d) { return (d.stats.best || 0) >= 10; } },
    { id: 'flag10',     icon: '🚩', key: 'badge.flag10',     test: function (d) { return (d.stats.flag || 0) >= 10; } },
    { id: 'club10',     icon: '🛡️', key: 'badge.club10',     test: function (d) { return (d.stats.club || 0) >= 10; } },
    { id: 'penalty5',   icon: '🥅', key: 'badge.penalty5',   test: function (d) { return (d.stats.penalty || 0) >= 5; } },
    { id: 'memory1',    icon: '🧠', key: 'badge.memory1',    test: function (d) { return (d.stats.memory || 0) >= 1; } },
    { id: 'playerle1',  icon: '⭐', key: 'badge.playerle1',   test: function (d) { return (d.stats.playerle || 0) >= 1; } },
    { id: 'daily7',     icon: '📅', key: 'badge.daily7',     test: function (d) { return (d.stats.daily || 0) >= 7; } },
    { id: 'level5',     icon: '🏆', key: 'badge.level5',     test: function (d) { return levelFromXp(d.xp) >= 5; } }
  ];

  function checkBadges() {
    var d = load();
    var newly = [];
    badgeDefs.forEach(function (b) {
      if (!d.badges[b.id] && b.test(d)) { d.badges[b.id] = Date.now(); newly.push(b); }
    });
    if (newly.length) save(d);
    return newly;
  }

  function dailyState() {
    var d = load();
    return { done: d.daily && d.daily.date === todayStr(), date: todayStr() };
  }

  function markDaily(correct) {
    var d = load();
    var streak = 0;
    if (d.daily && d.daily.date === todayStr()) { return { already: true, streak: d.daily.streak || 0 }; }
    if (d.daily && d.daily.date === yesterdayStr() && d.daily.correct) streak = (d.daily.streak || 0) + 1;
    else if (correct) streak = 1;
    d.daily = { date: todayStr(), done: true, correct: !!correct, streak: streak };
    if (correct) { d.stats.daily = (d.stats.daily || 0) + 1; }
    save(d);
    return { already: false, streak: streak };
  }

  P.levelTitle = levelTitle;
  P.load = load;
  P.addXp = addXp;
  P.registerCorrect = registerCorrect;
  P.registerStreak = registerStreak;
  P.checkBadges = checkBadges;
  P.dailyState = dailyState;
  P.markDaily = markDaily;
  P.badgeDefs = badgeDefs;

  function renderCard(el) {
    var d = load();
    var lv = levelFromXp(d.xp);
    var earned = checkBadges();
    var pct = Math.min(100, Math.round(100 * (d.xp - xpForLevel(lv)) / 100));
    var html = ''
      + '<div class="profile-card">'
      + '<div class="profile-avatar">⚽</div>'
      + '<div class="profile-meta">'
      + '<div class="profile-name">' + t('profile.title') + '</div>'
      + '<div class="profile-level"><span class="lv">' + t('profile.level') + ' ' + lv + '</span> · ' + levelTitle(lv) + '</div>'
      + '<div class="xp-track"><div class="xp-fill" style="width:' + pct + '%"></div></div>'
      + '<div class="xp-caption">' + d.xp + ' XP · ' + t('profile.next') + ' ' + xpForLevel(lv + 1) + '</div>'
      + '</div></div>'
      + '<div class="badges-row">'
      + badgeDefs.map(function (b) {
        var has = !!d.badges[b.id];
        return '<span class="badge-chip' + (has ? ' earned' : ' locked') + '" title="' + t(b.key) + '">' + b.icon + '</span>';
      }).join('')
      + '</div>'
      + '<div class="profile-stats">'
      + '<div class="pstat"><b>' + (d.stats.games || 0) + '</b><span>' + t('profile.games') + '</span></div>'
      + '<div class="pstat"><b>' + (d.stats.correct || 0) + '</b><span>' + t('profile.correct') + '</span></div>'
      + '<div class="pstat"><b>' + (d.stats.best || 0) + '</b><span>' + t('profile.best') + '</span></div>'
      + '<div class="pstat"><b>' + (d.stats.daily || 0) + '</b><span>' + t('profile.daily') + '</span></div>'
      + '</div>';
    if (el) el.innerHTML = html;
    if (earned.length) {
      var names = earned.map(function (b) { return b.icon + ' ' + t(b.key); }).join(', ');
      setTimeout(function () {
        window.ARENA.fx && window.ARENA.fx.win();
        window.ARENA.fx && window.ARENA.fx.confetti(90);
      }, 150);
    }
    return html;
  }

  P.renderCard = renderCard;
})();
