// ============================================================
//  👤 مؤيد — c3-read-the-tag «اقرأ البطاقة»
//  التصميم: Figma ← Screens ← C · التحديات 1–3 ← «c3 · default» و «c3 · revealed»
//  المحتوى (النصوص والأرقام): src/data/challenges.js
//
//  المشهد:
//    بطاقة الشنطة: data.airport + data.tagNumber + «؟»
//    شبكة بكسلات من data.visiblePixels (gridCols عمود) — مرسومة بمربعات، مو صورة
//    تحت آخر صف ظاهر: خط متعرّج (البطاقة مقطوعة) ومكان الجزء المفقود
//  revealed ← الاحتمالات data.possibleDigits داخل الجزء المفقود.
//  صف الأرقام 0–9 من الخيارات (القشرة) ← ما ينرسم هنا.
//
//  ⚠️ بدون أي إنسان أو وجه: بطاقة ومربعات وأرقام بس.
// ============================================================
import { useRef } from 'react';
import { gsap, useGSAP } from '../../lib/gsap';
import styles from './Stage.module.css';

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// نصوص المشهد — data.js ما فيه حقول لها (الأرقام والرموز كلها من data)
const TEXT = {
  cutHint: 'باقي الرقم مقطوع… وش يكون؟',
  revealHint: 'الأعلى يناسب أكثر من رقم:',
  gridLabel: (shown, total) => `آخر خانة: ظاهر ${shown} صفوف من ${total}، والباقي مقطوع`,
};

// عدد أسنان الخط المتعرّج (شكل فقط)
const TEETH = 11;
// clip-path للبطاقة: الحافة السفلية متعرّجة بعمق --tooth
const tornEdge = (() => {
  const pts = ['0 0', '100% 0'];
  for (let i = TEETH * 2; i >= 0; i--) {
    const x = (i / (TEETH * 2)) * 100;
    pts.push(`${x.toFixed(2)}% ${i % 2 ? 'calc(100% - var(--tooth))' : '100%'}`);
  }
  return `polygon(${pts.join(', ')})`;
})();

export default function Stage({ data, revealed }) {
  const root = useRef(null);
  const rows = data.visiblePixels ?? [];

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const d = (sec) => (reducedMotion() ? 0 : sec);

      if (revealed) {
        // الكشف: الاحتمالات تطلع وحدة ورا الثانية
        gsap.from(q('[data-digit]'), { y: 14, opacity: 0, duration: d(0.35), stagger: d(0.12), ease: 'back.out(2)' });
        return;
      }

      // السؤال: البكسلات تنطبع صف صف (≈0.8 ث) — سريع عشان 30 ثانية
      gsap.from(q('[data-px]'), { scale: 0, opacity: 0, duration: d(0.25), stagger: d(0.035), ease: 'power2.out' });
    },
    { scope: root, dependencies: [revealed], revertOnUpdate: true },
  );

  return (
    <div ref={root} className={styles.stage} data-revealed={revealed || undefined}>
      <div className={styles.tag} style={{ clipPath: tornEdge }}>
        <span className={styles.hole} aria-hidden="true" />
        <strong className={styles.airport}>{data.airport}</strong>
        <p className={styles.number} dir="ltr">
          {data.tagNumber} <span className={styles.unknown}>?</span>
        </p>
        <div
          className={styles.grid}
          style={{ '--cols': data.gridCols }}
          role="img"
          aria-label={TEXT.gridLabel(rows.length, data.gridRows)}
        >
          {rows.flatMap((row, r) =>
            row.map((on, c) => <span key={`${r}-${c}`} className={on ? styles.on : styles.off} data-px />),
          )}
        </div>
      </div>

      <div className={styles.missing} aria-live="polite">
        {revealed ? (
          <>
            <p className={styles.hint}>{TEXT.revealHint}</p>
            <div className={styles.digits}>
              {data.possibleDigits.map((dgt) => (
                <span key={dgt} className={styles.digit} data-digit>
                  {dgt}
                </span>
              ))}
            </div>
          </>
        ) : (
          <p className={styles.hint}>{TEXT.cutHint}</p>
        )}
      </div>
    </div>
  );
}
