/* Golevo — private rooms (Firebase RTDB): create, join, real-time rounds, live scores.
   Answer flow: a room pack is a fixed set of questions. Each player answers question N at
   answers/{uid}/{N} (own node only). The room updates live and the host reveals results when
   everyone has answered. */
(function () {
  var t = function () { return window.ARENA.i18n.t.apply(null, arguments); };

  var CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

  function genCode(len) {
    len = len || 4;
    var out = '';
    for (var i = 0; i < len; i++) out += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
    return out;
  }

  /* Obfuscated answer key: plaintext answer never lives on the room node (readable by clients).
     Authoritative server-side scoring replaces this in V2 (firebase/functions/score.js). */
  function hashAnswer(idx) {
    var s = 'arena:' + idx;
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  function packOf(snapshot, questions) {
    var bank = snapshot && snapshot.questionBank ? snapshot.questionBank : [];
    var picked = [];
    var copy = bank.slice();
    while (picked.length < questions && copy.length) {
      picked.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
    }
    return picked.map(function (q) {
      return { q: q.q, options: q.options, answerHash: hashAnswer(q.answer), why: q.why };
    });
  }

  /* Create a room. Retries on code collision (read-before-write, 3 attempts). */
  function createRoom(snapshot, questions, hostName) {
    return window.ARENA.fb.ensureUser().then(function (user) {
      return window.ARENA.fb.whenReady().then(function (f) {
        var refs = f.db.ref('rooms');
        var attempt = 0;
        function tryCreate() {
          attempt++;
          var code = genCode(4);
          return refs.child(code).once('value').then(function (snap) {
            if (snap.exists() && attempt < 3) return tryCreate();
            if (snap.exists()) throw new Error('room code collision');
            var room = {
              status: 'lobby',
              host: user.uid,
              hostName: hostName,
              players: {},
              packs: { 1: packOf(snapshot, questions) },
              scores: {},
              createdAt: Date.now()
            };
            room.players[user.uid] = { name: hostName, joinedAt: Date.now() };
            return refs.child(code).set(room).then(function () { return code; });
          });
        }
        return tryCreate();
      });
    });
  }

  /* Subscribe to a room; calls onUpdate(room) on every change. */
  function watchRoom(code, onUpdate) {
    return window.ARENA.fb.whenReady().then(function (f) {
      var ref = f.db.ref('rooms/' + code);
      ref.on('value', function (snap) { onUpdate(snap.val()); });
      return { ref: ref, off: function () { ref.off(); } };
    });
  }

  function joinRoom(code, name) {
    return window.ARENA.fb.ensureUser().then(function (user) {
      return window.ARENA.fb.whenReady().then(function (f) {
        var base = f.db.ref('rooms/' + code);
        return base.child('players/' + user.uid).set({ name: name, joinedAt: Date.now() })
          .then(function () { return base; });
      });
    });
  }

  /* Start the challenge: host only. */
  function startRoom(code) {
    return window.ARENA.fb.ensureUser().then(function (user) {
      return window.ARENA.fb.whenReady().then(function (f) {
        return f.db.ref('rooms/' + code).child('status').set('playing')
          .then(function () { return f.db.ref('rooms/' + code).child('startedAt').set(Date.now()); })
          .then(function () { return user; });
      });
    });
  }

  /* Submit the answer for question number questionIdx (1-based). Own node only. */
  function submitAnswer(code, questionIdx, answerIdx) {
    return window.ARENA.fb.ensureUser().then(function (user) {
      return window.ARENA.fb.whenReady().then(function (f) {
        return f.db.ref('rooms/' + code + '/answers/' + user.uid + '/' + questionIdx).set(answerIdx);
      });
    });
  }

  /* Host reveals final results. */
  function finishRoom(code) {
    return window.ARENA.fb.whenReady().then(function (f) {
      return f.db.ref('rooms/' + code).child('status').set('results');
    });
  }

  /* Compute live scores: pack has one round (packs[1]); answers/{uid}/{q} = chosen option index. */
  function scoreRoom(room) {
    var scores = {};
    if (!room || !room.players) return scores;
    var pack = (room.packs || {})[1] || [];
    Object.keys(room.players).forEach(function (uid) {
      var ans = (room.answers || {})[uid] || {};
      var total = 0;
      Object.keys(ans).forEach(function (q) {
        var qIndex = parseInt(q, 10) - 1;
        var qData = pack[qIndex];
        if (qData && hashAnswer(ans[q]) === qData.answerHash) total += 3;
      });
      scores[uid] = total;
    });
    return scores;
  }

  /* Number of questions a given player has answered. */
  function answersCount(room, uid) {
    if (!room || !room.answers || !room.answers[uid]) return 0;
    return Object.keys(room.answers[uid]).length;
  }

  window.ARENA.rooms = {
    genCode: genCode, createRoom: createRoom, joinRoom: joinRoom, watchRoom: watchRoom,
    startRoom: startRoom, submitAnswer: submitAnswer, finishRoom: finishRoom,
    scoreRoom: scoreRoom, answersCount: answersCount
  };
})();

