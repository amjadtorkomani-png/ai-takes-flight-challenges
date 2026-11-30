// ============================================================
//  👤 مؤيد — c3-read-the-tag
//  التصميم المرجعي: docs/reference/AI-Takes-Flight-Challenges__.pdf (صفحة 4)
//  المحتوى (النصوص والأرقام): src/data/challenges.js — لا تكتب نصوص هنا
//
//  Props (من ChallengeShell):
//    challenge  التحدي كامل
//    data       challenge.data — بيانات المحاكاة
//    answered   true بعد ما المشارك يجاوب
//    selected   id الخيار المختار
//
//  المطلوب:
//   - بطاقة الشنطة: data.airport + data.tagNumber + مربع ؟
//   - شبكة بكسلات gridCols×gridRows: الظاهر من data.visiblePixels والباقي مقطوع (خط متعرّج + ؟)
//   - answered = true ← اعرض الاحتمالات data.possibleDigits فوق الجزء المقطوع
//
//  GSAP: import { gsap, useGSAP } from '../../lib/gsap'  ← useGSAP مع scope: root
// ============================================================
import { useRef } from 'react';
import styles from './Stage.module.css';

export default function Stage({ challenge, data, answered, selected }) {
  const root = useRef(null);

  return <div ref={root} className={styles.stage}>{/* TODO */}</div>;
}
