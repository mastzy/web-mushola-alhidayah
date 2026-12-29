import { useMemo } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CalendarPlus,
  Clock3,
  Plus,
  ReceiptText,
  Settings,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { useJadwal, useTransaksi } from '../../hooks/useData'
import { useWibDate } from '../../hooks/useWibDate'
import {
  formatBulanTahun,
  formatJamWib,
  formatRupiah,
  formatTanggal,
  formatTanggalPanjang,
} from '../../lib/format'
import { computeKasSummary, nominalOf } from '../../lib/kas'
import { jadwalWaktuText } from '../../lib/jadwal'
import { btnCls } from '../../lib/styles'
import MonthlyChartCard from '../charts/MonthlyChart'
import { KategoriBadge } from '../ui/Badges'
import { DemoNotice } from '../ui/DemoRibbon'

const QUICK_ACTIONS = [
  {
    to: '/admin/transaksi?tambah=1',
    icon: Plus,
    title: 'Catat Transaksi',
    desc: 'Tambah pemasukan atau pengeluaran kas baru.',
    cls: 'bg-brand-900 text-white hover:bg-brand-800',
    iconCls: 'bg-gold-400 text-brand-950',
  },
  {
    to: '/admin/agenda?tambah=1',
    icon: CalendarPlus,
    title: 'Tambah Agenda',
    desc: 'Atur agenda & kegiatan rutin mushola.',
    cls: 'bg-white text-brand-950 hover:border-brand-300 hover:bg-brand-50',
    iconCls: 'bg-brand-50 text-brand-700',
  },
  {
    to: '/admin/pengaturan',
    icon: Settings,
    title: 'Ubah Profil',
    desc: 'Perbarui alamat, rekening infaq, dan pengurus.',
    cls: 'bg-white text-brand-950 hover:border-brand-300 hover:bg-brand-50',
    iconCls: 'bg-gold-50 text-gold-600',
  },
]

