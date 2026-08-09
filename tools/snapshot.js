#!/usr/bin/env node
/* Golevo — daily data snapshot builder.
   Pulls real fixtures + standings from football-data.org (free tier), merges the trivia
   question bank, and writes data/snapshot/snapshot.json for the client (zero rate-limit cost
   to visitors). Run daily via cron / GitHub Actions.
   Usage: node snapshot.js */
require('dotenv').config();
const fs = require('fs');
const path = require('path');

const API = 'https://api.football-data.org/v4';
const KEY = process.env.FOOTBALL_DATA_KEY;
const COMPETITIONS = (process.env.SNAPSHOT_COMPETITIONS || 'PL,PD,BL1,SA,FL1')
  .split(',').map(s => s.trim()).filter(Boolean);

const OUT = path.join(__dirname, '..', 'data', 'snapshot');
const BANK = path.join(__dirname, '..', 'data', 'bank');
const LANG = (process.argv.find(a => a.startsWith('--lang=')) || '--lang=en').split('=')[1] || 'en';

function todayISO() {
  const d = new Date();
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 10);
}

async function fetchJSON(url, token) {
  const res = await fetch(url, { headers: token ? { 'X-Auth-Token': token } : {} });
  if (res.status === 429) throw new Error('rate limited');
  if (!res.ok) throw new Error(`http ${res.status}: ${url}`);
  return res.json();
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function buildSnapshot() {
  if (!KEY) throw new Error('FOOTBALL_DATA_KEY not set');

  const date = todayISO();
  const fixtures = [];
  const standings = [];

  for (const comp of COMPETITIONS) {
    try {
      const [fData, sData] = await Promise.all([
        fetchJSON(`${API}/competitions/${comp}/matches?date=${date}&status=SCHEDULED`, KEY),
        fetchJSON(`${API}/competitions/${comp}/standings`, KEY)
      ]);
      (fData.matches || []).forEach(m => {
        const ht = m.homeTeam || {};
        const at = m.awayTeam || {};
        const ft = m.score && m.score.fullTime;
        fixtures.push({
          id: String(m.id),
          league: comp,
          home: ht.name || 'TBD',
          away: at.name || 'TBD',
          date: m.utcDate,
          result: ft && ft.home !== null ? `${ft.home}:${ft.away}` : null
        });
      });
      const table = (sData.standings && sData.standings[0] && sData.standings[0].table) || [];
      table.forEach(r => {
        standings.push({
          league: comp,
          pos: r.position,
          team: r.team && r.team.name,
          played: r.playedGames,
          won: r.won,
          drawn: r.draw,
          lost: r.lost,
          gd: r.goalDifference,
          points: r.points
        });
      });
    } catch (e) {
      console.warn(`skip ${comp}: ${e.message}`);
    }
    await sleep(1200); /* stay inside free-tier rate limits */
  }

  const bankFile = path.join(BANK, `${LANG}.json`);
  const questionBank = fs.existsSync(bankFile) ? JSON.parse(fs.readFileSync(bankFile, 'utf8')) : [];

  const snapshot = {
    dataAsOf: new Date().toISOString(),
    generatedAt: new Date().toISOString(),
    lang: LANG,
    source: 'football-data.org',
    competitions: COMPETITIONS,
    fixtures,
    standings,
    questionBank
  };

  const target = LANG === 'en'
    ? path.join(OUT, 'snapshot.json')
    : path.join(OUT, LANG, 'snapshot.json');
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(snapshot, null, 2));
  console.log(`${target}: ${fixtures.length} fixtures, ${standings.length} standing rows, ${questionBank.length} questions`);
}

buildSnapshot().catch(e => { console.error(e); process.exit(1); });

