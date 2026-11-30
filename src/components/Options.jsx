// ============================================================
//  ✅ PL-02 (مشترك — أي تعديل يمر على مدير المشروع) — أزرار الخيارات
//  وقت السؤال: الخيار المختار يتلوّن محايد (بدون كشف الصح)، والباقي يتقفل.
//  بعد الكشف (revealed): الصح أخضر، المختار الغلط أحمر، الباقي باهت.
//  answer = null (تحدي 2) ← المختار يبقى محايد.
//  group: 'digits' (تحدي 3) ← صف أرقام 0–9 من اليسار لليمين.
// ============================================================
import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import styles from './Options.module.css';

export default function Options({ options, answer, selected, revealed = false, disabled = false, onSelect }) {
  const root = useRef(null);
  const digits = options.filter((o) => o.group === 'digits');
  const rest = options.filter((o) => o.group !== 'digits');
  const stack = rest.some((o) => o.label.length > 18); // الطويلة تحت بعض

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
      if (selected === null) return '';
      return id === selected ? styles.chosen : styles.dimmed;
    }
    if (answer === null) return id === selected ? styles.neutral : styles.dimmed;
    if (id === answer) return styles.correct;
    if (id === selected) return styles.wrong;
    return styles.dimmed;
  }

  const btn = (o, extra = '') => (
    <button
      key={o.id}
      type="button"
      className={`${styles.btn} ${extra} ${state(o.id)}`}
      disabled={disabled}
      aria-pressed={selected === o.id}
      onClick={() => onSelect(o.id)}
    >
      {o.label}
    </button>
  );

  return (
    <div ref={root}>
      {digits.length > 0 && <div className={styles.digits}>{digits.map((o) => btn(o, styles.digit))}</div>}
      <div className={`${styles.list} ${stack ? styles.stack : ''}`}>{rest.map((o) => btn(o))}</div>
    </div>
  );
}
