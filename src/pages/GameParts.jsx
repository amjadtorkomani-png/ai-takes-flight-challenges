// ============================================================
//  👤 مؤيد (FE-02) — قطع صغيرة مشتركة بين شاشة المتسابق (Play) والأدمن (Admin)
//  الشعار، أيقونة الطيارة، تنسيق الأرقام، ومنصة التتويج (أفضل 3).
// ============================================================
import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import styles from './GameParts.module.css';

/** 1250 ← «1,250» (أرقام لاتينية مثل Figma) */
export const fmt = (n) => Number(n ?? 0).toLocaleString('en-US');

/** هل المستخدم طالب تقليل الحركة من إعدادات جهازه؟ */
export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function PlaneIcon({ className = '' }) {
  return (
    <svg className={`${styles.plane} ${className}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-2.5V18.5l-2 1.5V21.5l3.5-1 3.5 1V20l-2-1.5V13z"
      />
    </svg>
  );
}

export function Logo({ className = '' }) {
  return (
    <span dir="ltr" className={`${styles.logo} ${className}`}>
      <span className={styles.logoAccent}>AI</span> TAKES FLIGHT
      <PlaneIcon />
    </span>
  );
}

/**
 * منصة التتويج: المركز 2 يمين، 1 بالنص (أطول)، 3 يسار — مثل Figma.
 * rows = أفضل 3 من الترتيب ({ id, name, score, rank }). size = 'sm' (الجوال) | 'lg' (الشاشة الكبيرة)
 */
export function Podium({ rows, size = 'sm', highlightId = null }) {
  const root = useRef(null);
  const order = [rows[1], rows[0], rows[2]]; // RTL: الأول في الترتيب يطلع يمين
  const places = [2, 1, 3];

  useGSAP(
    () => {
      if (reducedMotion()) return;
      const tl = gsap.timeline();
      // الأعمدة تطلع من تحت: الثالث ثم الثاني ثم الأول
      [3, 2, 1].forEach((p) => {
        tl.from(`[data-place="${p}"] .${styles.block}`, { scaleY: 0, transformOrigin: '50% 100%', duration: 0.6, ease: 'back.out(1.4)' }, p === 3 ? 0.1 : '>-0.25');
        tl.from(`[data-place="${p}"] .${styles.who}`, { y: 16, opacity: 0, duration: 0.4, ease: 'power2.out' }, '<0.3');
      });
    },
    { scope: root, dependencies: [rows.map((r) => r?.id).join()], revertOnUpdate: true },
  );

  return (
    <div ref={root} className={`${styles.podium} ${styles[size]}`}>
      {order.map((row, i) => (
        <div key={places[i]} className={styles.place} data-place={places[i]}>
          {row ? (
            <div className={`${styles.who} ${row.id === highlightId ? styles.me : ''}`}>
              <span className={styles.name}>{row.name}</span>
              <span className={styles.score}>{fmt(row.score)}</span>
            </div>
          ) : (
            <div className={styles.who} />
          )}
          <div className={styles.block}>
            <span>{places[i]}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
