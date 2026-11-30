// ============================================================
//  👤 أحمد — c1-overhead-bin
//  التصميم المرجعي: docs/reference/AI-Takes-Flight-Challenges__.pdf (صفحة 2)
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
//   - 3 كبائن (29، 27، 24) كل وحدة 8 خانات — من data.bins
//   - كل شنطة تاخذ size خانات وبلونها
//   - سحب وإفلات داخل نفس الكبينة (Draggable من lib/gsap) مع snap للخانات
//   - شنطتك (خانتين) تدخل لما تتوفر خانتين متتاليتين
//   - علامة «كرسيك هنا» على صف 29
//   - locked = true ← اقفل السحب
//
//  GSAP: import { gsap, useGSAP } from '../../lib/gsap'  ← useGSAP مع scope: root
// ============================================================
import { useRef } from 'react';
import styles from './Stage.module.css';

export default function Stage({ challenge, data, locked, revealed, selected }) {
  const root = useRef(null);

  return <div ref={root} className={styles.stage}>{/* TODO */}</div>;
}
