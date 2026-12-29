import {
  CalendarClock,
  FileBadge,
  PenLine,
  ShieldCheck,
  UserRound,
  UsersRound,
  Wallet,
} from 'lucide-react'
import { IDENTITAS, KEPENGURUSAN } from '../../config/profil'
import SectionHeading from '../ui/SectionHeading'

const ICONS = {
  user: UserRound,
  users: UsersRound,
  pen: PenLine,
  shield: ShieldCheck,
  wallet: Wallet,
}

function initialOf(nama) {
  const cleaned = String(nama || '')
    .replace(/^(Ky\.|H\.|Hj\.|Ust\.|Ustadz)\s+/i, '')
    .trim()
  return (cleaned.charAt(0) || '?').toUpperCase()
}

export default function PengurusSection() {
  return (
    <section id="pengurus" className="relative overflow-hidden py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Kepengurusan"
          title="Struktur Kepengurusan Mushola Al-Hidayah"
          description="Susunan pengurus yang mengemban amanah mengelola dan memakmurkan Mushola Al-Hidayah."
        />

        <div className="mt-7 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/70 bg-brand-50 px-3.5 py-2 text-xs font-bold text-brand-800 shadow-soft">
            <CalendarClock className="h-4 w-4" />
            Masa Hidmat {IDENTITAS.masa_hidmat}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-200 bg-gold-50 px-3.5 py-2 text-xs font-bold text-gold-800 shadow-soft">
            <FileBadge className="h-4 w-4" />
            SK No: {IDENTITAS.sk}
          </span>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {KEPENGURUSAN.map((kelompok) => (
            <div
              key={kelompok.kelompok}
              className="flex flex-col rounded-3xl border border-brand-900/[0.07] bg-white p-5 shadow-card sm:p-7"
            >
              <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-900 text-gold-300">
                  <UsersRound className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-2xl font-bold leading-tight text-brand-950">
                    {kelompok.kelompok}
                  </h3>
                  <p className="mt-0.5 text-[13px] text-slate-500">{kelompok.keterangan}</p>
                </div>
              </div>

              <ul className="mt-5 space-y-3.5">
                {kelompok.jabatan.map((item) => {
                  const Icon = ICONS[item.icon] || UserRound
                  return (
                    <li
                      key={item.jabatan}
                      className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4"
                    >
                      <p className="flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-brand-600">
                        <Icon className="h-3.5 w-3.5" />
                        {item.jabatan}
                      </p>
                      <ul className="mt-2.5 flex flex-wrap gap-2">
                        {item.nama.map((nama) => (
                          <li
                            key={nama}
                            className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white py-1 pl-1 pr-3 text-[13px] font-bold text-brand-950 shadow-soft"
                          >
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[11px] font-extrabold text-brand-700">
                              {initialOf(nama)}
                            </span>
                            {nama}
                          </li>
                        ))}
                      </ul>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
