// ============================================================
//  👤 أحمد — c5-who-erased-name
//  التصميم المرجعي: docs/reference/AI-Takes-Flight-Challenges__.pdf (صفحة 6)
//  المحتوى (النصوص والأرقام): src/data/challenges.js — لا تكتب نصوص هنا
//
//  Props (من ChallengeShell):
//    challenge  التحدي كامل
//    data       challenge.data — بيانات المحاكاة
//    locked     true لما ينقفل التفاعل (جاوب، أو خلص الوقت، أو انكشف الجواب) ← وقّف السحب/الأزرار
//    revealed   true بعد ما الأدمن يكشف الجواب ← اعرض الشرح البصري (مثل كشف نقطة أسبوع 5)
//    selected   id الخيار اللي اختاره المتسابق أو null
//
//  ⏱️ وضع المسابقة: عند المتسابق durationSec ثانية بس (data.js) — خلّ المحاكاة سريعة وواضحة.
//  للتجربة: npm run dev ثم افتح /#/dev/c/<رقم التحدي> (فيها أزرار تبدّل بين السؤال والكشف)
//
//  المطلوب:
//   - كرت الملف بعنوان data.fileTitle
//   - سطر لكل data.editors (القسم + الاسم)
//   - زر «احفظ مرة ثانية»: عشوائياً مين حفظ آخر واحد ← ✓ موجود / ✕ اختفى
//   - زر «من جديد ↺» يرجّع الحالة
//
//  GSAP: import { gsap, useGSAP } from '../../lib/gsap'  ← useGSAP مع scope: root
// ============================================================
import { useRef } from 'react';
import styles from './Stage.module.css';

export default function Stage({ challenge, data, locked, revealed, selected }) {
  const root = useRef(null);

  return <div ref={root} className={styles.stage}>{/* TODO */}</div>;
}
