/** Kumpulan kelas Tailwind yang dipakai berulang agar tampilan konsisten. */

const BTN_BASE =
  'inline-flex items-center justify-center gap-2 rounded-full font-bold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500 disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]'

const BTN_VARIANTS = {
  primary:
    'bg-brand-600 text-white shadow-[0_12px_28px_-12px_rgba(22,163,74,0.75)] hover:bg-brand-700',
  gold: 'bg-gold-400 text-brand-950 shadow-[0_14px_32px_-14px_rgba(251,191,36,0.8)] hover:bg-gold-300',
  outline:
    'border border-brand-900/15 bg-white text-brand-900 hover:border-brand-300 hover:bg-brand-50',
  outlineLight:
    'border border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800',
  ghost: 'text-brand-800 hover:bg-brand-50',
  ghostLight: 'text-brand-50 hover:bg-white/10',
  danger:
    'bg-rose-600 text-white shadow-[0_12px_28px_-12px_rgba(225,29,72,0.6)] hover:bg-rose-700',
  glass: 'border border-white/20 bg-white/10 text-white backdrop-blur hover:bg-white/15',
}

const BTN_SIZES = {
  sm: 'px-3.5 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3.5 text-sm sm:text-base',
  icon: 'h-9 w-9 p-0 text-sm',
}

/** Gabungkan kelas tombol: btnCls('primary', 'md', 'w-full') */
export function btnCls(variant = 'primary', size = 'md', extra = '') {
  return [BTN_BASE, BTN_VARIANTS[variant] || BTN_VARIANTS.primary, BTN_SIZES[size] || BTN_SIZES.md, extra]
    .filter(Boolean)
    .join(' ')
}

export function inputCls(hasError = false) {
  return [
    'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 shadow-[0_1px_2px_rgba(15,81,50,0.04)] outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:ring-4 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400',
    hasError
      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15'
      : 'border-slate-200 focus:border-brand-500 focus:ring-brand-500/15',
  ].join(' ')
}

export const labelCls = 'mb-1.5 block text-[13px] font-bold text-slate-700'
export const errorCls = 'mt-1.5 text-xs font-medium text-rose-600'
export const helpCls = 'mt-1.5 text-xs leading-relaxed text-slate-500'

export const cardCls =
  'rounded-3xl border border-brand-900/[0.07] bg-white shadow-card'
export const sectionPad = 'py-16 sm:py-20 lg:py-24'
export const containerCls = 'mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8'
