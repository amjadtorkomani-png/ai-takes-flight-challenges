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
      <strong className={styles.title}><span className={styles.fileIcon} aria-hidden="true" />{fileTitle}</strong>
      <ul className={styles.rows} aria-live="polite" aria-atomic="true">
        {editors.map(({ dept, verb, name }, i) => (
          <li key={dept} className={remaining !== null && remaining !== i ? styles.erased : undefined}>
            <span>{dept} {verb}: <b>{name}</b></span>
            {remaining !== null && <span className={`${styles.pill} ${remaining === i ? styles.kept : styles.gone}`}>
              {remaining === i ? '✓ موجود' : '✕ مُسح'}
            </span>}
          </li>
        ))}
      </ul>
      <div className={styles.actions}>
        <button type="button" onClick={save} disabled={locked}>احفظ مرة ثانية</button>
        <button type="button" onClick={() => setRemaining(null)} disabled={locked || remaining === null}>من جديد ↺</button>
      </div>
      <small className={styles.hint}>ما يظهر في الملف مين مسح ولا متى</small>
    </div>
  );
}
