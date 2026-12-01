// ============================================================
//  الوضع التعليمي (فردي)  /#/learn
//  بدون تايمر، بدون نقاط سرعة، بدون أدمن ولا قاعدة بيانات — كل شي على جهاز المتسابق.
//
//  الخطوات: الاسم ← التحديات الستة بالترتيب ← بعد كل «أرسل الإجابة» يطلع الصح/الغلط والشرح على طول
//           ← «السؤال التالي» ← النتيجة (كم صح من الأسئلة اللي لها جواب صح) + ملخص لكل سؤال.
//  تحدي 2 (answer = null) للنقاش: يطلع شرحه، وما يدخل في النتيجة.
//  التقدم محفوظ في sessionStorage: لو حدّث الصفحة يكمل من نفس السؤال.
// ============================================================
import { useEffect, useRef, useState } from 'react';
import { CHALLENGES } from '../data/challenges';
import { gsap, useGSAP } from '../lib/gsap';
import ChallengeShell from '../components/ChallengeShell.jsx';
import { Logo, reducedMotion } from './GameParts.jsx';
import styles from './Learn.module.css';

const KEY = 'atf.learn';
const MAX_NAME = 40;
const TOTAL = CHALLENGES.length;
const SCORED = CHALLENGES.filter((c) => c.answer !== null);

const fresh = () => ({ name: '', step: 'name', index: 0, answers: {} });
function load() {
  try {
    return { ...fresh(), ...JSON.parse(sessionStorage.getItem(KEY)) };
  } catch {
    return fresh();
  }
}

export default function Learn() {
  const [state, setState] = useState(load);

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* التخزين مقفل — عادي، يكمل بدون حفظ */
    }
  }, [state]);

  const update = (patch) => setState((s) => ({ ...s, ...patch }));
  const restart = () => {
    setState({ ...fresh(), name: state.name, step: 'quiz' });
    window.scrollTo(0, 0);
  };

  return (
    <main className={styles.page}>
      {state.step === 'name' && <NameStep onStart={(name) => update({ name, step: 'quiz', index: 0, answers: {} })} />}
      {state.step === 'quiz' && <QuizStep state={state} update={update} />}
      {state.step === 'result' && <ResultStep state={state} onRestart={restart} />}
    </main>
  );
}

// ─────────────── 1) الاسم ───────────────
function NameStep({ onStart }) {
  const [name, setName] = useState('');
  const root = useRef(null);
  useGSAP(() => !reducedMotion() && gsap.from(`.${styles.intro} > *`, { y: 16, opacity: 0, duration: 0.5, stagger: 0.08 }), { scope: root });

  const clean = name.trim();
  return (
    <section ref={root} className={styles.column}>
      <form
        className={styles.intro}
        onSubmit={(e) => {
          e.preventDefault();
          if (clean) onStart(clean);
        }}
      >
        <Logo className={styles.logo} />
        <p className={styles.badge}>الوضع التعليمي</p>
        <h1 className={styles.title}>تعلّم على راحتك</h1>
        <p className={styles.lead}>
          <span className="num">{TOTAL}</span> تحديات بدون وقت ولا منافسة. بعد كل إجابة تعرف إذا كانت صح، والسبب.
        </p>
        <label className={styles.label} htmlFor="learn-name">
          اسمك
        </label>
        <input
          id="learn-name"
          className={styles.input}
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={MAX_NAME}
          placeholder="مثلاً: سارة"
          autoComplete="given-name"
          autoFocus
        />
        <button className={styles.primary} type="submit" disabled={!clean}>
          ابدأ
        </button>
      </form>
    </section>
  );
}

