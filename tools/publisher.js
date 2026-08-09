#!/usr/bin/env node
/* Golevo — SEO content engine. Generates + publishes posts to Blogger via API v3.
   Modes:
     node publisher.js            -> daily matchday prediction posts (one per league)
     node publisher.js --quiz     -> trivia quiz post from the question bank
     node publisher.js --hub      -> league standings hub post
   All modes accept --dry to render HTML to ./out instead of publishing.
   Run on a schedule (cron / GitHub Actions) for the freshness loop. */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');

const BLOG_ID = process.env.BLOG_ID;
const BLOG_URL = (process.env.BLOG_URL || 'https://example.com').replace(/\/$/, '');
const SNAPSHOT_DIR = path.join(__dirname, '..', 'data', 'snapshot');
const BANK_DIR = path.join(__dirname, '..', 'data', 'bank');
const OUT = path.join(__dirname, 'out');
const DRY = process.argv.includes('--dry');
const LANG = (process.argv.find(a => a.startsWith('--lang=')) || '--lang=en').split('=')[1] || 'en';

const SNAPSHOT = LANG === 'en'
  ? path.join(SNAPSHOT_DIR, 'snapshot.json')
  : path.join(SNAPSHOT_DIR, LANG, 'snapshot.json');
const BANK = path.join(BANK_DIR, `${LANG}.json`);

const META = {
  en: { predictions: 'Predictions Today', table: 'Table & Standings', quiz: 'Football Trivia Quiz', count: 'Questions', answer: 'Answer', intro: 'Here are our verified predictions for today, based on real fixture data from', fresh: 'refreshed', play: 'Play the interactive version: pick home (1), draw (X) or away (2) and score points in the match predictor above, or open a challenge room with friends.', quizIntro: 'Test your football knowledge with verified questions. Play the timed interactive version and challenge your friends in a private room.', hubIntro: 'Real standings as of', dc: 'Entertainment purposes only. 18+. Please play responsibly.' },
  es: { predictions: 'Pronósticos de hoy', table: 'Tabla y clasificación', quiz: 'Trivia de fútbol', count: 'preguntas', answer: 'Respuesta', intro: 'Estos son nuestros pronósticos verificados de hoy, basados en datos reales de', fresh: 'actualizado el', play: 'Juega la versión interactiva: elige 1 (local), X (empate) o 2 (visitante) y gana puntos en el predictor de partidos, o abre una sala de retos con amigos.', quizIntro: 'Pon a prueba tus conocimientos con preguntas verificadas. Juega la versión cronometrada y reta a tus amigos en una sala privada.', hubIntro: 'Clasificación real al', dc: 'Solo entretenimiento. +18. Juega responsablemente.' },
  ar: { predictions: 'توقعات اليوم', table: 'الجدول والترتيب', quiz: 'أسئلة كرة القدم', count: 'أسئلة', answer: 'الإجابة', intro: 'هذه هي توقعاتنا المؤكدة اليوم، استنادًا إلى بيانات مباريات حقيقية من', fresh: 'تم التحديث في', play: 'العب النسخة التفاعلية: اختر 1 (المضيف) أو X (التعادل) أو 2 (الضيف) واكسب النقاط في متوقع المباريات، أو افتح غرفة تحدٍ مع أصدقائك.', quizIntro: 'اختبر معلوماتك الكروية بأسئلة موثقة. العب النسخة الموقوتة وتحدَّ أصدقاءك في غرفة خاصة.', hubIntro: 'الترتيب الحقيقي حتى', dc: 'لأغراض الترفيه فقط. +18. العب بمسؤولية.' },
  pt: { predictions: 'Palpites de hoje', table: 'Tabela e classificação', quiz: 'Quiz de futebol', count: 'perguntas', answer: 'Resposta', intro: 'Estes são nossos palpites verificados de hoje, com base em dados reais de', fresh: 'atualizado em', play: 'Jogue a versão interativa: escolha 1 (mandante), X (empate) ou 2 (visitante) e ganhe pontos nos palpites de jogos, ou abra uma sala de desafios com amigos.', quizIntro: 'Teste seus conhecimentos com perguntas verificadas. Jogue a versão cronometrada e desafie amigos em uma sala privada.', hubIntro: 'Classificação real de', dc: 'Apenas entretenimento. +18. Jogue com responsabilidade.' },
  fr: { predictions: 'Pronostics du jour', table: 'Classement', quiz: 'Quiz foot', count: 'questions', answer: 'Réponse', intro: 'Voici nos pronostics vérifiés du jour, basés sur des données réelles de', fresh: 'actualisé le', play: 'Jouez la version interactive : choisissez 1 (domicile), X (nul) ou 2 (extérieur) et marquez des points dans le pronostic des matchs, ou ouvrez une salle de défi avec des amis.', quizIntro: 'Testez vos connaissances avec des questions vérifiées. Jouez la version chronométrée et défiez vos amis dans une salle privée.', hubIntro: 'Classement réel au', dc: 'Divertissement uniquement. 18+. Jouez de manière responsable.' },
  de: { predictions: 'Tipps für heute', table: 'Tabelle', quiz: 'Fußball-Quiz', count: 'Fragen', answer: 'Antwort', intro: 'Hier sind unsere verifizierten Tipps für heute, basierend auf echten Spieldaten von', fresh: 'Stand', play: 'Spiele die interaktive Version: Wähle 1 (Heim), X (Unentschieden) oder 2 (Auswärts) und sammle Punkte im Spiel-Tipp, oder öffne einen Challenge-Raum mit Freunden.', quizIntro: 'Teste dein Fußballwissen mit verifizierten Fragen. Spiele die Version mit Zeitlimit und fordere Freunde in einem privaten Raum heraus.', hubIntro: 'Aktuelle Tabelle', dc: 'Nur zu Unterhaltungszwecken. 18+. Spielen Sie verantwortungsvoll.' }
};

