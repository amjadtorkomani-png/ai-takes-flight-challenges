// ============================================================
//  👤 مؤيد (FE-02) — نموذج دخول الأدمن (جزء من /#/admin)
//  📄 docs/SCREENS.md — الشاشة 3 · الشكل: Figma B0
//  api.adminSignIn(email, password): نجح ← onAdminChange في Admin.jsx يفتح اللوحة لحاله
// ============================================================
import { useRef, useState } from 'react';
import { api } from '../lib/api';
import { Logo } from './GameParts.jsx';
import styles from './Admin.module.css';

const ERRORS = {
  wrong: { title: 'البيانات غلط', text: 'الإيميل أو كلمة المرور غلط' },
  notAdmin: { title: 'الحساب مو أدمن', text: 'هذا الحساب ما عنده صلاحية أدمن' },
};

/** نفرّق «مو أدمن» عن «بيانات غلط» من رسالة/كود الخطأ (remote.js يحدد الشكل النهائي) */
const isNotAdmin = (err) => err?.code === 'not-admin' || /admin|أدمن|صلاحي/i.test(String(err?.message ?? ''));

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null); // 'wrong' | 'notAdmin'
  const busyRef = useRef(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (busyRef.current) return;
    if (!email.trim() || !password) {
      setError('wrong');
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setError(null);
    try {
      await api.adminSignIn(email.trim(), password);
      // ما نحتاج نسوي شي: onAdminChange يبدّل للوحة
    } catch (err) {
      setError(isNotAdmin(err) ? 'notAdmin' : 'wrong');
      busyRef.current = false;
      setBusy(false);
    }
  }

  return (
    <main className={styles.loginPage}>
      <form className={styles.loginCard} onSubmit={handleSubmit} noValidate>
        <Logo className={styles.loginLogo} />
        <h1 className={styles.loginTitle}>دخول الأدمن</h1>

        <label className={styles.loginLabel} htmlFor="admin-email">
          الإيميل
        </label>
        <input
          id="admin-email"
          className={styles.loginInput}
          type="email"
          dir="ltr"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoFocus
        />

        <label className={styles.loginLabel} htmlFor="admin-password">
          كلمة المرور
        </label>
        <input
          id="admin-password"
          className={styles.loginInput}
          type="password"
          dir="ltr"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && (
          <p className={styles.loginError} role="alert">
            <b>{ERRORS[error].title}</b>
            <span>{ERRORS[error].text}</span>
          </p>
        )}

        <button type="submit" className={styles.loginButton} disabled={busy}>
          {busy ? 'جاري الدخول…' : 'دخول'}
        </button>
      </form>
    </main>
  );
}
