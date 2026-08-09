/* Golevo — famous clubs for the "Name the Club" game + badge rendering.
   Badges are generated as inline SVG (no external images needed). */
(function () {
  var CL = [
    { id: 'ars', name: 'Arsenal',       cc: 'gb', c1: '#ef0107', c2: '#ffffff' },
    { id: 'che', name: 'Chelsea',       cc: 'gb', c1: '#034694', c2: '#ffffff' },
    { id: 'liv', name: 'Liverpool',     cc: 'gb', c1: '#c8102e', c2: '#ffffff' },
    { id: 'mci', name: 'Manchester City', cc: 'gb', c1: '#6cabdd', c2: '#ffffff' },
    { id: 'mun', name: 'Manchester United', cc: 'gb', c1: '#da291c', c2: '#fbe122' },
    { id: 'tot', name: 'Tottenham',     cc: 'gb', c1: '#132257', c2: '#ffffff' },
    { id: 'new', name: 'Newcastle',     cc: 'gb', c1: '#241f20', c2: '#41b6e6' },
    { id: 'avl', name: 'Aston Villa',   cc: 'gb', c1: '#670e36', c2: '#95bfe5' },
    { id: 'rma', name: 'Real Madrid',   cc: 'es', c1: '#febe10', c2: '#ffffff' },
    { id: 'bar', name: 'Barcelona',     cc: 'es', c1: '#a50044', c2: '#004d98' },
    { id: 'atm', name: 'Atlético Madrid', cc: 'es', c1: '#cb3524', c2: '#ffffff' },
    { id: 'sev', name: 'Sevilla',       cc: 'es', c1: '#d61116', c2: '#ffffff' },
    { id: 'bay', name: 'Bayern Munich', cc: 'de', c1: '#dc052d', c2: '#ffffff' },
    { id: 'bvb', name: 'Borussia Dortmund', cc: 'de', c1: '#fde100', c2: '#111111' },
    { id: 'lev', name: 'Leverkusen',    cc: 'de', c1: '#e32221', c2: '#111111' },
    { id: 'int', name: 'Inter Milan',   cc: 'it', c1: '#0068a8', c2: '#ffffff' },
    { id: 'juv', name: 'Juventus',      cc: 'it', c1: '#000000', c2: '#ffffff' },
    { id: 'mil', name: 'AC Milan',      cc: 'it', c1: '#fb090b', c2: '#000000' },
    { id: 'nap', name: 'Napoli',        cc: 'it', c1: '#12a0d7', c2: '#ffffff' },
    { id: 'rsl', name: 'Roma',          cc: 'it', c1: '#8e1f2f', c2: '#f0bc42' },
    { id: 'psg', name: 'PSG',           cc: 'fr', c1: '#004170', c2: '#da291c' },
    { id: 'om',  name: 'Marseille',     cc: 'fr', c1: '#2faee0', c2: '#ffffff' },
    { id: 'ol',  name: 'Lyon',          cc: 'fr', c1: '#1c1c1c', c2: '#e30613' },
    { id: 'ben', name: 'Benfica',       cc: 'pt', c1: '#e3342f', c2: '#ffffff' },
    { id: 'por', name: 'Porto',         cc: 'pt', c1: '#004a90', c2: '#ffffff' },
    { id: 'aja', name: 'Ajax',          cc: 'nl', c1: '#d2122e', c2: '#ffffff' },
    { id: 'fey', name: 'Feyenoord',     cc: 'nl', c1: '#c8102e', c2: '#ffffff' },
    { id: 'gal', name: 'Galatasaray',   cc: 'tr', c1: '#f8c300', c2: '#a32638' },
    { id: 'fbm', name: 'Fenerbahçe',    cc: 'tr', c1: '#ffed00', c2: '#000a7d' },
    { id: 'haj', name: 'Al-Hilal',      cc: 'sa', c1: '#1a3fa8', c2: '#ffffff' },
    { id: 'nah', name: 'Al-Nassr',      cc: 'sa', c1: '#f8c300', c2: '#0f1e46' },
    { id: 'fla', name: 'Flamengo',      cc: 'br', c1: '#c70404', c2: '#ffffff' }
  ];

  var map = {};
  CL.forEach(function (c) { map[c.id] = c; });

  function initials(name) {
    var parts = name.replace(/[^A-Za-zÀ-ÿ .'-]/g, ' ').split(/\s+/);
    var pre = [];
    ['Manchester', 'Borussia', 'Inter', 'AC', 'Al-'].forEach(function (skip) {
      if (name.indexOf(skip) === 0) { /* keep first meaningful word */ }
    });
    parts.forEach(function (w) {
      if (w && w.length > 0 && pre.length < 2 && /[A-ZÀ-Ý]/.test(w[0]) && !/^(The|de|del|do|da|Real|Borussia|Manchester|Sporting|Athletic|Club|AC)$/i.test(w)) {
        pre.push(w[0]);
      }
    });
    if (pre.length === 0) pre = [name[0] || '?'];
    return pre.join('').toUpperCase().slice(0, 2);
  }

  function badgeSvg(c, size) {
    size = size || 52;
    var s = (size * 0.42);
    var letters = initials(c.name);
    return '<svg viewBox="0 0 64 64" width="' + size + '" height="' + size + '" aria-hidden="true">'
      + '<circle cx="32" cy="32" r="30" fill="' + c.c1 + '"/>'
      + '<circle cx="32" cy="32" r="27" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="2"/>'
      + '<text x="32" y="40" text-anchor="middle" font-size="' + s + '" font-weight="800" fill="' + c.c2 + '" font-family="system-ui">'
      + letters + '</text></svg>';
  }

  window.ARENA.clubs = {
    all: CL,
    byId: function (id) { return map[id] || null; },
    random: function (n) {
      var a = CL.slice();
      for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = a[i]; a[i] = a[j]; a[j] = tmp; }
      return a.slice(0, n);
    },
    badgeSvg: badgeSvg
  };
})();
