import { Heart, MapPin } from 'lucide-react'
import { IDENTITAS } from '../../config/profil'
import { formatRekening } from '../../lib/format'
import { MosqueLogo } from '../ui/Logo'

const NAV_LINKS = [
  { href: '#beranda', label: 'Beranda' },
  { href: '#profil', label: 'Profil Mushola' },
  { href: '#fasilitas', label: 'Fasilitas' },
  { href: '#pengurus', label: 'Kepengurusan' },
  { href: '#agenda', label: 'Agenda & Kegiatan' },
  { href: '#galeri', label: 'Galeri Foto' },
  { href: '#layanan', label: 'Layanan' },
  { href: '#kas', label: 'Transparansi Kas' },
  { href: '#lokasi', label: 'Lokasi & QR Code' },
]

const LAYANAN = [
  'Zakat Fitrah',
  'Infaq & Shodaqoh',
  'Peminjaman Inventaris',
  'Santunan & Kegiatan Sosial',
]

export default function Footer({ pengaturan }) {
  const tahun = new Date().getFullYear()
  const nomor = (pengaturan.nomor_rekening || '').trim()
  const namaBank = (pengaturan.nama_bank || '').trim()

  return (
    <footer className="relative overflow-hidden bg-brand-950 text-brand-100">
      <div className="pattern-light pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-7xl px-4 pb-8 pt-14 sm:px-6 sm:pt-16 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_1fr_1.05fr]">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3">
              <MosqueLogo className="h-12 w-12" />
              <div>
                <p className="font-display text-2xl font-bold leading-none text-white">
                  {pengaturan.nama}
                </p>
                <p className="mt-1.5 text-[10px] font-extrabold uppercase tracking-[0.22em] text-gold-300">
                  {IDENTITAS.organisasi}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-brand-100/70">
              Menghidupkan mushola dengan pengelolaan yang amanah, transparan, dan dekat dengan
              jamaah. Semoga menjadi amal jariyah bagi kita semua.
            </p>
            <p className="mt-4 flex items-start gap-2 text-[13px] leading-relaxed text-brand-100/70">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
              <span>{pengaturan.alamat}</span>
            </p>
          </div>

          {/* Navigasi */}
          <div>
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-gold-300">
              Navigasi
            </h3>
            <ul className="mt-4 space-y-2.5">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-sm font-medium text-brand-100/75 transition hover:text-white"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Layanan */}
          <div>
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-gold-300">
              Layanan
            </h3>
            <ul className="mt-4 space-y-2.5">
              {LAYANAN.map((item) => (
                <li key={item} className="text-sm font-medium text-brand-100/75">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Rekening Infaq */}
          <div>
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-gold-300">
              Rekening Infaq
            </h3>
            <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-brand-200/70">
                Rekening Resmi
              </p>
              {nomor ? (
                <>
                  <p className="mt-1 text-sm font-bold text-white">{namaBank || 'Rekening Bank'}</p>
                  <p className="mt-0.5 font-sans text-lg font-extrabold tracking-wide text-gold-300 tabular-nums">
                    {formatRekening(nomor)}
                  </p>
                  <p className="mt-0.5 text-xs text-brand-100/70">
                    a.n. {pengaturan.atas_nama || pengaturan.nama}
                  </p>
                </>
              ) : (
                <p className="mt-1 text-xs leading-relaxed text-brand-100/70">
                  Rekening infaq belum diatur. Silakan hubungi pengurus mushola.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-center text-xs text-brand-100/60 sm:flex-row sm:text-left">
          <p>
            © {tahun} {pengaturan.nama}. Seluruh data kas dikelola oleh pengurus mushola.
          </p>
          <p className="inline-flex items-center gap-1.5">
            Dibuat dengan <Heart className="h-3.5 w-3.5 fill-gold-400 text-gold-400" /> untuk
            kemakmuran mushola
          </p>
        </div>
      </div>
    </footer>
  )
}
