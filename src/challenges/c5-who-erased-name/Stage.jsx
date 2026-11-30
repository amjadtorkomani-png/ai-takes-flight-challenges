import { useRef, useState } from 'react';
import { gsap, useGSAP } from '../../lib/gsap';
import styles from './Stage.module.css';

export default function Stage({ data: { fileTitle, editors }, locked }) {
  const root = useRef(null);
  const [remaining, setRemaining] = useState(null);
  const { contextSafe } = useGSAP({ scope: root });

  const save = contextSafe(() => {
    if (locked) return;
    setRemaining(Math.floor(Math.random() * editors.length));
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(root.current.querySelector('ul'), { opacity: 0.55 }, { opacity: 1, duration: 0.22, overwrite: true });
    }
  });

  return (
    <div ref={root} className={styles.file}>
      <strong className={styles.title}>{fileTitle}</strong>
      <ul className={styles.rows} aria-live="polite" aria-atomic="true">
        {editors.map(({ dept, verb, name }, i) => (
          <li key={dept}>
            <span>{dept} {verb}: <b>{name}</b></span>
            {remaining !== null && <span className={remaining === i ? styles.kept : styles.gone}>
              {remaining === i ? '✓ موجود' : '✕ اختفى'}
            </span>}
          </li>
        ))}
      </ul>
      <div className={styles.actions}>
        <button type="button" onClick={save} disabled={locked}>احفظ مرة ثانية</button>
        <button type="button" onClick={() => setRemaining(null)} disabled={locked || remaining === null}>من جديد ↺</button>
      </div>
    </div>
  );
}
