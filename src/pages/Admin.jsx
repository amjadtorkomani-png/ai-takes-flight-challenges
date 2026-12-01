// ============================================================
//  👤 مؤيد (FE-02) — صفحة الأدمن + الشاشة الكبيرة  /#/admin
//  تنعرض على البروجكتر قدام الحضور، فالخط كبير وواضح (النص الأساسي ≥ 28px). التفاصيل: docs/GAME.md
//  📄 المواصفات: docs/SCREENS.md — الشاشتين 3 و 4 · الشكل: Figma القسم B (B0 → B6)
//
//  وش تسوي الصفحة:
//   1) api.onAdminChange: ما فيه أدمن ← نموذج الدخول (AdminLogin.jsx)
//   2) اللوحة: شريط علوي (الشعار · الحالة · عدد المتسابقين · خروج)
//              ← المنطقة الكبيرة حسب game.status ← شريط تحكم (الزر الرئيسي + تصفير)
//      lobby       رابط الدخول + عدد المتسابقين وأسماؤهم          زر «ابدأ السؤال 1»
//      question    عنوان التحدي + السؤال + تايمر كبير + «جاوب X من Y»  زر «اكشف الجواب»
//      reveal      توزيع الإجابات (أعمدة) + الصح بالأخضر + الشرح      زر «عرض الترتيب»
//      leaderboard أفضل 10                                         زر «التحدي التالي» / «إنهاء المسابقة»
//      ended       منصة التتويج (أفضل 3)                            — (بس تصفير)
//   3) «تصفير اللعبة»: صغير وبعيد عن الرئيسي، ويطلب تأكيد قبل api.resetGame()
//   الجواب الصح ما يظهر إلا في reveal. كل subscribe تنلغى في cleanup.
// ============================================================
import { useCallback, useEffect, useRef, useState } from 'react';
import { CHALLENGES, CHAPTERS } from '../data/challenges';
import { api } from '../lib/api';
import { gsap, useGSAP } from '../lib/gsap';
import QRCode from 'qrcode';
import Timer from '../components/Timer.jsx';
import AdminLogin from './AdminLogin.jsx';
import { fmt, Logo, Podium, reducedMotion } from './GameParts.jsx';
import styles from './Admin.module.css';

const TOTAL = CHALLENGES.length;
const LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح', 'ط', 'ي', 'ك', 'ل'];
const MAX_CHIPS = 30; // أسماء اللوبي اللي تظهر، والباقي «+13»

export default function Admin() {
  const [admin, setAdmin] = useState(undefined); // undefined = لسا نتحقق
  useEffect(() => api.onAdminChange(setAdmin), []);

  if (admin === undefined) {
    return (
      <main className={styles.loginPage} aria-busy="true">
        <div className={styles.loader} role="status" aria-label="جاري التحميل" />
      </main>
    );
  }
  return admin ? <Dashboard /> : <AdminLogin />;
}

