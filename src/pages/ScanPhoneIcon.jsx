// ============================================================
//  أيقونة «صوّر بجوالك» — مصممة على هوية فيغما (بدل إيموجي 📱)
//  جوال بحد سماوي (--color-accent)، وداخله زوايا إطار المسح وخط المسح بالأخضر-الأصفر (--color-brand).
//  الحجم يتبع حجم الخط (1em)، فتنحط جنب النص مباشرة.
// ============================================================
export default function ScanPhoneIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 32 40" width="1em" height="1.25em" aria-hidden="true" focusable="false">
      {/* الجوال */}
      <rect x="3" y="2" width="26" height="36" rx="6" fill="none" stroke="var(--color-accent)" strokeWidth="2.4" />
      <rect x="12" y="5.2" width="8" height="1.8" rx="0.9" fill="var(--color-accent)" />
      {/* زوايا إطار المسح */}
      <g fill="none" stroke="var(--color-brand)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 15v-3h3" />
        <path d="M20 12h3v3" />
        <path d="M23 25v3h-3" />
        <path d="M12 28H9v-3" />
      </g>
      {/* رمز QR مصغّر + خط المسح */}
      <g fill="var(--color-ink-soft)">
        <rect x="12.5" y="15.5" width="3" height="3" rx="0.6" />
        <rect x="16.5" y="15.5" width="3" height="3" rx="0.6" />
        <rect x="12.5" y="21.5" width="3" height="3" rx="0.6" />
        <rect x="17.5" y="21.5" width="2" height="2" rx="0.5" />
      </g>
      <rect x="7.5" y="19.3" width="17" height="1.6" rx="0.8" fill="var(--color-brand)" />
    </svg>
  );
}
