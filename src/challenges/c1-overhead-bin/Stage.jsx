// ============================================================
//  👤 مؤيد — c1-overhead-bin
//  التصميم المرجعي: docs/reference/AI-Takes-Flight-Challenges__.pdf (صفحة 2)
//  المحتوى (النصوص والأرقام): src/data/challenges.js — لا تكتب نصوص هنا
//
//  Props (من ChallengeShell):
//    challenge  التحدي كامل
//    data       challenge.data — بيانات المحاكاة
//    answered   true بعد ما المشارك يجاوب
//    selected   id الخيار المختار
//
//  المطلوب:
//   - 3 كبائن (29، 27، 24) كل وحدة 8 خانات — من data.bins
//   - كل شنطة تاخذ size خانات وبلونها
//   - سحب وإفلات داخل نفس الكبينة (Draggable من lib/gsap) مع snap للخانات
//   - شنطتك (خانتين) تدخل لما تتوفر خانتين متتاليتين
//   - علامة «كرسيك هنا» على صف 29
//   - answered = true ← اقفل السحب
//
//  GSAP: import { gsap, useGSAP } from '../../lib/gsap'  ← useGSAP مع scope: root
// ============================================================
import { useRef } from 'react';
import styles from './Stage.module.css';

export default function Stage({ challenge, data, answered, selected }) {
  const root = useRef(null);

  return <div ref={root} className={styles.stage}>{/* TODO */}</div>;
}
