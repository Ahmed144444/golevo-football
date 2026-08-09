/* Golevo — profile service: XP, levels, badges, streaks, personal stats (offline-first). */
(function () {
  var S = window.ARENA.profileService = {};
  var KEY = 'golevo.profile.v1';

  var def = {
    xp: 0,
    stats: { games: 0, correct: 0, best: 0, flag: 0, club: 0, penalty: 0, memory: 0, playerle: 0, daily: 0, rapid: 0, clash: 0 },
    badges: {},
    daily: { date: '', done: false, correct: false },
    lastStreak: 0
  };

  S.load = function () {
    var d = null;
    try { d = JSON.parse(window.localStorage.getItem(KEY)); } catch (e) {}
    if (!d) d = JSON.parse(JSON.stringify(def));
    if (!d.stats) d.stats = JSON.parse(JSON.stringify(def.stats));
    if (!d.badges) d.badges = {};
    if (!d.daily) d.daily = { date: '', done: false };
    return d;
  };

  S.save = function (d) {
    try { window.localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  };

  S.todayStr = function () { return new Date().toISOString().slice(0, 10); };
  S.yesterdayStr = function () { return new Date(Date.now() - 86400000).toISOString().slice(0, 10); };

  S.levelFromXp = function (xp) { return Math.floor(xp / 100) + 1; };
  S.xpForLevel = function (lv) { return (lv - 1) * 100; };

  S.levelTitle = function (lv) {
    var titles = ['Rookie', 'Striker', 'Playmaker', 'Star Player', 'Captain', 'Superstar', 'Legend', 'Icon'];
    return titles[Math.min(lv - 1, titles.length - 1)] || 'Icon';
  };

  S.addXp = function (pts, game) {
    var d = S.load();
    var before = S.levelFromXp(d.xp);
    d.xp += pts;
    d.stats.games = (d.stats.games || 0) + 1;
    if (game) d.stats[game] = (d.stats[game] || 0) + 1;
    S.save(d);
    var after = S.levelFromXp(d.xp);
    return { levelUp: after > before, level: after, xp: d.xp, gained: pts, stats: d.stats };
  };

  S.registerCorrect = function () {
    var d = S.load();
    d.stats.correct = (d.stats.correct || 0) + 1;
    S.save(d);
  };

  S.registerStreak = function (n) {
    var d = S.load();
    if (n > (d.stats.best || 0)) { d.stats.best = n; S.save(d); }
  };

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
    { id: 'level5',     icon: '🏆', key: 'badge.level5',     test: function (d) { return S.levelFromXp(d.xp) >= 5; } },
    { id: 'rapid10',    icon: '⚡', key: 'badge.rapid10',    test: function (d) { return (d.stats.rapid || 0) >= 10; } },
    { id: 'clash10',    icon: '🥊', key: 'badge.clash10',    test: function (d) { return (d.stats.clash || 0) >= 10; } }
  ];

  S.badgeDefs = badgeDefs;

  S.checkBadges = function () {
    var d = S.load();
    var newly = [];
    badgeDefs.forEach(function (b) {
      if (!d.badges[b.id] && b.test(d)) { d.badges[b.id] = Date.now(); newly.push(b); }
    });
    if (newly.length) S.save(d);
    return newly;
  };

  S.dailyState = function () {
    var d = S.load();
    return { done: d.daily && d.daily.date === S.todayStr(), date: S.todayStr() };
  };

  S.markDaily = function (correct) {
    var d = S.load();
    var streak = 0;
    if (d.daily && d.daily.date === S.todayStr()) return { already: true, streak: d.daily.streak || 0 };
    if (d.daily && d.daily.date === S.yesterdayStr() && d.daily.correct) streak = (d.daily.streak || 0) + 1;
    else if (correct) streak = 1;
    d.daily = { date: S.todayStr(), done: true, correct: !!correct, streak: streak };
    if (correct) d.stats.daily = (d.stats.daily || 0) + 1;
    S.save(d);
    return { already: false, streak: streak };
  };
})();