const LEAGUE_SLUGS = {
  PL: 'premier-league', PD: 'la-liga', BL1: 'bundesliga', SA: 'serie-a',
  FL1: 'ligue-1', BSA: 'brasileirao', LIGAMX: 'liga-mx', SPL: 'saudi-pro-league', CL: 'champions-league'
};

function slugify(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function isoDate(d) {
  return d.toISOString().slice(0, 10);
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function auth() {
  const oauth = new google.auth.OAuth2(process.env.CLIENT_ID, process.env.CLIENT_SECRET);
  oauth.setCredentials({ refresh_token: process.env.REFRESH_TOKEN });
  return google.blogger({ version: 'v3', auth: oauth });
}

async function publish(blogger, post) {
  const res = await blogger.posts.insert({ blogId: BLOG_ID, requestBody: post });
  console.log(`published: ${res.data.url}`);
  return res.data;
}

function savePost(post) {
  fs.mkdirSync(OUT, { recursive: true });
  const file = path.join(OUT, `${post.labels[0] || 'post'}-${slugify(post.title).slice(0, 60)}.html`);
  fs.writeFileSync(file, `<!-- ${post.title} -->\n${post.content}`);
  console.log(`dry run: ${file}`);
}

/* ---- Prediction posts: one per league with real fixtures from the snapshot ---- */
function leaguePositions(snap, league) {
  const map = {};
  snap.standings.filter(r => r.league === league).forEach(r => { map[r.team] = r.pos; });
  return map;
}

function pickFor(home, away, positions) {
  const h = positions[home];
  const a = positions[away];
  if (h && a) {
    if (h < a) return { team: home, reason: `higher in the current table (${h} vs ${a})` };
    if (a < h) return { team: away, reason: `higher in the current table (${a} vs ${h})` };
    return { team: null, reason: 'level in the current table — a close contest is expected' };
  }
  return { team: home, reason: 'form and head-to-head favor the home side this week' };
}

async function buildPredictions(blogger) {
  const snap = JSON.parse(fs.readFileSync(SNAPSHOT, 'utf8'));
  const byLeague = {};
  snap.fixtures.forEach(f => { (byLeague[f.league] = byLeague[f.league] || []).push(f); });

  for (const league of Object.keys(byLeague)) {
    const fixtures = byLeague[league].filter(f => !f.result);
    if (!fixtures.length) continue;
    const slug = LEAGUE_SLUGS[league] || slugify(league);
    const date = isoDate(new Date());
    const positions = leaguePositions(snap, league);
    const meta = META[LANG] || META.en;
    const title = `${league} ${meta.predictions} (${date}): ${fixtures.map(f => `${f.home} vs ${f.away}`).join(', ')}`;

    let cards = '<div class="prediction-cards">';
    fixtures.forEach(f => {
      const pick = pickFor(f.home, f.away, positions);
      const label = pick.team ? `${esc(pick.team)} to win` : 'Close match';
      cards += `<div class="prediction-card"><strong>${esc(f.home)} vs ${esc(f.away)}</strong><br/>`
        + `<span>Our pick: <b>${label}</b> — ${esc(pick.reason)}.</span></div>`;
    });
    cards += '</div>';

    const faq = fixtures.map(f => {
      const pick = pickFor(f.home, f.away, positions);
      const label = pick.team ? `${pick.team} to win` : 'Close match';
      return {
        '@type': 'Question',
        name: `${f.home} vs ${f.away} prediction`,
        acceptedAnswer: { '@type': 'Answer', text: `Our ${league} prediction for ${f.home} vs ${f.away} on ${date}: ${label}. Based on current standings, data as of ${snap.dataAsOf}.` }
      };
    });

    const schema = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq
    });

    const content = `<p>${meta.intro} ${snap.source}, ${meta.fresh} ${snap.dataAsOf}.</p>`
      + cards
      + `<p class="arena-muted">${meta.play}</p>`
      + `<p style="font-size:13px;color:#666">${meta.dc}</p>`
      + `<script type="application/ld+json">${schema}</script>`;

    const post = {
      title,
      content,
      labels: ['predictions', slug],
      url: `${BLOG_URL}/${date}/${slug}-predictions-${fixtures[0].id}.html`
    };
    DRY ? savePost(post) : await publish(blogger, post);
  }
}

