// ============================================================
//  👤 مؤيد (FE-02) — شاشة المتسابق أثناء اللعبة  /#/play
//  تتبع حالة اللعبة مباشرة (api.subscribeGame) وتعرض الشاشة المناسبة. التفاصيل: docs/GAME.md
//  📄 المواصفات: docs/SCREENS.md — الشاشة 2 · الشكل: Figma القسم A (A2 → A6)
//
//  وش تسوي الصفحة:
//   0) الحماية: api.getMe() = null أو api.subscribeMe رجّعت null (الأدمن صفّر) ← navigate('/')
//   1) شريط علوي ثابت: «أهلاً، {الاسم}» يمين، ونقاطه يسار
//   2) حسب game.status:
//      lobby       انتظار البداية (حلقة تنبض — GSAP)
//      question    <ChallengeShell phase="question"/> — الإجابة ← api.submitAnswer
//      reveal      نفس القشرة phase="reveal" + النقاط (answer.points). ما جاوب ← «ما جاوبت ⌛» و 0
//      leaderboard ترتيبي ونقاطي + أفضل 5 (سطري يتميّز)
//      ended       ترتيبي النهائي + منصة أفضل 3
//   كل subscribe تنلغى في cleanup حق useEffect.
// ============================================================
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CHALLENGES } from '../data/challenges';
import { api } from '../lib/api';
import { gsap, useGSAP } from '../lib/gsap';
import ChallengeShell from '../components/ChallengeShell.jsx';
import { fmt, PlaneIcon, Podium, reducedMotion } from './GameParts.jsx';
import styles from './Play.module.css';

const TOTAL = CHALLENGES.length;
const RANKS_KEY = 'atf.play.ranks'; // ترتيبي في كل شاشة ترتيب (عشان «طلعت 2»)

const MSG_LATE = 'انتهى الوقت، ما انحسبت إجابتك ⌛';
const MSG_FAILED = 'ما وصلت إجابتك، جرّب مرة ثانية';

