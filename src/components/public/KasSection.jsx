import { useMemo } from 'react'
import {
  ArrowDownLeft,
  CalendarDays,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  Wallet,
} from 'lucide-react'
import { useTransaksi } from '../../hooks/useData'
import { useWibDate } from '../../hooks/useWibDate'
import { formatBulanTahun, formatRupiah, formatTanggal } from '../../lib/format'
import { computeKasSummary } from '../../lib/kas'
import { btnCls } from '../../lib/styles'
import MonthlyChartCard from '../charts/MonthlyChart'
import SectionHeading from '../ui/SectionHeading'
import TransaksiTable from './TransaksiTable'
import WeeklyReportCard from './WeeklyReportCard'

/**
 * Dasbor Transparansi Kas (real-time dari Firestore koleksi `transaksi_kas`):
 * 3 kartu ringkasan, grafik pemasukan vs pengeluaran, laporan mingguan WA,
 * dan tabel riwayat transaksi dengan pratinjau nota.
 */
export default function KasSection({ pengaturan }) {
  const { transaksi, loading, error } = useTransaksi()
  const today = useWibDate()

  const summary = useMemo(() => computeKasSummary(transaksi, today), [transaksi, today])
  const empty = !loading && !error && transaksi.length === 0

  const [year, month] = today.split('-').map(Number)
  const bulanLabel = formatBulanTahun(year, month)
  const rasioKeluar =
    summary.masukBulanIni > 0
      ? Math.round((summary.keluarBulanIni / summary.masukBulanIni) * 100)
      : null
  const kosongMasuk = !loading && summary.countMasukBulanIni === 0
  const kosongKeluar =
    !loading && summary.countKeluarBulanIni === 0 && summary.masukBulanIni === 0
  const keluarText = kosongKeluar
    ? 'Belum ada'
    : rasioKeluar != null
      ? `${rasioKeluar}% dari pemasukan`
      : 'Tercatat'

  return (
    <section id="kas" className="relative overflow-hidden py-14 sm:py-20 lg:py-24">
      <div
        className="pointer-events-none absolute -right-24 top-32 h-80 w-80 rounded-full bg-brand-100/50 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            kicker="Transparansi Kas"
            title="Setiap Rupiah, Dapat Dipertanggungjawabkan"
            description="Pantau arus kas mushola secara langsung. Data tersinkron otomatis setiap kali pengurus mencatat pemasukan atau pengeluaran."
          />
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/70 bg-white px-3.5 py-2 text-xs font-bold text-brand-800 shadow-soft">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
              </span>
              Data real-time
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-500 shadow-soft">
              <CalendarDays className="h-3.5 w-3.5" />
              {bulanLabel}
            </span>
          </div>
        </div>

        {error ? (
          <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 sm:flex-row sm:items-center">
            <TriangleAlert className="h-5 w-5 shrink-0 text-rose-500" />
            <p className="flex-1 leading-relaxed">
              Data kas real-time gagal dimuat. Periksa koneksi internet dan aturan keamanan Firestore,
              lalu muat ulang halaman.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className={btnCls('outline', 'sm', 'shrink-0')}
            >
              Muat ulang
            </button>
          </div>
        ) : null}

        {/* 3 kartu ringkasan */}
        <div className="mt-9 grid gap-5 md:grid-cols-3">
          {/* Saldo akhir kas */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-800 via-brand-900 to-brand-950 p-6 text-white shadow-lift sm:p-7">
            <div className="pattern-light absolute inset-0 opacity-60" aria-hidden="true" />
            <div
              className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gold-400/15 blur-2xl"
              aria-hidden="true"
            />
            <div className="relative">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-gold-300">
                    Saldo Akhir Kas
                  </p>
                  <p className="mt-1 text-xs text-brand-100/70">Total kas mushola saat ini</p>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gold-400 text-brand-950 shadow-[0_12px_24px_-12px_rgba(251,191,36,0.9)]">
                  <Wallet className="h-5 w-5" />
                </span>
              </div>
              {loading ? (
                <div className="mt-6 h-10 w-48 animate-pulse rounded-xl bg-white/10" />
              ) : (
                <p className="mt-6 font-sans text-[2rem] font-extrabold leading-none tracking-tight tabular-nums sm:text-[2.35rem]">
                  {formatRupiah(summary.saldo)}
                </p>
              )}
              <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-brand-100/80">
                <span>Per {formatTanggal(today, { month: 'long' })}</span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-gold-200">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Tercatat &amp; terbuka
                </span>
              </div>
            </div>
          </div>

          {/* Pemasukan bulan ini */}
          <div className="rounded-3xl border border-brand-900/[0.07] bg-white p-6 shadow-card sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-slate-500">
                  Pemasukan Bulan Ini
                </p>
                <p className="mt-1 text-xs text-slate-400">{bulanLabel}</p>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <TrendingUp className="h-5 w-5" />
              </span>
            </div>
            {loading ? (
              <div className="mt-6 h-10 w-44 animate-pulse rounded-xl bg-slate-100" />
            ) : (
              <p className="mt-6 text-[2rem] font-extrabold leading-none tracking-tight text-brand-800 tabular-nums sm:text-[2.35rem]">
                {formatRupiah(summary.masukBulanIni)}
              </p>
            )}
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs">
              <span className="font-semibold text-slate-500">
                {loading ? 'Memuat…' : `${summary.countMasukBulanIni} transaksi masuk`}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-bold ${
                  kosongMasuk ? 'bg-slate-100 text-slate-500' : 'bg-brand-50 text-brand-700'
                }`}
              >
                <ArrowDownLeft className="h-3.5 w-3.5" />
                {kosongMasuk ? 'Belum ada' : 'Bertambah'}
              </span>
            </div>
          </div>

          {/* Pengeluaran bulan ini */}
          <div className="rounded-3xl border border-brand-900/[0.07] bg-white p-6 shadow-card sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-slate-500">
                  Pengeluaran Bulan Ini
                </p>
                <p className="mt-1 text-xs text-slate-400">{bulanLabel}</p>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gold-50 text-gold-600">
                <TrendingDown className="h-5 w-5" />
              </span>
            </div>
            {loading ? (
              <div className="mt-6 h-10 w-44 animate-pulse rounded-xl bg-slate-100" />
            ) : (
              <p className="mt-6 text-[2rem] font-extrabold leading-none tracking-tight text-slate-900 tabular-nums sm:text-[2.35rem]">
                {formatRupiah(summary.keluarBulanIni)}
              </p>
            )}
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs">
              <span className="font-semibold text-slate-500">
                {loading ? 'Memuat…' : `${summary.countKeluarBulanIni} transaksi keluar`}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-bold ${
                  kosongKeluar ? 'bg-slate-100 text-slate-500' : 'bg-gold-50 text-gold-700'
                }`}
              >
                <TrendingDown className="h-3.5 w-3.5" />
                {keluarText}
              </span>
            </div>
          </div>
        </div>

        {empty ? (
          /* Empty state: Firestore `transaksi_kas` masih kosong */
          <div className="mt-5 overflow-hidden rounded-3xl border border-brand-900/[0.07] bg-white shadow-card">
            <div className="relative flex flex-col items-center px-6 py-14 text-center sm:px-10 sm:py-16">
              <div
                className="pattern-light pointer-events-none absolute inset-x-0 top-0 h-40 opacity-40"
                aria-hidden="true"
              />
              <span className="relative flex h-16 w-16 items-center justify-center rounded-3xl bg-brand-50 text-brand-700 shadow-soft">
                <Wallet className="h-7 w-7" />
              </span>
              <h3 className="relative mt-5 text-balance font-display text-[1.8rem] font-bold leading-tight text-brand-950 sm:text-[2rem]">
                Belum ada transaksi kas tercatat
              </h3>
              <p className="relative mt-2 max-w-lg text-sm leading-relaxed text-slate-500">
                Pengurus belum mencatat pemasukan atau pengeluaran. Ringkasan saldo, grafik bulanan,
                laporan mingguan, dan riwayat transaksi akan tampil otomatis di sini setelah
                transaksi pertama disimpan.
              </p>
              <ul className="relative mt-6 flex flex-wrap items-center justify-center gap-2">
                <li className="inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-brand-50/70 px-3 py-1.5 text-[11.5px] font-bold text-brand-800">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Tercatat rapi &amp; terbuka
                </li>
                <li className="inline-flex items-center gap-1.5 rounded-full border border-gold-200 bg-gold-50/70 px-3 py-1.5 text-[11.5px] font-bold text-gold-700">
                  <TrendingUp className="h-3.5 w-3.5" />
                  Grafik bulanan otomatis
                </li>
                <li className="inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-brand-50/70 px-3 py-1.5 text-[11.5px] font-bold text-brand-800">
                  <CalendarDays className="h-3.5 w-3.5" />
                  Laporan mingguan siap dibagikan
                </li>
              </ul>
            </div>
          </div>
        ) : (
          <>
            {/* Grafik + laporan mingguan */}
            <div className="mt-5 grid gap-5 lg:grid-cols-[1.55fr_1fr]">
              <MonthlyChartCard transaksi={transaksi} today={today} loading={loading} />
              <WeeklyReportCard
                transaksi={transaksi}
                pengaturan={pengaturan}
                today={today}
                loading={loading}
              />
            </div>

            {/* Tabel riwayat transaksi */}
            <div className="mt-5">
              <TransaksiTable transaksi={transaksi} loading={loading} />
            </div>
          </>
        )}
      </div>
    </section>
  )
}
