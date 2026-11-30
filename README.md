# AI TAKES FLIGHT — Interactive Challenges

6 تحديات تفاعلية (3 فصول × تحديين) بأسلوب Brilliant، تُدمج مع موقع الفعالية.
**المهام والتوزيع:** [docs/TASKS.md](docs/TASKS.md) · **المحتوى المرجعي:** [docs/reference](docs/reference/AI-Takes-Flight-Challenges__.pdf)

## التشغيل

```bash
npm install
cp .env.example .env.local     # VITE_API_MODE=mock للتطوير
npm run dev                    # http://localhost:5173
```

- الرئيسية: `/#/` · تحدي مباشر: `/#/c/3` (بدون اسم: `/#/c/3?dev` وقت التطوير) · متابعة المنظمين: `/#/overview`
- من الجوال على نفس الشبكة: استخدم رابط **Network** اللي يطلع في الترمنال.
- قبل أي PR: `npm run build` لازم ينجح.

## الهيكل

```
src/
  data/challenges.js        ← كل نصوص وأرقام التحديات (مصدر الحقيقة)
  challenges/
    index.js                ← سجل التحديات (لا تعدّله)
    c1-overhead-bin/        ← 👤 مؤيد
      Stage.jsx             ← المحاكاة — هنا تشتغل
      Stage.module.css      ← أنماط التحدي (ما تتعارض مع غيره)
    c2-who-opened-bin/      ← 👤 مؤيد
    c3-read-the-tag/        ← 👤 مؤيد
    c4-lost-bag-timer/      ← 👤 أحمد
    c5-who-erased-name/     ← 👤 أحمد
    c6-trust-the-chart/     ← 👤 أحمد
  components/
    ChallengeShell.jsx      ← ✅ القشرة المشتركة (جاهزة — أي تعديل يمر على مدير المشروع)
    Options.jsx · Feedback.jsx · ProgressBar.jsx   ← ✅ جاهزة
  lib/
    api/index.js            ← عقد الـ API (الفرونت يستورد من هنا فقط)
    api/mock.js             ← نسخة وهمية (localStorage)
    api/remote.js           ← 👤 غيداء — الربط الحقيقي
    gsap.js                 ← تسجيل GSAP + plugins
    session.js              ← المشارك الحالي
  styles/
    tokens.css              ← 👤 رفال — الهوية (ألوان، خط، مسافات)
    base.css                ← 👤 رفال — الأنماط العامة
  pages/
    Hub.jsx                 ← 👤 أحمد — الرئيسية + تسجيل الاسم
    ChallengePage.jsx       ← توصيل (جاهز)
    Overview.jsx            ← 👤 غيداء — متابعة المنظمين
```

## كيف يشتغل التحدي

> الريبو هيكل بس — كل ملف فاضي فيه الـ props اللي يستلمها وقائمة المطلوب (TODO) واسم المسؤول.

القشرة (`ChallengeShell`) تعرض: شريط التقدم ← القصة ← **Stage** ← السؤال ← الخيارات ← الشرح ← التالي، وتحفظ الإجابة في القاعدة.
**مطوّر التحدي يكتب الـ Stage بس.** يوصله:

| prop | المعنى |
|---|---|
| `challenge` | التحدي كامل من `data.js` |
| `data` | `challenge.data` — بيانات المحاكاة |
| `answered` | `true` بعد الإجابة ← اقفل التفاعل واكشف الشرح البصري |
| `selected` | id الخيار المختار |

### GSAP

```jsx
import { useRef } from 'react';
import { gsap, useGSAP } from '../../lib/gsap';

const root = useRef(null);
useGSAP(() => {
  gsap.from('.bar', { scaleX: 0, stagger: 0.1 });   // selectors محصورة داخل root
}, { scope: root, dependencies: [answered] });

// أنيميشن داخل event handler → لفّه بـ contextSafe
const { contextSafe } = useGSAP({ scope: root });
const onClick = contextSafe(() => gsap.to('.bin', { rotate: 10 }));
```

## الربط مع الباك اند

`VITE_API_MODE=mock` (افتراضي) يحفظ في المتصفح. لما تجهز `remote.js` نحوّل إلى `remote` — على جهازك في `.env.local`، وعلى الموقع المنشور في `.env.production` — بدون تعديل أي ملف في الفرونت.

## النشر (Firebase Hosting) — مدير المشروع فقط

من فرع `main` بعد الدمج:

```bash
npm install -g firebase-tools   # مرة وحدة
firebase login                  # مرة وحدة
npm run build
firebase deploy --only hosting
```

الرابط: https://ai-takes-flight-challenges.web.app — إعدادات البناء من `.env.production`، والمشروع محدد في `.firebaserc`.
للتجربة محلياً بنسخة البناء: `npm run build` ثم `npm run preview`.

## Git

- `main` محمي — كل شي عبر Pull Request.
- النشر يدوي ومن `main` فقط (مدير المشروع).
- فرع لكل مهمة: `feat/c4-lost-bag-timer` ، `feat/backend-api` ، `design/tokens`
- لا ترفع `.env.local` ولا أي مفتاح سري.
