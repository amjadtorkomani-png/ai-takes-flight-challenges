// المشارك الحالي (محفوظ في المتصفح عشان ما يكتب اسمه كل مرة)
const KEY = 'atf.participant';

export function getParticipant() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function setParticipant(p) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* ignore */
  }
}

export function clearParticipant() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
