// ============================================================
//  👤 غيداء (BE-04) — صفحة الأدمن + الشاشة الكبيرة  /#/admin
//  تنعرض على البروجكتر قدام الحضور، فالخط كبير وواضح. التفاصيل: docs/GAME.md
//  📄 المواصفات الكاملة (العناصر، النصوص، الحالات، معيار القبول): docs/SCREENS.md — الشاشتين 3 و 4
//
//  المطلوب:
//   1) api.onAdminChange(cb): ما فيه أدمن ← نموذج دخول (إيميل + كلمة مرور) ← api.adminSignIn
//        رسالة خطأ لو البيانات غلط. زر «خروج» ← api.adminSignOut
//   2) لوحة التحكم حسب game.status (api.subscribeGame):
//      lobby       عدد المشاركين وأسماؤهم (api.subscribePlayers) + زر «ابدأ السؤال 1»
//      question    عنوان السؤال + <Timer size="lg" endsAt=… /> + «جاوب 12 من 40» (api.subscribeAnswerStats)
//                  + زر «اكشف الجواب» ← api.revealQuestion()
//      reveal      توزيع الإجابات على الخيارات (أعمدة) + الجواب الصح + زر «الترتيب» ← api.showLeaderboard()
//      leaderboard أعلى 10 (api.subscribeLeaderboard(10)) + زر «السؤال التالي» ← api.startQuestion(index + 1)
//                  وفي آخر سؤال: زر «إنهاء المسابقة» ← api.endGame()
//      ended       منصة التتويج: أعلى 3
//   3) زر «تصفير اللعبة» (resetGame) — بعيد عن باقي الأزرار ومع تأكيد (confirm)، لأنه يمسح كل شي
//   4) (اختياري) رابط الدخول للمتسابقين + QR كبير في lobby
//
//  الأدوات:
//    import { CHALLENGES } from '../data/challenges';
//    import { api } from '../lib/api';
//    import Timer from '../components/Timer.jsx';
//  على الوهمي: أي إيميل وكلمة مرور تنقبل. افتح المتسابقين (/#/) في تبويبات ثانية.
// ============================================================
export default function Admin() {
  return <main>{/* TODO */}</main>;
}
