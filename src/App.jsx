import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Join from './pages/Join.jsx';
import Play from './pages/Play.jsx';
import Admin from './pages/Admin.jsx';
import DevPreview from './pages/DevPreview.jsx';

// HashRouter (#/play) عشان الموقع يشتغل تحت أي مسار في موقع الفعالية أو داخل iframe بدون إعدادات سيرفر.
//   /#/          دخول المتسابق بالاسم      (مؤيد — FE-01)
//   /#/play      شاشة المتسابق أثناء اللعبة (مؤيد — FE-02)
//   /#/admin     الأدمن + الشاشة الكبيرة   (مؤيد — FE-02)
//   /#/dev/c/:id معاينة تحدي للمطورين (npm run dev فقط)
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Join />} />
        <Route path="/play" element={<Play />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/dev/c/:id" element={<DevPreview />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
