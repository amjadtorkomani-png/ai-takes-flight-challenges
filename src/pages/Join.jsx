// ============================================================
//  👤 مؤيد (FE-01) — صفحة دخول المتسابق  /#/
//  الدخول بالاسم فقط (بدون كلمة مرور). الشكل: Figma (الإطار A1 و A1b) + ألوان tokens.css
//  📄 المواصفات (العناصر، الحالات، معيار القبول): docs/SCREENS.md — الشاشة 1
//
//  وش تسوي الصفحة:
//   1) أول ما تفتح: api.getMe() ← لو داخل من قبل ← /play على طول (بدون ما يشوف النموذج)
//   2) نموذج الاسم: إلزامي، يتشال الفراغ من الأطراف، 40 حرف كحد أقصى
//   3) الإرسال: api.joinGame(name) ← navigate('/play', { replace: true })
//      - الزر يتقفل ونصه «جاري الدخول…»، والضغطة الثانية ما تسوي شي (submittingRef)
//      - لو فشل: رسالة خطأ والاسم يبقى مكتوب
//   4) يدخل أي وقت (حتى لو المسابقة بدأت) — نقاطه تبدأ من صفر
//
//  للتجربة على الوهمي: افتح /#/admin في تبويب، وهذي الصفحة في تبويبين ثانيين (كل تبويب = متسابق)
// ============================================================
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import styles from './Join.module.css';

const MAX_NAME = 40;
const ERROR_TEXT = 'ما قدرنا ندخلك. تأكد من الشبكة وجرّب مرة ثانية.';

export default function Join() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true); // تحقق أولي: هل داخل من قبل؟
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const submittingRef = useRef(false); // قفل فوري ضد الضغط المزدوج (أسرع من تحديث الـ state)
  const inputRef = useRef(null);
  const buttonRef = useRef(null);

  // 1) تحقق أولي
  useEffect(() => {
    let alive = true;
    api
      .getMe()
      .then((me) => {
        if (!alive) return;
        if (me) navigate('/play', { replace: true });
        else setChecking(false);
      })
      .catch(() => alive && setChecking(false));
    return () => {
      alive = false;
    };
  }, [navigate]);

  // الكيبورد ما يغطي الزر: لما تصغر الشاشة المرئية والمؤشر في الحقل ← نخلي الزر يبان
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return undefined;
    // تمرير عمودي للصفحة نفسها بس (scrollIntoView ممكن يحرّك الصفحة الأم لو الموقع داخل iframe)
    const onResize = () => {
      const btn = buttonRef.current;
      if (!btn || document.activeElement !== inputRef.current) return;
      const hidden = btn.getBoundingClientRect().bottom + 12 - (vv.offsetTop + vv.height);
      if (hidden > 0) window.scrollBy(0, hidden);
    };
    vv.addEventListener('resize', onResize);
    return () => vv.removeEventListener('resize', onResize);
  }, [checking]);

  const trimmed = name.trim();
  const canSubmit = trimmed.length > 0 && !submitting;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!trimmed || submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setError('');
    try {
      await api.joinGame(trimmed);
      navigate('/play', { replace: true });
    } catch {
      setError(ERROR_TEXT);
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  if (checking) {
    return (
      <main className={styles.page} aria-busy="true">
        <div className={styles.loader} role="status" aria-label="جاري التحميل" />
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.column}>
        <header className={styles.brand}>
          <span dir="ltr" className={styles.logo}>
            <span className={styles.logoAccent}>AI</span> TAKES FLIGHT
            <PlaneIcon />
          </span>
        </header>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.intro}>
            <p className={styles.eyebrow}>
              مسابقة <span dir="ltr">AI Takes Flight</span>
            </p>
            <h1 className={styles.title}>ايش اسمك؟</h1>
            <p className={styles.lead}>اكتب اسمك عشان يطلع في الترتيب.</p>
          </div>

          <div className={styles.field}>
            <div className={styles.labelRow}>
              <label htmlFor="player-name" className={styles.label}>
                اسمك
              </label>
              <span className={styles.counter} dir="ltr" aria-hidden="true">
                {name.length}/{MAX_NAME}
              </span>
            </div>
            <input
              ref={inputRef}
              id="player-name"
              className={styles.input}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={MAX_NAME}
              placeholder="مثلاً: سارة"
              autoFocus
              autoComplete="nickname"
              enterKeyHint="go"
              aria-invalid={error ? 'true' : undefined}
              aria-describedby={error ? 'join-error' : undefined}
            />
            {error && (
              <p id="join-error" className={styles.error} role="alert">
                <ErrorIcon />
                <span>{error}</span>
              </p>
            )}
          </div>

          <div className={styles.spacer} />

          <button ref={buttonRef} type="submit" className={styles.button} disabled={!canSubmit}>
            {submitting ? 'جاري الدخول…' : 'ادخل المسابقة'}
          </button>
        </form>
      </div>
    </main>
  );
}

function PlaneIcon() {
  return (
    <svg className={styles.plane} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-2.5V18.5l-2 1.5V21.5l3.5-1 3.5 1V20l-2-1.5V13z"
      />
    </svg>
  );
}

function ErrorIcon() {
  return (
    <svg className={styles.errorIcon} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 7.5v5.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="12" cy="16.25" r="1.1" fill="currentColor" />
    </svg>
  );
}
