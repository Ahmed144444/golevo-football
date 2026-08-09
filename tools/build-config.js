#!/usr/bin/env node
/* Golevo — regenerates app/js/config.js from config/site.config.json
   (single source of truth). Run after editing site.config.json. */
const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '..', 'config', 'site.config.json');
const out = path.join(__dirname, '..', 'app', 'js', 'config.js');

const cfg = JSON.parse(fs.readFileSync(src, 'utf8'));
const file = `/* Golevo — site config (AUTO-GENERATED from config/site.config.json; run: npm run build:config) */
window.ARENA = window.ARENA || {};
window.ARENA.config = ${JSON.stringify(cfg, null, 2)};
`;

fs.writeFileSync(out, file);
console.log('config.js regenerated');

