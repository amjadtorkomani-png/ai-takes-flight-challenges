// ============================================================
//  عقد الـ API (Contract) — وضع المسابقة المباشرة (docs/GAME.md)
//  الفرونت يستورد من هذا الملف فقط — ما أحد يستورد mock.js أو remote.js مباشرة.
//
//  mock   = شغّال بالكامل في المتصفح: افتح /#/admin في تبويب و /#/ في تبويبات ثانية وتتزامن.
//  remote = Firebase (👤 غيداء تكتب remote.js بنفس الدوال وأشكال البيانات بالضبط).
//  التحويل: VITE_API_MODE في .env.local (للجهاز) و .env.production (للنشر).
//
//  كل دوال subscribe* تستدعي callback فوراً بالقيمة الحالية، وبعدها مع كل تغيير،
//  وترجع دالة unsubscribe لازم تستدعيها عند الخروج (مثلاً في cleanup حق useEffect).
// ============================================================
import * as mock from './mock.js';

const MODE = import.meta.env.VITE_API_MODE || 'mock';
// remote.js (Firebase) يتحمّل بس في وضع remote:
//  - في mock ما يشتغل Firebase أصلاً ← ما يحتاج مفاتيح، والموقع ما يطيح لو .env.local ناقص
//  - ونسخة mock أخف (بدون مكتبة Firebase)
const impl = MODE === 'remote' ? await import('./remote.js') : mock;

/**
 * @typedef {'lobby'|'question'|'reveal'|'leaderboard'|'ended'} GameStatus
 * @typedef {{
 *   status: GameStatus,
 *   questionIndex: number,      // ترتيب السؤال في CHALLENGES (0..5)، و -1 في lobby
 *   questionId: number|null,    // id التحدي (1..6)
 *   startedAt: number|null,     // ms — وقت بداية السؤال حسب السيرفر
 *   endsAt: number|null,        // ms — وقت نهاية السؤال حسب السيرفر
 *   durationSec: number|null
 * }} Game
 * @typedef {{ id: string, name: string, score: number, rank: number, total: number }} Me
 * @typedef {{ id: string, name: string, score: number, rank: number }} LeaderRow
 * @typedef {{ id: string, name: string, score: number, joinedAt: number }} PlayerRow
 * @typedef {{ questionId: number, optionId: string, answeredAt: number, points: number|null }} Answer
 *          points = null لين الأدمن يكشف الجواب
 * @typedef {{ answered: number, players: number, byOption: Record<string, number> }} AnswerStats
 */

export const api = {
  // ─────────────── الوقت ───────────────
  /** الوقت الحالي حسب السيرفر (ms) — استخدمه للتايمر بدل Date.now() */
  serverNow: () => impl.serverNow(),

  // ─────────────── المتسابق ───────────────
  /**
   * دخول المتسابق باسمه (بدون كلمة مرور). يقدر يدخل أي وقت، ونقاطه تبدأ من 0.
   * @param {string} name  1..40 حرف
   * @returns {Promise<{ id: string, name: string }>}
   */
  joinGame: (name) => impl.joinGame(name),

  /** المتسابق الحالي على هذا الجهاز (أو null لو ما دخل) @returns {Promise<{id:string,name:string}|null>} */
  getMe: () => impl.getMe(),

  /** خروج من هذا الجهاز (يرجع لصفحة الاسم) */
  leaveGame: () => impl.leaveGame(),

  /** حالة اللعبة مباشرة @param {(game: Game) => void} cb @returns {() => void} */
  subscribeGame: (cb) => impl.subscribeGame(cb),

  /**
   * إرسال إجابة السؤال الحالي — مرة وحدة بس.
   * @param {{ questionId: number, optionId: string }} input
   * @returns {Promise<{ accepted: boolean, reason?: 'late'|'duplicate'|'not-open'|'not-joined' }>}
   */
  submitAnswer: (input) => impl.submitAnswer(input),

  /** إجابتي على سؤال معيّن (null لو ما جاوبت) — النقاط تظهر بعد الكشف @param {number} questionId @param {(a: Answer|null) => void} cb */
  subscribeMyAnswer: (questionId, cb) => impl.subscribeMyAnswer(questionId, cb),

  /** بياناتي: الاسم والنقاط والترتيب @param {(me: Me|null) => void} cb — null = انحذفت (الأدمن صفّر اللعبة) */
  subscribeMe: (cb) => impl.subscribeMe(cb),

  /** الترتيب @param {number} limit @param {(rows: LeaderRow[]) => void} cb */
  subscribeLeaderboard: (limit, cb) => impl.subscribeLeaderboard(limit, cb),

  // ─────────────── الأدمن ───────────────
  /**
   * دخول الأدمن بالإيميل وكلمة المرور (Firebase Auth).
   * في الوضع الوهمي: أي إيميل وكلمة مرور تنقبل (للتطوير فقط).
   * @returns {Promise<{ email: string }>}  يرمي خطأ لو البيانات غلط أو الحساب مو أدمن
   */
  adminSignIn: (email, password) => impl.adminSignIn(email, password),
  adminSignOut: () => impl.adminSignOut(),
  /** @param {(admin: {email:string}|null) => void} cb */
  onAdminChange: (cb) => impl.onAdminChange(cb),

  /** كل المتسابقين (للوبي) @param {(rows: PlayerRow[]) => void} cb */
  subscribePlayers: (cb) => impl.subscribePlayers(cb),

  /** كم واحد جاوب وتوزيع الإجابات على الخيارات @param {number} questionId @param {(s: AnswerStats) => void} cb */
  subscribeAnswerStats: (questionId, cb) => impl.subscribeAnswerStats(questionId, cb),

  /** يبدأ السؤال رقم index (0..5): status=question ويبدأ التايمر حسب durationSec */
  startQuestion: (index) => impl.startQuestion(index),
  /** يكشف الجواب: يحسب نقاط كل إجابة (scoring.js) ويضيفها لنقاط المتسابقين ← status=reveal */
  revealQuestion: () => impl.revealQuestion(),
  /** ← status=leaderboard */
  showLeaderboard: () => impl.showLeaderboard(),
  /** ← status=ended */
  endGame: () => impl.endGame(),
  /** ⚠️ يمسح كل المتسابقين والإجابات ويرجع lobby (للبروفة قبل الفعالية) */
  resetGame: () => impl.resetGame(),
};

export const API_MODE = MODE;
