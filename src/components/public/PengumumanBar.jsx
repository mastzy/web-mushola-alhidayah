import { Megaphone } from 'lucide-react'

/**
 * Papan Pengumuman / Running Text (1 baris).
 * Teks diambil dari dokumen `pengaturan/profil_masjid` di Firestore
 * (field `pengumuman`) sehingga admin bisa mengeditnya dari Panel Admin.
 */
export default function PengumumanBar({ pengaturan }) {
  const teks = String((pengaturan?.pengumuman || '')).trim()
  if (!teks) return null

  // Dijalankan sekali: duplikasi agar animasi geser terlihat.
  return (
    <div className="relative z-0 w-full bg-brand-950 text-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-3 bg-gold-400" aria-hidden="true" />
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold-400 text-brand-950">
          <Megaphone className="h-3.5 w-3.5" />
        </span>
        <div className="min-w-0 overflow-hidden">
          <div className="marquee-1line inline-block whitespace-nowrap">
            <span className="pr-16">{teks}</span>
            <span className="pr-16" aria-hidden="true">
              {teks}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
