// ============================================================
//  QR الفصول (للابتوب/البروجكتر) — /#/learn/qr
//  كل الفصول معروضة جنب بعض بنفس الصفحة: لكل فصل QR يفتح تحديين الفصل بس (/#/learn/02 …).
// ============================================================
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { CHALLENGES, CHAPTERS } from '../data/challenges';
import { Logo } from './GameParts.jsx';
import ScanPhoneIcon from './ScanPhoneIcon.jsx';
import styles from './LearnQr.module.css';

const urlFor = (num) => `${window.location.origin}${window.location.pathname}#/learn/${num}`;

export default function LearnQr() {
  return (
    <main className={styles.page}>
      <header className={styles.top}>
        <Logo className={styles.logo} />
        <p className={styles.cta}>
          صوّر رمز الفصل وحل تحدياته على جوالك
          <ScanPhoneIcon className={styles.ctaIcon} />
        </p>
      </header>

      <section className={styles.grid}>
        {CHAPTERS.map((chapter) => (
          <ChapterCard key={chapter.id} chapter={chapter} />
        ))}
      </section>

    </main>
  );
}

function ChapterCard({ chapter }) {
  const url = urlFor(chapter.number);
  const titles = CHALLENGES.filter((c) => c.chapter === chapter.id).map((c) => c.title);
  const [src, setSrc] = useState(null);

  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(url, { margin: 1, width: 700, errorCorrectionLevel: 'M' })
      .then((data) => alive && setSrc(data))
      .catch(() => alive && setSrc(null));
    return () => {
      alive = false;
    };
  }, [url]);

  return (
    <article className={styles.card}>
      <p className={styles.eyebrow}>
        الفصل <span className="num">{chapter.number}</span>
      </p>
      <h2 className={styles.title}>{chapter.title}</h2>
      <div className={styles.qrBox}>{src && <img className={styles.qr} src={src} alt={`رمز QR للفصل ${chapter.number}`} />}</div>
      <ul className={styles.list}>
        {titles.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <p className={styles.url} dir="ltr">
        {url.replace(/^https?:\/\//, '')}
      </p>
    </article>
  );
}
