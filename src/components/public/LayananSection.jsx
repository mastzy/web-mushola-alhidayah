import { ArrowRight, Boxes, HandCoins, HandHeart, HeartHandshake } from 'lucide-react'
import { LAYANAN } from '../../config/profil'
import { btnCls } from '../../lib/styles'
import SectionHeading from '../ui/SectionHeading'

const ICONS = {
  handcoins: HandCoins,
  handheart: HandHeart,
  boxes: Boxes,
  heartHandshake: HeartHandshake,
}

export default function LayananSection({ pengaturan }) {
  return (
    <section id="layanan" className="relative overflow-hidden py-16 sm:py-20 lg:py-24">
      <div
        className="pointer-events-none absolute -left-24 bottom-10 h-72 w-72 rounded-full bg-gold-100/50 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Layanan"
          title="Layanan Mushola Al-Hidayah"
          description="Layanan yang dikelola pengurus untuk jamaah dan masyarakat di lingkungan sekitar."
        />

        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {LAYANAN.map((item, index) => {
            const Icon = ICONS[item.icon] || HandCoins
            const deskripsi =
              item.key === 'zakat'
                ? pengaturan.info_zakat || item.deskripsi
                : item.key === 'sosial'
                  ? pengaturan.info_santunan || item.deskripsi
                  : item.deskripsi
            const gold = index % 2 === 1

            return (
              <article
                key={item.key}
                className="flex flex-col rounded-3xl border border-brand-900/[0.07] bg-white p-6 shadow-card transition duration-300 hover:-translate-y-0.5 hover:shadow-lift"
              >
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                    gold ? 'bg-gold-50 text-gold-600' : 'bg-brand-50 text-brand-700'
                  }`}
                >
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-2xl font-bold leading-tight text-brand-950">
                  {item.judul}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{deskripsi}</p>
                {item.aksi ? (
                  <>
                    <a href={item.aksi.href} className={btnCls('outline', 'sm', 'mt-5 w-full')}>
                      {item.aksi.label}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                    <p className="mt-3 text-center text-[11px] font-semibold text-slate-400">
                      {item.catatan}
                    </p>
                  </>
                ) : (
                  <p className="mt-5 border-t border-slate-100 pt-4 text-xs font-bold text-brand-700">
                    {item.catatan}
                  </p>
                )}
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
