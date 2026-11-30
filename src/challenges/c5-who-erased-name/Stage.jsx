// ============================================================
//  👤 أحمد — c5-who-erased-name
//  التصميم المرجعي: docs/reference/AI-Takes-Flight-Challenges__.pdf (صفحة 6)
//  المحتوى (النصوص والأرقام): src/data/challenges.js — لا تكتب نصوص هنا
//
//  Props (من ChallengeShell):
//    challenge  التحدي كامل
//    data       challenge.data — بيانات المحاكاة
//    answered   true بعد ما المشارك يجاوب
//    selected   id الخيار المختار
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

export default function Stage({ challenge, data, answered, selected }) {
  const root = useRef(null);

  return <div ref={root} className={styles.stage}>{/* TODO */}</div>;
}
