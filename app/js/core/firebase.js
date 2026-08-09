/* Golevo — Firebase bridge (compat SDK, lazy-loaded, free Spark tier).
   Used for: anonymous auth, profiles, premium flag, rooms + leaderboards (RTDB). */
(function () {
  var cfg = window.ARENA.config.firebase;
  var ready = false;
  var started = false;
  var pending = [];
  var fb = null;

  function hasConfig() {
    return !!(cfg && cfg.apiKey && cfg.databaseURL);
  }

  function loadSDK() {
    if (started) return ready ? Promise.resolve(fb) : new Promise(function (resolve) { pending.push(resolve); });
    started = true;
    return new Promise(function (resolve, reject) {
      if (ready) return resolve(fb);
      if (window.firebase) {
        var app = window.firebase.initializeApp(cfg);
        fb = { app: app, auth: window.firebase.auth(app), db: window.firebase.database(app) };
        ready = true;
        pending.forEach(function (fn) { fn(fb); });
        return resolve(fb);
      }
      var scripts = [
        'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
        'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js',
        'https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js'
      ];
      var i = 0;
      function next() {
        if (i >= scripts.length) {
          try {
            var app = window.firebase.initializeApp(cfg);
            fb = { app: app, auth: window.firebase.auth(app), db: window.firebase.database(app) };
            ready = true;
            pending.forEach(function (fn) { fn(fb); });
            resolve(fb);
          } catch (e) { reject(e); }
          return;
        }
        var s = document.createElement('script');
        s.src = scripts[i++];
        s.async = true;
        s.onload = next;
        s.onerror = reject;
        document.body.appendChild(s);
      }
      next();
    });
  }

  function init() {
    if (!hasConfig()) return Promise.reject(new Error('firebase not configured'));
    return loadSDK();
  }

  function whenReady() {
    if (ready) return Promise.resolve(fb);
    if (!started && hasConfig()) loadSDK();
    return new Promise(function (resolve) {
      if (ready) return resolve(fb);
      pending.push(function (f) { resolve(f); });
    });
  }

  /* Anonymous sign-in for zero-friction play. */
  function ensureUser() {
    return loadSDK().then(function (f) {
      if (f.auth.currentUser) return f.auth.currentUser;
      return f.auth.signInAnonymously().then(function (r) { return r.user; });
    });
  }

  function displayName(user) {
    if (!user) return 'guest';
    if (user.displayName) return user.displayName;
    var key = 'arena.name.' + user.uid;
    return window.localStorage.getItem(key) || 'Player ' + user.uid.slice(0, 4).toUpperCase();
  }

  function setName(user, name) {
    window.localStorage.setItem('arena.name.' + user.uid, name);
  }

  /* Premium flag (set server-side by a Cloud Function after payment). */
  function isPremium(uid) {
    return whenReady().then(function (f) {
      return f.db.ref('premium/' + uid).once('value')
        .then(function (snap) { return snap.exists() && snap.val().active === true; });
    });
  }

  window.ARENA.fb = { init: init, whenReady: whenReady, ensureUser: ensureUser, displayName: displayName, setName: setName, isPremium: isPremium, hasConfig: hasConfig };
})();

