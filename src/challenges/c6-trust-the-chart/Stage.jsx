import { useRef } from 'react';
import { gsap, useGSAP } from '../../lib/gsap';
import styles from './Stage.module.css';

const auditWeek = 5;
const plot = { left: 32, top: 12, right: 310, bottom: 160 };

export default function Stage({ data: { axis, points, week5Rows }, revealed }) {
  const root = useRef(null);
  const auditedPoint = useRef(null);
  const rows = week5Rows.filter((n) => n != null);
  const total = rows.reduce((sum, n) => sum + n, 0);
  const corrected = total / rows.length;
  const original = points.find((point) => point.week === auditWeek).value;
  const x = (i) => plot.left + (i + 0.5) / points.length * (plot.right - plot.left);
  const y = (n) => plot.bottom - (n - axis.yMin) / (axis.yMax - axis.yMin) * (plot.bottom - plot.top);
  const ticks = Array.from({ length: 1 + Math.floor((axis.yMax - axis.yMin) / axis.yStep) },
    (_, i) => axis.yMin + i * axis.yStep);

  useGSAP(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.from('circle', { opacity: 0, duration: 0.24, stagger: 0.065 });
    }
  }, { scope: root });

  useGSAP(() => {
    gsap.to(auditedPoint.current, {
      attr: { cy: y(revealed ? corrected : original) },
      duration: revealed && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.65 : 0,
      ease: 'power2.inOut',
    });
  }, { scope: root, dependencies: [revealed, original, corrected, axis.yMin, axis.yMax] });

  return (
    <div ref={root} className={styles.stage}>
      <svg viewBox="0 0 324 200" role="img" aria-label="متوسط ساعات التدريب خلال ثمانية أسابيع" dir="ltr">
        <desc>{points.map(({ week, value }) => `الأسبوع ${week}: ${week === auditWeek && revealed ? corrected.toFixed(1) : value}`).join('، ')}</desc>
        {ticks.map((n) => <g key={n}>
          <line className={styles.grid} x1={plot.left} x2={plot.right} y1={y(n)} y2={y(n)} />
          <text x={plot.left - 8} y={y(n) + 4} textAnchor="end">{n}</text>
        </g>)}
        <path className={styles.axis} d={`M${plot.left},${plot.top} V${plot.bottom} H${plot.right}`} />
        {points.map(({ week, value }, i) => <g key={week}>
          <text x={x(i)} y={plot.bottom + 16} textAnchor="middle">{week}</text>
          <circle ref={week === auditWeek ? auditedPoint : null}
            className={revealed && week === auditWeek ? styles.corrected : styles.point}
            cx={x(i)} cy={y(value)} r={revealed && week === auditWeek ? 5.7 : 4.3} />
        </g>)}
        <text x={(plot.left + plot.right) / 2} y="195" textAnchor="middle">{axis.xLabel}</text>
      </svg>
      {revealed && <div className={styles.audit}>
        <table>
          <caption>حساب الأسبوع {auditWeek}</caption>
          <thead><tr><th>الصف</th><th>ساعات التدريب</th></tr></thead>
          <tbody>{week5Rows.map((value, i) => <tr key={i}><td>{i + 1}</td><td>{value ?? 'صف ممسوح'}</td></tr>)}</tbody>
        </table>
        <p>المعروض <bdi>{total} ÷ {week5Rows.length} = {original}</bdi></p>
        <p><strong>بعد التصحيح <bdi>{total} ÷ {rows.length} ≈ {corrected.toFixed(1)}</bdi></strong></p>
      </div>}
    </div>
  );
}
