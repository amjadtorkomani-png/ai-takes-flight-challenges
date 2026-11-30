// ============================================================
//  تحويل الوقت بين Firestore والفرونت — لـ remote.js (غيداء)
//
//  المشكلة: قواعد الأمان تحسب نهاية الوقت بـ  game().startedAt + duration.value(...)
//  فلازم startedAt في games/live ينحفظ كـ Timestamp (مو رقم)، وإلا كل الإجابات تنرفض.
//  أما الفرونت (عقد api/index.js) فيتعامل مع الوقت كرقم بالملي ثانية.
//  هذا الملف يترجم بينهم — بدون أي مكتبة، فيشتغل مع أي نسخة من firebase.
//
//  الاستخدام في remote.js:
//    import { serverTimestamp } from 'firebase/firestore';
//    import { gameFromFirestore, questionStartFields, elapsedMs } from './firestoreTime.js';
//
//    // startQuestion(index)
//    await updateDoc(gameRef, questionStartFields({ index, challenge: CHALLENGES[index], serverTimestamp }));
//
//    // subscribeGame(cb)  ⚠️ لاحظي { serverTimestamps: 'estimate' }
//    onSnapshot(gameRef, (snap) => cb(gameFromFirestore(snap.data({ serverTimestamps: 'estimate' }))));
//
//    // revealQuestion — نقاط كل إجابة
//    calcPoints({ challenge, optionId: a.optionId, elapsedMs: elapsedMs(a.answeredAt, game.startedAt) });
// ============================================================

const DEFAULT_DURATION_SEC = 30;

/**
 * أي قيمة وقت ← رقم بالملي ثانية (أو null)
 * يقبل: Firestore Timestamp، Date، رقم، أو {seconds, nanoseconds}
 */
export function toMillis(value) {
  if (value == null) return null;
  if (typeof value === 'number') return value;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (value instanceof Date) return value.getTime();
  if (typeof value.seconds === 'number') return value.seconds * 1000 + Math.floor((value.nanoseconds || 0) / 1e6);
  return null;
}

/**
 * مستند games/live من Firestore ← شكل Game في العقد (أرقام ms + endsAt محسوب)
 * ⚠️ اقرئي المستند بـ snap.data({ serverTimestamps: 'estimate' }):
 *    بدونها، الأدمن يشوف startedAt = null أول لحظة بعد startQuestion (قبل رد السيرفر) فيختفي التايمر.
 */
export function gameFromFirestore(data) {
  if (!data) return { status: 'lobby', questionIndex: -1, questionId: null, startedAt: null, endsAt: null, durationSec: null };
  const startedAt = toMillis(data.startedAt);
  const durationSec = data.durationSec ?? null;
  return {
    status: data.status ?? 'lobby',
    questionIndex: data.questionIndex ?? -1,
    questionId: data.questionId ?? null,
    startedAt,
    endsAt: startedAt != null && durationSec != null ? startedAt + durationSec * 1000 : null,
    durationSec,
  };
}

/**
 * الحقول اللي تنكتب في games/live عند بداية سؤال.
 * startedAt = serverTimestamp() ← Timestamp حسب ساعة السيرفر (هذا اللي تحتاجه القواعد).
 * durationSec رقم صحيح (القواعد تستخدمه في duration.value).
 * @param {{ index: number, challenge: object, serverTimestamp: () => any }} p
 */
export function questionStartFields({ index, challenge, serverTimestamp }) {
  return {
    status: 'question',
    questionIndex: index,
    questionId: challenge.id,
    durationSec: Math.round(challenge.durationSec ?? DEFAULT_DURATION_SEC),
    startedAt: serverTimestamp(),
  };
}

/** كم ملي ثانية بين بداية السؤال والإجابة (حسب ساعة السيرفر) — يدخل في calcPoints */
export function elapsedMs(answeredAt, startedAt) {
  const a = toMillis(answeredAt);
  const s = toMillis(startedAt);
  return a == null || s == null ? Infinity : a - s; // Infinity ← calcPoints يعطي 0
}
