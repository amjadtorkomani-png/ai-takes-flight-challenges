// ============================================================
//  الوضع التعليمي (فردي) — بدون تايمر، بدون نقاط سرعة، بدون أدمن ولا قاعدة بيانات.
//
//  الروابط:
//    /#/learn         كل التحديات الستة
//    /#/learn/02      الفصل 02 بس (وكذلك 03 و 04) ← QR الفصول كلها جنب بعض في /#/learn/qr
//
//  الخطوات: الاسم (مرة وحدة، ينحفظ للفصول الجاية) ← [صفحة قصة لو التحدي فيه intro]
//           ← التحدي: يجاوب ← صح/غلط + الشرح على طول ← «السؤال التالي» ← النتيجة + ملخص.
//  التعديلات الخاصة بالوضع الفردي (القصة، الحل بالسحب، المقعد 28…) في data.js ← learn لكل تحدي.
//  تحدي بدون جواب صح (answer = null) للنقاش وما يدخل في النتيجة.
// ============================================================
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { CHALLENGES, CHAPTERS, forLearn } from '../data/challenges';
import { gsap, useGSAP } from '../lib/gsap';
import ChallengeShell from '../components/ChallengeShell.jsx';
import { Logo, reducedMotion } from './GameParts.jsx';
import styles from './Learn.module.css';

const NAME_KEY = 'atf.learn.name';
const MAX_NAME = 40;

const safe = (fn, fallback) => {
  try {
    return fn();
  } catch {
    return fallback;
  }
};

export default function Learn() {
  const { chapter: chapterNum } = useParams();
  const chapter = chapterNum ? CHAPTERS.find((c) => c.number === chapterNum) : null;
  if (chapterNum && !chapter) return <Navigate to="/learn" replace />;
  // key: كل فصل له حالته المستقلة
  return <LearnFlow key={chapter?.id ?? 'all'} chapter={chapter} />;
}

function LearnFlow({ chapter }) {
  const list = useMemo(() => CHALLENGES.filter((c) => !chapter || c.chapter === chapter.id).map(forLearn), [chapter]);
  const scope = chapter ? chapter.number : 'all';
  const KEY = `atf.learn.${scope}`;

  const [name, setNameState] = useState(() => safe(() => localStorage.getItem(NAME_KEY), '') || '');
  const [state, setState] = useState(() => ({
    index: 0,
    answers: {},
    introSeen: {},
    done: false,
    ...safe(() => JSON.parse(sessionStorage.getItem(KEY)), {}),
  }));

  useEffect(() => {
    safe(() => sessionStorage.setItem(KEY, JSON.stringify(state)));
  }, [KEY, state]);

  const setName = (n) => {
    safe(() => localStorage.setItem(NAME_KEY, n));
    setNameState(n);
  };
  const update = (patch) => setState((s) => ({ ...s, ...patch }));
  const restart = () => {
    setState({ index: 0, answers: {}, introSeen: {}, done: false });
    window.scrollTo(0, 0);
  };

  const challenge = list[state.index];
  let content;
  if (!name) content = <NameStep chapter={chapter} total={list.length} onStart={setName} />;
  else if (state.done) content = <ResultStep name={name} chapter={chapter} list={list} answers={state.answers} onRestart={restart} />;
  else if (challenge.intro && !state.introSeen[challenge.id])
    content = <IntroStep challenge={challenge} onStart={() => update({ introSeen: { ...state.introSeen, [challenge.id]: true } })} />;
  else content = <QuizStep name={name} list={list} state={state} update={update} />;

  return <main className={styles.page}>{content}</main>;
}

