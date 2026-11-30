// ============================================================
//  👤 مؤيد — c2-who-opened-bin
//  التصميم المرجعي: docs/reference/AI-Takes-Flight-Challenges__.pdf (صفحة 3)
//  المحتوى (النصوص والأرقام): src/data/challenges.js — لا تكتب نصوص هنا
//
//  Props (من ChallengeShell):
//    challenge  التحدي كامل
//    data       challenge.data — بيانات المحاكاة
//    answered   true بعد ما المشارك يجاوب
//    selected   id الخيار المختار
//
//  المطلوب:
//   - مشهد gsap.timeline: الأنوار تطفي ← كبينة 24 تنفتح ← تتقفل بهدوء
//   - زر «شوف مرة ثانية» يعيد المشهد
//   - answered = true ← اعرض 186 راكب و4 مضيفين (data.passengers / data.crew)
//
//  GSAP: import { gsap, useGSAP } from '../../lib/gsap'  ← useGSAP مع scope: root
// ============================================================
import { useRef } from 'react';
import styles from './Stage.module.css';

export default function Stage({ challenge, data, answered, selected }) {
  const root = useRef(null);

  return <div ref={root} className={styles.stage}>{/* TODO */}</div>;
}
