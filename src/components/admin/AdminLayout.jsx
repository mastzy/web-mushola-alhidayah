import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Boxes,
  CalendarDays,
  Camera,
  ExternalLink,
  FlaskConical,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Printer,
  Settings,
  Wallet,
} from 'lucide-react'
import { APP_NAME } from '../../config/constants'
import { useAuth } from '../../hooks/useAuth'
import { logoutAdmin } from '../../lib/dataService'
import { useToast } from '../ui/Toast'
import { MosqueLogo } from '../ui/Logo'
import ConfirmDialog from '../ui/ConfirmDialog'

const NAV_ITEMS = [
  { to: '/admin', end: true, label: 'Ringkasan', icon: LayoutDashboard, title: 'Ringkasan' },
  { to: '/admin/transaksi', label: 'Transaksi Kas', icon: Wallet, title: 'Transaksi Kas' },
  { to: '/admin/agenda', label: 'Agenda & Kegiatan', icon: CalendarDays, title: 'Agenda & Kegiatan' },
  { to: '/admin/galeri', label: 'Galeri Foto', icon: Camera, title: 'Galeri Foto' },
  { to: '/admin/pinjam', label: 'Peminjaman Inventaris', icon: Boxes, title: 'Peminjaman Inventaris' },
  { to: '/admin/pengaturan', label: 'Pengaturan', icon: Settings, title: 'Pengaturan Mushola' },
  { to: '/admin/cetak', label: 'Cetak Poster QR', icon: Printer, title: 'Cetak Poster QR' },
]

function pageTitle(pathname) {
  const clean = String(pathname || '').replace(/\/+$/, '') || '/admin'
  const match = NAV_ITEMS.find((item) => item.to === clean)
  return match?.title || 'Panel Admin'
}

