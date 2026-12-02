// ============================================================
//  QR لكل فصل (للبروجكتر) — /#/learn/qr
//  المقدّم يعرض QR الفصل وقت ما يوصل له في العرض، والحضور يصوّرونه ويحلّون تحديين الفصل بس.
//  /#/learn/qr/03 يفتح على الفصل 03 مباشرة.
// ============================================================
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { CHALLENGES, CHAPTERS } from '../data/challenges';
import { Logo } from './GameParts.jsx';
import styles from './LearnQr.module.css';

export default function LearnQr() {
  const { chapter: initial } = useParams();
  const [num, setNum] = useState(() => (CHAPTERS.some((c) => c.number === initial) ? initial : CHAPTERS[0].number));
  const chapter = CHAPTERS.find((c) => c.number === num);
  const url = `${window.location.origin}${window.location.pathname}#/learn/${num}`;
  const titles = CHALLENGES.filter((c) => c.chapter === chapter.id).map((c) => c.title);
  const [src, setSrc] = useState(null);

  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(url, { margin: 1, width: 900, errorCorrectionLevel: 'M' })
      .then((data) => alive && setSrc(data))
      .catch(() => alive && setSrc(null));
    return () => {
      alive = false;
    };
  }, [url]);

  return (
    <main className={styles.page}>
      <header className={styles.top}>
        <Logo />
        <nav className={styles.tabs} aria-label="الفصول">
          {CHAPTERS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={c.number === num ? styles.active : ''}
              aria-pressed={c.number === num}
              onClick={() => setNum(c.number)}
            >
              الفصل <span className="num">{c.number}</span>
            </button>
          ))}
        </nav>
      </header>

      <section className={styles.body}>
        <div className={styles.text}>
          <p className={styles.eyebrow}>
            الفصل <span className="num">{chapter.number}</span>
          </p>
          <h1 className={styles.title}>{chapter.title}</h1>
          <ul className={styles.list}>
            {titles.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <p className={styles.cta}>صوّر الرمز وحل تحديين الفصل على جوالك 📱</p>
          <p className={styles.url} dir="ltr">
            {url.replace(/^https?:\/\//, '')}
          </p>
        </div>
        <div className={styles.qrBox}>{src && <img className={styles.qr} src={src} alt={`رمز QR للفصل ${chapter.number}`} />}</div>
      </section>

      <Link className={styles.back} to="/learn">
        كل التحديات في رابط واحد
      </Link>
    </main>
  );
}