// ───────────────────────── اللوحة ─────────────────────────
function Dashboard() {
  const [game, setGame] = useState(null);
  const [players, setPlayers] = useState([]);
  const [stats, setStats] = useState(null);
  const [leaders, setLeaders] = useState([]);
  const [timeUpFor, setTimeUpFor] = useState(null); // questionId اللي خلص وقته
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const busyRef = useRef(false);

  const status = game?.status;
  const questionId = game?.questionId ?? null;
  const index = game?.questionIndex ?? -1;
  const challenge = CHALLENGES[index];

  useEffect(() => api.subscribeGame(setGame), []);
  useEffect(() => api.subscribePlayers(setPlayers), []);

  // إحصائيات الإجابات للسؤال الحالي (سؤال + كشف)
  const needStats = (status === 'question' || status === 'reveal') && questionId !== null;
  useEffect(() => {
    setStats(null);
    if (!needStats) return undefined;
    return api.subscribeAnswerStats(questionId, setStats);
  }, [needStats, questionId]);

  // أفضل 10 (الترتيب + التتويج)
  const needLeaders = status === 'leaderboard' || status === 'ended';
  useEffect(() => {
    if (!needLeaders) return undefined;
    return api.subscribeLeaderboard(10, setLeaders);
  }, [needLeaders]);

  const handleTimeUp = useCallback(() => setTimeUpFor(questionId), [questionId]);

  // الزر الرئيسي: زر واحد يتغيّر حسب الحالة
  const isLast = index >= TOTAL - 1;
  const allAnswered = !!stats && stats.players > 0 && stats.answered >= stats.players;
  const action = {
    lobby: { label: 'ابدأ السؤال 1', run: () => api.startQuestion(0) },
    question: { label: 'اكشف الجواب', run: () => api.revealQuestion(), hot: timeUpFor === questionId || allAnswered },
    reveal: { label: 'عرض الترتيب', run: () => api.showLeaderboard() },
    leaderboard: isLast
      ? { label: 'إنهاء المسابقة', run: () => api.endGame() }
      : { label: 'التحدي التالي', run: () => api.startQuestion(index + 1) },
  }[status];

  async function runAction() {
    if (!action || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError('');
    try {
      await action.run();
      // مهلة قصيرة عشان الضغطة المزدوجة ما تنفّذ الخطوة اللي بعدها بالغلط
      setTimeout(() => {
        busyRef.current = false;
        setBusy(false);
      }, 700);
    } catch {
      setError('ما قدرنا ننفّذ، جرّب مرة ثانية');
      busyRef.current = false;
      setBusy(false);
    }
  }

  if (!game) {
    return (
      <main className={styles.loginPage} aria-busy="true">
        <div className={styles.loader} role="status" aria-label="جاري التحميل" />
      </main>
    );
  }

  const chapter = challenge && CHAPTERS.find((c) => c.id === challenge.chapter);
  const pill = {
    lobby: 'اللوبي',
    question: challenge && `الفصل ${chapter?.number} · التحدي ${index + 1} من ${TOTAL}`,
    reveal: challenge && `الفصل ${chapter?.number} · التحدي ${index + 1} · الكشف`,
    leaderboard: `الترتيب بعد التحدي ${index + 1}`,
    ended: 'النهاية',
  }[status];

  return (
    <main className={styles.dash}>
      <header className={styles.topbar}>
        <Logo className={styles.topLogo} />
        <span className={styles.pill}>{pill}</span>
        <span className={styles.topEnd}>
          <span className={styles.count}>
            <b>{fmt(players.length)}</b> متسابق
          </span>
          <button type="button" className={styles.logout} onClick={() => api.adminSignOut()}>
            خروج
          </button>
        </span>
      </header>

      <section className={styles.stage} key={`${status}-${questionId}`}>
        {status === 'lobby' && <LobbyView players={players} />}
        {status === 'question' && challenge && (
          <QuestionView game={game} challenge={challenge} stats={stats} players={players.length} onTimeUp={handleTimeUp} />
        )}
        {status === 'reveal' && challenge && <RevealView challenge={challenge} stats={stats} />}
        {status === 'leaderboard' && <LeaderboardView rows={leaders} />}
        {status === 'ended' && <EndedView rows={leaders} />}
      </section>

      <footer className={styles.controls}>
        {action && (
          <button
            type="button"
            className={`${styles.mainButton} ${action.hot ? styles.hot : ''}`}
            onClick={runAction}
            disabled={busy}
          >
            {busy ? 'لحظة…' : action.label}
          </button>
        )}
        {error && (
          <p className={styles.actionError} role="alert">
            {error}
          </p>
        )}
        <button type="button" className={styles.resetButton} onClick={() => setConfirmReset(true)}>
          <ResetIcon /> تصفير اللعبة
        </button>
      </footer>

      {confirmReset && <ResetDialog onClose={() => setConfirmReset(false)} />}
    </main>
  );
}

// ───────────────────────── lobby ─────────────────────────
function LobbyView({ players }) {
  const root = useRef(null);
  const joinUrl = `${window.location.origin}${window.location.pathname}#/`;
  const shown = players.slice(-MAX_CHIPS).reverse(); // الأحدث أول
  const more = players.length - shown.length;

  useGSAP(() => enter(`.${styles.lobbyHead} > *`), { scope: root });

  return (
    <div ref={root} className={styles.lobby}>
      <div className={styles.lobbyMain}>
        <div className={styles.lobbyHead}>
          <h1 className={styles.headline}>ادخلوا المسابقة من جوالاتكم</h1>
          <p className={styles.joinedLine}>
            <b className={styles.joinedNum}>{fmt(players.length)}</b> متسابق دخلوا
          </p>
        </div>
        <ul className={styles.chips} aria-label="المتسابقين">
          {shown.map((p) => (
            <Chip key={p.id} name={p.name} />
          ))}
          {more > 0 && <li className={styles.more}>+{fmt(more)}</li>}
        </ul>
      </div>
      <div className={styles.joinCard}>
        <JoinQr url={joinUrl} />
        <span className={styles.joinLabel}>رابط الدخول</span>
        <span className={styles.joinUrl} dir="ltr">
          {joinUrl.replace(/^https?:\/\//, '')}
        </span>
      </div>
    </div>
  );
}

/** رمز QR لرابط الدخول (الحضور يصوّرونه من الشاشة). لو فشل التوليد يبقى الرابط المكتوب تحته */
function JoinQr({ url }) {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(url, { margin: 1, width: 600, errorCorrectionLevel: 'M' })
      .then((data) => alive && setSrc(data))
      .catch(() => alive && setSrc(null));
    return () => {
      alive = false;
    };
  }, [url]);
  if (!src) return null;
  return <img className={styles.qr} src={src} alt="رمز QR لرابط دخول المسابقة" />;
}

function Chip({ name }) {
  const ref = useRef(null);
  useGSAP(() => {
    if (!reducedMotion()) gsap.from(ref.current, { scale: 0.5, opacity: 0, duration: 0.4, ease: 'back.out(2)' });
  });
  return (
    <li ref={ref} className={styles.chip}>
      {name}
    </li>
  );
}

// ───────────────────────── question ─────────────────────────
// ⚠️ هنا ما يظهر الجواب الصح — بس العنوان والسؤال والتايمر
function QuestionView({ game, challenge, stats, players, onTimeUp }) {
  const root = useRef(null);
  useGSAP(() => enter(`.${styles.qBlock} > *`), { scope: root });

  return (
    <div ref={root} className={styles.qBlock}>
      <p className={styles.qTitle}>{challenge.title}</p>
      <h1 className={styles.qText}>{challenge.question}</h1>
      <div className={styles.bigTimer}>
        <Clock endsAt={game.endsAt} />
        <Timer endsAt={game.endsAt} durationSec={game.durationSec ?? challenge.durationSec} onEnd={onTimeUp} size="lg" />
      </div>
      <p className={styles.answered}>
        جاوب <b>{fmt(stats?.answered ?? 0)}</b> من {fmt(stats?.players ?? players)}
      </p>
    </div>
  );
}

/** رقم التايمر بصيغة Figma «00:24» — نفس حساب Timer (ساعة السيرفر). Timer الجاهز يبقى للشريط و onEnd */
function Clock({ endsAt }) {
  const [left, setLeft] = useState(() => Math.max(0, endsAt - api.serverNow()));
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, endsAt - api.serverNow()));
    tick();
    const t = setInterval(tick, 200);
    return () => clearInterval(t);
  }, [endsAt]);
  const sec = Math.ceil(left / 1000);
  const text = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  return (
    <span className={`${styles.clock} ${sec <= 5 && sec > 0 ? styles.clockUrgent : ''}`} dir="ltr" aria-hidden="true">
      {text}
    </span>
  );
}

