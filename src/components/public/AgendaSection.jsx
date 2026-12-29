import { useMemo } from 'react'
import {
  BookOpen,
  BookOpenText,
  BrushCleaning,
  CalendarDays,
  CalendarHeart,
  Clock3,
  MapPin,
  Repeat,
  UserRound,
} from 'lucide-react'
import { AGENDA_RUTIN } from '../../config/profil'
import { useJadwal } from '../../hooks/useData'
import { useWibDate } from '../../hooks/useWibDate'
import { jadwalWaktuText } from '../../lib/jadwal'
import SectionHeading from '../ui/SectionHeading'

const ICONS = {
  book: BookOpen,
  bookopen: BookOpenText,
  broom: BrushCleaning,
}

/**
 * Agenda & Kegiatan Rutin Mushola Al-Hidayah:
 * - Kartu kegiatan rutin (Rutinan Berjanjen, Pengajian, Kerja Bakti) selalu tampil.
 * - Agenda tambahan dari Firestore `jadwal_kegiatan` ditampilkan bila tersedia.
 */
export default function AgendaSection() {
  const { jadwal, loading } = useJadwal()
  const today = useWibDate()

  const agendaTambahan = useMemo(() => {
    const judulRutin = new Set(AGENDA_RUTIN.map((item) => item.judul.toLowerCase()))
    return jadwal
      .filter((item) => item.tipe !== 'imam')
      .filter((item) => !item.tanggal || item.tanggal >= today)
      .filter((item) => !judulRutin.has(String(item.judul || '').trim().toLowerCase()))
      .slice(0, 6)
  }, [jadwal, today])

  return (
    <section id="agenda" className="relative overflow-hidden bg-cream-100/70 py-16 sm:py-20 lg:py-24">
      <div className="pattern-dark pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Agenda & Kegiatan"
          title="Agenda & Kegiatan Rutin Mushola"
          description="Kegiatan rutin yang menghidupkan Mushola Al-Hidayah — mari meramaikan bersama jamaah."
        />

        {/* Kegiatan rutin */}
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {AGENDA_RUTIN.map((item) => {
            const Icon = ICONS[item.icon] || CalendarHeart
            return (
              <article
                key={item.judul}
                className="flex flex-col rounded-3xl border border-brand-900/[0.07] bg-white p-6 shadow-card transition duration-300 hover:-translate-y-0.5 hover:shadow-lift"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-50 text-gold-600">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-brand-700">
                    Rutin
                  </span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold leading-tight text-brand-950">
                  {item.judul}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{item.deskripsi}</p>
                <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-600">
                  <li className="flex items-start gap-2">
                    <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                    <span>
                      {item.jadwal} · {item.waktu}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                    <span>{item.lokasi}</span>
                  </li>
                </ul>
              </article>
            )
          })}
        </div>

        {/* Agenda tambahan dari pengurus */}
        {loading ? (
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className="h-24 animate-pulse rounded-2xl bg-white/70" />
            ))}
          </div>
        ) : agendaTambahan.length > 0 ? (
          <div className="mt-12">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-900 text-gold-300">
                <CalendarHeart className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-display text-2xl font-bold leading-tight text-brand-950">
                  Agenda Mendatang
                </h3>
                <p className="text-[13px] text-slate-500">
                  Kegiatan yang dijadwalkan pengurus Mushola Al-Hidayah
                </p>
              </div>
            </div>

            <ul className="mt-5 grid gap-4 md:grid-cols-2">
              {agendaTambahan.map((item) => (
                <li
                  key={item.id}
                  className="flex gap-3.5 rounded-2xl border border-brand-900/[0.07] bg-white p-4 shadow-soft transition hover:border-brand-200 hover:shadow-card sm:p-5"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-50 text-gold-600">
                    {item.tanggal ? (
                      <CalendarDays className="h-5 w-5" />
                    ) : (
                      <Repeat className="h-5 w-5" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="text-sm font-bold text-brand-950 sm:text-[15px]">
                        {item.judul || 'Kegiatan Mushola'}
                      </p>
                      {!item.tanggal ? (
                        <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider text-brand-700">
                          Rutin
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                      <Clock3 className="h-3.5 w-3.5 shrink-0 text-gold-500" />
                      {jadwalWaktuText(item)}
                    </p>
                    {item.nama || item.lokasi ? (
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                        {item.nama ? (
                          <span className="inline-flex items-center gap-1">
                            <UserRound className="h-3.5 w-3.5 shrink-0 text-brand-500" />
                            {item.nama}
                          </span>
                        ) : null}
                        {item.lokasi ? (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-500" />
                            {item.lokasi}
                          </span>
                        ) : null}
                      </p>
                    ) : null}
                    {item.keterangan ? (
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                        {item.keterangan}
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  )
}
