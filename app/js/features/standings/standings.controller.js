/* Golevo — standings controller: league tabs + team table. Data in standings.service.js. */
(function () {
  var S = window.ARENA.standingsService;
  var t = function () { return window.ARENA.i18n.t.apply(null, arguments); };

  function render(el, snap) {
    var rows = (snap && snap.standings) || [];
    if (!rows.length) {
      el.innerHTML = '<div class="arena-panel"><h3>' + t('standings.title') + '</h3><p class="arena-muted">' + t('board.empty') + '</p></div>';
      return;
    }
    var selected = 'PL';
    var allLeagues = S.leaguesIn(snap);

    function draw() {
      var list = S.rowsFor(snap, selected);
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

  window.ARENA.standings = { render: render, leagues: S.leagues };
})();
