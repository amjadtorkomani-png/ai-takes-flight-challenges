// ============================================================
//  نسخة وهمية كاملة من اللعبة — بدون Firebase
//  البيانات في localStorage، والتزامن بين التبويبات عبر BroadcastChannel.
//  كل تبويب = متسابق مختلف (الهوية في sessionStorage)، فتقدر تختبر:
//    تبويب ← /#/admin   وتبويبين أو ثلاثة ← /#/
//  غيداء: هذا الملف مرجع للمنطق — remote.js يسوي نفس الشي على Firestore.
// ============================================================
import { CHALLENGES } from '../../data/challenges';
import { calcPoints, durationMs, GRACE_MS } from '../scoring';

const DB_KEY = 'atf.mock.db';
const ME_KEY = 'atf.mock.uid'; // sessionStorage: هوية لكل تبويب
const ADMIN_KEY = 'atf.mock.admin';

const LOBBY = { status: 'lobby', questionIndex: -1, questionId: null, startedAt: null, endsAt: null, durationSec: null };
const empty = () => ({ game: { ...LOBBY }, players: {}, answers: {} });

// ── تخزين آمن ──
const safe = (fn, fallback = null) => {
  try {
    return fn();
  } catch {
    return fallback;
  }
};
const load = () => safe(() => JSON.parse(localStorage.getItem(DB_KEY)), null) || empty();
const myId = () => safe(() => sessionStorage.getItem(ME_KEY));

// ── التزامن ──
const local = new EventTarget();
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('atf-mock') : null;
channel?.addEventListener('message', () => local.dispatchEvent(new Event('change')));
window.addEventListener('storage', (e) => e.key === DB_KEY && local.dispatchEvent(new Event('change')));

function save(db) {
  safe(() => localStorage.setItem(DB_KEY, JSON.stringify(db)));
  local.dispatchEvent(new Event('change'));
  channel?.postMessage('change');
}

/** اشتراك عام: يحسب القيمة من القاعدة ويستدعي cb لما تتغيّر فعلاً */
function watch(select, cb) {
  let last;
  const run = () => {
    const value = select(load());
    const key = JSON.stringify(value);
    if (key !== last) {
      last = key;
      cb(value);
    }
  };
  run();
  local.addEventListener('change', run);
  return () => local.removeEventListener('change', run);
}

const delay = (ms = 80) => new Promise((r) => setTimeout(r, ms));
const ranked = (db) =>
  Object.entries(db.players)
    .map(([id, p]) => ({ id, name: p.name, score: p.score }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'ar'))
    .map((p, i) => ({ ...p, rank: i + 1 }));

// ─────────────── الوقت ───────────────
export const serverNow = () => Date.now();

// ─────────────── المتسابق ───────────────
export async function joinGame(name) {
  await delay();
  const clean = String(name ?? '').trim();
  if (!clean || clean.length > 40) throw new Error('الاسم لازم يكون من 1 إلى 40 حرف');
  const db = load();
  let id = myId();
  if (!id || !db.players[id]) {
    id = crypto.randomUUID();
    safe(() => sessionStorage.setItem(ME_KEY, id));
  }
  db.players[id] = { name: clean, joinedAt: Date.now(), score: db.players[id]?.score ?? 0 };
  save(db);
  return { id, name: clean };
}

export async function getMe() {
  const id = myId();
  const p = id && load().players[id];
  return p ? { id, name: p.name } : null;
}

export async function leaveGame() {
  safe(() => sessionStorage.removeItem(ME_KEY));
}

export const subscribeGame = (cb) => watch((db) => db.game, cb);

export async function submitAnswer({ questionId, optionId }) {
  await delay();
  const id = myId();
  const db = load();
  if (!id || !db.players[id]) return { accepted: false, reason: 'not-joined' };
  const g = db.game;
  if (g.status !== 'question' || g.questionId !== questionId) return { accepted: false, reason: 'not-open' };
  const key = `${id}_${questionId}`;
  if (db.answers[key]) return { accepted: false, reason: 'duplicate' };
  const now = serverNow();
  if (now > g.endsAt + GRACE_MS) return { accepted: false, reason: 'late' };
  db.answers[key] = { uid: id, questionId, optionId, answeredAt: now, points: null };
  save(db);
  return { accepted: true };
}

