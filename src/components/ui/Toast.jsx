import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { CircleAlert, CircleCheck, Info } from 'lucide-react'

const ToastContext = createContext(null)

const STYLES = {
  success: { icon: CircleCheck, iconCls: 'text-brand-600', ring: 'border-brand-200/80' },
  error: { icon: CircleAlert, iconCls: 'text-rose-600', ring: 'border-rose-200' },
  info: { icon: Info, iconCls: 'text-gold-600', ring: 'border-gold-200' },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const push = useCallback(
    (message, type = 'success', duration = 3800) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
      setToasts((prev) => [...prev.slice(-2), { id, message, type }])
      window.setTimeout(() => remove(id), duration)
    },
    [remove],
  )

  const api = useMemo(
    () => ({
      success: (message) => push(message, 'success'),
      error: (message) => push(message, 'error', 5200),
      info: (message) => push(message, 'info'),
    }),
    [push],
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 top-4 z-[130] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-6 sm:items-end sm:px-0"
        aria-live="polite"
        role="status"
      >
        {toasts.map((toast) => {
          const style = STYLES[toast.type] || STYLES.info
          const Icon = style.icon
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex max-w-md animate-slide-down items-start gap-2.5 rounded-2xl border bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-lift ${style.ring}`}
            >
              <Icon className={`mt-0.5 h-[18px] w-[18px] shrink-0 ${style.iconCls}`} />
              <span className="leading-snug">{toast.message}</span>
              <button
                type="button"
                onClick={() => remove(toast.id)}
                className="-mr-1 ml-1 rounded-full px-1.5 text-slate-400 transition hover:text-slate-700"
                aria-label="Tutup notifikasi"
              >
                ×
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast harus dipakai di dalam <ToastProvider>')
  return ctx
}
