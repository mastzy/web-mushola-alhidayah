/**
 * Logo mushola: kotak hijau bergradasi dengan siluet kubah masjid & menara.
 * `className` mengatur ukuran; `rounded` mengatur sudut.
 */
export function MosqueLogo({ className = 'h-11 w-11', rounded = 'rounded-2xl' }) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-brand-600 to-brand-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_8px_18px_-8px_rgba(15,81,50,0.55)] ${rounded} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="h-full w-full">
        {/* Menara */}
        <rect x="10" y="28" width="5" height="25" rx="1.6" fill="#f7f3e8" />
        <rect x="49" y="28" width="5" height="25" rx="1.6" fill="#f7f3e8" />
        <path d="M9.5 28h6l-1-3.6h-4z" fill="#fbbf24" />
        <path d="M48.5 28h6l-1-3.6h-4z" fill="#fbbf24" />
        <circle cx="12.5" cy="22.4" r="2" fill="#fbbf24" />
        <circle cx="51.5" cy="22.4" r="2" fill="#fbbf24" />
        {/* Kubah */}
        <circle cx="32" cy="14.2" r="2.2" fill="#fde68a" />
        <path d="M17 38c0-8.5 7.5-12.5 15-21 7.5 8.5 15 12.5 15 21z" fill="#fbbf24" />
        <path
          d="M32 17c-2.2 2.6-4.6 4.7-6.8 6.8 5.4-1.3 9.8-1.2 13.6 0C36.6 21.7 34.2 19.6 32 17z"
          fill="#fde68a"
        />
        {/* Badan bangunan */}
        <rect x="18" y="38" width="28" height="15" fill="#fffdf7" />
        <path d="M27 53v-7.5a5 5 0 0 1 10 0V53z" fill="#0f5132" />
        <rect x="21" y="42" width="3.2" height="5" rx="1.4" fill="#fbbf24" />
        <rect x="39.8" y="42" width="3.2" height="5" rx="1.4" fill="#fbbf24" />
        {/* Garis dasar */}
        <rect x="8" y="53" width="48" height="2.6" rx="1.3" fill="#f7f3e8" opacity="0.9" />
      </svg>
    </span>
  )
}

export default MosqueLogo