// ───────────────────────── reveal ─────────────────────────
function RevealView({ challenge, stats }) {
  const root = useRef(null);
  const noAnswer = challenge.answer === null; // تحدي 2: بدون صح، للنقاش
  const answered = stats?.answered ?? 0;
  const many = challenge.options.length > 5;
  // الحرف حسب ترتيب الخيار بين الخيارات اللي لها حرف (نفس Options على الجوال: أرقام تحدي 3 بدون حرف)
  const letterOf = Object.fromEntries(challenge.options.filter((o) => o.group !== 'digits').map((o, i) => [o.id, LETTERS[i]]));

  useGSAP(
    () => {
      enter(`.${styles.revealHead}, .${styles.explain}`);
      if (!reducedMotion()) {
        gsap.from(`.${styles.barFill}`, { scaleX: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', delay: 0.15 });
      }
    },
    { scope: root },
  );

  return (
    <div ref={root} className={styles.reveal}>
      <h1 className={styles.revealHead}>{noAnswer ? 'وش رأيكم؟' : challenge.question}</h1>
      <ul className={`${styles.bars} ${many ? styles.barsGrid : ''}`}>
        {challenge.options.map((o) => {
          const n = stats?.byOption?.[o.id] ?? 0;
          const pct = answered ? Math.round((n / answered) * 100) : 0;
          const correct = !noAnswer && o.id === challenge.answer;
          return (
            <li key={o.id} className={`${styles.bar} ${correct ? styles.barCorrect : ''}`}>
              {/* خانة الحرف دايماً موجودة عشان الأعمدة تتساوى (أرقام تحدي 3 بدون حرف) */}
              <span className={o.group === 'digits' ? styles.noLetter : styles.letter}>{letterOf[o.id] ?? ''}</span>
              <span className={styles.barLabel}>
                {o.label}
                {correct && <span className={styles.check}> ✓</span>}
              </span>
              <span className={styles.track}>
                <span className={styles.barFill} style={{ width: `${pct}%` }} />
              </span>
              <span className={styles.barCount}>
                {fmt(n)} <small>{pct}%</small>
              </span>
            </li>
          );
        })}
      </ul>
      <p className={styles.explain}>{noAnswer ? challenge.feedback.any : challenge.feedback.correct}</p>
    </div>
  );
}

// ───────────────────────── leaderboard ─────────────────────────
function LeaderboardView({ rows }) {
  const root = useRef(null);
  useGSAP(
    () => {
      enter(`.${styles.headline}`);
      if (!reducedMotion()) gsap.from(`.${styles.lbRow}`, { x: 40, opacity: 0, duration: 0.45, stagger: 0.06, ease: 'power2.out' });
    },
    // revertOnUpdate: لما توصل الصفوف نرجّع كل شي لأصله ونعيد الحركة (بدونها العنوان يعلق باهت)
    { scope: root, dependencies: [rows.length], revertOnUpdate: true },
  );

  return (
    <div ref={root} className={styles.board}>
      <h1 className={styles.headline}>أفضل 10</h1>
      <ol className={styles.lbList}>
        {rows.map((r) => (
          <li key={r.id} className={`${styles.lbRow} ${r.rank === 1 ? styles.lbFirst : ''} ${r.rank <= 3 ? styles.lbTop : ''}`}>
            <span className={styles.lbRank}>{r.rank}</span>
            <span className={styles.lbName}>{r.name}</span>
            <span className={styles.lbScore}>{fmt(r.score)}</span>
          </li>
        ))}
      </ol>
      {rows.length === 0 && <p className={styles.empty}>ما فيه متسابقين</p>}
    </div>
  );
}

// ───────────────────────── ended ─────────────────────────
function EndedView({ rows }) {
  const root = useRef(null);
  useGSAP(() => enter(`.${styles.headline}`), { scope: root });
  return (
    <div ref={root} className={styles.ended}>
      <h1 className={styles.headline}>
        أبطال <span dir="ltr">AI Takes Flight</span>
      </h1>
      {rows.length > 0 ? <Podium rows={rows.slice(0, 3)} size="lg" /> : <p className={styles.empty}>ما فيه متسابقين</p>}
    </div>
  );
}

// ───────────────────────── تأكيد التصفير ─────────────────────────
function ResetDialog({ onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const cancelRef = useRef(null);
  const box = useRef(null);

  useEffect(() => {
    cancelRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && !busy && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [busy, onClose]);

  useGSAP(() => {
    if (!reducedMotion()) gsap.from(box.current, { scale: 0.9, opacity: 0, duration: 0.25, ease: 'power2.out' });
  });

  async function confirm() {
    setBusy(true);
    setError('');
    try {
      await api.resetGame();
      onClose();
    } catch {
      setError('ما قدرنا نصفّر، جرّب مرة ثانية');
      setBusy(false);
    }
  }

  return (
    <div className={styles.backdrop} onClick={() => !busy && onClose()}>
      <div
        ref={box}
        className={styles.dialog}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="reset-title"
        aria-describedby="reset-text"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="reset-title" className={styles.dialogTitle}>
          <ResetIcon /> تصفير اللعبة؟
        </h2>
        <p id="reset-text" className={styles.dialogText}>
          بينمسح كل المتسابقين والإجابات والنقاط، وترجع كل الجوالات لصفحة الاسم. ما تقدر تتراجع.
        </p>
        {error && (
          <p className={styles.actionError} role="alert">
            {error}
          </p>
        )}
        <div className={styles.dialogActions}>
          <button type="button" className={styles.dangerButton} onClick={confirm} disabled={busy}>
            {busy ? 'جاري التصفير…' : 'نعم، صفّر'}
          </button>
          <button ref={cancelRef} type="button" className={styles.ghostButton} onClick={onClose} disabled={busy}>
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}

function ResetIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** ظهور ناعم لعناصر كل حالة (داخل useGSAP عشان ينظف لحاله) */
function enter(targets) {
  if (reducedMotion()) return;
  gsap.from(targets, { y: 24, opacity: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out' });
}
