/* Golevo — shared utility helpers (core). */
(function () {
  var U = window.ARENA.util = {};

  U.todayStr = function (offsetDays) {
    var d = new Date(Date.now() + (offsetDays || 0) * 86400000);
    return d.toISOString().slice(0, 10);
  };

  U.shuffle = function (a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };

  U.clamp = function (n, lo, hi) { return Math.max(lo, Math.min(hi, n)); };

  U.uid = function () {
    return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  };

  /* "2h 05m" from an ISO date or a ms timestamp. */
  U.duration = function (iso) {
    var ms = new Date(iso).getTime();
    if (isNaN(ms)) return '';
    var s = Math.max(0, Math.round((ms - Date.now()) / 1000));
    if (s < 60) return s + 's';
    var m = Math.floor(s / 60), rem = s % 60;
    if (m < 60) return m + 'm ' + rem + 's';
    var h = Math.floor(m / 60);
    return h + 'h ' + String(m % 60).padStart(2, '0') + 'm';
  };

  U.kick = function () {
    if (window.ARENA.fx) window.ARENA.fx.click();
  };
})();
