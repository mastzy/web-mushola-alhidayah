import { BookOpen, Car, Droplets, Info, Landmark, Volume2 } from 'lucide-react'
import { FASILITAS } from '../../config/profil'
import SectionHeading from '../ui/SectionHeading'

const ICONS = {
  landmark: Landmark,
  droplets: Droplets,
  volume: Volume2,
  car: Car,
  book: BookOpen,
  info: Info,
}

export default function FasilitasSection() {
  return (
    <section id="fasilitas" className="relative overflow-hidden bg-cream-100/70 py-16 sm:py-20 lg:py-24">
      <div className="pattern-dark pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Fasilitas"
          title="Fasilitas Mushola Al-Hidayah"
          description="Sarana dan prasarana yang tersedia untuk kenyamanan ibadah dan kegiatan jamaah."
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {FASILITAS.map((item, index) => {
            const Icon = ICONS[item.icon] || Landmark
            const gold = index % 2 === 1
            return (
              <article
                key={item.judul}
                className="group flex flex-col rounded-3xl border border-brand-900/[0.07] bg-white p-6 shadow-card transition duration-300 hover:-translate-y-0.5 hover:shadow-lift"
              >
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl transition ${
                    gold
                      ? 'bg-gold-50 text-gold-600 group-hover:bg-gold-100'
                      : 'bg-brand-50 text-brand-700 group-hover:bg-brand-100'
                  }`}
                >
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-2xl font-bold leading-tight text-brand-950">
                  {item.judul}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.deskripsi}</p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