// ─────────────── 2) الأسئلة ───────────────
function QuizStep({ state, update }) {
  const { index, answers, name } = state;
  const challenge = CHALLENGES[index];
  const selected = answers[challenge.id] ?? null;
  const answered = selected !== null;
  const isLast = index >= TOTAL - 1;
  const nextRef = useRef(null);

  // بعد الإجابة: ننزل للشرح وزر التالي
  useEffect(() => {
    if (answered) nextRef.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'end' });
  }, [answered]);

  function next() {
    if (isLast) update({ step: 'result' });
    else update({ index: index + 1 });
    window.scrollTo(0, 0);
  }

  return (
    <section className={styles.column}>
      <header className={styles.topbar}>
        <span className={styles.hello}>أهلاً، {name}</span>
        <span className={styles.progressText}>
          <span className="num">{index + 1}</span> / <span className="num">{TOTAL}</span>
        </span>
      </header>
      <div className={styles.progress} aria-hidden="true">
        <span style={{ width: `${((index + (answered ? 1 : 0)) / TOTAL) * 100}%` }} />
      </div>

      <ChallengeShell
        key={challenge.id}
        challenge={challenge}
        index={index}
        total={TOTAL}
        phase={answered ? 'reveal' : 'question'}
        endsAt={null}
        selected={selected}
        showPoints={false}
        onSelect={(optionId) => update({ answers: { ...answers, [challenge.id]: optionId } })}
      />

      {answered && (
        <button ref={nextRef} type="button" className={`${styles.primary} ${styles.next}`} onClick={next}>
          {isLast ? 'شوف النتيجة' : 'السؤال التالي ←'}
        </button>
      )}
    </section>
  );
}

// ─────────────── 3) النتيجة ───────────────
function ResultStep({ state, onRestart }) {
  const { name, answers } = state;
  const correct = SCORED.filter((c) => answers[c.id] === c.answer).length;
  const root = useRef(null);
  const message =
    correct === SCORED.length ? 'ممتاز! فهمت كل الحدود 👏' : correct >= SCORED.length - 1 ? 'شغل حلو! باقي تفصيلة بسيطة' : 'راجع الشرح تحت — هنا الفايدة الحقيقية';

  useGSAP(
    () => {
      if (reducedMotion()) return;
      gsap.from(`.${styles.scoreCard}`, { scale: 0.92, opacity: 0, duration: 0.45, ease: 'back.out(1.6)' });
      gsap.from(`.${styles.summary} li`, { y: 12, opacity: 0, duration: 0.35, stagger: 0.07, delay: 0.25 });
    },
    { scope: root },
  );

  return (
    <section ref={root} className={styles.column}>
      <h1 className={styles.title}>خلصت يا {name}! 🎉</h1>

      <div className={styles.scoreCard}>
        <span className={styles.scoreLabel}>نتيجتك</span>
        <b className={`${styles.score} num`}>
          {correct} / {SCORED.length}
        </b>
        <span className={styles.scoreMsg}>{message}</span>
      </div>

      <h2 className={styles.sectionTitle}>ملخص إجاباتك</h2>
      <ol className={styles.summary}>
        {CHALLENGES.map((c, i) => {
          const mine = answers[c.id];
          const myLabel = c.options.find((o) => o.id === mine)?.label ?? '—';
          const status = c.answer === null ? 'discuss' : mine === c.answer ? 'right' : 'wrong';
          return (
            <li key={c.id} className={styles[status]}>
              <span className={styles.mark} aria-hidden="true">
                {status === 'right' ? '✓' : status === 'wrong' ? '✕' : '💬'}
              </span>
              <div>
                <p className={styles.qTitle}>
                  <span className="num">{i + 1}</span>. {c.title} <small>· {c.limit}</small>
                </p>
                <p className={styles.qLine}>
                  إجابتك: <b>{myLabel}</b>
                </p>
                {status !== 'right' && (
                  <p className={styles.qLine}>
                    {status === 'discuss' ? 'للنقاش: ' : 'الصح: '}
                    <b>{c.answerText}</b>
                  </p>
                )}
                {status === 'wrong' && <p className={styles.qWhy}>{c.feedback.wrong}</p>}
              </div>
            </li>
          );
        })}
      </ol>

      <button type="button" className={styles.primary} onClick={onRestart}>
        أعد الاختبار ↺
      </button>
    </section>
  );
}
