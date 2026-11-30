// نسخة وهمية من الـ API تحفظ في localStorage — عشان الفرونت يشتغل من أول دقيقة
// بدون انتظار الباك اند. نفس الدوال ونفس أشكال البيانات في index.js.
const KEY = 'atf.mockdb';
const delay = (ms = 150) => new Promise((r) => setTimeout(r, ms));

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || { participants: [], completions: [] };
  } catch {
    return { participants: [], completions: [] };
  }
}
function save(db) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    /* private mode — نكمل بدون حفظ */
  }
}

export async function registerParticipant(name) {
  await delay();
  const db = load();
  const p = { id: crypto.randomUUID(), name: name.trim(), createdAt: new Date().toISOString() };
  db.participants.push(p);
  save(db);
  return p;
}

export async function recordCompletion({ participantId, challengeId, answerId, isCorrect }) {
  await delay();
  const db = load();
  const existing = db.completions.find((c) => c.participantId === participantId && c.challengeId === challengeId);
  if (existing) return existing;
  const c = { participantId, challengeId, answerId, isCorrect, completedAt: new Date().toISOString() };
  db.completions.push(c);
  save(db);
  return c;
}

export async function getCompletions(participantId) {
  await delay();
  return load().completions.filter((c) => c.participantId === participantId);
}

// النسخة الوهمية تحاكي onSnapshot بإعادة القراءة كل 3 ثواني (محلي ومجاني)
export function subscribeOverview(callback, onError) {
  let stopped = false;
  const tick = () =>
    getOverview()
      .then((rows) => !stopped && callback(rows))
      .catch((err) => onError?.(err));
  tick();
  const t = setInterval(tick, 3000);
  return () => {
    stopped = true;
    clearInterval(t);
  };
}

export async function getOverview() {
  await delay();
  const db = load();
  return db.participants.map((p) => {
    const mine = db.completions.filter((c) => c.participantId === p.id);
    return {
      id: p.id,
      name: p.name,
      completed: mine.length,
      correct: mine.filter((c) => c.isCorrect).length,
      challengeIds: mine.map((c) => c.challengeId).sort(),
    };
  });
}
