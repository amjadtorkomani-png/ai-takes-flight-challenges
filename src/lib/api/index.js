// ============================================================
//  عقد الـ API (Contract) — الفرونت اند يستخدم هذا الملف فقط
//  ما أحد يستورد mock.js أو remote.js مباشرة.
//
//  غيداء: مهمتك تكتبي remote.js بنفس الدوال ونفس أشكال البيانات بالضبط،
//  وبعدها نحوّل VITE_API_MODE=remote وكل شي يشتغل بدون ما نلمس الفرونت.
// ============================================================
import * as mock from './mock.js';
import * as remote from './remote.js';

const MODE = import.meta.env.VITE_API_MODE || 'mock';
const impl = MODE === 'remote' ? remote : mock;

/**
 * @typedef {{ id: string, name: string, createdAt: string }} Participant
 * @typedef {{ challengeId: number, answerId: string, isCorrect: boolean, completedAt: string }} Completion
 */

export const api = {
  /**
   * يسجّل مشارك جديد بالاسم.
   * @param {string} name
   * @returns {Promise<Participant>}
   */
  registerParticipant: (name) => impl.registerParticipant(name),

  /**
   * يسجّل إن المشارك حل تحدي. تُستدعى مرة وحدة أول ما يجاوب.
   * لو نفس المشارك جاوب نفس التحدي مرة ثانية → تجاهل (أول إجابة هي المعتمدة).
   * @param {{ participantId: string, challengeId: number, answerId: string, isCorrect: boolean }} input
   * @returns {Promise<Completion>}
   */
  recordCompletion: (input) => impl.recordCompletion(input),

  /**
   * التحديات اللي خلّصها مشارك معيّن (عشان نحط ✓ في الصفحة الرئيسية).
   * @param {string} participantId
   * @returns {Promise<Completion[]>}
   */
  getCompletions: (participantId) => impl.getCompletions(participantId),

  /**
   * لوحة المتابعة للمنظمين: كل المشاركين وكم تحدي حلّوا.
   * @returns {Promise<Array<{ id: string, name: string, completed: number, correct: number, challengeIds: number[] }>>}
   */
  getOverview: () => impl.getOverview(),

  /**
   * نفس getOverview بس مباشر: يستدعي callback كل ما تتغيّر البيانات.
   * في Firestore: onSnapshot (يقرأ مرة، وبعدها التغييرات بس — يوفّر حد القراءات المجاني).
   * @param {(rows: Awaited<ReturnType<typeof api.getOverview>>) => void} callback
   * @param {(err: Error) => void} [onError]
   * @returns {() => void} دالة لإيقاف الاشتراك (استدعِها عند الخروج من الصفحة)
   */
  subscribeOverview: (callback, onError) => impl.subscribeOverview(callback, onError),
};

export const API_MODE = MODE;