/** Kerangka Panel Admin: sidebar desktop, top bar + bottom nav mobile. */
export default function AdminLayout() {
  const { user, isDemo } = useAuth()
  const toast = useToast()
  const location = useLocation()
  const navigate = useNavigate()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const title = pageTitle(location.pathname)

  useEffect(() => {
    document.title = `${title} — Panel Admin ${APP_NAME}`
  }, [title])

  const handleLogout = async () => {
    if (loggingOut) return
    setLoggingOut(true)
    try {
      await logoutAdmin()
      setConfirmOpen(false)
      toast.success('Anda telah keluar dari Panel Admin.')
      navigate('/', { replace: true })
    } catch (err) {
      console.error('Gagal logout:', err)
      toast.error('Gagal keluar. Periksa koneksi internet lalu coba lagi.')
    } finally {
      setLoggingOut(false)
    }
  }

  const initial = (user?.email || 'A').charAt(0).toUpperCase()

  return (
    <div className="min-h-screen bg-cream-50">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col overflow-hidden bg-brand-950 text-white lg:flex">
        <div className="pattern-light pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -left-16 top-24 h-56 w-56 rounded-full bg-brand-500/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative px-6 pb-6 pt-7">
          <Link to="/admin" className="flex items-center gap-3">
            <MosqueLogo className="h-12 w-12" />
            <span>
              <span className="block font-display text-[1.7rem] font-bold leading-none text-white">
                {APP_NAME}
              </span>
              <span className="mt-1.5 block text-[9.5px] font-extrabold uppercase tracking-[0.22em] text-gold-300">
                Panel Pengurus Mushola
              </span>
            </span>
          </Link>
        </div>

        <nav className="relative flex-1 px-4" aria-label="Navigasi admin">
          <p className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-brand-200/60">
            Menu Utama
          </p>
          <ul className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `group flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-bold transition ${
                        isActive
                          ? 'bg-white text-brand-900 shadow-[0_16px_32px_-18px_rgba(0,0,0,0.6)]'
                          : 'text-brand-100/80 hover:bg-white/[0.07] hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition ${
                            isActive
                              ? 'bg-gold-400 text-brand-950'
                              : 'bg-white/[0.07] text-gold-300 group-hover:bg-white/10'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        {item.label}
                      </>
                    )}
                  </NavLink>
                </li>
              )
            })}
          </ul>

          {isDemo ? (
            <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-gold-300/20 bg-gold-400/10 p-3.5">
              <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
              <p className="text-[11.5px] leading-relaxed text-gold-100/90">
                <span className="font-bold text-gold-200">Mode Demo</span> — data tersimpan di
                browser ini. Isi <code className="font-mono">.env</code> untuk Firebase asli.
              </p>
            </div>
          ) : null}
        </nav>

        <div className="relative space-y-3 p-4">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-xs font-bold text-brand-50 transition hover:bg-white/10"
          >
            Lihat Halaman Publik
            <ExternalLink className="h-3.5 w-3.5 text-gold-300" />
          </a>

          <div className="rounded-2xl border border-white/10 bg-brand-900/60 p-3.5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-400 font-sans text-sm font-extrabold text-brand-950">
                {initial}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-bold text-white">
                  {user?.displayName || 'Admin'}
                </p>
                <p className="truncate text-[11px] text-brand-100/60">{user?.email || '-'}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs font-bold text-brand-50 transition hover:border-rose-300/40 hover:bg-rose-500/15 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Konten */}
      <div className="flex min-h-screen flex-col lg:pl-72">
        {/* Top bar mobile */}
        <header className="sticky top-0 z-30 border-b border-brand-900/[0.07] bg-white/90 backdrop-blur-xl lg:hidden">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            <Link to="/admin" className="flex min-w-0 items-center gap-2.5">
              <MosqueLogo className="h-9 w-9" rounded="rounded-xl" />
              <span className="min-w-0">
                <span className="block truncate text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-600">
                  Panel Admin
                </span>
                <span className="block truncate font-display text-xl font-bold leading-tight text-brand-950">
                  {title}
                </span>
              </span>
            </Link>
            <div className="flex shrink-0 items-center gap-1.5">
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Lihat halaman publik"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-brand-900/10 bg-white text-brand-800 transition hover:bg-brand-50"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                aria-label="Keluar dari panel admin"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 pb-28 pt-5 sm:px-6 sm:pt-7 lg:px-8 lg:pb-12 lg:pt-8 xl:px-10">
          <div className="mx-auto w-full max-w-6xl">
            {/* Header desktop */}
            <div className="mb-6 hidden flex-col gap-1 sm:flex-row sm:items-end sm:justify-between lg:flex">
              <div>
                <p className="text-[10.5px] font-extrabold uppercase tracking-[0.2em] text-brand-600">
                  Panel Admin
                </p>
                <h1 className="mt-1 font-display text-[2.3rem] font-bold leading-tight text-brand-950">
                  {title}
                </h1>
              </div>
              <div className="flex items-center gap-2.5">
                <a
                  href="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-brand-900/10 bg-white px-4 py-2.5 text-xs font-bold text-brand-800 shadow-soft transition hover:border-brand-300 hover:bg-brand-50"
                >
                  Lihat Halaman Publik
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <span className="inline-flex max-w-[220px] items-center gap-2 rounded-full border border-brand-900/10 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 shadow-soft">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-brand-500" />
                  <span className="truncate">{user?.email || 'Admin'}</span>
                </span>
              </div>
            </div>

            <Outlet context={{ user, isDemo }} />
          </div>
        </main>
      </div>

      {/* Bottom nav mobile */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-brand-900/[0.08] bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-16px_40px_-24px_rgba(15,81,50,0.35)] backdrop-blur-xl lg:hidden"
        aria-label="Navigasi admin mobile"
      >
        <ul className="mx-auto grid max-w-xl grid-cols-2 sm:grid-cols-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex flex-col items-center gap-1 px-1 py-2.5 text-[10.5px] font-bold transition ${
                      isActive ? 'text-brand-700' : 'text-slate-400 hover:text-slate-600'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={`flex h-8 w-12 items-center justify-center rounded-full transition ${
                          isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-400'
                        }`}
                      >
                        <Icon className="h-[19px] w-[19px]" />
                      </span>
                      <span className="leading-none">{item.label.split(' ')[0]}</span>
                    </>
                  )}
                </NavLink>
              </li>
            )
          })}
        </ul>
      </nav>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => {
          if (!loggingOut) setConfirmOpen(false)
        }}
        onConfirm={handleLogout}
        icon={LogOut}
        title="Keluar dari Panel Admin?"
        description="Anda perlu masuk kembali dengan email dan kata sandi admin untuk mengelola data Mushola Al-Hidayah."
        confirmLabel={loggingOut ? 'Keluar…' : 'Ya, Keluar'}
        cancelLabel="Tetap di Sini"
        loading={loggingOut}
      />
    </div>
  )
}

/** Loader penuh saat memeriksa sesi login. */
export function AdminLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-cream-50">
      <LoaderCircle className="h-8 w-8 animate-spin text-brand-600" />
      <p className="text-sm font-semibold text-slate-500">Memeriksa sesi admin…</p>
    </div>
  )
}
