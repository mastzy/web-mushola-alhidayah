import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'

/** Lencana jenis transaksi: Masuk (hijau) / Keluar (kuning hangat). */
export function JenisBadge({ jenis }) {
  const masuk = jenis === 'masuk'
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-wide ${
        masuk
          ? 'border-brand-200/80 bg-brand-50 text-brand-700'
          : 'border-gold-200 bg-gold-50 text-gold-700'
      }`}
    >
      {masuk ? (
        <ArrowDownLeft className="h-3.5 w-3.5" strokeWidth={2.6} />
      ) : (
        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.6} />
      )}
      {masuk ? 'Masuk' : 'Keluar'}
    </span>
  )
}

/** Chip kategori transaksi. */
export function KategoriBadge({ kategori, className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-[11.5px] font-semibold text-slate-600 ${className}`}
    >
      {kategori || 'Lainnya'}
    </span>
  )
}
