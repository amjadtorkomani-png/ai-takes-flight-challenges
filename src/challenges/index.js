// سجل التحديات: slug → مكوّن Stage (يتحمّل عند الحاجة فقط)
// لا تعدّلوا هذا الملف — كل واحد يشتغل داخل مجلد تحديه.
import { lazy } from 'react';

export const stages = {
  'c1-overhead-bin': lazy(() => import('./c1-overhead-bin/Stage.jsx')),
  'c2-who-opened-bin': lazy(() => import('./c2-who-opened-bin/Stage.jsx')),
  'c3-read-the-tag': lazy(() => import('./c3-read-the-tag/Stage.jsx')),
  'c4-lost-bag-timer': lazy(() => import('./c4-lost-bag-timer/Stage.jsx')),
  'c5-who-erased-name': lazy(() => import('./c5-who-erased-name/Stage.jsx')),
  'c6-trust-the-chart': lazy(() => import('./c6-trust-the-chart/Stage.jsx')),
};
