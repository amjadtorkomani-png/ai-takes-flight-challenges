// ============================================================
//  ✅ PL-02 (مشترك — أي تعديل يمر على مدير المشروع) — قشرة التحدي في وضع المسابقة
//  عرض فقط: ما تحفظ ولا تتصل بالـ API. صفحة اللعبة (Play.jsx) تعطيها الحالة وتستقبل الإجابة.
//
//  الترتيب: رقم السؤال + التايمر ← القصة ← <Stage/> ← السؤال ← <Options/> ← حالة/شرح
//
//  Props:
//    challenge   التحدي من data.js
//    index,total ترتيب السؤال (للعنوان «سؤال 2 من 6»)
//    phase       'question' (التايمر شغّال) | 'reveal' (كشف الجواب)
//    endsAt      ms — نهاية السؤال حسب السيرفر (للتايمر)
//    selected    id الخيار اللي أرسله المتسابق أو null
//    points      نقاط هذا السؤال (تظهر في reveal) أو null
//    onSelect    (optionId) => void — تنستدعى مرة وحدة
//
//  القواعد: إجابة وحدة بس، والجواب الصح ما يظهر إلا في reveal.
// ============================================================
import { Suspense, useCallback, useRef, useState } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { stages } from '../challenges';
import Timer from './Timer.jsx';
import Options from './Options.jsx';
import Feedback from './Feedback.jsx';
import styles from './ChallengeShell.module.css';

export default function ChallengeShell({ challenge, index, total, phase, endsAt, selected = null, points = null, onSelect }) {
  const [timeUp, setTimeUp] = useState(false);
  const root = useRef(null);

  const Stage = stages[challenge.slug];
  const revealed = phase === 'reveal';
  const locked = revealed || timeUp || selected !== null; // ما يقدر يجاوب
  const handleEnd = useCallback(() => setTimeUp(true), []);

  useGSAP(() => gsap.from(root.current, { y: 16, opacity: 0, duration: 0.4, ease: 'power2.out' }), { scope: root });

  return (
    <article ref={root} className={styles.card}>
      <header className={styles.head}>
        <span className={styles.count}>
          سؤال {index + 1} من {total}
        </span>
        <span className={styles.eyebrow}>{challenge.limit}</span>
      </header>

      {!revealed && endsAt && <Timer endsAt={endsAt} durationSec={challenge.durationSec} onEnd={handleEnd} />}

      <h1 className={styles.title}>{challenge.title}</h1>
      <p className={styles.prompt}>{challenge.prompt}</p>

      <section className={styles.stage} aria-label="المحاكاة">
        <Suspense fallback={null}>
          <Stage challenge={challenge} data={challenge.data} locked={locked} revealed={revealed} selected={selected} />
        </Suspense>
      </section>

      <h2 className={styles.question}>{challenge.question}</h2>
      <Options
        options={challenge.options}
        answer={challenge.answer}
        selected={selected}
        revealed={revealed}
        disabled={locked}
        onSelect={(id) => !locked && onSelect?.(id)}
      />

      {!revealed && selected !== null && <p className={styles.status}>تم استلام إجابتك ⏳ انتظر نهاية الوقت</p>}
      {!revealed && selected === null && timeUp && <p className={styles.status}>انتهى الوقت ⌛</p>}
      {revealed && <Feedback challenge={challenge} selected={selected} points={points} />}
    </article>
  );
}
