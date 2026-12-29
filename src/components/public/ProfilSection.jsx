import { useState } from 'react'
import { Building2, CalendarClock, Camera, FileBadge, MapPin, UsersRound } from 'lucide-react'
import {
  FOTO_PAPAN_NAMA,
  IDENTITAS,
  PROFIL_PARAGRAF,
  PROFIL_SOROTAN,
} from '../../config/profil'
import SectionHeading from '../ui/SectionHeading'
import { MosqueLogo } from '../ui/Logo'

/** Slot foto papan nama mushola. Ganti file `public/images/papan-nama.jpg`. */
function PapanNamaPhoto() {
  const [failed, setFailed] = useState(false)

  return (
    <figure className="overflow-hidden rounded-[2rem] border border-brand-900/[0.07] bg-white p-2.5 shadow-card">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.5rem] bg-brand-900">
        {failed ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 bg-gradient-to-br from-brand-800 to-brand-950 text-brand-100">
            <MosqueLogo className="h-14 w-14" />
            <p className="text-sm font-semibold">Papan Nama Mushola Al-Hidayah</p>
          </div>
        ) : (
          <img
            src={FOTO_PAPAN_NAMA}
            alt="Papan nama Mushola Al-Hidayah"
            className="h-full w-full object-cover"
            loading="lazy"
            onError={() => setFailed(true)}
          />
        )}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-brand-950/85 to-transparent"
          aria-hidden="true"
        />
        <figcaption className="absolute inset-x-4 bottom-3.5 flex items-center gap-2 text-[12px] font-bold text-white">
          <Camera className="h-3.5 w-3.5 text-gold-300" />
          Papan nama Mushola Al-Hidayah
        </figcaption>
      </div>
    </figure>
  )
}

const INFO = [
  {
    icon: MapPin,
    label: 'Alamat',
    value: 'Jl. Pramuka Timur, RT 07/02 Maoskidul, Maos - Cilacap 53272',
  },
  { icon: UsersRound, label: 'Organisasi', value: IDENTITAS.organisasi },
  { icon: CalendarClock, label: 'Masa Hidmat', value: IDENTITAS.masa_hidmat },
  { icon: FileBadge, label: 'SK Kepengurusan', value: `No: ${IDENTITAS.sk}` },
]

export default function ProfilSection({ pengaturan }) {
  const info = INFO.map((item) =>
    item.label === 'Alamat' && pengaturan.alamat ? { ...item, value: pengaturan.alamat } : item,
  )

  return (
    <section id="profil" className="relative overflow-hidden py-16 sm:py-20 lg:py-24">
      <div
        className="pointer-events-none absolute -right-24 top-24 h-80 w-80 rounded-full bg-brand-100/50 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Tentang Kami"
          title="Profil Mushola Al-Hidayah"
          description="Mengenal lebih dekat rumah ibadah jamaah Maoskidul, Maos — Cilacap."
        />

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-start lg:gap-12">
          <div className="animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/70 bg-brand-50 px-3.5 py-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-brand-700">
              <Building2 className="h-3.5 w-3.5" />
              {IDENTITAS.organisasi}
            </span>

            <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-slate-600 sm:text-base">
              {PROFIL_PARAGRAF.map((paragraf) => (
                <p key={paragraf}>{paragraf}</p>
              ))}
            </div>

            <ul className="mt-6 flex flex-wrap gap-2">
              {PROFIL_SOROTAN.map((item) => (
                <li
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-cream-100/70 px-3 py-1.5 text-[12px] font-bold text-brand-800"
                >
                  <span className="h-1.5 w-1.5 rotate-45 rounded-[1px] bg-gold-400" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="animate-rise [animation-delay:100ms]">
            <PapanNamaPhoto />

            <dl className="mt-5 grid gap-3 rounded-3xl border border-brand-900/[0.07] bg-cream-100/60 p-5 sm:grid-cols-2 sm:p-6">
              {info.map((item) => {
                const Icon = item.icon
                return (
                  <div key={item.label} className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700 shadow-soft">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                        {item.label}
                      </dt>
                      <dd className="mt-0.5 text-[13px] font-bold leading-snug text-brand-950">
                        {item.value}
                      </dd>
                    </div>
                  </div>
                )
              })}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
