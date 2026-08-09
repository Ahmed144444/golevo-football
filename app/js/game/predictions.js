/* Golevo — predictions game: pick 1X2 / score for real fixtures, scored vs results. */
(function () {
  var t = function () { return window.ARENA.i18n.t.apply(null, arguments); };
  var PICKS_KEY = 'arena.picks.v1';

  function loadPicks() {
    try { return JSON.parse(window.localStorage.getItem(PICKS_KEY) || '{}'); }
    catch (e) { return {}; }
  }
  function savePicks(p) { window.localStorage.setItem(PICKS_KEY, JSON.stringify(p)); }

  function leagueName(id) {
    var l = (window.ARENA.config.leagues || []).filter(function (x) { return x.id === id; })[0];
    return l ? l.name : id;
  }

  function fmtDate(iso, locale) {
    try { return new Date(iso).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' }); }
    catch (e) { return iso; }
  }

  /* Render fixture cards into a container. */
  function render(snapshot, el, opts) {
    opts = opts || {};
    var picks = loadPicks();
    var fixtures = (snapshot.fixtures || []).slice(0, opts.limit || 12);
    var html = '<div class="arena-panel">'
      + '<h3>' + t('predictions.title') + '</h3>'
      + '<p class="arena-muted">' + t('predictions.hint') + '</p>';

    fixtures.forEach(function (m) {
      var pick = picks[m.id] || '';
      var league = leagueName(m.league);
      var locked = opts.readonly || !!m.result;
      html += '<div class="match-card" data-match="' + m.id + '">'
        + '<span class="league-tag">' + league + ' · ' + fmtDate(m.date, opts.locale) + '</span>'
        + '<div class="team team--home">' + (m.home || '?') + '</div>'
        + '<div class="vs">' + (m.result ? (m.result + ' FT') : 'VS') + '</div>'
        + '<div class="team team--away">' + (m.away || '?') + '</div>'
        + '<div class="pick-row">'
        + pickBtn('1', m.home, pick, locked)
        + pickBtn('X', t('predictions.draw'), pick, locked)
        + pickBtn('2', m.away, pick, locked)
        + '</div></div>';
    });

    html += '</div>';
    el.innerHTML = html;

    if (!opts.readonly) {
      el.querySelectorAll('.pick-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var card = btn.closest('.match-card');
          var id = card.getAttribute('data-match');
          var val = btn.getAttribute('data-val');
          picks[id] = val;
          savePicks(picks);
          card.querySelectorAll('.pick-btn').forEach(function (b) {
            b.classList.toggle('selected', b.getAttribute('data-val') === val);
          });
        });
      });
    }
  }

  function pickBtn(val, label, current, locked) {
    var sel = current === val ? ' selected' : '';
    var dis = locked ? ' disabled' : '';
    return '<button class="pick-btn' + sel + '" data-val="' + val + '"' + dis + '>' + label + '</button>';
  }

  /* Score stored picks against real results. */
  function score(picks, fixtures) {
    var points = 0;
    Object.keys(picks).forEach(function (id) {
      var m = fixtures.filter(function (f) { return f.id === id; })[0];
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
  }

  window.ARENA.predictions = { render: render, score: score, loadPicks: loadPicks };
})();

