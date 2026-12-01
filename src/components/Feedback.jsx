// ============================================================
//  ✅ مشترك (أي تعديل يمر على مدير المشروع) — بطاقة الكشف — حسب فيغما (A4 · A4b)
//  4 حالات: إجابة صحيحة! / إجابة غلط / خلص الوقت / للنقاش (تحدي 2: answer = null، بدون نقاط)
//  Props: challenge، selected (أو null)، points (أو null لو لسا ما انحسبت)، showPoints (false في الوضع التعليمي)
// ============================================================
import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import styles from './Feedback.module.css';

export default function Feedback({ challenge, selected, points, showPoints = true }) {
  const box = useRef(null);
  useGSAP(() => gsap.from(box.current, { y: 12, opacity: 0, duration: 0.35, ease: 'power2.out' }), { scope: box });

  const noRightAnswer = challenge.answer === null;
  const variant = noRightAnswer ? 'neutral' : selected === null ? 'missed' : selected === challenge.answer ? 'correct' : 'wrong';
  const { title, icon } = {
    neutral: { title: 'وش رأيك؟', icon: '💬' },
    missed: { title: 'خلص الوقت', icon: '⌛' },
    correct: { title: 'إجابة صحيحة!', icon: '✓' },
    wrong: { title: 'إجابة غلط', icon: '✕' },
  }[variant];
  const text = noRightAnswer ? challenge.feedback.any : variant === 'correct' ? challenge.feedback.correct : challenge.feedback.wrong;
  const shownPoints = !showPoints || noRightAnswer ? null : (points ?? (variant === 'correct' ? null : 0));

  return (
    <div ref={box} className={`${styles.box} ${styles[variant]}`} role="status" aria-live="polite">
      <div className={styles.head}>
        <p className={styles.title}>
          <span className={styles.icon} aria-hidden="true">{icon}</span>
          {title}
        </p>
        {shownPoints !== null && <span className={`${styles.points} num`}>+{shownPoints}</span>}
      </div>
      <p className={styles.answer}>
        <span className={styles.label}>الجواب</span> {challenge.answerText}
      </p>
      <p className={styles.label}>الشرح</p>
      <p className={styles.text}>{text}</p>
      {noRightAnswer && <p className={styles.note}>{showPoints ? 'هذا السؤال للنقاش — بدون نقاط' : 'هذا السؤال للنقاش — ما له جواب صح، وما يدخل في النتيجة'}</p>}
    </div>
  );
}
