import { useMemo, useState } from 'react'
import { Inbox, ReceiptText, Search, SearchX } from 'lucide-react'
import { KATEGORI_TRANSAKSI } from '../../config/constants'
import { formatHari, formatRupiah, formatTanggal } from '../../lib/format'
import { nominalOf } from '../../lib/kas'
import { btnCls, inputCls } from '../../lib/styles'
import { JenisBadge, KategoriBadge } from '../ui/Badges'
import NotaModal from './NotaModal'

const JENIS_FILTERS = [
  { value: 'semua', label: 'Semua' },
  { value: 'masuk', label: 'Pemasukan' },
  { value: 'keluar', label: 'Pengeluaran' },
]

const PAGE_SIZE = 8

function NotaButton({ transaksi, onClick, className = '' }) {
  if (!transaksi.url_nota) return null
  return (
    <button
      type="button"
      onClick={() => onClick(transaksi)}
      className={`inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-[11.5px] font-bold text-brand-700 transition hover:border-brand-300 hover:bg-brand-100 ${className}`}
    >
      <ReceiptText className="h-3.5 w-3.5" />
      Lihat Nota
    </button>
  )
}

/**
 * Tabel riwayat transaksi kas (real-time) dengan filter jenis, kategori,
 * pencarian, tombol "Lihat Nota", serta tampilan kartu di layar kecil.
 */
