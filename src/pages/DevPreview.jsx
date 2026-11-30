// ============================================================
//  أداة للمطورين فقط (وقت npm run dev) — /#/dev/c/:id
//  تعرض تحدي واحد داخل القشرة بدون لعبة ولا أدمن، مع أزرار تبدّل الحالة:
//    «سؤال» (التايمر شغّال) ← «كشف» (revealed) ← «إعادة»
//  عشان مؤيد وأحمد يجربون الـ Stage حقهم في كل الحالات. ما تنعرض في النسخة المنشورة.
// ============================================================
import { useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { CHALLENGES, getChallenge } from '../data/challenges';
import { calcPoints, durationMs } from '../lib/scoring';
import ChallengeShell from '../components/ChallengeShell.jsx';

export default function DevPreview() {
  const { id } = useParams();
  const challenge = getChallenge(id);
  if (!import.meta.env.DEV || !challenge) return <Navigate to="/" replace />;
  return <Preview key={challenge.id} challenge={challenge} />; // key: يصفّر الحالة عند تغيير التحدي
}

function Preview({ challenge }) {
  const [run, setRun] = useState(() => ({ key: 1, startedAt: Date.now() }));
  const [phase, setPhase] = useState('question');
  const [answer, setAnswer] = useState(null); // { optionId, at }

  const index = CHALLENGES.indexOf(challenge);
  const points = answer ? calcPoints({ challenge, optionId: answer.optionId, elapsedMs: answer.at - run.startedAt }) : 0;
  const restart = () => {
    setRun((r) => ({ key: r.key + 1, startedAt: Date.now() }));
    setPhase('question');
    setAnswer(null);
  };

  const bar = { display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', fontSize: 14 };
  return (
    <main style={{ padding: 16, display: 'grid', gap: 12, justifyItems: 'center' }}>
      <div style={bar}>
        <strong>🧪 معاينة المطور</strong>
        {CHALLENGES.map((c) => (
          <a key={c.id} href={`#/dev/c/${c.id}`}>
            {c.id}
          </a>
        ))}
        <button onClick={() => setPhase('reveal')}>كشف</button>
        <button onClick={restart}>إعادة</button>
      </div>
      <ChallengeShell
        key={`${challenge.id}-${run.key}`}
        challenge={challenge}
        index={index}
        total={CHALLENGES.length}
        phase={phase}
        endsAt={run.startedAt + durationMs(challenge)}
        selected={answer?.optionId ?? null}
        points={phase === 'reveal' ? points : null}
        onSelect={(optionId) => setAnswer({ optionId, at: Date.now() })}
      />
    </main>
  );
}
