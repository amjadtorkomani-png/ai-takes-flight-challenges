// ============================================================
//  👤 غيداء (BE-02) — الربط الحقيقي مع Firebase
//  نفس دوال mock.js بالضبط وبنفس أشكال البيانات (موثقة في index.js).
//  التصميم الكامل: docs/GAME.md — وقواعد الأمان في firestore.rules
//
//  المجموعات:
//    games/live                 حالة اللعبة (الأدمن بس يكتب)
//    players/{uid}              name, joinedAt, score
//    answers/{uid}_{questionId} uid, questionId, optionId, answeredAt, points
//    admins/{uid}               ينشأ يدوي من Console
//    clock/{uid}                t — لحساب فرق ساعة الجهاز عن السيرفر (serverNow)
//
//  ملاحظة: endsAt ما ينحفظ — ينحسب من startedAt + durationSec
//  (startedAt = وقت السيرفر، فالكل يشوف نفس نهاية التايمر).
// ============================================================
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  collection,
  query,
  where,
  orderBy,
  limit as qLimit,
  getDoc,
  getDocs,
  getDocFromServer,
  setDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
  increment,
  writeBatch,
  getCountFromServer,
} from 'firebase/firestore';
import { CHALLENGES } from '../../data/challenges';
import { calcPoints, GRACE_MS } from '../scoring';
import { gameFromFirestore, questionStartFields, elapsedMs, toMillis } from './firestoreTime.js';

// ── الإعداد ──
const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
});
const auth = getAuth(app);
const db = getFirestore(app);

const gameRef = doc(db, 'games', 'live');
const playerRef = (uid) => doc(db, 'players', uid);
const answerRef = (uid, questionId) => doc(db, 'answers', `${uid}_${questionId}`);
const adminRef = (uid) => doc(db, 'admins', uid);
const clockRef = (uid) => doc(db, 'clock', uid);
const playersCol = collection(db, 'players');
const answersCol = collection(db, 'answers');

const LOBBY = { status: 'lobby', questionIndex: -1, questionId: null, startedAt: null, endsAt: null, durationSec: null };
const EST = { serverTimestamps: 'estimate' }; // قيمة تقريبية لين يرد السيرفر بدل null
const ms = toMillis;

/** ينتظر لين Firebase يعرف مين المستخدم (بعد تحديث الصفحة) */
const authReady = () => auth.authStateReady();
const playerUser = () => (auth.currentUser?.isAnonymous ? auth.currentUser : null);

/**
 * يشغّل اشتراك يحتاج uid المتسابق: يستنى الدخول، ولو تغيّر المستخدم يعيد الاشتراك.
 * subscribe(uid) يرجع unsubscribe. ولو ما فيه متسابق يستدعي onNoUser.
 */
function withPlayer(subscribe, onNoUser) {
  let inner = null;
  const stopAuth = onAuthStateChanged(auth, (user) => {
    inner?.();
    inner = null;
    if (user?.isAnonymous) inner = subscribe(user.uid);
    else onNoUser?.();
  });
  return () => {
    stopAuth();
    inner?.();
  };
}

// ─────────────── الوقت ───────────────
let clockOffset = 0; // ساعة السيرفر − ساعة الجهاز (ms)

/** يكتب serverTimestamp ويقراه، ويحسب الفرق بين ساعة الجهاز والسيرفر */
async function syncClock() {
  const user = auth.currentUser;
  if (!user) return;
  try {
    const before = Date.now();
    await setDoc(clockRef(user.uid), { t: serverTimestamp() });
    const snap = await getDocFromServer(clockRef(user.uid));
    const after = Date.now();
    const server = ms(snap.get('t'));
    if (server) clockOffset = server - (before + after) / 2;
  } catch (e) {
    console.warn('[remote] syncClock failed — using device clock', e);
  }
}

export const serverNow = () => Date.now() + clockOffset;

// ─────────────── المتسابق ───────────────
export async function joinGame(name) {
  const clean = String(name ?? '').trim();
  if (!clean || clean.length > 40) throw new Error('الاسم لازم يكون من 1 إلى 40 حرف');
  await authReady();
  let user = playerUser();
  if (!user) user = (await signInAnonymously(auth)).user;

  const ref = playerRef(user.uid);
  const existing = await getDoc(ref);
  if (existing.exists()) {
    await updateDoc(ref, { name: clean }); // راجع بنفس الجهاز: نقاطه تبقى
  } else {
    await setDoc(ref, { name: clean, joinedAt: serverTimestamp(), score: 0 });
  }
  await syncClock();
  return { id: user.uid, name: clean };
}

