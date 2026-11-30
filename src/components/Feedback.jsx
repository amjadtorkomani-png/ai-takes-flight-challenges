// ============================================================
//  ✅ PL-02 (مشترك — أي تعديل يمر على مدير المشروع) — صندوق الشرح بعد الإجابة
//  3 حالات: صح / غلط / محايد (تحدي 2: answer = null ← feedback.any)
// ============================================================
import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import styles from './Feedback.module.css';

export default function Feedback({ challenge, isCorrect, noRightAnswer }) {
  const box = useRef(null);
  useGSAP(() => gsap.from(box.current, { y: 12, opacity: 0, duration: 0.35, ease: 'power2.out' }), { scope: box });

  const variant = noRightAnswer ? 'neutral' : isCorrect ? 'correct' : 'wrong';
  const title = { neutral: 'الشرح', correct: 'صح ✓', wrong: 'مو بالضبط' }[variant];
  const text = noRightAnswer ? challenge.feedback.any : isCorrect ? challenge.feedback.correct : challenge.feedback.wrong;

  return (
    <div ref={box} className={`${styles.box} ${styles[variant]}`} role="status" aria-live="polite">
      <p className={styles.title}>{title}</p>
      <p>
        <strong>الجواب: </strong>
        {challenge.answerText}
      </p>
      <p>{text}</p>
    </div>
  );
}
