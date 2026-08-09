/* Golevo — league standings with team badges. */
(function () {
  var t = function () { return window.ARENA.i18n.t.apply(null, arguments); };
  var LEAGUES = [
    { id: 'PL', name: 'Premier League' },
    { id: 'PD', name: 'La Liga' },
    { id: 'BL1', name: 'Bundesliga' },
    { id: 'SA', name: 'Serie A' },
    { id: 'FL1', name: 'Ligue 1' }
  ];

  function render(el, snap) {
    var rows = (snap && snap.standings) || [];
    if (!rows.length) {
      el.innerHTML = '<div class="arena-panel"><h3>' + t('standings.title') + '</h3><p class="arena-muted">' + t('board.empty') + '</p></div>';
      return;
    }
    var selected = 'PL';
    var allLeagues = [];
    rows.forEach(function (r) { if (allLeagues.indexOf(r.league) < 0) allLeagues.push(r.league); });

    function draw() {
      var list = rows.filter(function (r) { return r.league === selected; }).sort(function (a, b) { return (a.pos || 0) - (b.pos || 0); });
      var html = '<div class="arena-panel"><h3>' + t('standings.title') + '</h3>'
        + '<div class="league-tabs">'
        + allLeagues.map(function (lg) {
          return '<button class="league-tab' + (lg === selected ? ' active' : '') + '" data-league="' + lg + '">' + lg + '</button>';
        }).join('')
        + '</div>'
        + '<div class="stand-table">';
      list.slice(0, 20).forEach(function (r, i) {
        var posClass = i < 4 ? ' champ' : (i > list.length - 4 ? ' drop' : '');
        html += '<div class="stand-row">'
          + '<span class="stand-pos' + posClass + '">' + r.pos + '</span>'
          + '<span class="stand-team">' + (window.ARENA.games ? window.ARENA.games.teamBadge(r.team, 22) : '') + ' ' + r.team + '</span>'
          + '<span class="stand-num">' + r.played + '</span>'
          + '<span class="stand-num">' + r.won + '</span>'
          + '<span class="stand-num">' + r.drawn + '</span>'
          + '<span class="stand-num">' + r.lost + '</span>'
          + '<span class="stand-num">' + r.gd + '</span>'
          + '<span class="stand-pts">' + r.points + '</span>'
          + '</div>';
      });
      html += '</div>'
        + '<p class="arena-muted" style="margin-block-start:8px">' + (snap.dataAsOf ? t('standings.asOf') + ' ' + new Date(snap.dataAsOf).toLocaleDateString() : '') + '</p>'
        + '</div>';
      el.innerHTML = html;
      el.querySelectorAll('.league-tab').forEach(function (b) {
        b.addEventListener('click', function () { selected = b.getAttribute('data-league'); draw(); });
      });
    }
    draw();
  }

  window.ARENA.standings = { render: render, leagues: LEAGUES };
})();
