// ============================================================
//  ✅ مشترك (أي تعديل يمر على مدير المشروع) — أزرار الخيارات — حسب فيغما
//  - كل خيار: النص + حرف (أ/ب/ج) في مربع على اليسار
//  - قبل الإرسال: المختار حدوده سماوية، ويقدر يغيّر
//  - بعد الإرسال (sent): الكل يتقفل والباقي يبهت، والمختار يبقى سماوي (قرار: بدون أيقونة قفل)
//  - بعد الكشف (revealed): الصح أخضر ✓، المختار الغلط أحمر ✗، الباقي باهت
//  - answer = null (تحدي 2) ← المختار يبقى محايد
//  - group: 'digits' (تحدي 3) ← صف أرقام 0–9 من اليسار لليمين (بدون حروف)
// ============================================================
import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import styles from './Options.module.css';

const LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و'];

export default function Options({ options, answer, selected, sent = false, revealed = false, disabled = false, onSelect }) {
  const root = useRef(null);
  const digits = options.filter((o) => o.group === 'digits');
  const rest = options.filter((o) => o.group !== 'digits');

  // هزّة خفيفة للخيار الغلط عند الكشف
  useGSAP(
    () => {
      if (!revealed || answer === null || selected === null || selected === answer) return;
      gsap.fromTo(`.${styles.wrong}`, { x: -6 }, { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.3)' });
    },
    { scope: root, dependencies: [revealed] },
  );

  function state(id) {
    if (!revealed) {
      if (id === selected) return styles.chosen;
      return sent ? styles.dimmed : '';
    }
    if (answer === null) return id === selected ? styles.neutral : styles.dimmed;
    if (id === answer) return styles.correct;
    if (id === selected) return styles.wrong;
    return styles.dimmed;
  }

  function icon(id) {
    if (revealed && answer !== null && id === answer) return '✓';
    if (revealed && answer !== null && id === selected) return '✕';
    return null; // بدون قفل: الخيارات الثانية تكفي إنها تبهت بعد الإرسال
  }

  return (
    <div ref={root}>
      {digits.length > 0 && (
        <div className={styles.digits}>
          {digits.map((o) => (
            <button
              key={o.id}
              type="button"
              className={`${styles.digit} ${state(o.id)} num`}
              disabled={disabled}
              aria-pressed={selected === o.id}
              onClick={() => onSelect(o.id)}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
      <div className={styles.list}>
        {rest.map((o, i) => (
          <button
            key={o.id}
            type="button"
            className={`${styles.btn} ${state(o.id)}`}
            disabled={disabled}
            aria-pressed={selected === o.id}
            onClick={() => onSelect(o.id)}
          >
            <span className={styles.label}>{o.label}</span>
            <span className={styles.side}>
              {icon(o.id) && <span className={styles.icon} aria-hidden="true">{icon(o.id)}</span>}
              <span className={styles.letter} aria-hidden="true">{LETTERS[i]}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
