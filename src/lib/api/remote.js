// ============================================================
//  👤 غيداء — هذا ملفك
//  اكتبي هنا الربط الحقيقي مع قاعدة البيانات.
//  لازم كل دالة ترجع نفس الشكل اللي في index.js (و mock.js كمثال شغّال).
//  التقنية: Firebase / Cloud Firestore  (npm install firebase)
//  الإعدادات من .env.local:  import.meta.env.VITE_FIREBASE_API_KEY / _AUTH_DOMAIN / _PROJECT_ID / _APP_ID
//  المجموعات: participants/{id}  ،  completions/{participantId}_{challengeId}
//  التفاصيل في docs/TASKS.md
// ============================================================

const notReady = (fn) => {
  throw new Error(`remote.${fn}() لسا ما انكتبت — استخدم VITE_API_MODE=mock`);
};

export async function registerParticipant(name) {
  return notReady('registerParticipant');
}

export async function recordCompletion({ participantId, challengeId, answerId, isCorrect }) {
  return notReady('recordCompletion');
}

export async function getCompletions(participantId) {
  return notReady('getCompletions');
}

export async function getOverview() {
  return notReady('getOverview');
}

// مباشر بـ onSnapshot — ترجع دالة الإيقاف (unsubscribe)
export function subscribeOverview(callback, onError) {
  return notReady('subscribeOverview');
}
