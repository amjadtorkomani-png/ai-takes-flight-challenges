// ✅ PL-02 (مشترك — أي تعديل يمر على مدير المشروع) — شريط التقدم أعلى التحدي. value من 0 إلى 1
import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap';

export default function ProgressBar({ value }) {
  const fill = useRef(null);
  const pct = Math.round(value * 100);

  useGSAP(() => gsap.to(fill.current, { width: `${pct}%`, duration: 0.6, ease: 'power2.out' }), { dependencies: [pct] });

  return (
    <div
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      style={{ height: 8, borderRadius: 999, background: 'var(--color-line, #d1d5db)', overflow: 'hidden', marginBottom: 16 }}
    >
      <div ref={fill} style={{ height: '100%', width: 0, borderRadius: 'inherit', background: 'var(--color-brand, #0b7a3e)' }} />
    </div>
  );
}
