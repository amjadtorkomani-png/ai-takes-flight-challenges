// ============================================================
//  ✅ مشترك (أي تعديل يمر على مدير المشروع) — قشرة التحدي في وضع المسابقة — حسب فيغما (A3 · A3b · A4)
//  عرض فقط: ما تحفظ ولا تتصل بالـ API. صفحة اللعبة (Play.jsx) تعطيها الحالة وتستقبل الإجابة.
//
//  الترتيب: الفصل + رقم التحدي ← التايمر ← العنوان والقصة ← <Stage/> ← السؤال ← <Options/> ← «أرسل الإجابة» ← حالة/شرح
//
//  Props:
//    challenge   التحدي من data.js
//    index,total ترتيب السؤال («التحدي 4 من 6»)
//    phase       'question' (التايمر شغّال) | 'reveal' (كشف الجواب)
//    endsAt      ms — نهاية السؤال حسب السيرفر (للتايمر)
//    selected    id الخيار اللي أرسله المتسابق أو null
//    points      نقاط هذا السؤال (تظهر في reveal) أو null
//    onSelect    (optionId) => void — تنستدعى مرة وحدة لما يضغط «أرسل الإجابة»
//    showPoints  false = بدون نقاط في الكشف (الوضع التعليمي /learn). بدون endsAt = بدون تايمر
//
//  challenge.answerBy === 'stage' (الوضع الفردي، تحدي 1): بدون اختيارات — المحاكاة ترسل onAnswer(optionId)
//    لما يحط شنطته، ويطلع زر «التالي» يرسل الإجابة.
//
//  القواعد: يختار ← يقدر يغيّر اختياره ← «أرسل الإجابة» (مرة وحدة، وبعدها يتقفل).
//  لو خلص الوقت قبل ما يرسل ← ما تنحسب. الجواب الصح ما يظهر إلا في reveal.
// ============================================================
import { lazy, Suspense, useCallback, useRef, useState } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { getChapter } from '../data/challenges';
import { stages } from '../challenges';
// التايمر يتحمّل بس لما فيه وقت (الوضع التعليمي بدون تايمر ما يحمّل Firebase)
const Timer = lazy(() => import('./Timer.jsx'));
import Options from './Options.jsx';
import Feedback from './Feedback.jsx';
import styles from './ChallengeShell.module.css';

export default function ChallengeShell({ challenge, index, total, phase, endsAt, selected = null, points = null, showPoints = true, onSelect }) {
  const [timeUp, setTimeUp] = useState(false);
  const [picked, setPicked] = useState(null); // اختيار مبدئي قبل «أرسل الإجابة» (أو من المحاكاة)
  const root = useRef(null);

  const Stage = stages[challenge.slug];
  const chapter = getChapter(challenge.chapter);
  const revealed = phase === 'reveal';
  const sent = selected !== null;
  const locked = revealed || timeUp || sent; // ما يقدر يغيّر ولا يرسل
  const byStage = challenge.answerBy === 'stage';
  const handleEnd = useCallback(() => setTimeUp(true), []);

  useGSAP(() => gsap.from(root.current, { y: 16, opacity: 0, duration: 0.4, ease: 'power2.out' }), { scope: root });

  function submit() {
    if (locked || picked === null) return;
    onSelect?.(picked);
  }

  return (
    <article ref={root} className={styles.card}>
      <header className={styles.head}>
        <span className={styles.chapter}>
          الفصل <span className="num">{chapter?.number}</span> · {chapter?.title} — التحدي <span className="num">{index + 1}</span> من{' '}
          <span className="num">{total}</span>
        </span>
        {!revealed && endsAt && <span className={styles.seconds}><span className="num">{challenge.durationSec}</span> ثانية</span>}
      </header>

      {!revealed && endsAt && (
        <Suspense fallback={null}>
          <Timer endsAt={endsAt} durationSec={challenge.durationSec} onEnd={handleEnd} />
        </Suspense>
      )}

      <h1 className={styles.title}>{challenge.title}</h1>
      {challenge.prompt && <p className={styles.prompt}>{challenge.prompt}</p>}
      {byStage && <h2 className={styles.question}>{challenge.question}</h2>}

      <section className={styles.stage} aria-label="المحاكاة">
        <Suspense fallback={null}>
          <Stage
            challenge={challenge}
            data={challenge.data}
            locked={locked}
            revealed={revealed}
            selected={selected}
            onAnswer={byStage ? (id) => !locked && setPicked(id) : undefined}
          />
        </Suspense>
      </section>

      {!byStage && (
        <>
          <h2 className={styles.question}>{challenge.question}</h2>
          <Options
            options={challenge.options}
            answer={challenge.answer}
            selected={sent ? selected : picked}
            sent={sent}
            revealed={revealed}
            disabled={locked}
            onSelect={(id) => !locked && setPicked(id)}
          />
        </>
      )}

      {!revealed && !sent && !timeUp && (!byStage || picked !== null) && (
        <button type="button" className={styles.submit} disabled={picked === null} onClick={submit}>
          {byStage ? 'التالي' : 'أرسل الإجابة'}
        </button>
      )}
      {byStage && !revealed && !sent && picked === null && (
        <button type="button" className={styles.skip} onClick={() => onSelect?.('skip')}>
          ما عرفت؟ شوف الحل
        </button>
      )}
      {!revealed && sent && <p className={styles.status}>✓ وصلت إجابتك، انتظر الكشف</p>}
      {!revealed && !sent && timeUp && <p className={`${styles.status} ${styles.late}`}>⌛ خلص الوقت</p>}
      {revealed && <Feedback challenge={challenge} selected={selected} points={points} showPoints={showPoints} />}
    </article>
  );
}
