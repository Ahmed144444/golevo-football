const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const LANG_DIR = path.join(ROOT, 'app', 'js', 'lang');
const SRC = JSON.parse(fs.readFileSync(path.join(__dirname, 'i18n-new.json'), 'utf8'));

const { newKeys, baseKeys } = SRC;
const existing = fs.readdirSync(LANG_DIR).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3));

function fmt(obj, keys) {
  return keys.map(k => `  ${JSON.stringify(k)}: ${JSON.stringify(obj[k])},`).join('\n');
}

const injections = [];
for (const lang of Object.keys(newKeys)) {
  if (existing.includes(lang)) {
    const file = path.join(LANG_DIR, lang + '.js');
    let text = fs.readFileSync(file, 'utf8');
    const idx = text.lastIndexOf('};');
    if (idx === -1) {
      console.error(`SKIP ${lang}: no closing brace found`);
      continue;
    }
    const keys = Object.keys(newKeys[lang]);
    const block = ',\n' + fmt(newKeys[lang], keys).replace(/,([^\n]*)$/, '$1');
    text = text.slice(0, idx).replace(/\s+$/, '') + block + '\n};';
    fs.writeFileSync(file, text, 'utf8');
    injections.push(lang);
  }
}

const created = [];
for (const lang of Object.keys(baseKeys)) {
  const merged = Object.assign({}, baseKeys[lang], newKeys[lang] || {});
  const keys = Object.keys(merged);
  const body = fmt(merged, keys).replace(/,([^\n]*)$/, '$1');
  const out = `window.ARENA_LANG = window.ARENA_LANG || {};\nwindow.ARENA_LANG.${lang} = {\n${body}\n};\n`;
  fs.writeFileSync(path.join(LANG_DIR, lang + '.js'), out, 'utf8');
  created.push(lang);
}

console.log('INJECTED:', injections.join(', ') || '(none)');
console.log('CREATED :', created.join(', ') || '(none)');
