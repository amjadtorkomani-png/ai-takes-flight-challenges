// ============================================================
//  ✅ مشترك — التايمر (جوال المتسابق + شاشة الأدمن) — حسب فيغما: 00:24 بخط Outfit
//  يحسب الباقي من endsAt حسب ساعة السيرفر (api.serverNow) عشان كل الأجهزة تشوف نفس الرقم.
//  الألوان: سماوي عادي ← برتقالي آخر 10 ثواني ← أحمر آخر 5 (timer/* في tokens.css)
//  Props:
//    endsAt       ms — نهاية السؤال
//    durationSec  مدة السؤال (لشريط التقدم)
//    onEnd        () => void — تنستدعى مرة وحدة لما يخلص الوقت
//    size         'md' | 'lg' (الشاشة الكبيرة)
// ============================================================
import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { api } from '../lib/api';
import styles from './Timer.module.css';

const mmss = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

export default function Timer({ endsAt, durationSec, onEnd, size = 'md' }) {
  const [left, setLeft] = useState(() => Math.max(0, endsAt - api.serverNow()));
  const root = useRef(null);
  const ended = useRef(false);

  useEffect(() => {
    ended.current = false;
    const tick = () => {
      const ms = Math.max(0, endsAt - api.serverNow());
      setLeft(ms);
      if (ms === 0 && !ended.current) {
        ended.current = true;
        onEnd?.();
      }
    };
    tick();
    const t = setInterval(tick, 200);
    return () => clearInterval(t);
  }, [endsAt, onEnd]);

  const sec = Math.ceil(left / 1000);
  const pct = durationSec ? Math.min(100, (left / (durationSec * 1000)) * 100) : 0;
  const level = sec <= 5 ? 'critical' : sec <= 10 ? 'warning' : 'normal';

  // نبضة في آخر 5 ثواني
  useGSAP(
    () => {
      if (level === 'critical' && sec > 0) gsap.fromTo(`.${styles.num}`, { scale: 1.12 }, { scale: 1, duration: 0.4, ease: 'power2.out' });
    },
    { scope: root, dependencies: [sec] },
  );

  return (
    <div ref={root} className={`${styles.timer} ${styles[size]} ${styles[level]}`} role="timer" aria-live="off" aria-label={`باقي ${sec} ثانية`}>
      <span className={`${styles.num} num`}>{mmss(sec)}</span>
      <div className={styles.track}>
        <div className={styles.fill} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
