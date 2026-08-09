#!/usr/bin/env node
/* Golevo — shell sync: inject the canonical script loader into every shell,
   and generate shells for new languages. Run: node tools/sync-shells.js */
const fs = require('fs');
const path = require('path');

const APP = path.join(__dirname, '..', 'app');

const CORE_SCRIPTS = [
  '/js/config.js',
  '/js/i18n.js',
  '/js/api.js',
  '/js/firebase.js',
  '/js/data/countries.js',
  '/js/data/clubs.js',
  '/js/data/players.js',
  '/js/game/fx.js',
  '/js/game/profile.js',
  '/js/game/games.js',
  '/js/game/flags.js',
  '/js/game/clubgame.js',
  '/js/game/playerle.js',
  '/js/game/penalty.js',
  '/js/game/memory.js',
  '/js/game/daily.js',
  '/js/game/hub.js',
  '/js/game/predictions.js',
  '/js/game/trivia.js',
  '/js/game/rooms.js',
  '/js/game/leaderboard.js',
  '/js/game/standings.js',
  '/js/main.js'
];

function scriptsFor(lang) {
  const out = ['/js/config.js', '/js/lang/' + lang + '.js', '/js/i18n.js'];
  return out.concat(CORE_SCRIPTS.filter(s => s !== '/js/config.js' && s !== '/js/i18n.js'));
}

const META = {
  it: {
    title: 'Golevo — Pronostici, Quiz e Sfide di Calcio',
    desc: 'Pronostici di calcio globali, quiz e sfide in tempo reale. Gioca gratis.',
    tagline: 'Pronostici, quiz e sfide di calcio',
    footer: '© Golevo — contenuto di intrattenimento. 18+. Gioca responsabilmente.',
    roomCreate: 'Crea stanza',
    roomJoin: 'Unisciti'
  },
  tr: {
    title: 'Golevo — Futbol Tahminleri, Bilgi Yarışması ve Meydan Okumalar',
    desc: 'Global futbol tahminleri, bilgi yarışması ve canlı meydan okumalar. Ücretsiz oyna.',
    tagline: 'Futbol tahminleri, bilgi yarışması ve meydan okumalar',
    footer: '© Golevo — yalnızca eğlence içeriği. 18+. Sorumlu oynayın.',
    roomCreate: 'Oda oluştur',
    roomJoin: 'Katıl'
  },
  id: {
    title: 'Golevo — Prediksi, Kuis, dan Tantangan Sepak Bola',
    desc: 'Prediksi sepak bola global, kuis, dan ruang tantangan langsung. Main gratis.',
    tagline: 'Prediksi, kuis, dan tantangan sepak bola',
    footer: '© Golevo — konten hiburan. 18+. Bermainlah dengan bijak.',
    roomCreate: 'Buat ruang',
    roomJoin: 'Gabung'
  },
  nl: {
    title: 'Golevo — Voetbalvoorspellingen, Trivia en Uitdagingen',
    desc: 'Wereldwijde voetbalvoorspellingen, trivia en live uitdagingskamers. Gratis spelen.',
    tagline: 'Voetbalvoorspellingen, trivia en uitdagingen',
    footer: '© Golevo — alleen entertainment. 18+. Speel verantwoord.',
    roomCreate: 'Kamer maken',
    roomJoin: 'Doe mee'
  },
  pl: {
    title: 'Golevo — Typy Piłkarskie, Quiz i Wyzwania',
    desc: 'Globalne typy piłkarskie, quizy i wyzwania na żywo. Graj za darmo.',
    tagline: 'Typy piłkarskie, quiz i wyzwania',
    footer: '© Golevo — treści rozrywkowe. 18+. Graj odpowiedzialnie.',
    roomCreate: 'Utwórz pokój',
    roomJoin: 'Dołącz'
  },
  ru: {
    title: 'Голево — прогнозы, викторины и футбольные челленджи',
    desc: 'Мировые футбольные прогнозы, викторины и живые комнаты челленджей. Играйте бесплатно.',
    tagline: 'Прогнозы, викторины и футбольные челленджи',
    footer: '© Голево — развлекательный контент. 18+. Играйте ответственно.',
    roomCreate: 'Создать комнату',
    roomJoin: 'Войти'
  }
};

function loaderScript(lang) {
  const list = scriptsFor(lang).map(s => "'" + s + "'").join(',');
  return "(function () {\n  window.__SNAPSHOT__ = '/data/" + lang + "/snapshot.json';\n  var scripts = [" + list + "];\n  var i = 0;\n  function next() {\n    if (i >= scripts.length) return;\n    var s = document.createElement('script');\n    s.src = scripts[i++];\n    s.async = false;\n    s.onload = function () { if (i === 1 && window.ARENA && window.ARENA.config && window.__SNAPSHOT__) window.ARENA.config.app.dataSnapshotUrl = window.__SNAPSHOT__; next(); };\n    s.onerror = next;\n    document.body.appendChild(s);\n  }\n  next();\n})();";
}

const EN_TEMPLATE = fs.readFileSync(path.join(APP, 'index.html'), 'utf8');

function buildShell(lang) {
  const m = META[lang];
  let html = EN_TEMPLATE
    .replace(/<html lang="en" dir="ltr">/, '<html lang="' + lang + '" dir="ltr">')
    .replace(/<title>[^<]*<\/title>/, '<title>' + m.title + '</title>')
    .replace(/<meta name="description" content="[^"]*"\/>/, '<meta name="description" content="' + m.desc + '"/>')
    .replace(/data-locale="en" data-dir="ltr"/, 'data-locale="' + lang + '" data-dir="ltr"')
    .replace(/Global football predictions, trivia &amp; challenge rooms/, m.tagline)
    .replace(/&copy; Golevo[^<]*</, '&copy; Golevo — ' + m.footer + '<');
  // The footer in EN template: "&copy; Golevo — entertainment &amp; education only. 18+. Play responsibly."
  html = html.replace(/entertainment &amp; education only\. 18\+\. Play responsibly\./, m.footer);
  // Replace the loader block entirely.
  html = html.replace(/\(function \(\) \{\n  window\.__SNAPSHOT__[^\u0000]*?<\/script>/s, function () { return loaderScript(lang) + '\n</script>'; });
  return html;
}

// 1. Update existing shells (en, ar, de, es, fr, pt)
const existing = ['en', 'ar', 'de', 'es', 'fr', 'pt'];
existing.forEach(lang => {
  const file = lang === 'en' ? path.join(APP, 'index.html') : path.join(APP, lang, 'index.html');
  if (!fs.existsSync(file)) { console.log('SKIP ' + file + ' (missing)'); return; }
  let html = fs.readFileSync(file, 'utf8');
  const langFile = '/js/lang/' + lang + '.js';
  const newList = ['/js/config.js', langFile, '/js/i18n.js'].concat(
    CORE_SCRIPTS.filter(s => s !== '/js/config.js' && s !== '/js/i18n.js')
  );
  const listStr = newList.map(s => "'" + s + "'").join(',');
  html = html.replace(/var scripts = \[[^\]]*\];/, 'var scripts = [' + listStr + '];');
  fs.writeFileSync(file, html, 'utf8');
  console.log('UPDATED ' + file);
});

// 2. Generate new language shells
Object.keys(META).forEach(lang => {
  const dir = path.join(APP, lang);
  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, 'index.html');
  let html = buildShell(lang);
  fs.writeFileSync(out, html, 'utf8');
  console.log('GENERATED ' + out);
});
