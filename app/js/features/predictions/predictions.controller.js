/* Golevo — predictions controller: fixture cards + AI confidence + top pick of the day.
   Data + AI model live in predictions.service.js. */
(function () {
  var S = window.ARENA.predictionsService;
  var t = function () { return window.ARENA.i18n.t.apply(null, arguments); };

  function render(snapshot, el, opts) {
    opts = opts || {};
    var picks = S.loadPicks();
    var fixtures = (snapshot.fixtures || []).slice(0, opts.limit || 12);
    var pod = S.pickOfDay(snapshot);

    var html = '<div class="arena-panel">'
      + '<h3>' + t('predictions.title') + '</h3>'
      + '<p class="arena-muted">' + t('predictions.hint') + '</p>';

    if (pod && !opts.readonly) {
      html += podCard(pod);
    }

    fixtures.forEach(function (m) {
      var pick = picks[m.id] || '';
      var league = S.leagueName(m.league);
      var locked = opts.readonly || !!m.result;
      var ai = S.aiPick(m, snapshot);
      var aiLabel = t('predictions.ai', { pick: ai.pick, conf: ai.confidence });
      html += '<div class="match-card" data-match="' + m.id + '">'
        + '<span class="league-tag">' + league + ' · ' + S.fmtDate(m.date, opts.locale) + '</span>'
        + '<div class="match-teams">'
        + '<div class="team team--home">' + m.home + '</div>'
        + '<div class="vs">' + (m.result ? (m.result + ' FT') : 'VS') + '</div>'
        + '<div class="team team--away">' + m.away + '</div>'
        + '</div>'
        + (m.result ? '' : '<div class="ai-bar">'
          + '<span class="ai-label">AI</span>'
          + '<span class="ai-track"><i style="width:' + ai.confidence + '%"></i></span>'
          + '<span class="ai-val">' + aiLabel + '</span>'
          + '</div>')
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
          S.savePicks(picks);
          card.querySelectorAll('.pick-btn').forEach(function (b) {
            b.classList.toggle('selected', b.getAttribute('data-val') === val);
          });
        });
      });
    }
  }

  function podCard(pod) {
    var f = pod.fixture, ai = pod.ai;
    return '<div class="pod-card">'
      + '<div class="pod-head">' + t('predictions.pod') + '</div>'
      + '<div class="pod-body">'
      + '<span class="pod-team">' + f.home + '</span>'
      + '<span class="pod-pick">' + ai.pick + '</span>'
      + '<span class="pod-team">' + f.away + '</span>'
      + '</div>'
      + '<div class="pod-meta">' + t('predictions.aiScore', { score: ai.score, conf: ai.confidence }) + '</div>'
      + '</div>';
  }

  function pickBtn(val, label, current, locked) {
    var sel = current === val ? ' selected' : '';
    var dis = locked ? ' disabled' : '';
    return '<button class="pick-btn' + sel + '" data-val="' + val + '"' + dis + '>' + label + '</button>';
  }

  window.ARENA.predictions = { render: render, score: S.score, loadPicks: S.loadPicks, aiPick: S.aiPick, pickOfDay: S.pickOfDay };
})();
