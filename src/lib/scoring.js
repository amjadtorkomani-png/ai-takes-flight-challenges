// ============================================================
//  حساب النقاط — مشترك بين mock.js و remote.js (لا تكرروه في مكان ثاني)
//  القرار المعتمد (docs/GAME.md):
//   صح  ← من 1000 (فوراً) إلى 500 (آخر ثانية)
//   غلط / بعد الوقت / ما جاوب ← 0
//   تحدي بدون جواب صح (answer: null) ← 0
// ============================================================
import { DEFAULT_DURATION_SEC } from '../data/challenges';

export const MAX_POINTS = 1000;
export const MIN_CORRECT_POINTS = 500;
export const GRACE_MS = 2000; // سماحية تأخر الشبكة بعد نهاية الوقت

/** هل الخيار صح؟ (null = التحدي ما له جواب صح) */
export function isCorrect(challenge, optionId) {
  if (challenge.answer === null) return null;
  return optionId === challenge.answer;
}

export function durationMs(challenge) {
  return (challenge.durationSec ?? DEFAULT_DURATION_SEC) * 1000;
}

/**
 * @param {{ challenge: object, optionId: string, elapsedMs: number }} p
 *   elapsedMs = answeredAt − startedAt حسب ساعة السيرفر
 * @returns {number} النقاط
 */
export function calcPoints({ challenge, optionId, elapsedMs }) {
  const correct = isCorrect(challenge, optionId);
  if (!correct) return 0; // غلط أو بدون جواب صح
  const total = durationMs(challenge);
  if (elapsedMs < 0 || elapsedMs > total + GRACE_MS) return 0;
  const ratio = Math.min(elapsedMs, total) / total; // 0..1
  return Math.round(MAX_POINTS * (1 - ratio / 2));
}