/** Halaman ringkasan admin: statistik kas, grafik, aksi cepat, aktivitas terbaru. */
export default function AdminOverview() {
  const { user } = useOutletContext()
  const today = useWibDate()
  const { transaksi, loading: loadingKas } = useTransaksi()
  const { jadwal, loading: loadingJadwal } = useJadwal()

  const summary = useMemo(() => computeKasSummary(transaksi, today), [transaksi, today])
  const [year, month] = today.split('-').map(Number)
  const bulanLabel = formatBulanTahun(year, month)

  const recent = transaksi.slice(0, 5)
  const upcoming = useMemo(() => {
    const list = jadwal
      .filter((item) => item.tipe !== 'imam')
      .filter((item) => !item.tanggal || item.tanggal >= today)
    return { agendaBerikut: list.slice(0, 4) }
  }, [jadwal, today])

  const nama = user?.displayName || 'Admin'
  const jam = formatJamWib()

  return (
    <div className="space-y-5 sm:space-y-6">
      <DemoNotice />

      {/* Sapaan */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-800 via-brand-900 to-brand-950 p-6 text-white shadow-lift sm:p-8">
        <div className="pattern-light pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-gold-400/15 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-gold-300/25 bg-gold-400/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-gold-200">
              <span className="h-1.5 w-1.5 rotate-45 rounded-[1px] bg-gold-400" />
              Assalamu&apos;alaikum
            </p>
            <h2 className="mt-3 font-display text-[2rem] font-bold leading-tight sm:text-4xl">
              {nama}
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-brand-100/80">
              Berikut ringkasan kondisi kas dan kegiatan mushola hari ini. Semua perubahan langsung
              tampil di halaman publik.
            </p>
          </div>
          <div className="shrink-0 rounded-2xl border border-white/10 bg-brand-950/40 px-4 py-3">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-200/70">
              Hari ini
            </p>
            <p className="mt-1 text-sm font-bold text-white">{formatTanggalPanjang(today)}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-gold-300">
              <Clock3 className="h-3.5 w-3.5" /> {jam}
            </p>
          </div>
        </div>
      </section>

      {/* 3 kartu ringkasan */}
      <section className="grid gap-4 lg:grid-cols-3" aria-label="Ringkasan kas">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-900 p-6 text-white shadow-lift">
          <div className="pattern-light absolute inset-0 opacity-50" aria-hidden="true" />
          <div className="relative">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-gold-200">
                  Saldo Akhir Kas
                </p>
                <p className="mt-1 text-xs text-brand-50/75">Seluruh transaksi tercatat</p>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gold-400 text-brand-950">
                <Wallet className="h-5 w-5" />
              </span>
            </div>
            {loadingKas ? (
              <div className="mt-6 h-10 w-44 animate-pulse rounded-xl bg-white/15" />
            ) : (
              <p className="mt-6 text-[1.85rem] font-extrabold leading-none tracking-tight tabular-nums sm:text-[2.1rem]">
                {formatRupiah(summary.saldo)}
              </p>
            )}
            <p className="mt-5 border-t border-white/15 pt-3.5 text-xs font-medium text-brand-50/80">
              {loadingKas ? 'Memuat…' : `${summary.totalTransaksi} transaksi tercatat`}
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-brand-900/[0.07] bg-white p-6 shadow-card">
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
          {loadingKas ? (
            <div className="mt-6 h-10 w-40 animate-pulse rounded-xl bg-slate-100" />
          ) : (
            <p className="mt-6 text-[1.85rem] font-extrabold leading-none tracking-tight text-brand-800 tabular-nums sm:text-[2.1rem]">
              {formatRupiah(summary.masukBulanIni)}
            </p>
          )}
          <p className="mt-5 flex items-center gap-1.5 border-t border-slate-100 pt-3.5 text-xs font-semibold text-slate-500">
            <ArrowDownLeft className="h-3.5 w-3.5 text-brand-600" />
            {loadingKas ? 'Memuat…' : `${summary.countMasukBulanIni} transaksi masuk`}
          </p>
        </div>

        <div className="rounded-3xl border border-brand-900/[0.07] bg-white p-6 shadow-card">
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
          {loadingKas ? (
            <div className="mt-6 h-10 w-40 animate-pulse rounded-xl bg-slate-100" />
          ) : (
            <p className="mt-6 text-[1.85rem] font-extrabold leading-none tracking-tight text-slate-900 tabular-nums sm:text-[2.1rem]">
              {formatRupiah(summary.keluarBulanIni)}
            </p>
          )}
          <p className="mt-5 flex items-center gap-1.5 border-t border-slate-100 pt-3.5 text-xs font-semibold text-slate-500">
            <ArrowUpRight className="h-3.5 w-3.5 text-gold-600" />
            {loadingKas ? 'Memuat…' : `${summary.countKeluarBulanIni} transaksi keluar`}
          </p>
        </div>
      </section>

      {/* Aksi cepat */}
      <section aria-label="Aksi cepat" className="grid gap-3 sm:grid-cols-3">
        {QUICK_ACTIONS.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`group flex items-center gap-4 rounded-3xl border border-brand-900/[0.07] p-4 shadow-soft transition duration-200 hover:-translate-y-0.5 hover:shadow-card ${item.cls}`}
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${item.iconCls}`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">{item.title}</span>
                <span className="mt-0.5 block text-[11.5px] leading-snug opacity-70">
                  {item.desc}
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 opacity-50 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
            </Link>
          )
        })}
      </section>

      {/* Grafik arus kas */}
      <MonthlyChartCard
        transaksi={transaksi}
        today={today}
        loading={loadingKas}
        title="Arus Kas 6 Bulan Terakhir"
        subtitle="Pantau keseimbangan pemasukan dan pengeluaran kas mushola."
      />

      {/* Aktivitas & jadwal */}
      <div className="grid gap-5 xl:grid-cols-[1.25fr_1fr]">
        {/* Transaksi terbaru */}
        <section className="overflow-hidden rounded-3xl border border-brand-900/[0.07] bg-white shadow-card">
          <div className="flex items-center justify-between gap-3 px-5 pb-4 pt-5 sm:px-6">
            <div>
              <h3 className="font-display text-2xl font-bold leading-tight text-brand-950">
                Transaksi Terbaru
              </h3>
              <p className="mt-0.5 text-[13px] text-slate-500">5 catatan kas terakhir</p>
            </div>
            <Link to="/admin/transaksi" className={btnCls('ghost', 'sm', 'shrink-0')}>
              Kelola
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loadingKas ? (
            <div className="space-y-2.5 px-5 pb-5 sm:px-6">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="h-14 animate-pulse rounded-2xl bg-slate-100/80" />
              ))}
            </div>
          ) : recent.length === 0 ? (
            <div className="mx-5 mb-5 flex flex-col items-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 px-5 py-9 text-center sm:mx-6 sm:mb-6">
              <ReceiptText className="h-7 w-7 text-slate-300" />
              <p className="mt-2.5 text-sm font-bold text-slate-600">Belum ada transaksi</p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-400">
                Mulai catat pemasukan atau pengeluaran kas mushola agar tampil di halaman publik.
              </p>
              <Link to="/admin/transaksi?tambah=1" className={btnCls('primary', 'sm', 'mt-4')}>
                <Plus className="h-3.5 w-3.5" />
                Catat Transaksi
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 border-t border-slate-100">
              {recent.map((item) => {
                const masuk = item.jenis === 'masuk'
                return (
                  <li key={item.id} className="flex items-center gap-3 px-5 py-3.5 sm:px-6">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        masuk ? 'bg-brand-50 text-brand-700' : 'bg-gold-50 text-gold-600'
                      }`}
                    >
                      {masuk ? (
                        <ArrowDownLeft className="h-[18px] w-[18px]" />
                      ) : (
                        <ArrowUpRight className="h-[18px] w-[18px]" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <p className="truncate text-sm font-bold text-brand-950">
                          {item.keterangan || item.kategori || 'Transaksi'}
                        </p>
                        <KategoriBadge kategori={item.kategori} className="hidden sm:inline-flex" />
                      </div>
                      <p className="mt-0.5 text-xs text-slate-400">{formatTanggal(item.tanggal)}</p>
                    </div>
                    <span
                      className={`shrink-0 text-sm font-extrabold tabular-nums ${
                        masuk ? 'text-brand-700' : 'text-slate-800'
                      }`}
                    >
                      {masuk ? '+' : '−'} {formatRupiah(nominalOf(item))}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        {/* Jadwal mendatang */}
        <section className="overflow-hidden rounded-3xl border border-brand-900/[0.07] bg-white shadow-card">
          <div className="flex items-center justify-between gap-3 px-5 pb-4 pt-5 sm:px-6">
            <div>
              <h3 className="font-display text-2xl font-bold leading-tight text-brand-950">
                Agenda Mendatang
              </h3>
              <p className="mt-0.5 text-[13px] text-slate-500">Kegiatan &amp; rutinan terdekat</p>
            </div>
            <Link to="/admin/agenda" className={btnCls('ghost', 'sm', 'shrink-0')}>
              Kelola
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loadingJadwal ? (
            <div className="space-y-2.5 px-5 pb-5 sm:px-6">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="h-16 animate-pulse rounded-2xl bg-slate-100/80" />
              ))}
            </div>
          ) : (
            <div className="space-y-3 border-t border-slate-100 px-5 py-5 sm:px-6">
              {upcoming.agendaBerikut.length > 0 ? (
                <ul className="space-y-2">
                  {upcoming.agendaBerikut.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/60 p-3.5"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-gold-600 shadow-soft">
                        <CalendarDays className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-bold text-brand-950">
                          {item.judul || 'Kegiatan Mushola'}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                          {jadwalWaktuText(item)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 px-5 py-9 text-center">
                  <CalendarDays className="h-7 w-7 text-slate-300" />
                  <p className="mt-2.5 text-sm font-bold text-slate-600">Belum ada agenda</p>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-400">
                    Tambahkan agenda atau kegiatan rutin agar tampil di halaman publik.
                  </p>
                  <Link to="/admin/agenda?tambah=1" className={btnCls('primary', 'sm', 'mt-4')}>
                    <Plus className="h-3.5 w-3.5" />
                    Tambah Agenda
                  </Link>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
