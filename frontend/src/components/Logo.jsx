// Logo: gelembung chat + simbol kode </>
export default function Logo({ size = 32, withText = false, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg width={size} height={size} viewBox="0 0 32 32" role="img" aria-label="RaesyaCode">
        <rect width="32" height="32" rx="8" className="fill-brand-600" />
        <path d="M8 9h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-5 4v-4H8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M13 13l-2.5 3 2.5 3M19 13l2.5 3-2.5 3" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {withText && <span className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">Raesya<span className="text-brand-600 dark:text-brand-400">Code</span></span>}
    </span>
  );
}
