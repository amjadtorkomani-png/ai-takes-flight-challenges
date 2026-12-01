import { useId, useRef, useState } from 'react';
import { gsap, useGSAP } from '../../lib/gsap';
import styles from './Stage.module.css';

function StageBar({ label, reached, current }) {
  const row = useRef(null);
  const fill = useRef(null);

  useGSAP(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.to(fill.current, {
      scaleX: reached ? 1 : 0,
      duration: reduceMotion ? 0 : 0.2,
      ease: 'power2.out',
      overwrite: true,
    });
  }, { scope: row, dependencies: [reached] });

  return (
    <li ref={row} className={styles.row} aria-current={current ? 'step' : undefined}>
      <span className={styles.label}>{label}</span>
      <span className={styles.bar} aria-hidden="true">
        <span ref={fill} className={styles.fill} />
      </span>
    </li>
  );
}

export default function Stage({ data: { slider, stages }, locked }) {
  const [day, setDay] = useState(slider.start);
  const id = useId();
  const current = stages.reduce((latest, stage) => day >= stage.fromDay ? stage : latest, null);
  const progress = (day - slider.min) / (slider.max - slider.min);

  return (
    <div className={styles.stage} dir="rtl">
      <label className={styles.day} htmlFor={id}>اليوم <bdi>{day}</bdi></label>
      <ol className={styles.stages}>
        {stages.map((stage) => (
          <StageBar key={stage.id} label={stage.label}
            reached={day >= stage.fromDay} current={stage === current} />
        ))}
      </ol>
      <div className={styles.control} dir="ltr">
        <input id={id} className={styles.slider} type="range"
          min={slider.min} max={slider.max} step={1} value={day} disabled={locked}
          aria-label="عدد الأيام منذ فقدان الشنطة"
          aria-valuetext={`اليوم ${day}${current ? `، ${current.label}` : ''}`}
          style={{ '--progress': `${progress * 100}%` }}
          onChange={(event) => setDay(event.target.valueAsNumber)} />
        <div aria-hidden="true" className={styles.ends}>
          <span>{slider.min}</span><span>{slider.max}</span>
        </div>
      </div>
    </div>
  );
}
