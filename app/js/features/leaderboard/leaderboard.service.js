/* Golevo — leaderboard service: RTDB-backed global boards (today / week / season)
   with an offline-local fallback so the board works even before auth is enabled. */
(function () {
  var S = window.ARENA.boardService = {};
  var MODELS = window.ARENA.boardModels;
  var LOCAL_KEY = 'arena.board.local.v1';

  function localUid() {
    var p = window.ARENA.auth.getLocal() || { uid: '' };
    if (!p.uid) {
      p.uid = window.ARENA.util.uid();
      window.ARENA.auth.saveLocal(p);
    }
    return p.uid;
  }

  function loadLocal() {
    try { return JSON.parse(window.localStorage.getItem(LOCAL_KEY) || '{}'); }
    catch (e) { return {}; }
  }
  function saveLocal(d) { try { window.localStorage.setItem(LOCAL_KEY, JSON.stringify(d)); } catch (e) {} }

  function submitLocal(period, uid, name, score) {
    var d = loadLocal();
    var key = MODELS.periodKey(period);
    var board = d[key] = d[key] || {};
    var cur = board[uid] = board[uid] || { name: name, score: 0 };
    cur.name = name;
    cur.score += score;
    saveLocal(d);
  }

  function readLocal(period, n) {
    var d = loadLocal();
    var board = d[MODELS.periodKey(period)] || {};
    var rows = [];
    Object.keys(board).forEach(function (uid) {
      rows.push({ uid: uid, name: board[uid].name, score: board[uid].score });
    });
    rows.sort(function (a, b) { return b.score - a.score; });
    return rows.slice(0, n || 20);
  }

  S.submitScore = function (uid, name, score, period) {
    if (!window.ARENA.fb.hasConfig()) { submitLocal(period, uid, name, score); return Promise.resolve(); }
    return window.ARENA.fb.whenReady().then(function (f) {
      var ref = f.db.ref('leaderboard/' + period + '/' + MODELS.periodKey(period));
      return ref.child(uid).transaction(function (cur) {
        var prev = cur && typeof cur.score === 'number' ? cur.score : 0;
        return { name: name, score: prev + score, at: Date.now() };
      });
    }).catch(function () { submitLocal(period, uid, name, score); });
  };

  S.readTop = function (period, n) {
    if (!window.ARENA.fb.hasConfig()) return Promise.resolve(readLocal(period, n));
    return window.ARENA.fb.whenReady().then(function (f) {
      return f.db.ref('leaderboard/' + period + '/' + MODELS.periodKey(period))
        .orderByChild('score').limitToLast(n || 20).once('value')
        .then(function (snap) {
          var rows = [];
          snap.forEach(function (child) {
            rows.push({ uid: child.key, name: child.val().name, score: child.val().score });
          });
          return rows.reverse();
        });
    }).catch(function () { return readLocal(period, n); });
  };

  /* Where is the current player on the board? -1 when absent. */
  S.myRank = function (rows, uid) {
    if (!rows) return -1;
    for (var i = 0; i < rows.length; i++) if (rows[i].uid === uid) return i + 1;
    return -1;
  };
})();
