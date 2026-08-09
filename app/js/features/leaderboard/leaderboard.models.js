/* Golevo — leaderboard models: period + football-season keys.
   A "season" runs 1 July → 30 June, labelled like "2025/26". */
(function () {
  var M = window.ARENA.boardModels = {};

  M.seasonOf = function (d) {
    d = d || new Date();
    var y = d.getFullYear();
    var startYear = d.getMonth() >= 6 ? y : y - 1;
    return startYear + '/' + String((startYear + 1) % 100).padStart(2, '0');
  };

  M.periodKey = function (period, now) {
    var d = now || new Date();
    if (period === 'season') return M.seasonOf(d);
    if (period === 'weekly' || period === 'week') {
      var start = new Date(d);
      start.setDate(d.getDate() - ((d.getDay() + 6) % 7));
      return start.toISOString().slice(0, 10);
    }
    return d.toISOString().slice(0, 10);
  };

  /* Canonical period ids used across the UI + DB. */
  M.PERIODS = [
    { id: 'today', key: 'daily', label: 'board.today' },
    { id: 'week', key: 'weekly', label: 'board.week' },
    { id: 'season', key: 'season', label: 'board.season' }
  ];
})();