export async function getMe() {
  await authReady();
  const user = playerUser();
  if (!user) return null;
  const snap = await getDoc(playerRef(user.uid));
  if (!snap.exists()) return null;
  syncClock(); // بالخلفية — بعد تحديث الصفحة
  return { id: user.uid, name: snap.get('name') };
}

export async function leaveGame() {
  if (playerUser()) await signOut(auth);
}

export function subscribeGame(cb) {
  return onSnapshot(
    gameRef,
    (snap) => {
      cb(gameFromFirestore(snap.exists() ? snap.data(EST) : null));
    },
    (e) => console.error('[remote] subscribeGame', e),
  );
}

export async function submitAnswer({ questionId, optionId }) {
  await authReady();
  const user = playerUser();
  if (!user) return { accepted: false, reason: 'not-joined' };
  const [player, game, mine] = await Promise.all([
    getDoc(playerRef(user.uid)),
    getDoc(gameRef),
    getDoc(answerRef(user.uid, questionId)),
  ]);
  if (!player.exists()) return { accepted: false, reason: 'not-joined' };
  const g = game.exists() ? game.data() : LOBBY;
  if (g.status !== 'question' || g.questionId !== questionId) return { accepted: false, reason: 'not-open' };
  if (mine.exists()) return { accepted: false, reason: 'duplicate' };
  const endsAt = ms(g.startedAt) + g.durationSec * 1000;
  if (serverNow() > endsAt + GRACE_MS) return { accepted: false, reason: 'late' };

  try {
    await setDoc(answerRef(user.uid, questionId), {
      uid: user.uid,
      questionId,
      optionId,
      answeredAt: serverTimestamp(),
      points: null,
    });
    return { accepted: true };
  } catch (e) {
    // القواعد رفضت: غالباً انتهى الوقت أو جاوب من جهاز ثاني بنفس اللحظة
    console.warn('[remote] submitAnswer rejected', e);
    const again = await getDoc(answerRef(user.uid, questionId)).catch(() => null);
    return { accepted: false, reason: again?.exists() ? 'duplicate' : 'late' };
  }
}

export function subscribeMyAnswer(questionId, cb) {
  return withPlayer(
    (uid) =>
      onSnapshot(
        answerRef(uid, questionId),
        (snap) => {
          if (!snap.exists()) return cb(null);
          const a = snap.data(EST);
          cb({ questionId: a.questionId, optionId: a.optionId, answeredAt: ms(a.answeredAt), points: a.points ?? null });
        },
        (e) => console.error('[remote] subscribeMyAnswer', e),
      ),
    () => cb(null),
  );
}

/**
 * بياناتي + ترتيبي. الترتيب ينحسب بـ count (قراءة وحدة) بدل ما كل جوال يسمع لكل المتسابقين
 * — عشان ما نتعدى حد القراءات المجاني (50 ألف/يوم) مع حضور كثير.
 */
export function subscribeMe(cb) {
  return withPlayer(
    (uid) => {
      let stopped = false;
      let latest = null;
      let seq = 0;
      const publish = async () => {
        if (!latest) return;
        const mySeq = ++seq;
        const { name, score } = latest;
        try {
          const [above, all] = await Promise.all([
            getCountFromServer(query(playersCol, where('score', '>', score))),
            getCountFromServer(playersCol),
          ]);
          if (stopped || mySeq !== seq) return;
          cb({ id: uid, name, score, rank: above.data().count + 1, total: all.data().count });
        } catch (e) {
          console.error('[remote] subscribeMe rank', e);
          if (!stopped && mySeq === seq) cb({ id: uid, name, score, rank: 0, total: 0 });
        }
      };
      const stopMe = onSnapshot(
        playerRef(uid),
        (snap) => {
          if (!snap.exists()) {
            latest = null;
            seq++;
            return cb(null); // الأدمن صفّر اللعبة
          }
          latest = { name: snap.get('name'), score: snap.get('score') ?? 0 };
          publish();
        },
        (e) => console.error('[remote] subscribeMe', e),
      );
      // الترتيب يتغيّر لما الآخرين ياخذون نقاط — نعيد الحساب مع كل تغيير في حالة اللعبة
      const stopGame = onSnapshot(gameRef, () => publish(), () => {});
      return () => {
        stopped = true;
        stopMe();
        stopGame();
      };
    },
    () => cb(null),
  );
}

export function subscribeLeaderboard(limit, cb) {
  const q = query(playersCol, orderBy('score', 'desc'), qLimit(limit));
  return onSnapshot(
    q,
    (snap) =>
      cb(
        snap.docs.map((d, i) => ({ id: d.id, name: d.get('name'), score: d.get('score') ?? 0, rank: i + 1 })),
      ),
    (e) => console.error('[remote] subscribeLeaderboard', e),
  );
}

