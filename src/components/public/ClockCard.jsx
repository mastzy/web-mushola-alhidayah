import { CalendarDays, Clock3, CloudSun, MoonStar, Sun, Sunrise, Sunset } from 'lucide-react'
import { PRAYERS } from '../../config/constants'
import { useWibClock } from '../../hooks/useWibClock'
import { formatHijri, formatTanggalObj, pad2 } from '../../lib/format'
import { formatHms, getNextPrayer } from '../../lib/prayer'

const PRAYER_ICONS = {
  subuh: Sunrise,
  dzuhur: Sun,
  ashar: CloudSun,
  maghrib: Sunset,
  isya: MoonStar,
}

/** Kartu jam digital WIB real-time + hitung mundur menuju waktu sholat berikutnya. */
export default function ClockCard({ prayer }) {
  const clock = useWibClock()
  const next = getNextPrayer(prayer?.jadwal, clock, PRAYERS)
  const NextIcon = next ? PRAYER_ICONS[next.key] || Clock3 : Clock3

  const time = `${pad2(clock.hour)}:${pad2(clock.minute)}`
  const seconds = pad2(clock.second)
  const tanggal = formatTanggalObj(clock.now)
  const hijri = formatHijri(clock.now)

  return (
    <div className="relative">
      <div
        className="pointer-events-none absolute -right-5 -top-5 h-28 w-28 rounded-full border border-gold-300/25"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-1 -top-1 h-16 w-16 rounded-full border border-gold-300/30"
        aria-hidden="true"
      />

      <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-white/[0.07] p-6 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.6)] backdrop-blur-xl sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-gold-300 sm:text-[10.5px]">
            <Clock3 className="h-4 w-4" />
            Waktu Indonesia Barat
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10.5px] font-bold text-brand-50">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-gold-400" />
            </span>
            Langsung
          </span>
        </div>

        <div
          className="mt-5 flex items-end gap-1.5"
          aria-label={`Pukul ${time} lewat ${seconds} detik, Waktu Indonesia Barat`}
        >
          <span className="font-sans text-[3.5rem] font-extrabold leading-none tracking-tight text-white tabular-nums sm:text-7xl">
            {time}
          </span>
          <span className="mb-1.5 text-2xl font-bold leading-none text-gold-300 tabular-nums sm:mb-2 sm:text-3xl">
            :{seconds}
          </span>
        </div>

        {/* Tanggal Masehi & Tanggal Hijriah di samping (satu baris). */}
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
          <p className="flex items-center gap-2.5 font-semibold text-brand-50">
            <CalendarDays className="h-4 w-4 shrink-0 text-gold-300" />
            <span>{tanggal}</span>
          </p>
          {hijri ? (
            <p className="flex items-center gap-2.5 text-[13px] font-medium text-brand-100/75">
              <span aria-hidden="true">🕋</span>
              <span>{hijri}</span>
            </p>
          ) : null}
        </div>

        <div className="mt-6 flex items-center gap-3.5 rounded-2xl border border-white/10 bg-brand-950/45 p-3.5 sm:p-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-400 text-brand-950 shadow-[0_10px_22px_-10px_rgba(251,191,36,0.9)]">
            <NextIcon className="h-5 w-5" />
          </span>
          {next ? (
            <>
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-200 sm:text-[10.5px]">
                  Menuju {next.label}
                  {next.tomorrow ? ' (besok)' : ''}
                </p>
                <p className="mt-0.5 font-sans text-xl font-extrabold leading-none text-white tabular-nums">
                  {formatHms(next.diffDetik)}
                </p>
                <p className="mt-1 text-[10px] font-medium text-brand-200/70">jam · menit · detik</p>
              </div>
              <div className="ml-auto shrink-0 text-right">
                <p className="text-[10px] font-bold uppercase tracking-wider text-brand-200/80">
                  Pukul
                </p>
                <p className="font-sans text-lg font-extrabold leading-tight text-gold-300 tabular-nums">
                  {next.time}
                </p>
                <p className="text-[10px] font-semibold text-brand-200/70">WIB</p>
              </div>
            </>
          ) : (
            <p className="text-sm font-medium text-brand-100/80">Memuat jadwal sholat…</p>
          )}
        </div>
      </div>
    </div>
  )
}
