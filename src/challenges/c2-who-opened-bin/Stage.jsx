// ============================================================
//  👤 مؤيد — c2-who-opened-bin «مين فتح الكبينة؟»
//  التصميم: Figma ← Screens ← C · التحديات 1–3 ← «c2 · default (lights off)» و «c2 · revealed»
//  المحتوى (النصوص والأرقام): src/data/challenges.js
//
//  المشهد (gsap.timeline، يخلص خلال ~4.5 ثانية):
//    الأنوار تطفي ← كبينة 24 تنفتح ← تتقفل بهدوء  (data.sequence)
//  زر «شوف مرة ثانية» يعيد المشهد (يتقفل مع locked).
//  revealed ← الأنوار ترجع + بطاقتين: الركاب (data.passengers) والمضيفين (data.crew).
//  التحدي بدون جواب صح وبدون نقاط ← المشهد ما يلمّح لأي خيار.
//
//  ⚠️ بدون أي إنسان أو وجه: الركاب = مقاعد فاضية، والأرقام بس.
// ============================================================
import { useRef } from 'react';
import { gsap, useGSAP } from '../../lib/gsap';
import styles from './Stage.module.css';

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// رقم الصف يجي من نص القصة في data.js («انفتحت كبينة صف 24…») عشان ما نكتبه هنا
const rowFrom = (text) => Number(text?.match(/\d+/)?.[0]) || null;

// 3 صفوف × (3 مقاعد + ممر + 3 مقاعد) — شكل فقط، بدون أشخاص
const SEATS = Array.from({ length: 21 }, (_, i) => i % 7 !== 3);

export default function Stage({ challenge, data, locked, revealed }) {
  const root = useRef(null);
  const scene = useRef(null); // التايملاين الحالي (عشان «شوف مرة ثانية»)

  const target = rowFrom(challenge.prompt);
  const bins = target ? [target - 2, target - 1, target, target + 1, target + 2] : [];
  const total = data.passengers + data.crew;

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const still = reducedMotion();
      const d = (sec) => (still ? 0 : sec); // بدون حركة: الحالات تتبدّل فوراً، والوقفات تبقى

      if (revealed) {
        // الكشف: الأنوار ترجع، والأرقام تعدّ من صفر
        const tl = gsap.timeline();
        tl.fromTo(q('[data-night]'), { opacity: 1 }, { opacity: 0, duration: d(0.5) })
          .fromTo(q('[data-ceiling]'), { opacity: 0 }, { opacity: 1, duration: d(0.5) }, '<')
          .from(q('[data-stat]'), { y: 16, opacity: 0, duration: d(0.4), stagger: d(0.12), ease: 'power2.out' }, '-=0.2');
        q('[data-count]').forEach((el) => {
          const to = Number(el.dataset.count);
          const n = { v: still ? to : 0 };
          el.textContent = n.v;
          tl.to(n, { v: to, duration: d(0.9), ease: 'power1.out', onUpdate: () => (el.textContent = Math.round(n.v)) }, '<');
        });
        return;
      }

      // ── المشهد: الأنوار تطفي ← 24 تنفتح ← تتقفل بهدوء ──
      const tl = gsap.timeline({ delay: d(0.4) });
      tl.addLabel('lightsOff')
        .to(q('[data-ceiling]'), { opacity: 0, duration: d(0.25) })
        .to(q('[data-night]'), { opacity: 1, duration: d(0.6), ease: 'power2.in' }, '<')
        .addLabel('binOpens', `+=${still ? 0.8 : 0.5}`)
        .to(q('[data-ring]'), { opacity: 1, duration: d(0.35) }, 'binOpens')
        .to(q('[data-lid]'), { opacity: 1, duration: d(0.15) }, 'binOpens')
        .to(q('[data-lid]'), { rotate: 12, y: -8, duration: d(0.5), ease: 'back.out(2)' }, 'binOpens')
        .addLabel('binCloses', `+=${still ? 1.2 : 0.9}`)
        .to(q('[data-lid]'), { rotate: 0, y: 0, duration: d(1.3), ease: 'power1.inOut' }, 'binCloses')
        .to(q('[data-ring]'), { opacity: 0.4, duration: d(1.3) }, 'binCloses');
      scene.current = tl;
    },
    { scope: root, dependencies: [revealed], revertOnUpdate: true },
  );

  const replay = () => !locked && scene.current?.restart(true);

  return (
    <div ref={root} className={styles.stage} data-revealed={revealed || undefined}>
      <div className={styles.cabin} aria-hidden="true">
        <div className={styles.ceiling}>
          <span className={styles.ceilingLit} data-ceiling />
        </div>

        <div className={styles.bins}>
          {bins.map((n) => (
            <div key={n} className={styles.binCol}>
              <div className={styles.bin}>
                {n === target && (
                  <>
                    <span className={styles.ring} data-ring />
                    <span className={styles.lid} data-lid />
                  </>
                )}
              </div>
              <span className={n === target ? `${styles.binNum} ${styles.targetNum}` : styles.binNum}>{n}</span>
            </div>
          ))}
        </div>

        <div className={styles.seats}>
          {SEATS.map((isSeat, i) => (
            <span key={i} className={isSeat ? styles.seat : undefined} />
          ))}
        </div>
      </div>

      <div className={styles.night} data-night />

      {revealed ? (
        <div className={styles.reveal} aria-live="polite">
          <div className={styles.stats}>
            <div className={styles.stat} data-stat>
              <strong className={`${styles.num} ${styles.numPassengers}`} data-count={data.passengers}>
                {data.passengers}
              </strong>
              <span>راكب</span>
            </div>
            <div className={styles.stat} data-stat>
              <strong className={`${styles.num} ${styles.numCrew}`} data-count={data.crew}>
                {data.crew}
              </strong>
              <span>مضيفين</span>
            </div>
          </div>
          <p className={styles.note} data-stat>
            <span className={styles.total}>{total}</span> شخص ممكن يكون فتحها — ما فيه طريقة نعرف
          </p>
        </div>
      ) : (
        <button type="button" className={styles.replay} onClick={replay} disabled={locked}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          شوف مرة ثانية
        </button>
      )}
    </div>
  );
}
