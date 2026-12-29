import { useState } from 'react'
import { ArrowRight, CalendarHeart, Camera, MapPin, ShieldCheck, Sparkles } from 'lucide-react'
import { FOTO_HERO, IDENTITAS } from '../../config/profil'
import { btnCls } from '../../lib/styles'
import { MosqueLogo } from '../ui/Logo'

/** Slot foto utama Hero. Ganti file `public/images/depan-mushola.jpg`. */
function HeroPhoto() {
  const [failed, setFailed] = useState(false)

  return (
    <figure className="animate-rise [animation-delay:120ms]">
      <div className="relative overflow-hidden rounded-[2.25rem] border border-white/15 bg-white/[0.06] p-2 shadow-[0_35px_80px_-35px_rgba(0,0,0,0.7)] backdrop-blur-xl sm:p-2.5">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.75rem] bg-brand-900">
          {failed ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-brand-800 to-brand-950 text-brand-100">
              <MosqueLogo className="h-16 w-16" />
              <p className="text-sm font-semibold">Foto Mushola Al-Hidayah</p>
            </div>
          ) : (
            <img
              src={FOTO_HERO}
              alt="Tampak depan Mushola Al-Hidayah"
              className="h-full w-full object-cover"
              onError={() => setFailed(true)}
            />
          )}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-brand-950/90 via-brand-950/40 to-transparent"
            aria-hidden="true"
          />
          <figcaption className="absolute inset-x-4 bottom-4 flex items-center gap-2 text-[12.5px] font-bold text-white sm:inset-x-5 sm:bottom-5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold-400 text-brand-950">
              <Camera className="h-3.5 w-3.5" />
            </span>
            Tampak depan Mushola Al-Hidayah
          </figcaption>
        </div>
      </div>
    </figure>
  )
}

export default function Hero({ pengaturan }) {
  // Kata terakhir (mis. "Al-Hidayah") dijaga utuh agar tidak terpotong di tanda hubung.
  const words = String(pengaturan.nama || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  const lastWord = words.length ? words.pop() : ''
  const prefix = words.length ? `${words.join(' ')} ` : ''
  const titleWords = (
    <>
      {prefix}
      {lastWord ? <span className="whitespace-nowrap">{lastWord}</span> : null}
    </>
  )

  return (
    <section id="beranda" className="relative overflow-hidden bg-brand-950 text-white">
      {/* Latar berlapis: gradien hijau tua + pola geometris islami */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(1100px 620px at 8% 0%, rgba(22,163,74,0.55) 0%, rgba(22,163,74,0) 60%), radial-gradient(900px 520px at 95% 100%, rgba(251,191,36,0.16) 0%, rgba(251,191,36,0) 55%), linear-gradient(150deg, #0a3522 0%, #0f5132 48%, #0a3522 100%)',
        }}
        aria-hidden="true"
      />
      <div className="pattern-light absolute inset-0 opacity-70" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full border border-white/10"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-10 top-40 h-44 w-44 rounded-full border border-gold-300/20"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 pb-12 pt-14 sm:px-6 sm:pb-16 sm:pt-18 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:px-8 lg:pb-20 lg:pt-20">
        <div className="animate-rise">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-300/25 bg-gold-400/10 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-gold-200 sm:text-[11px] sm:tracking-[0.18em]">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-gold-300" />
            {IDENTITAS.organisasi}
          </span>

          <h1 className="mt-5 text-balance font-display text-[2.75rem] font-bold leading-[1.04] sm:text-6xl lg:text-[4.4rem]">
            {titleWords}
          </h1>

          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-brand-50/85 sm:text-lg">
            Rumah ibadah jamaah Maoskidul, Maos — Cilacap. Tempat sholat berjamaah, kegiatan
            keagamaan, dan kegiatan sosial yang menghidupkan kebersamaan warga.
          </p>

          <p className="mt-4 flex items-start gap-2 text-[13px] font-medium leading-relaxed text-brand-100/80 sm:text-sm">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
            <span>{pengaturan.alamat}</span>
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a href="#profil" className={btnCls('gold', 'lg', 'w-full sm:w-auto')}>
              Kenali Mushola
              <ArrowRight className="h-4 w-4" />
            </a>
            <a href="#agenda" className={btnCls('glass', 'lg', 'w-full sm:w-auto')}>
              Agenda &amp; Kegiatan
            </a>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-[13px] font-semibold text-brand-50/85">
            <li className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-gold-300" />
              {IDENTITAS.organisasi}
            </li>
            <li className="inline-flex items-center gap-2">
              <CalendarHeart className="h-4 w-4 shrink-0 text-gold-300" />
              Kegiatan rutin setiap pekan
            </li>
          </ul>
        </div>

        <HeroPhoto />
      </div>
    </section>
  )
}
