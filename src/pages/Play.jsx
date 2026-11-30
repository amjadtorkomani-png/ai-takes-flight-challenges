// ============================================================
//  👤 مدير المشروع (PL-06) — شاشة المتسابق أثناء اللعبة  /#/play
//  تتبع حالة اللعبة مباشرة (api.subscribeGame) وتعرض الشاشة المناسبة. التفاصيل: docs/GAME.md
//  📄 المواصفات الكاملة (العناصر، النصوص، الحالات، معيار القبول): docs/SCREENS.md — الشاشة 2
//
//  المطلوب:
//   0) api.getMe() = null ← navigate('/') (لازم يدخل باسمه أول)
//      api.subscribeMe(cb): لو صار null (الأدمن صفّر اللعبة) ← navigate('/')
//
//   حسب game.status:
//   lobby       «أهلاً {الاسم} 👋 — انتظر بداية المسابقة» + عدد المشاركين (اختياري)
//   question    <ChallengeShell phase="question" endsAt={game.endsAt} selected=… onSelect=…/>
//                 - challenge = CHALLENGES[game.questionIndex]
//                 - onSelect ← api.submitAnswer({ questionId: game.questionId, optionId })
//                 - selected من api.subscribeMyAnswer(game.questionId) (عشان لو حدّث الصفحة تبقى إجابته)
//                 - key={game.questionId} على القشرة عشان تتصفّر مع كل سؤال
//   reveal      نفس القشرة بـ phase="reveal" و points من إجابتي (answer.points)
//   leaderboard ترتيبي ونقاطي (api.subscribeMe) + أعلى 5 (api.subscribeLeaderboard(5))
//   ended       ترتيبي النهائي 🏆 + أعلى 3
//
//  الأدوات:
//    import { CHALLENGES } from '../data/challenges';
//    import { api } from '../lib/api';
//    import ChallengeShell from '../components/ChallengeShell.jsx';
//  تذكير: كل subscribe ترجع دالة إيقاف ← استدعِها في cleanup حق useEffect
// ============================================================
export default function Play() {
  return <main>{/* TODO */}</main>;
}