export default function Play() {
  const navigate = useNavigate();
  const [me, setMe] = useState(null); // { id, name, score, rank, total }
  const [game, setGame] = useState(null);
  const [answer, setAnswer] = useState(undefined); // undefined = لسا يحمّل، null = ما جاوب
  const [leaders, setLeaders] = useState([]);

  const status = game?.status;
  const questionId = game?.questionId ?? null;

  // 0) الحماية: لازم يكون داخل باسمه
  useEffect(() => {
    let alive = true;
    api
      .getMe()
      .then((m) => alive && !m && navigate('/', { replace: true }))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [navigate]);

  // بياناتي (الاسم والنقاط والترتيب) — null = الأدمن صفّر اللعبة ← صفحة الاسم
  useEffect(() => {
    const stop = api.subscribeMe((m) => {
      if (m === null) {
        clearRanks();
        api.leaveGame();
        navigate('/', { replace: true });
      } else setMe(m);
    });
    return stop;
  }, [navigate]);

  // حالة اللعبة (lobby = لعبة جديدة ← ننسى ترتيب اللعبة اللي قبل)
  useEffect(
    () =>
      api.subscribeGame((g) => {
        if (g?.status === 'lobby') clearRanks();
        setGame(g);
      }),
    [],
  );

  // إجابتي على السؤال الحالي (عشان لو حدّث الصفحة تبقى إجابته)
  useEffect(() => {
    setAnswer(undefined);
    if (questionId === null) return undefined;
    return api.subscribeMyAnswer(questionId, setAnswer);
  }, [questionId]);

  // أفضل 5 (بس في الترتيب والنهاية)
  const needLeaders = status === 'leaderboard' || status === 'ended';
  useEffect(() => {
    if (!needLeaders) return undefined;
    return api.subscribeLeaderboard(5, setLeaders);
  }, [needLeaders]);

  if (!me || !game) {
    return (
      <main className={styles.page} aria-busy="true">
        <div className={styles.loader} role="status" aria-label="جاري التحميل" />
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.column}>
        <header className={styles.topbar}>
          <span className={styles.hello}>أهلاً، {me.name}</span>
          <span className={styles.myPoints}>
            <b>{fmt(me.score)}</b> نقطة
          </span>
        </header>

        {status === 'lobby' && <Lobby name={me.name} />}

        {(status === 'question' || status === 'reveal') && CHALLENGES[game.questionIndex] && (
          <Question key={questionId} game={game} answer={answer} />
        )}

        {status === 'leaderboard' && <Standings game={game} me={me} leaders={leaders} />}

        {status === 'ended' && <Ended me={me} leaders={leaders} />}
      </div>
    </main>
  );
}

// ───────────────────────── lobby ─────────────────────────
function Lobby({ name }) {
  const root = useRef(null);
  useGSAP(
    () => {
      gsap.from(`.${styles.lobbyText} > *`, { y: 14, opacity: 0, duration: 0.5, stagger: 0.1, ease: 'power2.out' });
      if (reducedMotion()) return;
      // حلقة تنبض حوالين الطيارة + الطيارة تطفو
      gsap.to(`.${styles.pulse}`, { scale: 1.5, opacity: 0, duration: 1.8, repeat: -1, ease: 'power1.out', stagger: 0.9 });
      gsap.to(`.${styles.ringPlane}`, { y: -6, duration: 1.4, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    },
    { scope: root },
  );

  return (
    <section ref={root} className={styles.lobby}>
      <div className={styles.ring} aria-hidden="true">
        <span className={styles.pulse} />
        <span className={styles.pulse} />
        <PlaneIcon className={styles.ringPlane} />
      </div>
      <div className={styles.lobbyText}>
        <h1 className={styles.lobbyTitle}>أهلاً {name}</h1>
        <p className={styles.lobbyLead}>المسابقة بتبدأ بعد شوي</p>
      </div>
      <p className={styles.hint}>خلّك على هالشاشة، بتتغيّر لحالها أول ما يبدأ السؤال</p>
    </section>
  );
}

// ───────────────────────── question + reveal ─────────────────────────
// key={questionId} من الأب ← كل سؤال جديد يبدأ بحالة نظيفة
function Question({ game, answer }) {
  const challenge = CHALLENGES[game.questionIndex];
  const revealed = game.status === 'reveal';
  const [pending, setPending] = useState(null); // الخيار اللي أرسله وننتظر الرد
  const [error, setError] = useState('');
  const sendingRef = useRef(false); // قفل فوري ضد الضغط المزدوج

  async function handleSelect(optionId) {
    if (sendingRef.current || answer) return;
    sendingRef.current = true;
    setPending(optionId);
    setError('');
    try {
      const res = await api.submitAnswer({ questionId: game.questionId, optionId });
      if (res.accepted || res.reason === 'duplicate') return; // الإجابة بتوصل من subscribeMyAnswer
      setPending(null);
      setError(MSG_LATE); // late / not-open: السؤال انقفل
    } catch {
      setPending(null);
      setError(MSG_FAILED);
      sendingRef.current = false; // يقدر يجرب مرة ثانية
    }
  }

  // لين توصل إجابتي (أول تحميل) ما نعرض الكشف عشان ما يطلع «ما جاوبت» بالغلط
  if (revealed && answer === undefined) return <div className={styles.loader} role="status" aria-label="جاري التحميل" />;

  const selected = answer?.optionId ?? pending;

  return (
    <section className={styles.questionWrap}>
      <ChallengeShell
        challenge={challenge}
        index={game.questionIndex}
        total={TOTAL}
        phase={revealed ? 'reveal' : 'question'}
        endsAt={game.endsAt}
        selected={revealed ? (answer?.optionId ?? null) : selected}
        // ما جاوب ← 0 (صندوق الشرح يكتب «ما جاوبت ⌛» و +0). جاوب ← نقاطه لما تنحسب
        points={revealed ? (answer ? answer.points : 0) : null}
        onSelect={handleSelect}
      />
      {!revealed && error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </section>
  );
}

// ───────────────────────── leaderboard ─────────────────────────
function Standings({ game, me, leaders }) {
  const root = useRef(null);
  const climbed = useRankChange(game.questionIndex, me.rank);

  useGSAP(
    () => {
      if (reducedMotion()) return;
      gsap.from(`.${styles.rankCard}`, { scale: 0.92, opacity: 0, duration: 0.45, ease: 'back.out(1.6)' });
      gsap.from(`.${styles.row}`, { x: -24, opacity: 0, duration: 0.4, stagger: 0.07, delay: 0.2, ease: 'power2.out' });
    },
    { scope: root },
  );

  return (
    <section ref={root} className={styles.standings}>
      <p className={styles.eyebrow}>
        بعد التحدي {game.questionIndex + 1} من {TOTAL}
      </p>

      <div className={styles.rankCard}>
        <div className={styles.rankSide}>
          <span className={styles.rankLabel}>ترتيبك</span>
          <span className={styles.rankRow}>
            <b className={styles.rankNum}>#{me.rank}</b>
            <span className={styles.rankOf}>من {fmt(me.total)} متسابق</span>
          </span>
          {climbed > 0 && <span className={styles.up}>▲ طلعت {climbed}</span>}
          {climbed < 0 && <span className={styles.down}>▼ نزلت {-climbed}</span>}
        </div>
        <div className={styles.scoreSide}>
          <b className={styles.bigScore}>{fmt(me.score)}</b>
          <span className={styles.rankLabel}>نقطة</span>
        </div>
      </div>

      <h2 className={styles.listTitle}>أفضل 5</h2>
      <LeaderList rows={leaders} meId={me.id} />

      <p className={styles.hint}>{game.questionIndex + 1 < TOTAL ? 'انتظر السؤال التالي…' : 'انتظر النتيجة النهائية…'}</p>
    </section>
  );
}

function LeaderList({ rows, meId }) {
  return (
    <ol className={styles.list}>
      {rows.map((r) => (
        <li key={r.id} className={`${styles.row} ${r.id === meId ? styles.rowMe : ''}`} aria-current={r.id === meId ? 'true' : undefined}>
          <span className={styles.rowRank}>{r.rank}</span>
          <span className={styles.rowName}>{r.name}</span>
          <span className={styles.rowScore}>{fmt(r.score)}</span>
        </li>
      ))}
    </ol>
  );
}

function clearRanks() {
  try {
    sessionStorage.removeItem(RANKS_KEY);
  } catch {
    /* التخزين مقفل — عادي */
  }
}

/** كم مركز طلع (موجب) أو نزل (سالب) من آخر شاشة ترتيب — يتحفظ في sessionStorage عشان يصمد مع التحديث */
function useRankChange(questionIndex, rank) {
  const [change, setChange] = useState(0);
  useEffect(() => {
    try {
      const ranks = JSON.parse(sessionStorage.getItem(RANKS_KEY) || '{}');
      const prevIndex = Object.keys(ranks)
        .map(Number)
        .filter((i) => i < questionIndex)
        .sort((a, b) => b - a)[0];
      setChange(prevIndex === undefined ? 0 : ranks[prevIndex] - rank);
      ranks[questionIndex] = rank;
      sessionStorage.setItem(RANKS_KEY, JSON.stringify(ranks));
    } catch {
      setChange(0);
    }
  }, [questionIndex, rank]);
  return change;
}

// ───────────────────────── ended ─────────────────────────
function Ended({ me, leaders }) {
  const root = useRef(null);
  useGSAP(
    () => {
      if (reducedMotion()) return;
      gsap.from(`.${styles.endTitle}, .${styles.finalCard}`, { y: 18, opacity: 0, duration: 0.5, stagger: 0.12, ease: 'power2.out' });
    },
    { scope: root },
  );

  return (
    <section ref={root} className={styles.ended}>
      <h1 className={styles.endTitle}>خلصت المسابقة! 🎉</h1>
      <div className={styles.finalCard}>
        <span className={styles.rankLabel}>ترتيبك النهائي</span>
        <b className={styles.finalRank}>#{me.rank}</b>
        <span className={styles.finalMeta}>
          {fmt(me.score)} نقطة · من {fmt(me.total)} متسابق
        </span>
      </div>
      <div className={styles.podiumWrap}>
        {leaders.length > 0 && <Podium rows={leaders.slice(0, 3)} size="sm" highlightId={me.id} />}
      </div>
      <p className={styles.thanks}>
        شكراً لمشاركتك في <span dir="ltr">AI Takes Flight</span> ✈️
      </p>
    </section>
  );
}
