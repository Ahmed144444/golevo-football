/* Golevo — data layer: snapshot-first fetching with local cache + TTL. */
(function () {
  var STORE = 'arena.cache.v1';

  function readCache(url) {
    try {
      var all = JSON.parse(window.localStorage.getItem(STORE) || '{}');
      return all[url] || null;
    } catch (e) { return null; }
  }

  function writeCache(url, payload, ttl) {
    try {
      var all = JSON.parse(window.localStorage.getItem(STORE) || '{}');
      all[url] = { at: Date.now(), ttl: ttl, data: payload };
      window.localStorage.setItem(STORE, JSON.stringify(all));
    } catch (e) { /* storage full — ignore */ }
  }

  function isFresh(entry) {
    return entry && (Date.now() - entry.at) < entry.ttl;
  }

  function getJSON(url, ttl) {
    ttl = ttl || 6 * 60 * 60 * 1000;
    var cached = readCache(url);
    if (isFresh(cached)) return Promise.resolve(cached.data);
    return fetch(url, { method: 'GET', headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (data) { writeCache(url, data, ttl); return data; })
      .catch(function (err) {
        if (cached && cached.data) return cached.data; /* stale fallback */
        throw err;
      });
  }

  /* Primary source: the daily static snapshot (zero rate-limit cost). */
  function getSnapshot() {
    var cfg = window.ARENA.config;
    return getJSON(cfg.app.dataSnapshotUrl, 30 * 60 * 1000);
  }

  /* Force a fresh snapshot fetch (skips the local cache TTL). */
  function refreshSnapshot() {
    var cfg = window.ARENA.config;
    try {
      var all = JSON.parse(window.localStorage.getItem(STORE) || '{}');
      delete all[cfg.app.dataSnapshotUrl];
      window.localStorage.setItem(STORE, JSON.stringify(all));
    } catch (e) {}
    return getSnapshot();
  }

  /* Is the snapshot older than a threshold (default 24h)? */
  function isStale(snap, hours) {
    hours = hours || 24;
    var asOf = snap && snap.dataAsOf;
    if (!asOf) return false;
    var age = Date.now() - new Date(asOf).getTime();
    return age > hours * 60 * 60 * 1000;
  }

  /* Live refresh only when a server-side endpoint is configured (Cloudflare Worker proxy). */
  function getLive(path) {
    var cfg = window.ARENA.config;
    if (!cfg.app.liveEndpoint) return Promise.reject(new Error('live endpoint not configured'));
    return getJSON(cfg.app.liveEndpoint + path, 10 * 60 * 1000);
  }

  function timeAgo(iso) {
    if (!iso) return '';
    var diff = (Date.now() - new Date(iso).getTime()) / 1000;
    if (diff < 3600) return Math.max(1, Math.round(diff / 60)) + 'm';
    if (diff < 86400) return Math.round(diff / 3600) + 'h';
    return Math.round(diff / 86400) + 'd';
  }

  window.ARENA.api = { getJSON: getJSON, getSnapshot: getSnapshot, refreshSnapshot: refreshSnapshot, isStale: isStale, getLive: getLive, timeAgo: timeAgo };
})();

