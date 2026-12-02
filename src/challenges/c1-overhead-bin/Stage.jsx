import { Fragment, useRef, useState } from 'react';
import { Draggable, gsap, useGSAP } from '../../lib/gsap';
import styles from './Stage.module.css';

function unpack(bin) {
  let start = 0;
  return bin.bags.flatMap((bag) => {
    const slot = start;
    start += bag?.size ?? 1;
    return bag ? [{ ...bag, slot }] : [];
  });
}

// Bags slide in order: neither the pointer nor the arrow keys can jump a neighbour.
function limits(bags, i, slots) {
  const prev = bags[i - 1];
  return {
    min: prev ? prev.slot + prev.size : 0,
    max: (bags[i + 1]?.slot ?? slots) - bags[i].size,
  };
}

function slotStyle(slot, size, slots) {
  // Draggable restores inline left on cleanup. Keep the committed slot in a
  // separate CSS property so cleanup cannot undo React's latest placement.
  return { '--slot-left': `${100 * slot / slots}%`, left: 'var(--slot-left)', width: `${100 * size / slots}%` };
}

function Suitcase({ personal = false }) {
  return (
    <span aria-hidden="true" className={`${styles.case} ${personal ? styles.personal : ''}`}>
      <span className={styles.handle} />
      {personal && <span className={styles.tag} />}
    </span>
  );
}

function Bin({ bin, label, seat, bagSize, frozen, placed, revealedRow, onPlace }) {
  const track = useRef(null);
  const [bags, setBags] = useState(() => unpack(bin));
  const { slots, row } = bin;

  function move(index, step) {
    if (frozen || step === 0) return;
    setBags((current) => {
      const { min, max } = limits(current, index, slots);
      const slot = Math.max(min, Math.min(max, current[index].slot + step));
      if (slot === current[index].slot) return current;
      return current.map((bag, i) => i === index ? { ...bag, slot } : bag);
    });
  }

  useGSAP(() => {
    if (frozen) return;
    let active = true;
    const drags = [];
    for (const node of track.current.querySelectorAll('[data-bag-index]')) {
      const i = Number(node.dataset.bagIndex);
      const { min, max } = limits(bags, i, slots);
      if (min === max) continue;
      let cellWidth;
      const [drag] = Draggable.create(node, {
        type: 'x',
        dragClickables: true,
        edgeResistance: 1,
        zIndexBoost: false,
        onPressInit() {
          cellWidth = track.current.getBoundingClientRect().width / slots;
          this.applyBounds({
            minX: (min - bags[i].slot) * cellWidth,
            maxX: (max - bags[i].slot) * cellWidth,
          });
        },
        onDragEnd() {
          if (!active) return;
          const step = Math.sign(this.x) * Math.round(Math.abs(this.x) / cellWidth);
          gsap.set(node, { x: 0 });
          move(i, step);
        },
      });
      drags.push(drag);
    }
    return () => {
      active = false;
      drags.forEach((drag) => {
        drag.kill();
        gsap.set(drag.target, { x: 0 });
      });
    };
  }, { scope: track, dependencies: [bags, frozen, slots], revertOnUpdate: true });

  const free = Array.from({ length: slots }, (_, slot) =>
    !bags.some((b) => b.slot <= slot && slot < b.slot + b.size));
  const fitsAt = free.findIndex((empty, start) => empty && start + bagSize <= slots
    && free.slice(start, start + bagSize).every(Boolean));

  return (
    <div className={styles.bin} role="group" aria-label={label} data-revealed={revealedRow || undefined}>
      <div className={styles.rowLabel}>
        <strong>{label}</strong>
        {seat && <span className={styles.seat}>كرسيك هنا</span>}
      </div>
      <div className={styles.rack}>
        <div ref={track} className={styles.track} dir="ltr" style={{ '--slots': slots }}>
          {free.map((_, i) => <span key={i} aria-hidden="true" className={styles.cell} />)}
          {bags.map((bag, i) => {
            const { min, max } = limits(bags, i, slots);
            return (
              <button type="button" key={i} data-bag-index={i}
                className={styles.piece} disabled={frozen || min === max}
                style={{ ...slotStyle(bag.slot, bag.size, slots), '--case-color': `var(--bag-${bag.color})` }}
                aria-label={`شنطة ${i + 1}، ${label}، الخانة ${bag.slot + 1}`}
                aria-keyshortcuts="ArrowLeft ArrowRight"
                onKeyDown={(event) => {
                  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
                  event.preventDefault();
                  move(i, event.key === 'ArrowRight' ? 1 : -1);
                }}>
                <Suitcase />
              </button>
            );
          })}
          {fitsAt >= 0 && !frozen &&
            <button type="button" className={styles.gap} style={slotStyle(fitsAt, bagSize, slots)}
              data-drop-row={row} data-drop-slot={fitsAt} aria-label={`ضع شنطتك في ${label}`}
              onClick={() => onPlace(row, fitsAt)}>ضعها هنا</button>}
          {placed && <span className={styles.stowed} style={slotStyle(placed.slot, bagSize, slots)}
            role="img" aria-label="شنطتك"><Suitcase personal /></span>}
        </div>
      </div>
    </div>
  );
}

