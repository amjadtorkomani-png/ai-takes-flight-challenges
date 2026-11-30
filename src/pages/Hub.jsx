// ============================================================
//  👤 أحمد (FE-07) — الصفحة الرئيسية + تسجيل الاسم  /#/
//  التصميم: نفس روح بطاقة التحدي (docs/reference) + هوية tokens.css
//
//  المطلوب:
//   1) ما فيه مشارك (getParticipant() = null) ← نموذج الاسم
//        - الاسم إلزامي، يتشال الفراغ من الأطراف، حد أقصى 60 حرف
//        - api.registerParticipant(name) ← setParticipant(p)
//        - زر «ابدأ» يتقفل وقت الإرسال، ورسالة خطأ لو فشل
//        - بعد التسجيل: لو فيه location.state?.next (جاي من رابط تحدي) ← navigate(next)
//   2) فيه مشارك ← «أهلاً {الاسم}» + الفصول الثلاثة (CHAPTERS) وتحت كل فصل تحدياته (CHALLENGES)
//        - رابط لكل تحدي: /c/:id — كل التحديات مفتوحة بأي ترتيب
//        - ✓ على اللي خلّصها (api.getCompletions) + عدّاد «3 / 6»
//   3) زر صغير «مو أنت؟ غيّر الاسم» ← clearParticipant()
//
//  الأدوات الجاهزة:
//    import { useLocation, useNavigate, Link } from 'react-router-dom';
//    import { CHAPTERS, CHALLENGES } from '../data/challenges';
//    import { api } from '../lib/api';
//    import { getParticipant, setParticipant, clearParticipant } from '../lib/session';
//
//  للتجربة لين تخلص: افتح /#/c/1?dev (يفتح التحدي بدون اسم)
// ============================================================
export default function Hub() {
  return <main>{/* TODO */}</main>;
}
