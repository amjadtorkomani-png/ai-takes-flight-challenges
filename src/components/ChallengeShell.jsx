// ============================================================
//  ✅ PL-02 (مشترك — أي تعديل يمر على مدير المشروع) — القشرة المشتركة لكل تحدي
//  الترتيب: شريط التقدم ← القصة ← <Stage/> ← السؤال ← <Options/> ← <Feedback/> ← التالي
//
//  القرارات المعتمدة:
//   1) إجابة وحدة بس: بعد أول اختيار تتقفل الخيارات ويطلع الشرح، وهي اللي تنحفظ.
//      لو رجع لتحدي حلّه قبل ← تظهر إجابته السابقة مقفلة مع الشرح.
//   2) الاسم إلزامي (التحقق في ChallengePage).
//   3) كل التحديات مفتوحة بأي ترتيب.
//   4) الخيارات شغالة من البداية (ما نشترط يجرّب المحاكاة أول).
// ============================================================
import { Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap, useGSAP } from '../lib/gsap';
import { api } from '../lib/api';
import { stages } from '../challenges';
import ProgressBar from './ProgressBar.jsx';
import Options from './Options.jsx';
import Feedback from './Feedback.jsx';
import styles from './ChallengeShell.module.css';

export default function ChallengeShell({ challenge, index, total, participant, nextId }) {
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(Boolean(participant)); // نتأكد هل حلّه قبل
  const root = useRef(null);

  const Stage = stages[challenge.slug];
  const answered = selected !== null;
  const noRightAnswer = challenge.answer === null; // تحدي 2: الخيارين نفس الشرح
  const isCorrect = answered && (noRightAnswer || selected === challenge.answer);

  // (قرار 1) لو حلّه قبل ← نرجّع إجابته السابقة
  useEffect(() => {
    if (!participant) return;
    let alive = true;
    api
      .getCompletions(participant.id)
      .then((list) => {
        const prev = list.find((c) => c.challengeId === challenge.id);
        if (alive && prev) setSelected(prev.answerId);
      })
      .catch((err) => console.warn('[api] getCompletions failed', err))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [participant, challenge.id]);

  useGSAP(() => gsap.from(root.current, { y: 16, opacity: 0, duration: 0.4, ease: 'power2.out' }), { scope: root });

  async function handleAnswer(optionId) {
    if (answered || loading) return; // (قرار 1) إجابة وحدة بس
    setSelected(optionId);
    if (!participant) return;
    try {
      await api.recordCompletion({
        participantId: participant.id,
        challengeId: challenge.id,
        answerId: optionId,
        isCorrect: noRightAnswer || optionId === challenge.answer,
      });
    } catch (err) {
      // ما نوقف تجربة المشارك لو القاعدة ما ردّت
      console.warn('[api] recordCompletion failed', err);
    }
  }

  return (
    <main className={styles.page}>
      <nav className={styles.topbar}>
        <Link to="/">→ كل التحديات</Link>
        <span>
          {index + 1} / {total}
        </span>
      </nav>

      <article ref={root} className={styles.card}>
        <ProgressBar value={(index + 1) / total} />
        <p className={styles.eyebrow}>
          {challenge.title} · {challenge.limit}
        </p>
        <p className={styles.prompt}>{challenge.prompt}</p>

        <section className={styles.stage} aria-label="المحاكاة">
          <Suspense fallback={null}>
            <Stage challenge={challenge} data={challenge.data} answered={answered} selected={selected} />
          </Suspense>
        </section>

        <h2 className={styles.question}>{challenge.question}</h2>
        <Options
          options={challenge.options}
          answer={challenge.answer}
          selected={selected}
          disabled={loading}
          onSelect={handleAnswer}
        />

        {answered && <Feedback challenge={challenge} isCorrect={isCorrect} noRightAnswer={noRightAnswer} />}

        {answered && (
          <Link className={styles.next} to={nextId ? `/c/${nextId}` : '/'}>
            {nextId ? 'التحدي التالي' : 'رجوع للتحديات'}
          </Link>
        )}
      </article>
    </main>
  );
}
