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

  // فيغما: عند الكشف تبقى النقطة القديمة (حمرا 6.5) وتطلع منها نقطة مصححة (خضرا 8.7)
  useGSAP(() => {
    if (!revealed || !auditedPoint.current) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.fromTo(auditedPoint.current, { attr: { cy: y(original) } },
      { attr: { cy: y(corrected) }, duration: reduce ? 0 : 0.65, ease: 'power2.inOut' });
    gsap.from('[data-label]', { opacity: 0, duration: reduce ? 0 : 0.3, delay: reduce ? 0 : 0.5 });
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
          <circle className={revealed && week === auditWeek ? styles.original : styles.point}
            cx={x(i)} cy={y(value)} r={revealed && week === auditWeek ? 5.2 : 4.3} />
        </g>)}
        {revealed && (() => {
          const cx = x(points.findIndex((p) => p.week === auditWeek));
          return <g>
            <line className={styles.link} x1={cx} x2={cx} y1={y(original)} y2={y(corrected)} />
            <circle ref={auditedPoint} className={styles.corrected} cx={cx} cy={y(original)} r={5.7} />
            <text data-label className={styles.correctedLabel} x={cx + 9} y={y(corrected) + 4}>{corrected.toFixed(1)}</text>
            <text data-label className={styles.originalLabel} x={cx + 9} y={y(original) + 4}>{original}</text>
          </g>;
        })()}
        <text x={(plot.left + plot.right) / 2} y="195" textAnchor="middle">{axis.xLabel}</text>
      </svg>
      {revealed && <div className={styles.audit}>
        <table>
          <caption>حساب الأسبوع {auditWeek}</caption>
          <thead><tr><th>الصف</th><th>ساعات التدريب</th></tr></thead>
          <tbody>{week5Rows.map((value, i) => <tr key={i} className={value == null ? styles.erasedRow : undefined}>
            <td>{i + 1}</td><td>{value ?? 'صف ممسوح'}</td></tr>)}</tbody>
        </table>
        <p className={styles.wrongCalc}><span aria-label="غلط">✗</span> المعروض <bdi>{total} ÷ {week5Rows.length} = {original}</bdi></p>
        <p className={styles.rightCalc}><span aria-label="صح">✓</span> <strong>بعد التصحيح <bdi>{total} ÷ {rows.length} ≈ {corrected.toFixed(1)}</bdi></strong></p>
      </div>}
    </div>
  );
}
