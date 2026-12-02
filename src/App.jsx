import { lazy, Suspense } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';

// كل صفحة تتحمّل وقت ما تنفتح بس — صفحة التعلّم ما تحمّل Firebase أصلاً
const Join = lazy(() => import('./pages/Join.jsx'));
const Play = lazy(() => import('./pages/Play.jsx'));
const Admin = lazy(() => import('./pages/Admin.jsx'));
const Learn = lazy(() => import('./pages/Learn.jsx'));
const LearnQr = lazy(() => import('./pages/LearnQr.jsx'));
const DevPreview = lazy(() => import('./pages/DevPreview.jsx'));

// HashRouter (#/play) عشان الموقع يشتغل تحت أي مسار في موقع الفعالية أو داخل iframe بدون إعدادات سيرفر.
//   /#/          دخول المتسابق بالاسم      (مؤيد — FE-01)
//   /#/play      شاشة المتسابق أثناء اللعبة (مؤيد — FE-02)
//   /#/admin     الأدمن + الشاشة الكبيرة   (مؤيد — FE-02)
//   /#/learn     الوضع التعليمي الفردي: بدون تايمر ولا أدمن ولا قاعدة بيانات
//   /#/learn/02  فصل واحد بس (02 / 03 / 04)
//   /#/learn/qr  QR لكل فصل (للبروجكتر)
//   /#/dev/c/:id معاينة تحدي للمطورين (npm run dev فقط)
export default function App() {
  return (
    <HashRouter>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Join />} />
          <Route path="/play" element={<Play />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/learn" element={<Learn />} />
          <Route path="/learn/qr" element={<LearnQr />} />
          <Route path="/learn/qr/:chapter" element={<LearnQr />} />
          <Route path="/learn/:chapter" element={<Learn />} />
          <Route path="/dev/c/:id" element={<DevPreview />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </HashRouter>
  );
}