// ─────────────── الأدمن ───────────────
async function isAdminUser(user) {
  if (!user || user.isAnonymous) return false;
  try {
    return (await getDoc(adminRef(user.uid))).exists();
  } catch {
    return false;
  }
}

async function requireAdmin() {
  await authReady();
  if (!(await isAdminUser(auth.currentUser))) throw new Error('لازم تسجّل دخول كأدمن');
}

export async function adminSignIn(email, password) {
  if (!email || !password) throw new Error('اكتب الإيميل وكلمة المرور');
  let user;
  try {
    user = (await signInWithEmailAndPassword(auth, String(email).trim(), password)).user;
  } catch {
    throw new Error('البيانات غلط');
  }
  if (!(await isAdminUser(user))) {
    await signOut(auth);
    throw new Error('الحساب مو أدمن');
  }
  await syncClock();
  return { email: user.email };
}

export async function adminSignOut() {
  if (auth.currentUser && !auth.currentUser.isAnonymous) await signOut(auth);
}

export function onAdminChange(cb) {
  let seq = 0;
  return onAuthStateChanged(auth, async (user) => {
    const mySeq = ++seq;
    const ok = await isAdminUser(user);
    if (mySeq !== seq) return;
    if (ok) syncClock();
    cb(ok ? { email: user.email } : null);
  });
}

export function subscribePlayers(cb) {
  const q = query(playersCol, orderBy('joinedAt', 'asc'));
  return onSnapshot(
    q,
    (snap) =>
      cb(
        snap.docs.map((d) => {
          const p = d.data(EST);
          return { id: d.id, name: p.name, score: p.score ?? 0, joinedAt: ms(p.joinedAt) ?? 0 };
        }),
      ),
    (e) => console.error('[remote] subscribePlayers', e),
  );
}

export function subscribeAnswerStats(questionId, cb) {
  let answers = null;
  let players = null;
  const emit = () => {
    if (answers === null || players === null) return;
    const byOption = {};
    answers.forEach((a) => (byOption[a.optionId] = (byOption[a.optionId] || 0) + 1));
    cb({ answered: answers.length, players, byOption });
  };
  const stopAnswers = onSnapshot(
    query(answersCol, where('questionId', '==', questionId)),
    (snap) => {
      answers = snap.docs.map((d) => d.data());
      emit();
    },
    (e) => console.error('[remote] subscribeAnswerStats', e),
  );
  const stopPlayers = onSnapshot(
    playersCol,
    (snap) => {
      players = snap.size;
      emit();
    },
    (e) => console.error('[remote] subscribeAnswerStats players', e),
  );
  return () => {
    stopAnswers();
    stopPlayers();
  };
}

export async function startQuestion(index) {
  await requireAdmin();
  const challenge = CHALLENGES[index];
  if (!challenge) throw new Error(`ما فيه سؤال رقم ${index}`);
  await setDoc(gameRef, questionStartFields({ index, challenge, serverTimestamp }));
}

/** كتابة على دفعات (Firestore يسمح 500 عملية بالدفعة الوحدة) */
async function commitInChunks(ops) {
  for (let i = 0; i < ops.length; i += 400) {
    const batch = writeBatch(db);
    ops.slice(i, i + 400).forEach((op) => op(batch));
    await batch.commit();
  }
}

export async function revealQuestion() {
  await requireAdmin();
  const game = await getDoc(gameRef);
  const g = game.exists() ? game.data() : LOBBY;
  if (g.status !== 'question') throw new Error('ما فيه سؤال مفتوح');
  const challenge = CHALLENGES[g.questionIndex];

  const snap = await getDocs(
    query(answersCol, where('questionId', '==', g.questionId), where('points', '==', null)), // مرة وحدة بس
  );
  const ops = [];
  snap.docs.forEach((d) => {
    const a = d.data();
    const points = calcPoints({ challenge, optionId: a.optionId, elapsedMs: elapsedMs(a.answeredAt, g.startedAt) });
    ops.push((b) => b.update(d.ref, { points }));
    if (points > 0) ops.push((b) => b.update(playerRef(a.uid), { score: increment(points) }));
  });
  await commitInChunks(ops);
  await updateDoc(gameRef, { status: 'reveal' });
}

async function setStatus(status) {
  await requireAdmin();
  await updateDoc(gameRef, { status });
}
export const showLeaderboard = () => setStatus('leaderboard');
export const endGame = () => setStatus('ended');

export async function resetGame() {
  await requireAdmin();
  const [players, answers] = await Promise.all([getDocs(playersCol), getDocs(answersCol)]);
  const ops = [...answers.docs, ...players.docs].map((d) => (b) => b.delete(d.ref));
  await commitInChunks(ops);
  await setDoc(gameRef, { status: 'lobby', questionIndex: -1, questionId: null, startedAt: null, durationSec: null });
}
