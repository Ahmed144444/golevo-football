/* Golevo — predictions service: pick persistence, scoring, and a deterministic AI model.
   The AI weighs league standings (points-per-game) + home advantage through a Poisson
   goal model → 1X2 pick with a confidence percentage. */
(function () {
  var S = window.ARENA.predictionsService = {};
  var PICKS_KEY = 'arena.picks.v1';

  S.loadPicks = function () {
    try { return JSON.parse(window.localStorage.getItem(PICKS_KEY) || '{}'); }
    catch (e) { return {}; }
  };
  S.savePicks = function (p) { window.localStorage.setItem(PICKS_KEY, JSON.stringify(p)); };

  S.leagueName = function (id) {
    var l = (window.ARENA.config.leagues || []).filter(function (x) { return x.id === id; })[0];
    return l ? l.name : id;
  };

  S.fmtDate = function (iso, locale) {
    try { return new Date(iso).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' }); }
    catch (e) { return iso; }
  };

  S.score = function (picks, fixtures) {
    var points = 0;
    Object.keys(picks).forEach(function (id) {
      var m = fixtures.filter(function (f) { return String(f.id) === String(id); })[0];
      if (m && m.result) {
        var parts = m.result.split(':');
        if (parts.length === 2) {
          var h = +parts[0], a = +parts[1];
          var actual = h > a ? '1' : (h < a ? '2' : 'X');
          if (picks[id] === actual) points += 3;
        }
      }
    });
    return points;
  };

  /* Per-league average points-per-game, from the snapshot standings. */
  function leagueAvgPPG(snap) {
    var rows = (snap && snap.standings) || [];
    if (!rows.length) return 1.35;
    var total = 0, count = 0;
    rows.forEach(function (r) { if (r.points != null && r.played) { total += r.points / r.played; count++; } });
    return count ? total / count : 1.35;
  }

  function ppgOf(snap, team) {
    var rows = (snap && snap.standings) || [];
    var hit = null;
    rows.forEach(function (r) {
      if (!hit && r.team && r.team === team) hit = r;
    });
    if (!hit || !hit.played) return 1.35;
    return hit.points / hit.played;
  }

  /* Poisson probability that H>D, H<D, H=D for given lambdas (goals per team). */
  function poissonOutcome(hXg, aXg, maxGoals) {
    maxGoals = maxGoals || 8;
    function p(k, l) { return Math.exp(-l) * Math.pow(l, k) / (fact(k)); }
    var pHome = 0, pAway = 0, pDraw = 0;
    for (var i = 0; i <= maxGoals; i++) {
      for (var j = 0; j <= maxGoals; j++) {
        var pr = p(i, hXg) * p(j, aXg);
        if (i > j) pHome += pr; else if (i < j) pAway += pr; else pDraw += pr;
      }
    }
    return { home: pHome, away: pAway, draw: pDraw };
  }
  function fact(n) { var r = 1; for (var i = 2; i <= n; i++) r *= i; return r; }

  /* AI pick for one fixture. Returns { pick, confidence (0-100), homeXG, awayXG, score }. */
  S.aiPick = function (fixture, snap) {
    var avg = leagueAvgPPG(snap);
    var homePpg = ppgOf(snap, fixture.home);
    var awayPpg = ppgOf(snap, fixture.away);
    var HA = 0.35; /* home advantage */
    var hXg = Math.max(0.3, 1.25 + 0.5 * (homePpg + HA - avg));
    var aXg = Math.max(0.3, 1.05 + 0.5 * (awayPpg - avg));
    var o = poissonOutcome(hXg, aXg);
    var pick = '1', conf = o.home;
    if (o.away > conf) { pick = '2'; conf = o.away; }
    if (o.draw > conf) { pick = 'X'; conf = o.draw; }
    return {
      pick: pick,
      confidence: Math.round(conf * 100),
      homeXG: Math.round(hXg * 10) / 10,
      awayXG: Math.round(aXg * 10) / 10,
      score: Math.min(7, Math.round(hXg)) + ':' + Math.min(7, Math.round(aXg))
    };
  };

  /* "Top pick of the day": highest-confidence fixture in the snapshot. */
  S.pickOfDay = function (snap) {
    var fixtures = ((snap && snap.fixtures) || []).filter(function (f) { return f && f.home && f.away && !f.result; });
    if (!fixtures.length) return null;
    var best = null;
    fixtures.forEach(function (f) {
      var ai = S.aiPick(f, snap);
      if (!best || ai.confidence > best.ai.confidence) best = { fixture: f, ai: ai };
    });
    return best;
  };
})();
