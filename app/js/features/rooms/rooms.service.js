/* Golevo — rooms service: Firebase RTDB data operations (create / join / watch / answer).
   Pure logic (codes, hashing, scoring) lives in rooms.models.js. */
(function () {
  var R = window.ARENA.rooms = window.ARENA.rooms || {};
  var M = window.ARENA.roomsModels;

  R.genCode = M.genCode;

  R.createRoom = function (snapshot, questions, hostName) {
    return window.ARENA.fb.ensureUser().then(function (user) {
      return window.ARENA.fb.whenReady().then(function (f) {
        var refs = f.db.ref('rooms');
        var attempt = 0;
        function tryCreate() {
          attempt++;
          var code = M.genCode(4);
          return refs.child(code).once('value').then(function (snap) {
            if (snap.exists() && attempt < 3) return tryCreate();
            if (snap.exists()) throw new Error('room code collision');
            var room = {
              status: 'lobby',
              host: user.uid,
              hostName: hostName,
              players: {},
              packs: { 1: M.packOf(snapshot, questions) },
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
  };

  R.joinRoom = function (code, name) {
    return window.ARENA.fb.ensureUser().then(function (user) {
      return window.ARENA.fb.whenReady().then(function (f) {
        var base = f.db.ref('rooms/' + code);
        return base.child('players/' + user.uid).set({ name: name, joinedAt: Date.now() })
          .then(function () { return base; });
      });
    });
  };

  R.watchRoom = function (code, onUpdate) {
    return window.ARENA.fb.whenReady().then(function (f) {
      var ref = f.db.ref('rooms/' + code);
      ref.on('value', function (snap) { onUpdate(snap.val()); });
      return { ref: ref, off: function () { ref.off(); } };
    });
  };

  R.startRoom = function (code) {
    return window.ARENA.fb.ensureUser().then(function (user) {
      return window.ARENA.fb.whenReady().then(function (f) {
        return f.db.ref('rooms/' + code).child('status').set('playing')
          .then(function () { return f.db.ref('rooms/' + code).child('startedAt').set(Date.now()); })
          .then(function () { return user; });
      });
    });
  };

  R.submitAnswer = function (code, questionIdx, answerIdx) {
    return window.ARENA.fb.ensureUser().then(function (user) {
      return window.ARENA.fb.whenReady().then(function (f) {
        return f.db.ref('rooms/' + code + '/answers/' + user.uid + '/' + questionIdx).set(answerIdx);
      });
    });
  };

  R.finishRoom = function (code) {
    return window.ARENA.fb.whenReady().then(function (f) {
      return f.db.ref('rooms/' + code).child('status').set('results');
    });
  };

  R.scoreRoom = M.scoreRoom;
  R.answersCount = M.answersCount;
})();
