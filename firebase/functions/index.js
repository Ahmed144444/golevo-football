/* Golevo — Cloud Functions (V2 authoritative layer).
   - scoreRoom: server-side scoring of a room round (replaces client-side honor scoring).
   - activatePremium: Stripe webhook -> sets premium/{uid}.active so the client hides ads.
   Deploy: npm run deploy (from firebase/functions). */
const functions = require('firebase-functions/v2/https');
const admin = require('firebase-admin');

admin.initializeApp();
const db = admin.database();

const HASH_SALT = process.env.ARENA_ANSWER_SALT || 'arena:';

function hashAnswer(idx) {
  let s = HASH_SALT + idx;
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

exports.scoreRoom = functions.onCall(async (data, context) => {
  if (!context.auth) throw new functions.HttpsError('unauthenticated', 'sign in required');
  const code = String(data.code || '').toUpperCase();
  if (!/^[A-Z0-9]{4}$/.test(code)) throw new functions.HttpsError('invalid-argument', 'bad code');

  const roomRef = db.ref(`rooms/${code}`);
  const room = (await roomRef.once('value')).val();
  if (!room) throw new functions.HttpsError('not-found', 'room not found');
  if (room.host !== context.auth.uid) throw new functions.HttpsError('permission-denied', 'host only');

  const scores = {};
  const answers = room.answers || {};
  for (const uid of Object.keys(answers)) {
    let total = 0;
    for (const round of Object.keys(answers[uid])) {
      const a = answers[uid][round];
      const pack = (room.packs || {})[a.q];
      if (pack && hashAnswer(a.a) === pack.answerHash) total += 3;
    }
    scores[uid] = total;
  }

  await roomRef.update({ scores, status: 'results' });
  return { code, scores };
});

exports.activatePremium = functions.onRequest(async (req, res) => {
  const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
  const sig = req.headers['stripe-signature'];
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.rawBody, sig, secret);
  } catch (err) {
    return res.status(400).send(`Webhook error: ${err.message}`);
  }

  const obj = event.data.object;
  let uid = null;
  if (event.type === 'checkout.session.completed') {
    uid = obj.metadata && obj.metadata.uid;
  } else if (event.type === 'invoice.paid') {
    uid = obj.subscription_details && obj.subscription_details.metadata && obj.subscription_details.metadata.uid;
  }

  if (uid) {
    await db.ref(`premium/${uid}`).set({ active: true, since: admin.database.ServerValue.TIMESTAMP, plan: 'arena-pass' });
  }
  res.json({ received: true });
});

