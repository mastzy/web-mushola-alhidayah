import {
  CalendarDays,
  CloudSun,
  MoonStar,
  RefreshCw,
  Sun,
  Sunrise,
  Sunset,
  WifiOff,
} from 'lucide-react'
import { PRAYERS } from '../../config/constants'
import { useWibClock } from '../../hooks/useWibClock'
import { formatTanggal, todayWibStr } from '../../lib/format'
import { formatHms, getNextPrayer } from '../../lib/prayer'

const PRAYER_ICONS = {
  subuh: Sunrise,
  dzuhur: Sun,
  ashar: CloudSun,
  maghrib: Sunset,
  isya: MoonStar,
}

function PrayerCard({ prayer, time, next, diff, className = '' }) {
  const Icon = PRAYER_ICONS[prayer.key] || Sun
  return (
    <div
      className={`relative flex flex-col rounded-2xl border p-3.5 transition sm:p-4 ${className} ${
        next
          ? 'border-transparent bg-gradient-to-br from-brand-800 to-brand-950 text-white shadow-[0_20px_40px_-18px_rgba(15,81,50,0.75)]'
          : 'border-brand-100/80 bg-brand-50/50 text-brand-950 hover:border-brand-200 hover:bg-brand-50'
      }`}
    >
      {next ? (
        <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gold-400 px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.12em] text-brand-950 shadow-soft">
          Berikutnya
        </span>
      ) : null}

      <div className="flex items-center justify-between gap-2">
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
            next ? 'bg-gold-400 text-brand-950' : 'bg-white text-brand-700 shadow-soft'
          }`}
        >
          <Icon className="h-[18px] w-[18px]" />
        </span>
        <span
          lang="ar"
          dir="rtl"
          className={`font-display text-[1.2rem] leading-none ${
            next ? 'text-gold-300' : 'text-gold-600'
          }`}
        >
          {prayer.arabic}
        </span>
      </div>

      <p className={`mt-3 text-xs font-bold sm:text-[13px] ${next ? 'text-brand-100' : 'text-slate-500'}`}>
        {prayer.label}
      </p>
      <p className="mt-0.5 text-[1.55rem] font-extrabold leading-none tracking-tight tabular-nums sm:text-2xl">
        {time}
      </p>

      {next && diff != null ? (
        <p className="mt-2 text-[11px] font-bold tabular-nums text-gold-300">
          Countdown menuju adzan berikutnya: {formatHms(diff)}
        </p>
      ) : (
        <p className={`mt-2 text-[11px] font-medium ${next ? 'text-brand-200' : 'text-slate-400'}`}>
          WIB
        </p>
      )}
    </div>
  )
}

/**
 * Strip 5 kartu jadwal sholat yang menumpuk di tepi bawah Hero.
 * Data berasal dari `usePrayerTimes` (API MyQuran + cache + fallback offline).
 */
export default function PrayerTimes({ prayer }) {
  const { jadwal, status, lokasi, source, date } = prayer
  const clock = useWibClock()
  const next = getNextPrayer(jadwal, clock, PRAYERS)
  const loading = status === 'loading' || !jadwal
  const tanggalLabel = formatTanggal(date || todayWibStr(), { weekday: true, month: 'long' })

  return (
    <div className="relative z-10 mx-auto -mt-28 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] border border-brand-900/[0.07] bg-white p-4 shadow-lift sm:p-6">
        <div className="flex flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
              <CalendarDays className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-[1.45rem] font-bold leading-tight text-brand-950">
                Jadwal Sholat Hari Ini
              </h2>
              <p className="text-xs font-medium text-slate-500 sm:text-[13px]">
                {tanggalLabel} · {lokasi || 'Cilacap'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {loading ? (
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                Memuat jadwal…
              </span>
            ) : source === 'fallback' ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-200 bg-gold-50 px-3 py-1.5 text-[11px] font-bold text-gold-700">
                <WifiOff className="h-3.5 w-3.5" />
                Offline · jadwal cadangan (perkiraan Cilacap)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-brand-50 px-3 py-1.5 text-[11px] font-bold text-brand-700">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                Sumber: MyQuran API · otomatis
              </span>
            )}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {loading
            ? PRAYERS.map((item, index) => (
                <div
                  key={item.key}
                  className={`h-[140px] animate-pulse rounded-2xl bg-brand-50 ${
                    index === PRAYERS.length - 1 ? 'col-span-2 sm:col-span-1' : ''
                  }`}
                />
              ))
            : PRAYERS.map((item, index) => (
                <PrayerCard
                  key={item.key}
                  prayer={item}
                  time={jadwal[item.key]}
                  next={next?.key === item.key}
                  diff={next?.key === item.key ? next.diffDetik : null}
                  className={index === PRAYERS.length - 1 ? 'col-span-2 sm:col-span-1' : ''}
                />
              ))}
        </div>
      </div>
    </div>
  )
}
