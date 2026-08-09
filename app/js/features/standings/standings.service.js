/* Golevo — standings service: league catalogue + table helpers. */
(function () {
  var S = window.ARENA.standingsService = {};

  S.leagues = [
    { id: 'PL', name: 'Premier League' },
    { id: 'PD', name: 'La Liga' },
    { id: 'BL1', name: 'Bundesliga' },
    { id: 'SA', name: 'Serie A' },
    { id: 'FL1', name: 'Ligue 1' }
  ];

  S.leaguesIn = function (snap) {
    var rows = (snap && snap.standings) || [];
    var out = [];
    rows.forEach(function (r) { if (out.indexOf(r.league) < 0) out.push(r.league); });
    return out;
  };

  S.rowsFor = function (snap, leagueId) {
    return ((snap && snap.standings) || [])
      .filter(function (r) { return r.league === leagueId; })
      .sort(function (a, b) { return (a.pos || 0) - (b.pos || 0); });
  };
})();
