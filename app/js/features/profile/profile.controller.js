/* Golevo — profile controller: profile card, editable name + avatar, stats, badges.
   Data layer lives in profile.service.js (offline-first) + auth.service.js. */
(function () {
  var P = window.ARENA.profile = window.ARENA.profile || {};
  var S = window.ARENA.profileService;
  var A = window.ARENA.auth;
  var t = function () { return window.ARENA.i18n.t.apply(null, arguments); };

  /* Data-layer facade (stable contract used across the app). */
  P.levelTitle = S.levelTitle;
  P.load = S.load;
  P.addXp = S.addXp;
  P.registerCorrect = S.registerCorrect;
  P.registerStreak = S.registerStreak;
  P.checkBadges = S.checkBadges;
  P.dailyState = S.dailyState;
  P.markDaily = S.markDaily;
  P.badgeDefs = S.badgeDefs;

  var editState = { open: false };

  function openEditor() {
    var d = S.load();
    var lv = S.levelFromXp(d.xp);
    var el = document.getElementById('profile-editor');
    if (!el) return;
    var html = '<div class="profile-edit">'
      + '<div class="arena-row">'
      + '<input class="arena-input" id="profile-name-input" maxlength="20" placeholder="' + t('profile.namePlaceholder') + '" value="' + escapeHtml(A.getName()) + '"/>'
      + '<button class="arena-btn" id="profile-name-save">' + t('profile.save') + '</button>'
      + '</div>'
      + '<div class="avatar-picker">'
      + window.ARENA.authModels.avatars.map(function (a) {
        return '<button class="avatar-opt' + (a === A.getAvatar() ? ' selected' : '') + '" data-avatar="' + a + '">' + a + '</button>';
      }).join('')
      + '</div>'
      + '<p class="arena-muted avatar-note">' + (A.available() ? t('profile.synced') : t('profile.local')) + '</p>'
      + '</div>';
    el.innerHTML = html;
    var input = document.getElementById('profile-name-input');
    var save = document.getElementById('profile-name-save');
    if (save) save.addEventListener('click', function () { A.setName(input.value); closeEditor(); P.renderCard(); });
    el.querySelectorAll('.avatar-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        A.setAvatar(b.getAttribute('data-avatar'));
        el.querySelectorAll('.avatar-opt').forEach(function (x) { x.classList.toggle('selected', x === b); });
        P.renderCard();
      });
    });
    editState.open = true;
  }

  function closeEditor() {
    var el = document.getElementById('profile-editor');
    if (el) el.innerHTML = '';
    editState.open = false;
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  P.renderCard = function (el) {
    var d = S.load();
    var lv = S.levelFromXp(d.xp);
    var earned = S.checkBadges();
    var pct = Math.min(100, Math.round(100 * (d.xp - S.xpForLevel(lv)) / 100));
    var name = escapeHtml(A.getName());
    var avatar = A.getAvatar();
    var html = ''
      + '<div class="profile-card">'
      + '<div class="profile-avatar"><button class="avatar-btn" data-edit="profile">' + avatar + '</button></div>'
      + '<div class="profile-meta">'
      + '<div class="profile-name">' + name + '</div>'
      + '<div class="profile-level"><span class="lv">' + t('profile.level') + ' ' + lv + '</span> · ' + S.levelTitle(lv) + '</div>'
      + '<div class="xp-track"><div class="xp-fill" style="width:' + pct + '%"></div></div>'
      + '<div class="xp-caption">' + d.xp + ' XP · ' + t('profile.next') + ' ' + S.xpForLevel(lv + 1) + '</div>'
      + '</div>'
      + (A.available() ? '<span class="profile-sync" title="' + t('profile.synced') + '">●</span>' : '')
      + '</div>'
      + '<div id="profile-editor"></div>'
      + '<div class="badges-row">'
      + S.badgeDefs.map(function (b) {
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
    if (el) {
      var btn = el.querySelector('[data-edit="profile"]');
      if (btn) btn.addEventListener('click', function () {
        if (editState.open) closeEditor(); else openEditor();
      });
    }
    if (earned.length) {
      var names = earned.map(function (b) { return b.icon + ' ' + t(b.key); }).join(', ');
      setTimeout(function () {
        window.ARENA.fx && window.ARENA.fx.win();
        window.ARENA.fx && window.ARENA.fx.confetti(90);
      }, 150);
    }
    return html;
  };
})();
