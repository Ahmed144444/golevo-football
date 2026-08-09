#!/usr/bin/env node
/* Golevo — clones the freshly built EN snapshot into the deployed app/data/ dir and
   into data/snapshot/<lang>/ for every language, swapping in each language's bank.
   Run after `node snapshot.js --lang=en`. */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const BANK = path.join(ROOT, 'data', 'bank');
const SNAP_DIR = path.join(ROOT, 'data', 'snapshot');
const APP_DATA = path.join(ROOT, 'app', 'data');

const en = JSON.parse(fs.readFileSync(path.join(SNAP_DIR, 'snapshot.json'), 'utf8'));
const langs = fs.readdirSync(BANK).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));

for (const L of langs) {
  const bank = JSON.parse(fs.readFileSync(path.join(BANK, `${L}.json`), 'utf8'));
  const snap = Object.assign({}, en, { lang: L, questionBank: bank });
  const targets = [
    L === 'en' ? path.join(APP_DATA, 'snapshot.json') : path.join(APP_DATA, L, 'snapshot.json'),
    L === 'en' ? path.join(SNAP_DIR, 'snapshot.json') : path.join(SNAP_DIR, L, 'snapshot.json')
  ];
  targets.forEach(target => {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, JSON.stringify(snap, null, 2));
  });
  console.log(`${L}: ${snap.fixtures.length} fixtures, ${bank.length} questions`);
}