// ─────────────── 1) الاسم ───────────────
function NameStep({ chapter, total, onStart }) {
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
        <p className={styles.badge}>{chapter ? `الفصل ${chapter.number} · ${chapter.title}` : 'الوضع التعليمي'}</p>
        <h1 className={styles.title}>تعلّم على راحتك</h1>
        <p className={styles.lead}>
          {total === 2 ? (
            'تحديين'
          ) : (
            <>
              <span className="num">{total}</span> تحديات
            </>
          )}{' '}
          بدون وقت ولا منافسة. بعد كل إجابة تعرف إذا كانت صح، والسبب.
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

// ─────────────── 2) صفحة القصة (قبل التحدي) ───────────────
function IntroStep({ challenge, onStart }) {
  const root = useRef(null);
  useGSAP(() => !reducedMotion() && gsap.from(`.${styles.story} > *`, { y: 16, opacity: 0, duration: 0.5, stagger: 0.15 }), { scope: root });
  return (
    <section ref={root} className={styles.column}>
      <div className={styles.story}>
        <p className={styles.badge}>{challenge.title}</p>
        {challenge.intro.map((line, i) => (
          <p key={i} className={i === 0 ? styles.storyLead : styles.storyNote}>
            {line}
          </p>
        ))}
        <button type="button" className={styles.primary} onClick={onStart}>
          ابدأ
        </button>
      </div>
    </section>
  );
}

// ─────────────── 3) الأسئلة ───────────────
function QuizStep({ name, list, state, update }) {
  const { index, answers } = state;
  const challenge = list[index];
  const total = list.length;
  const selected = answers[challenge.id] ?? null;
  const answered = selected !== null;
  const isLast = index >= total - 1;
  const nextRef = useRef(null);

  // بعد الإجابة: ننزل للشرح وزر التالي
  useEffect(() => {
    if (answered) nextRef.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'end' });
  }, [answered]);

  function next() {
    if (isLast) update({ done: true });
    else update({ index: index + 1 });
    window.scrollTo(0, 0);
  }

  return (
    <section className={styles.column}>
      <header className={styles.topbar}>
        <span className={styles.hello}>أهلاً، {name}</span>
        <span className={styles.progressText}>
          <span className="num">{index + 1}</span> / <span className="num">{total}</span>
        </span>
      </header>
      <div className={styles.progress} aria-hidden="true">
        <span style={{ width: `${((index + (answered ? 1 : 0)) / total) * 100}%` }} />
      </div>

      <ChallengeShell
        key={challenge.id}
        challenge={challenge}
        index={CHALLENGES.findIndex((c) => c.id === challenge.id)}
        total={CHALLENGES.length}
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

// ─────────────── 4) النتيجة ───────────────
function ResultStep({ name, chapter, list, answers, onRestart }) {
  const scored = list.filter((c) => c.answer !== null);
  const correct = scored.filter((c) => answers[c.id] === c.answer).length;
  const root = useRef(null);
  const message =
    correct === scored.length ? 'ممتاز! فهمت كل الحدود 👏' : correct >= scored.length - 1 ? 'شغل حلو! باقي تفصيلة بسيطة' : 'راجع الشرح تحت — هنا الفايدة الحقيقية';
  const nextChapter = chapter && CHAPTERS[CHAPTERS.findIndex((c) => c.id === chapter.id) + 1];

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
      <h1 className={styles.title}>
        {chapter ? `خلصت الفصل ${chapter.number} يا ${name}!` : `خلصت يا ${name}!`} 🎉
      </h1>

      {scored.length > 0 && (
        <div className={styles.scoreCard}>
          <span className={styles.scoreLabel}>نتيجتك</span>
          <b className={`${styles.score} num`}>
            {correct} / {scored.length}
          </b>
          <span className={styles.scoreMsg}>{message}</span>
        </div>
      )}

      <h2 className={styles.sectionTitle}>ملخص إجاباتك</h2>
      <ol className={styles.summary}>
        {list.map((c) => {
          const mine = answers[c.id];
          const myLabel = mine === 'skip' ? 'ما حلّيته' : (c.options.find((o) => o.id === mine)?.label ?? '—');
          const status = c.answer === null ? 'discuss' : mine === c.answer ? 'right' : 'wrong';
          const number = CHALLENGES.findIndex((x) => x.id === c.id) + 1;
          return (
            <li key={c.id} className={styles[status]}>
              <span className={styles.mark} aria-hidden="true">
                {status === 'right' ? '✓' : status === 'wrong' ? '✕' : '💬'}
              </span>
              <div>
                <p className={styles.qTitle}>
                  <span className="num">{number}</span>. {c.title} <small>· {c.limit}</small>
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

      {chapter && (
        <p className={styles.waitNote}>
          {nextChapter ? `انتظر الفصل ${nextChapter.number} على الشاشة ✈️` : 'خلصت كل الفصول — شكراً لمشاركتك ✈️'}
        </p>
      )}

      <button type="button" className={styles.secondary} onClick={onRestart}>
        {chapter ? 'أعد الفصل ↺' : 'أعد الاختبار ↺'}
      </button>
      {!chapter && (
        <Link className={styles.textLink} to="/learn/qr">
          روابط الفصول
        </Link>
      )}
    </section>
  );
}