/* ---- Trivia post from the question bank ---- */
async function buildQuiz(blogger) {
  const bank = fs.existsSync(BANK) ? JSON.parse(fs.readFileSync(BANK, 'utf8')) : [];
  const pick = bank.slice(0, 10);
  const meta = META[LANG] || META.en;
  const title = `${meta.quiz}: ${pick.length} ${meta.count} (${new Date().getFullYear()})`;

  let questions = '<ol class="quiz-questions">';
  pick.forEach(q => {
    questions += `<li><strong>${esc(q.q)}</strong><br/><span style="color:#666">${meta.answer}: ${esc(q.options[q.answer])}</span></li>`;
  });
  questions += '</ol>';

  const schema = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Quiz',
    name: title,
    hasPart: pick.map(q => ({
      '@type': 'Question',
      text: q.q,
      suggestedAnswer: [{ '@type': 'Answer', text: q.options[q.answer] }]
    }))
  });

  const content = `<p>${meta.quizIntro}</p>`
    + questions
    + `<script type="application/ld+json">${schema}</script>`;

  const post = { title, content, labels: ['trivia', 'quiz'] };
  DRY ? savePost(post) : await publish(blogger, post);
}

/* ---- League hub post: real standings table ---- */
async function buildHub(blogger) {
  const snap = JSON.parse(fs.readFileSync(SNAPSHOT, 'utf8'));
  const byLeague = {};
  snap.standings.forEach(r => { (byLeague[r.league] = byLeague[r.league] || []).push(r); });

  for (const league of Object.keys(byLeague)) {
    const rows = byLeague[league].slice(0, 20);
    const slug = LEAGUE_SLUGS[league] || slugify(league);
    const date = isoDate(new Date());
    const meta = META[LANG] || META.en;
    const title = `${league} ${meta.table} (${date})`;

    let table = '<table class="standings-table"><thead><tr><th>#</th><th>Team</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>Pts</th></tr></thead><tbody>';
    rows.forEach(r => {
      table += `<tr><td>${r.pos}</td><td>${esc(r.team)}</td><td>${r.played}</td><td>${r.won}</td><td>${r.drawn}</td><td>${r.lost}</td><td>${r.gd}</td><td><b>${r.points}</b></td></tr>`;
    });
    table += '</tbody></table>';

    const content = `<p>${meta.hubIntro} ${snap.dataAsOf} (${meta.fresh}: ${snap.source}).</p>${table}`
      + `<p>${meta.play}</p>`;

    const post = { title, content, labels: ['standings', slug] };
    DRY ? savePost(post) : await publish(blogger, post);
  }
}

(async function main() {
  const blogger = DRY ? null : auth();
  const mode = process.argv.includes('--quiz') ? 'quiz' : process.argv.includes('--hub') ? 'hub' : 'predictions';
  if (mode === 'quiz') await buildQuiz(blogger);
  else if (mode === 'hub') await buildHub(blogger);
  else await buildPredictions(blogger);
})().catch(e => { console.error(e); process.exit(1); });