export const subscribeMyAnswer = (questionId, cb) =>
  watch((db) => {
    const a = db.answers[`${myId()}_${questionId}`];
    return a ? { questionId: a.questionId, optionId: a.optionId, answeredAt: a.answeredAt, points: a.points } : null;
  }, cb);

export const subscribeMe = (cb) =>
  watch((db) => {
    const id = myId();
    if (!id || !db.players[id]) return null;
    const all = ranked(db);
    const me = all.find((p) => p.id === id);
    return { ...me, total: all.length };
  }, cb);

export const subscribeLeaderboard = (limit, cb) => watch((db) => ranked(db).slice(0, limit), cb);

// ─────────────── الأدمن ───────────────
const adminListeners = new Set();
const currentAdmin = () => safe(() => JSON.parse(sessionStorage.getItem(ADMIN_KEY)));
const notifyAdmin = () => adminListeners.forEach((cb) => cb(currentAdmin()));
function requireAdmin() {
  if (!currentAdmin()) throw new Error('لازم تسجّل دخول كأدمن');
}

export async function adminSignIn(email, password) {
  await delay();
  if (!email || !password) throw new Error('اكتب الإيميل وكلمة المرور');
  const admin = { email: String(email).trim() }; // ⚠️ الوهمي يقبل أي بيانات — للتطوير فقط
  safe(() => sessionStorage.setItem(ADMIN_KEY, JSON.stringify(admin)));
  notifyAdmin();
  return admin;
}

export async function adminSignOut() {
  safe(() => sessionStorage.removeItem(ADMIN_KEY));
  notifyAdmin();
}

export function onAdminChange(cb) {
  adminListeners.add(cb);
  cb(currentAdmin());
  return () => adminListeners.delete(cb);
}

export const subscribePlayers = (cb) =>
  watch(
    (db) =>
      Object.entries(db.players)
        .map(([id, p]) => ({ id, name: p.name, score: p.score, joinedAt: p.joinedAt }))
        .sort((a, b) => a.joinedAt - b.joinedAt),
    cb,
  );

export const subscribeAnswerStats = (questionId, cb) =>
  watch((db) => {
    const list = Object.values(db.answers).filter((a) => a.questionId === questionId);
    const byOption = {};
    list.forEach((a) => (byOption[a.optionId] = (byOption[a.optionId] || 0) + 1));
    return { answered: list.length, players: Object.keys(db.players).length, byOption };
  }, cb);

export async function startQuestion(index) {
  requireAdmin();
  const challenge = CHALLENGES[index];
  if (!challenge) throw new Error(`ما فيه سؤال رقم ${index}`);
  const db = load();
  const now = serverNow();
  db.game = {
    status: 'question',
    questionIndex: index,
    questionId: challenge.id,
    startedAt: now,
    endsAt: now + durationMs(challenge),
    durationSec: challenge.durationSec,
  };
  save(db);
}

export async function revealQuestion() {
  requireAdmin();
  const db = load();
  const g = db.game;
  if (g.status !== 'question') throw new Error('ما فيه سؤال مفتوح');
  const challenge = CHALLENGES[g.questionIndex];
  Object.values(db.answers)
    .filter((a) => a.questionId === g.questionId && a.points === null) // مرة وحدة بس
    .forEach((a) => {
      a.points = calcPoints({ challenge, optionId: a.optionId, elapsedMs: a.answeredAt - g.startedAt });
      if (db.players[a.uid]) db.players[a.uid].score += a.points;
    });
  db.game = { ...g, status: 'reveal' };
  save(db);
}

async function setStatus(status) {
  requireAdmin();
  const db = load();
  db.game = { ...db.game, status };
  save(db);
}
export const showLeaderboard = () => setStatus('leaderboard');
export const endGame = () => setStatus('ended');

export async function resetGame() {
  requireAdmin();
  save(empty());
}
