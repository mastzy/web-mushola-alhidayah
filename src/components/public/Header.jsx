import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { IDENTITAS } from '../../config/profil'
import { useActiveSection } from '../../hooks/useActiveSection'
import { MosqueLogo } from '../ui/Logo'

const NAV_ITEMS = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'profil', label: 'Profil' },
  { id: 'fasilitas', label: 'Fasilitas' },
  { id: 'pengurus', label: 'Pengurus' },
  { id: 'agenda', label: 'Agenda' },
  { id: 'galeri', label: 'Galeri' },
  { id: 'layanan', label: 'Layanan' },
  { id: 'lokasi', label: 'Kontak' },
]

const SECTION_IDS = NAV_ITEMS.map((item) => item.id)

export default function Header({ nama }) {
  const [open, setOpen] = useState(false)
  const active = useActiveSection(SECTION_IDS)

  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  return (
    <header className="sticky top-0 z-50 border-b border-brand-900/[0.07] bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <a
          href="#beranda"
          onClick={() => setOpen(false)}
          className="flex min-w-0 items-center gap-3"
          aria-label={`${nama} — kembali ke beranda`}
        >
          <MosqueLogo className="h-11 w-11" />
          <span className="min-w-0">
            <span className="block truncate font-display text-[1.35rem] font-bold leading-none text-brand-950 sm:text-2xl">
              {nama}
            </span>
            <span className="mt-1 block truncate text-[9px] font-extrabold uppercase tracking-[0.18em] text-brand-600 sm:text-[10px] sm:tracking-[0.2em]">
              {IDENTITAS.organisasi}
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const isActive = active === item.id
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={isActive ? 'location' : undefined}
                className={`rounded-full px-3 py-2 text-[13px] font-bold transition ${
                  isActive
                    ? 'bg-brand-50 text-brand-800'
                    : 'text-slate-600 hover:bg-brand-50/70 hover:text-brand-800'
                }`}
              >
                {item.label}
              </a>
            )
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-brand-900/15 bg-white text-brand-950 transition hover:bg-brand-50 lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="menu-mobile"
          className="animate-slide-down border-t border-brand-900/[0.06] bg-white/95 px-4 pb-5 pt-3 backdrop-blur-xl lg:hidden"
        >
          <nav className="grid grid-cols-2 gap-1.5" aria-label="Navigasi mobile">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setOpen(false)}
                className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-bold transition ${
                  active === item.id
                    ? 'bg-brand-50 text-brand-800'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
                <span
                  className={`h-1.5 w-1.5 rotate-45 rounded-[1px] ${
                    active === item.id ? 'bg-gold-400' : 'bg-transparent'
                  }`}
                />
              </a>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  )
}
