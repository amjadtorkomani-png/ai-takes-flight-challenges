// ============================================================
//  👤 غيداء (BE-02) — الربط الحقيقي مع Firebase
//  اكتبي هنا نفس دوال mock.js بالضبط وبنفس أشكال البيانات (موثقة في index.js).
//  التصميم الكامل: docs/GAME.md (المجموعات، الهوية، قواعد الأمان)
//
//  - npm install firebase
//  - الإعدادات: import.meta.env.VITE_FIREBASE_API_KEY / _AUTH_DOMAIN / _PROJECT_ID / _APP_ID
//  - المتسابق: signInAnonymously ← players/{uid}
//  - الأدمن: signInWithEmailAndPassword + التحقق من admins/{uid}
//  - الإجابة: answers/{uid}_{questionId} مع answeredAt = serverTimestamp()
//  - النقاط: calcPoints من ../scoring (لا تكتبي معادلة ثانية) — تنحسب في revealQuestion
//  - subscribe* ← onSnapshot وترجع unsubscribe
//  - serverNow: الوقت حسب السيرفر (احسبي الفرق بين ساعة الجهاز وساعة Firestore مرة وحدة عند الدخول)
// ============================================================

const notReady = (fn) => {
  throw new Error(`remote.${fn}() لسا ما انكتبت — استخدم VITE_API_MODE=mock`);
};

// الوقت
export const serverNow = () => Date.now(); // TODO: صحّحيها بفرق ساعة السيرفر

// المتسابق
export async function joinGame(name) { return notReady('joinGame'); }
export async function getMe() { return notReady('getMe'); }
export async function leaveGame() { return notReady('leaveGame'); }
export function subscribeGame(cb) { return notReady('subscribeGame'); }
export async function submitAnswer({ questionId, optionId }) { return notReady('submitAnswer'); }
export function subscribeMyAnswer(questionId, cb) { return notReady('subscribeMyAnswer'); }
export function subscribeMe(cb) { return notReady('subscribeMe'); }
export function subscribeLeaderboard(limit, cb) { return notReady('subscribeLeaderboard'); }

// الأدمن
export async function adminSignIn(email, password) { return notReady('adminSignIn'); }
export async function adminSignOut() { return notReady('adminSignOut'); }
export function onAdminChange(cb) { return notReady('onAdminChange'); }
export function subscribePlayers(cb) { return notReady('subscribePlayers'); }
export function subscribeAnswerStats(questionId, cb) { return notReady('subscribeAnswerStats'); }
export async function startQuestion(index) { return notReady('startQuestion'); }
export async function revealQuestion() { return notReady('revealQuestion'); }
export async function showLeaderboard() { return notReady('showLeaderboard'); }
export async function endGame() { return notReady('endGame'); }
export async function resetGame() { return notReady('resetGame'); }
