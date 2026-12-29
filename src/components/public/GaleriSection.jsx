import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'
import { GALERI } from '../../config/profil'
import { useGaleri } from '../../hooks/useData'
import SectionHeading from '../ui/SectionHeading'

/** Lightbox modal: klik gambar galeri untuk memperbesar, navigasi dengan panah/keyboard. */
function Lightbox({ items, index, onClose, onPrev, onNext }) {
  const item = items[index]

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
      else if (event.key === 'ArrowLeft') onPrev()
      else if (event.key === 'ArrowRight') onNext()
    }
    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose, onPrev, onNext])

  if (!item) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={`Galeri: ${item.judul}`}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 cursor-zoom-out animate-fade bg-brand-950/92 backdrop-blur-sm"
      />

      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup galeri"
        className="absolute right-4 top-4 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
      >
        <X className="h-5 w-5" />
      </button>

      <div className="relative z-10 w-full max-w-4xl animate-pop">
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-black shadow-lift">
          <img
            src={item.src}
            alt={item.judul}
            className="max-h-[68dvh] w-full object-contain"
          />
        </div>

        <div className="mt-4 flex items-center justify-between gap-4 text-white">
          <div className="min-w-0">
            <p className="font-display text-2xl font-bold leading-tight">{item.judul}</p>
            {item.keterangan ? (
              <p className="mt-0.5 text-sm text-brand-100/75">{item.keterangan}</p>
            ) : null}
          </div>
          <p className="shrink-0 text-xs font-bold tabular-nums text-brand-100/70">
            {index + 1} / {items.length}
          </p>
        </div>
      </div>

      {items.length > 1 ? (
        <>
          <button
            type="button"
            onClick={onPrev}
            aria-label="Foto sebelumnya"
            className="absolute left-3 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20 sm:left-6"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="Foto berikutnya"
            className="absolute right-3 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20 sm:right-6"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      ) : null}
    </div>,
    document.body,
  )
}

export default function GaleriSection() {
  const [index, setIndex] = useState(-1)
  const { galeri } = useGaleri()
  // Gunakan data Firestore bila tersedia; sisakan data contoh bila kosong.
  const items = galeri.length > 0 ? galeri : GALERI

  const close = useCallback(() => setIndex(-1), [])
  const prev = useCallback(
    () => setIndex((current) => (current - 1 + items.length) % items.length),
    [items.length],
  )
  const next = useCallback(
    () => setIndex((current) => (current + 1) % items.length),
    [items.length],
  )

  return (
    <section id="galeri" className="relative overflow-hidden bg-brand-950 py-16 text-white sm:py-20 lg:py-24">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(900px 500px at 88% 0%, rgba(22,163,74,0.42) 0%, rgba(22,163,74,0) 60%), radial-gradient(700px 420px at 0% 100%, rgba(251,191,36,0.13) 0%, rgba(251,191,36,0) 60%), linear-gradient(160deg, #0a3522 0%, #0f5132 55%, #0a3522 100%)',
        }}
        aria-hidden="true"
      />
      <div className="pattern-light absolute inset-0 opacity-60" aria-hidden="true" />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          light
          kicker="Galeri"
          title="Galeri Foto Kegiatan"
          description="Dokumentasi kegiatan Mushola Al-Hidayah — klik foto untuk melihat lebih besar."
        />

        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {items.map((item, i) => (
            <button
              key={item.src || item.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Perbesar foto ${item.judul}`}
              className="group relative block overflow-hidden rounded-2xl border border-white/10 bg-white/5 text-left shadow-[0_20px_50px_-25px_rgba(0,0,0,0.7)] transition duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400 sm:rounded-3xl"
            >
              <img
                src={item.src}
                alt={item.judul}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-950/15 to-transparent"
                aria-hidden="true"
              />
              <span className="absolute inset-x-3 bottom-3 block sm:inset-x-4 sm:bottom-4">
                <span className="block text-[13px] font-bold leading-snug text-white sm:text-[15px]">
                  {item.judul}
                </span>
                <span className="mt-0.5 hidden text-[11.5px] leading-snug text-brand-100/75 sm:block">
                  {item.keterangan}
                </span>
              </span>
              <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
                <Expand className="h-4 w-4" />
              </span>
            </button>
          ))}
        </div>
      </div>

      {index >= 0 ? (
        <Lightbox items={items} index={index} onClose={close} onPrev={prev} onNext={next} />
      ) : null}
    </section>
  )
}
