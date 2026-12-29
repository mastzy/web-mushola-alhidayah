import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

const SIZES = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-3xl',
}

/**
 * Modal responsif: bottom-sheet di HP, dialog terpusat di layar lebih lebar.
 * Menutup dengan Esc / klik latar, mengunci scroll body, dan memindahkan fokus
 * ke elemen pertama yang ditandai `data-autofocus` (atau ke panel).
 */
export default function Modal({ open, onClose, title, description, children, size = 'md' }) {
  const panelRef = useRef(null)
  const closeRef = useRef(onClose)
  const titleId = useId()
  const descId = useId()

  closeRef.current = onClose

  useEffect(() => {
    if (!open) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeRef.current?.()
    }
    document.addEventListener('keydown', onKeyDown)

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusTimer = window.setTimeout(() => {
      const panel = panelRef.current
      if (!panel) return
      const first = panel.querySelector('[data-autofocus]') || panel
      first.focus?.({ preventScroll: true })
    }, 40)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      window.clearTimeout(focusTimer)
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={() => closeRef.current?.()}
        className="fixed inset-0 cursor-default animate-fade bg-brand-950/60 backdrop-blur-sm"
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`relative z-10 max-h-[92dvh] w-full animate-slide-up overflow-y-auto rounded-t-3xl bg-white shadow-lift outline-none sm:rounded-3xl ${SIZES[size] || SIZES.md}`}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-6 sm:py-5">
          <div className="min-w-0">
            <h2 id={titleId} className="font-display text-[1.65rem] font-bold leading-tight text-brand-950">
              {title}
            </h2>
            {description ? (
              <p id={descId} className="mt-1 text-[13px] leading-relaxed text-slate-500">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => closeRef.current?.()}
            className="-mr-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Tutup dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="px-5 py-5 sm:px-6 sm:py-6">{children}</div>
      </div>
    </div>,
    document.body,
  )
}