// onAnswer (اختياري — الوضع الفردي): يستلم 'r24' مثلاً لما المتسابق يحط شنطته، بدل الاختيارات
export default function Stage({ challenge, data, locked, revealed, onAnswer }) {
  const root = useRef(null);
  const personalBag = useRef(null);
  const [placed, setPlaced] = useState(null);
  const [missed, setMissed] = useState(false);
  const rowLabel = (row) => challenge.options.find((o) => o.id === `r${row}`).label;
  const frozen = locked || placed !== null;

  function place(row, slot) {
    if (frozen) return;
    setPlaced({ row, slot });
    onAnswer?.(`r${row}`);
  }
  // مقعد مو فوق أي كبينة (مثلاً صف 28): سطر «كرسيك هنا» بين الكبائن في مكانه
  const seatBetween = !data.bins.some((b) => b.row === data.seatRow);

  useGSAP((context, contextSafe) => {
    if (frozen) return;
    const node = personalBag.current;
    let active = true;
    const [drag] = Draggable.create(node, {
      type: 'x,y',
      dragClickables: true,
      zIndexBoost: false,
      onPressInit() { gsap.killTweensOf(node); },
      onDragEnd: contextSafe(function () {
        if (!active) return;
        const rect = node.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const target = [...root.current.querySelectorAll('[data-drop-row]')].find((el) => {
          const box = el.getBoundingClientRect();
          const contains = (px, py) => px >= box.left && px <= box.right && py >= box.top && py <= box.bottom;
          return contains(x, y) || contains(drag.pointerX - window.scrollX, drag.pointerY - window.scrollY);
        });
        if (target) {
          place(Number(target.dataset.dropRow), Number(target.dataset.dropSlot));
        } else {
          gsap.to(node, { x: 0, y: 0, duration: 0.16, overwrite: true });
          setMissed(true);
        }
      }),
    });
    return () => {
      active = false;
      drag.kill();
      gsap.set(node, { x: 0, y: 0 });
    };
  }, { scope: root, dependencies: [frozen], revertOnUpdate: true });

  return (
    <div ref={root} className={styles.stage} data-revealed={revealed || undefined}>
      {data.bins.map((bin, i) => <Fragment key={bin.row}>
        {seatBetween && bin.row < data.seatRow && (i === 0 || data.bins[i - 1].row > data.seatRow) &&
          <p className={styles.seatLine}><span className={styles.seat}>كرسيك هنا</span> صف {data.seatRow}</p>}
        <Bin bin={bin} label={rowLabel(bin.row)}
          seat={data.seatRow === bin.row} bagSize={data.myBagSize} frozen={frozen}
          placed={placed?.row === bin.row ? placed : null}
          revealedRow={revealed && challenge.answer === `r${bin.row}`} onPlace={place} />
      </Fragment>)}
      {revealed && <p className={styles.revealNote}>✓ {challenge.answerText}</p>}
      <div className={styles.dock} aria-live="polite">
        {!placed && <span ref={personalBag} role="img" aria-label="شنطتك"
          className={styles.travellerBag} data-frozen={locked || undefined}><Suitcase personal /></span>}
        <div>
          <strong>{placed ? `دخلت شنطتك في ${rowLabel(placed.row)}` : 'شنطتك'}</strong>
          <small>{placed ? (locked ? null : onAnswer ? 'اضغط «التالي».' : 'اختَر إجابتك من الخيارات.') : missed
            ? 'تحتاج خانتين فاضيتين جنب بعض.' : 'تحتاج خانتين جنب بعض.'}</small>
        </div>
      </div>
    </div>
  );
}
