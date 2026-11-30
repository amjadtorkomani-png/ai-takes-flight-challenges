import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Hub from './pages/Hub.jsx';
import ChallengePage from './pages/ChallengePage.jsx';
import Overview from './pages/Overview.jsx';

// HashRouter (#/c/1) عشان التحديات تشتغل تحت أي مسار في موقع الفعالية أو داخل iframe
// بدون إعدادات سيرفر.
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Hub />} />
        <Route path="/c/:id" element={<ChallengePage />} />
        <Route path="/overview" element={<Overview />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
