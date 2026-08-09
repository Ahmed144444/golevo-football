/* Golevo — rooms models: pure logic for room codes, answer hashing, packs, scoring. */
(function () {
  var M = window.ARENA.roomsModels = {};
  var CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

  M.genCode = function (len) {
    len = len || 4;
    var out = '';
    for (var i = 0; i < len; i++) out += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
    return out;
  };

  /* Obfuscated answer key: the plaintext answer never lives on the room node.
     Authoritative server-side scoring replaces this in V2 (firebase/functions/score.js). */
  M.hashAnswer = function (idx) {
    var s = 'arena:' + idx;
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  };

  M.packOf = function (snapshot, questions) {
    var bank = snapshot && snapshot.questionBank ? snapshot.questionBank : [];
    var picked = [];
    var copy = bank.slice();
    while (picked.length < questions && copy.length) {
      picked.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
    }
    return picked.map(function (q) {
      return { q: q.q, options: q.options, answerHash: M.hashAnswer(q.answer), why: q.why };
    });
  };

  M.scoreRoom = function (room) {
    var scores = {};
    if (!room || !room.players) return scores;
    var pack = (room.packs || {})[1] || [];
    Object.keys(room.players).forEach(function (uid) {
      var ans = (room.answers || {})[uid] || {};
      var total = 0;
      Object.keys(ans).forEach(function (q) {
        var qIndex = parseInt(q, 10) - 1;
        var qData = pack[qIndex];
        if (qData && M.hashAnswer(ans[q]) === qData.answerHash) total += 3;
      });
      scores[uid] = total;
    });
    return scores;
  };

  M.answersCount = function (room, uid) {
    if (!room || !room.answers || !room.answers[uid]) return 0;
    return Object.keys(room.answers[uid]).length;
  };
})();
