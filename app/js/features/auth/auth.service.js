/* Golevo — auth service: anonymous sign-in (Firebase) with an offline-first fallback.
   The app fully works without auth; when the Firebase project has the Anonymous
   sign-in method enabled, profiles + rooms + leaderboards sync to the cloud. */
(function () {
  var A = window.ARENA.auth = window.ARENA.auth || {};
  var MODELS = window.ARENA.authModels;
  var PROF_KEY = 'golevo.identity.v1';

  function loadLocal() {
    var d = null;
    try { d = JSON.parse(window.localStorage.getItem(PROF_KEY)); } catch (e) {}
    return d || null;
  }
  function saveLocal(d) {
    try { window.localStorage.setItem(PROF_KEY, JSON.stringify(d)); } catch (e) {}
  }

  /* True when Firebase is configured (always here) — but anonymous sign-in may
     still be disabled in the console, so signIn() degrades gracefully. */
  A.available = function () { return !!(window.ARENA.fb && window.ARENA.fb.hasConfig()); };

  /* Returns a Promise<user>. Never rejects: falls back to a local identity. */
  A.signIn = function () {
    if (!A.available()) return Promise.resolve(MODELS.fromUser(null, loadLocal()));
    return window.ARENA.fb.ensureUser().then(function (fbUser) {
      var local = loadLocal();
      var profile = MODELS.fromUser(fbUser, local);
      profile.uid = fbUser.uid;
      saveLocal(profile);
      return profile;
    }).catch(function () {
      var local = loadLocal();
      return MODELS.fromUser(null, local);
    });
  };

  A.getName = function () {
    var p = loadLocal();
    return (p && p.name) || 'Player';
  };

  A.setName = function (name) {
    var p = loadLocal() || MODELS.defaultProfile();
    p.name = (name || 'Player').slice(0, 20);
    saveLocal(p);
    if (A.available()) {
      window.ARENA.fb.whenReady().then(function (f) {
        var u = f.auth.currentUser;
        if (u && window.ARENA.fb.setName) window.ARENA.fb.setName(u, p.name);
      }).catch(function () {});
    }
  };

  A.getAvatar = function () {
    var p = loadLocal();
    return (p && p.avatar) || '⚽';
  };

  A.setAvatar = function (emoji) {
    var p = loadLocal() || MODELS.defaultProfile();
    p.avatar = emoji || '⚽';
    saveLocal(p);
  };

  A.getLocal = loadLocal;
  A.saveLocal = saveLocal;
})();
