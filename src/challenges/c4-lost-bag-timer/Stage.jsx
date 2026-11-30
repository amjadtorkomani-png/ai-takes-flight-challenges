// ============================================================
//  👤 أحمد — c4-lost-bag-timer
//  التصميم المرجعي: docs/reference/AI-Takes-Flight-Challenges__.pdf (صفحة 5)
//  المحتوى (النصوص والأرقام): src/data/challenges.js — لا تكتب نصوص هنا
//
//  Props (من ChallengeShell):
//    challenge  التحدي كامل
//    data       challenge.data — بيانات المحاكاة
//    answered   true بعد ما المشارك يجاوب
//    selected   id الخيار المختار
//
//  المطلوب:
//   - سلايدر data.slider (0–120، يبدأ 3)
//   - عنوان «اليوم N» يتغيّر مع السلايدر
//   - عمود لكل data.stages — يشتغل لما اليوم ≥ fromDay
//   - انتقال ناعم للأعمدة بـ gsap.to
//
//  GSAP: import { gsap, useGSAP } from '../../lib/gsap'  ← useGSAP مع scope: root
// ============================================================
import { useRef } from 'react';
import styles from './Stage.module.css';

export default function Stage({ challenge, data, answered, selected }) {
  const root = useRef(null);

  return <div ref={root} className={styles.stage}>{/* TODO */}</div>;
}