export default function TransaksiTable({ transaksi = [], loading = false }) {
  const [jenis, setJenis] = useState('semua')
  const [kategori, setKategori] = useState('semua')
  const [bulan, setBulan] = useState('semua')
  const [search, setSearch] = useState('')
  const [visible, setVisible] = useState(PAGE_SIZE)
  const [nota, setNota] = useState(null)

  const counts = useMemo(() => {
    const result = { semua: transaksi.length, masuk: 0, keluar: 0 }
    for (const item of transaksi) {
      if (item.jenis === 'masuk') result.masuk += 1
      else result.keluar += 1
    }
    return result
  }, [transaksi])

  // Daftar bulan (YYYY-MM) yang tersedia di data transaksi.
  const bulanList = useMemo(() => {
    const set = new Set()
    for (const item of transaksi) {
      const m = String(item.tanggal || '').slice(0, 7)
      if (/^\d{4}-\d{2}$/.test(m)) set.add(m)
    }
    return [...set].sort()
  }, [transaksi])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return transaksi.filter((item) => {
      if (jenis !== 'semua' && item.jenis !== jenis) return false
      if (kategori !== 'semua' && item.kategori !== kategori) return false
      if (bulan !== 'semua' && String(item.tanggal || '').slice(0, 7) !== bulan) return false
      if (!query) return true
      // Pencarian keterangan transaksi.
      return String(item.keterangan || '').toLowerCase().includes(query)
    })
  }, [transaksi, jenis, kategori, bulan, search])

  const shown = filtered.slice(0, visible)
  const hasFilter =
    jenis !== 'semua' || kategori !== 'semua' || bulan !== 'semua' || search.trim() !== ''

  const changeJenis = (value) => {
    setJenis(value)
    setVisible(PAGE_SIZE)
  }
  const changeKategori = (event) => {
    setKategori(event.target.value)
    setVisible(PAGE_SIZE)
  }
  const changeSearch = (event) => {
    setSearch(event.target.value)
    setVisible(PAGE_SIZE)
  }
  const resetFilters = () => {
    setJenis('semua')
    setKategori('semua')
    setBulan('semua')
    setSearch('')
    setVisible(PAGE_SIZE)
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-brand-900/[0.07] bg-white shadow-card">
      {/* Header kartu */}
      <div className="flex flex-col gap-2 px-5 pb-4 pt-6 sm:flex-row sm:items-end sm:justify-between sm:px-7">
        <div>
          <h3 className="font-display text-2xl font-bold leading-tight text-brand-950">
            Riwayat Transaksi
          </h3>
          <p className="mt-1 text-[13px] text-slate-500">
            {loading
              ? 'Memuat data transaksi…'
              : `${transaksi.length} transaksi tercatat · diurutkan dari yang terbaru`}
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-brand-100 bg-brand-50 px-3 py-1.5 text-[11px] font-bold text-brand-700">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
          Tersinkron real-time
        </span>
      </div>

      {/* Filter */}
      <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:px-7 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter jenis transaksi">
          {JENIS_FILTERS.map((item) => {
            const isActive = jenis === item.value
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => changeJenis(item.value)}
                aria-pressed={isActive}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  isActive
                    ? 'bg-brand-900 text-white shadow-soft'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-800'
                }`}
              >
                {item.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                    isActive ? 'bg-white/15 text-gold-300' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {counts[item.value]}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={changeSearch}
              placeholder="Cari keterangan…"
              aria-label="Cari keterangan transaksi"
              className={`${inputCls()} py-2 pl-9 sm:w-56`}
            />
          </div>
          <select
            value={bulan}
            onChange={(event) => {
              setBulan(event.target.value)
              setVisible(PAGE_SIZE)
            }}
            aria-label="Filter bulan transaksi"
            className={`${inputCls()} py-2 sm:w-36`}
          >
            <option value="semua">Semua bulan</option>
            {bulanList.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <select
            value={kategori}
            onChange={changeKategori}
            aria-label="Filter kategori transaksi"
            className={`${inputCls()} py-2 sm:w-40`}
          >
            <option value="semua">Semua kategori</option>
            {KATEGORI_TRANSAKSI.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Isi */}
      {loading ? (
        <div className="space-y-3 border-t border-slate-100 px-5 py-6 sm:px-7">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="h-12 animate-pulse rounded-xl bg-slate-100/80" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center border-t border-slate-100 px-6 py-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            {transaksi.length === 0 ? (
              <Inbox className="h-6 w-6" />
            ) : (
              <SearchX className="h-6 w-6" />
            )}
          </span>
          <p className="mt-4 font-display text-xl font-bold text-brand-950">
            {transaksi.length === 0
              ? 'Belum ada transaksi tercatat'
              : 'Transaksi tidak ditemukan'}
          </p>
          <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-slate-500">
            {transaksi.length === 0
              ? 'Pemasukan dan pengeluaran kas mushola akan tampil di sini secara otomatis setelah dicatat oleh pengurus.'
              : 'Coba ubah kata kunci pencarian atau filter jenis & kategori transaksi.'}
          </p>
          {hasFilter && transaksi.length > 0 ? (
            <button type="button" onClick={resetFilters} className={btnCls('outline', 'sm', 'mt-4')}>
              Reset filter
            </button>
          ) : null}
        </div>
      ) : (
        <>
          {/* Tabel (layar lebar) */}
          <div className="hidden border-t border-slate-100 lg:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-slate-50/80 text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-slate-500">
                  <th scope="col" className="px-7 py-3.5 font-extrabold">
                    Tanggal
                  </th>
                  <th scope="col" className="px-3 py-3.5 font-extrabold">
                    Jenis
                  </th>
                  <th scope="col" className="px-3 py-3.5 font-extrabold">
                    Kategori
                  </th>
                  <th scope="col" className="px-3 py-3.5 text-right font-extrabold">
                    Nominal
                  </th>
                  <th scope="col" className="px-3 py-3.5 font-extrabold">
                    Keterangan
                  </th>
                  <th scope="col" className="px-7 py-3.5 text-right font-extrabold">
                    Nota
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map((item) => {
                  const masuk = item.jenis === 'masuk'
                  return (
                    <tr key={item.id} className="transition hover:bg-brand-50/40">
                      <td className="whitespace-nowrap px-7 py-4 align-middle">
                        <p className="text-[13px] font-bold text-slate-800">
                          {formatTanggal(item.tanggal)}
                        </p>
                        <p className="mt-0.5 text-[11.5px] font-medium text-slate-400">
                          {formatHari(item.tanggal)}
                        </p>
                      </td>
                      <td className="px-3 py-4 align-middle">
                        <JenisBadge jenis={item.jenis} />
                      </td>
                      <td className="px-3 py-4 align-middle">
                        <KategoriBadge kategori={item.kategori} />
                      </td>
                      <td
                        className={`whitespace-nowrap px-3 py-4 text-right align-middle text-sm font-extrabold tabular-nums ${
                          masuk ? 'text-brand-700' : 'text-slate-800'
                        }`}
                      >
                        {masuk ? '+' : '−'} {formatRupiah(nominalOf(item))}
                      </td>
                      <td className="max-w-[250px] px-3 py-4 align-middle text-[13px] leading-relaxed text-slate-600">
                        <p className="line-clamp-2">
                          {item.keterangan || <span className="text-slate-300">—</span>}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-7 py-4 text-right align-middle">
                        {item.url_nota ? (
                          <NotaButton transaksi={item} onClick={setNota} />
                        ) : (
                          <span className="text-xs text-slate-300">—</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Kartu (HP & tablet) */}
          <ul className="divide-y divide-slate-100 border-t border-slate-100 lg:hidden">
            {shown.map((item) => {
              const masuk = item.jenis === 'masuk'
              return (
                <li key={item.id} className="px-5 py-4 sm:px-7">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[12.5px] font-bold text-slate-700">
                        {formatTanggal(item.tanggal)}
                      </span>
                      <JenisBadge jenis={item.jenis} />
                    </div>
                    <span
                      className={`shrink-0 text-[15px] font-extrabold tabular-nums ${
                        masuk ? 'text-brand-700' : 'text-slate-800'
                      }`}
                    >
                      {masuk ? '+' : '−'} {formatRupiah(nominalOf(item))}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <KategoriBadge kategori={item.kategori} />
                  </div>
                  {item.keterangan ? (
                    <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
                      {item.keterangan}
                    </p>
                  ) : null}
                  {item.url_nota ? (
                    <NotaButton transaksi={item} onClick={setNota} className="mt-3" />
                  ) : null}
                </li>
              )
            })}
          </ul>

          {/* Footer: hitungan & tombol muat lebih banyak */}
          <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-100 px-5 py-4 text-xs text-slate-500 sm:flex-row sm:px-7">
            <span>
              Menampilkan{' '}
              <strong className="font-bold text-slate-700">{shown.length}</strong> dari{' '}
              <strong className="font-bold text-slate-700">{filtered.length}</strong> transaksi
            </span>
            {shown.length < filtered.length ? (
              <button
                type="button"
                onClick={() => setVisible((value) => value + PAGE_SIZE)}
                className={btnCls('ghost', 'sm')}
              >
                Tampilkan lebih banyak
              </button>
            ) : hasFilter ? (
              <button type="button" onClick={resetFilters} className={btnCls('ghost', 'sm')}>
                Reset filter
              </button>
            ) : (
              <span className="text-[11.5px] font-medium text-slate-400">
                Semua transaksi telah ditampilkan
              </span>
            )}
          </div>
        </>
      )}

      <NotaModal transaksi={nota} onClose={() => setNota(null)} />
    </div>
  )
}
