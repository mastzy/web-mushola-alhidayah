import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  CircleAlert,
  Eye,
  EyeOff,
  FlaskConical,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import { APP_NAME, DEMO_CREDENTIALS } from '../../config/constants'
import { isFirebaseConfigured } from '../../firebase'
import { loginAdmin } from '../../lib/dataService'
import { btnCls, inputCls, labelCls } from '../../lib/styles'
import { MosqueLogo } from '../ui/Logo'
import { useToast } from '../ui/Toast'

const FITUR = [
  {
    icon: Wallet,
    title: 'Kelola kas secara transparan',
    desc: 'Catat pemasukan & pengeluaran — saldo di halaman publik langsung berubah.',
  },
  {
    icon: CalendarDays,
    title: 'Atur agenda & kegiatan',
    desc: 'Atur agenda kegiatan, rutinan berjanjen, dan kegiatan jamaah lainnya.',
  },
  {
    icon: ShieldCheck,
    title: 'Akses terproteksi',
    desc: 'Hanya admin terautentikasi yang dapat mengubah data mushola.',
  },
]

/** Halaman login admin (Firebase Auth Email/Password atau akun demo). */
export default function AdminLogin() {
  const toast = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return
    setError('')

    if (!email.trim() || !password) {
      setError('Email dan kata sandi wajib diisi.')
      return
    }

    setSubmitting(true)
    try {
      await loginAdmin(email.trim(), password)
      toast.success('Selamat datang kembali, Admin!')
    } catch (err) {
      setError(err?.message || 'Gagal masuk. Silakan coba lagi.')
    } finally {
      setSubmitting(false)
    }
  }

  const fillDemo = () => {
    setEmail(DEMO_CREDENTIALS.email)
    setPassword(DEMO_CREDENTIALS.password)
    setError('')
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-brand-950 text-white lg:grid lg:grid-cols-[1.05fr_1fr]">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(900px 600px at 10% 0%, rgba(22,163,74,0.5) 0%, rgba(22,163,74,0) 60%), radial-gradient(700px 480px at 100% 100%, rgba(251,191,36,0.14) 0%, rgba(251,191,36,0) 55%), linear-gradient(155deg, #0a3522 0%, #0f5132 52%, #0a3522 100%)',
        }}
        aria-hidden="true"
      />
      <div className="pattern-light pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />

      {/* Panel kiri: branding & fitur (desktop) */}
      <div className="relative hidden flex-col justify-between p-10 lg:flex xl:p-14">
        <Link to="/" className="inline-flex w-fit items-center gap-3">
          <MosqueLogo className="h-12 w-12" />
          <span>
            <span className="block font-display text-2xl font-bold leading-none text-white">
              {APP_NAME}
            </span>
            <span className="mt-1 block text-[10px] font-extrabold uppercase tracking-[0.22em] text-gold-300">
              Panel Pengurus Mushola
            </span>
          </span>
        </Link>

        <div className="max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-300/25 bg-gold-400/10 px-3.5 py-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-gold-200">
            <span className="h-1.5 w-1.5 rotate-45 rounded-[1px] bg-gold-400" />
            Amanah &amp; Transparan
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.1] text-white xl:text-[3.4rem]">
            Kelola Kas &amp; Kegiatan Mushola dengan Amanah
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-brand-100/80">
            Satu panel untuk mencatat transaksi kas, mengatur agenda kegiatan, serta
            memperbarui profil mushola — semuanya langsung tampil di halaman publik.
          </p>

          <ul className="mt-9 space-y-4">
            {FITUR.map((item) => (
              <li key={item.title} className="flex gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.07] text-gold-300">
                  <item.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-white">{item.title}</p>
                  <p className="mt-0.5 max-w-sm text-[13px] leading-relaxed text-brand-100/70">
                    {item.desc}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-brand-100/50">
          © {new Date().getFullYear()} {APP_NAME} · Dibuat untuk kemakmuran mushola
        </p>
      </div>

      {/* Panel kanan: formulir login */}
      <div className="relative flex min-h-screen items-center justify-center px-4 py-10 sm:px-8 lg:min-h-0 lg:py-12">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-6 inline-flex items-center gap-3 lg:hidden">
            <MosqueLogo className="h-11 w-11" />
            <span>
              <span className="block font-display text-2xl font-bold leading-none text-white">
                {APP_NAME}
              </span>
              <span className="mt-1 block text-[10px] font-extrabold uppercase tracking-[0.22em] text-gold-300">
                Panel Pengurus Mushola
              </span>
            </span>
          </Link>

          <div className="rounded-[2rem] bg-white p-6 text-slate-800 shadow-lift sm:p-8">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
              <LockKeyhole className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-display text-[2rem] font-bold leading-tight text-brand-950">
              Masuk Panel Admin
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
              Autentikasi diperlukan untuk mengelola kas, agenda, dan pengaturan mushola.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="admin-email" className={labelCls}>
                  Email Admin
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value)
                      if (error) setError('')
                    }}
                    className={`${inputCls()} pl-10`}
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-password" className={labelCls}>
                  Kata Sandi
                </label>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Masukkan kata sandi"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value)
                      if (error) setError('')
                    }}
                    className={`${inputCls()} pl-10 pr-11`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    aria-pressed={showPassword}
                    className="absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium leading-relaxed text-rose-700"
                >
                  <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className={btnCls('primary', 'lg', 'w-full')}
              >
                {submitting ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Memeriksa akun…
                  </>
                ) : (
                  <>
                    <LockKeyhole className="h-4 w-4" />
                    Masuk ke Panel Admin
                  </>
                )}
              </button>
            </form>

            {!isFirebaseConfigured ? (
              <div className="mt-5 rounded-2xl border border-gold-200 bg-gold-50 p-4">
                <div className="flex items-start gap-2.5">
                  <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
                  <div className="min-w-0 flex-1 text-[12.5px] leading-relaxed text-brand-900">
                    <p className="font-bold">Mode Demo — Firebase belum terhubung</p>
                    <p className="mt-1">
                      Gunakan akun contoh berikut untuk mencoba seluruh fitur admin:
                    </p>
                    <dl className="mt-2.5 space-y-1.5 font-mono text-[12px]">
                      <div className="flex items-center justify-between gap-3 rounded-lg bg-white/75 px-2.5 py-1.5">
                        <dt className="font-sans text-slate-500">Email</dt>
                        <dd className="font-bold text-brand-950">{DEMO_CREDENTIALS.email}</dd>
                      </div>
                      <div className="flex items-center justify-between gap-3 rounded-lg bg-white/75 px-2.5 py-1.5">
                        <dt className="font-sans text-slate-500">Sandi</dt>
                        <dd className="font-bold text-brand-950">{DEMO_CREDENTIALS.password}</dd>
                      </div>
                    </dl>
                    <button
                      type="button"
                      onClick={fillDemo}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand-900 px-3.5 py-1.5 text-[11.5px] font-bold text-white transition hover:bg-brand-800"
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      Isi otomatis akun demo
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-500">
                Akun admin dikelola melalui Firebase Authentication (Email/Password). Tambahkan akun
                admin di Firebase Console → Authentication → Users.
              </p>
            )}
          </div>

          <p className="mt-5 text-center text-sm text-brand-100/80">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 font-semibold transition hover:text-gold-300"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke situs publik
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
