/* Golevo — auth models: the normalized player profile shape used across the app.
   Stored locally (offline-first) and mirrored to Firebase RTDB when auth is available. */
(function () {
  var M = window.ARENA.authModels = {};

  var AVATARS = ['⚽', '🥅', '🧤', '🦁', '🦅', '⚡', '🔥', '🌟', '🐺', '🦾', '👑', '🎯'];

  M.avatars = AVATARS;

  M.defaultProfile = function () {
    return {
      name: '',
      avatar: '⚽',
      createdAt: Date.now(),
      settings: { sound: true, theme: 'dark' }
    };
  };

  /* Normalize a Firebase user + local profile into the app's user shape. */
  M.fromUser = function (user, local) {
    local = local || M.defaultProfile();
    return {
      uid: (user && user.uid) || local.uid || '',
      name: (user && user.displayName) || local.name || 'Player',
      avatar: local.avatar || '⚽',
      premium: !!(user && user.premium)
    };
  };
})();
