// صفحة التحدي  /#/c/:id — تجيب التحدي من data.js وتمرّره للقشرة.
//
// (قرار 2) الاسم إلزامي: بدون مشارك ← نرجع للرئيسية، ونمرّر next عشان بعد التسجيل يرجع لنفس التحدي.
// للتطوير فقط: /#/c/3?dev يفتح التحدي بدون اسم (ما ينحفظ شي).
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { CHALLENGES, getChallenge } from '../data/challenges';
import { getParticipant } from '../lib/session';
import ChallengeShell from '../components/ChallengeShell.jsx';

export default function ChallengePage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const challenge = getChallenge(id);
  const participant = getParticipant();
  const devBypass = import.meta.env.DEV && params.has('dev');

  if (!challenge) return <Navigate to="/" replace />;
  if (!participant && !devBypass) return <Navigate to="/" replace state={{ next: `/c/${challenge.id}` }} />;

  const index = CHALLENGES.indexOf(challenge);

  return (
    <ChallengeShell
      key={challenge.id} // يصفّر الحالة عند الانتقال للتحدي التالي
      challenge={challenge}
      index={index}
      total={CHALLENGES.length}
      participant={participant}
      nextId={CHALLENGES[index + 1]?.id}
    />
  );
}
