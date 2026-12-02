# AI TAKES FLIGHT — Interactive Challenges

6 تحديات تفاعلية (3 فصول × تحديين) بأسلوب Brilliant، تنلعب **كمسابقة مباشرة مثل كاهوت**: نفس السؤال على كل الجوالات بتايمر، نقاط حسب الصح والسرعة، وأدمن يتحكم من الشاشة الكبيرة.

- **المهام والتوزيع:** [docs/TASKS.md](docs/TASKS.md) (ونسخة Word في نفس المجلد)
- **تصميم اللعبة (المراحل، النقاط، البيانات، الأمان):** [docs/GAME.md](docs/GAME.md)
- **مواصفات الشاشات (الدخول، اللعبة، الأدمن):** [docs/SCREENS.md](docs/SCREENS.md)
- **المحتوى المرجعي:** [docs/reference](docs/reference/AI-Takes-Flight-Challenges__.pdf)
- **الموقع:** https://ai-takes-flight-challenges.web.app

## التشغيل

```bash
npm install
cp .env.example .env.local     # VITE_API_MODE=mock للتطوير
npm run dev                    # http://localhost:5173
```

| الرابط | الصفحة |
|---|---|
| `/#/` | دخول المتسابق بالاسم |
| `/#/play` | شاشة المتسابق أثناء اللعبة |
| `/#/admin` | الأدمن + الشاشة الكبيرة (على mock: أي إيميل وكلمة مرور) |
| `/#/learn` | 📚 الوضع التعليمي الفردي: بدون تايمر ولا أدمن ولا قاعدة بيانات — اسم ← 6 تحديات مع شرح بعد كل سؤال ← النتيجة |
| `/#/learn/02` · `03` · `04` | 📚 فصل واحد بس (تحديين). التعديلات الخاصة بالوضع الفردي في `data.js` ← `learn` |
| `/#/learn/qr` | 📱 QR الفصول الثلاثة جنب بعض (للابتوب/البروجكتر) — كل QR يفتح فصله بس |
| `/#/dev/c/1` … `/#/dev/c/6` | 🧪 معاينة تحدي للمطورين (تايمر + زر «كشف») — وقت التطوير فقط |

**تجربة لعبة كاملة على mock:** افتح `/#/admin` في تبويب، و `/#/` في تبويبين أو ثلاثة (كل تبويب = متسابق) — يتزامنون.

- من الجوال على نفس الشبكة: رابط **Network** اللي يطلع في الترمنال.
- قبل أي PR: `npm run build` لازم ينجح.

## الهيكل

```
src/
  data/challenges.js        ← نصوص وأرقام التحديات + وقت كل سؤال (durationSec)
  challenges/
    index.js                ← سجل التحديات (لا تعدّله)
    c1-overhead-bin/        ← 👤 أحمد   (Stage.jsx + Stage.module.css)
    c2-who-opened-bin/      ← 👤 مؤيد
    c3-read-the-tag/        ← 👤 مؤيد
    c4-lost-bag-timer/      ← 👤 أحمد
    c5-who-erased-name/     ← 👤 أحمد
    c6-trust-the-chart/     ← 👤 أحمد
  components/               ← ✅ مشتركة (أي تعديل يمر على مدير المشروع)
    ChallengeShell.jsx      ← قشرة التحدي بوضع المسابقة
    Timer.jsx · Options.jsx · Feedback.jsx
  pages/
    Join.jsx                ← 👤 مؤيد — دخول المتسابق
    Play.jsx                ← 👤 مؤيد — شاشة اللعبة
    Admin.jsx               ← 👤 مؤيد — الأدمن والشاشة الكبيرة
    DevPreview.jsx          ← ✅ معاينة المطورين
  lib/
    api/index.js            ← عقد الـ API (الفرونت يستورد من هنا فقط)
    api/mock.js             ← ✅ لعبة وهمية كاملة (localStorage + تزامن التبويبات)
    api/remote.js           ← 👤 غيداء — Firebase
    scoring.js              ← ✅ حساب النقاط (مشترك)
    gsap.js                 ← تسجيل GSAP + plugins
  styles/
    tokens.css              ← 👤 رفال — الهوية (أسماء ثابتة، قيم تتغيّر)
    base.css                ← 👤 رفال — الأنماط العامة
```

## كيف يشتغل التحدي

القشرة (`ChallengeShell`) تعرض: رقم السؤال + التايمر ← القصة ← **Stage** ← السؤال ← الخيارات ← «تم استلام إجابتك» ← (بعد الكشف) الشرح والنقاط.
**مطوّر التحدي يكتب الـ Stage بس.** يوصله:

| prop | المعنى |
|---|---|
| `challenge` | التحدي كامل من `data.js` |
| `data` | `challenge.data` — بيانات المحاكاة |
| `locked` | `true` لما ينقفل التفاعل (جاوب / خلص الوقت / انكشف) ← وقّف السحب والأزرار |
| `revealed` | `true` بعد ما الأدمن يكشف الجواب ← اعرض الشرح البصري |
| `selected` | id الخيار اللي اختاره المتسابق أو `null` |

### GSAP

```jsx
import { useRef } from 'react';
import { gsap, useGSAP } from '../../lib/gsap';

const root = useRef(null);
useGSAP(() => {
  gsap.from('.bar', { scaleX: 0, stagger: 0.1 });   // selectors محصورة داخل root
}, { scope: root, dependencies: [revealed] });

// أنيميشن داخل event handler → لفّه بـ contextSafe
const { contextSafe } = useGSAP({ scope: root });
const onClick = contextSafe(() => gsap.to('.bin', { rotate: 10 }));
```

## الربط مع Firebase

`VITE_API_MODE=mock` (افتراضي) = لعبة وهمية في المتصفح. لما يجهز `remote.js` نحوّل إلى `remote` — على جهازك في `.env.local`، وعلى الموقع المنشور في `.env.production` — بدون تعديل أي ملف في الفرونت.
⚠️ mock يتزامن بين تبويبات نفس المتصفح بس، فاللعبة الحقيقية بجوالات الحضور تحتاج `remote`.

## النشر (Firebase Hosting) — مدير المشروع فقط

من فرع `main` بعد الدمج:

```bash
npm install -g firebase-tools   # مرة وحدة
firebase login                  # مرة وحدة
npm run build
firebase deploy --only hosting
```

الرابط: https://ai-takes-flight-challenges.web.app — إعدادات البناء من `.env.production`، والمشروع محدد في `.firebaserc`.

## Git

- `main` محمي — كل شي عبر Pull Request.
- فرع لكل مهمة: `feat/c4-lost-bag-timer` ، `feat/join` ، `feat/admin` ، `feat/backend-api` ، `design/tokens`
- لا ترفع `.env.local` ولا أي مفتاح سري.
- النشر يدوي ومن `main` فقط (مدير المشروع).
