import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  CircleAlert,
  Inbox,
  Pencil,
  Plus,
  ReceiptText,
  RefreshCw,
  Search,
  SearchX,
  Trash2,
} from 'lucide-react'
import { KATEGORI_TRANSAKSI } from '../../config/constants'
import { useTransaksi } from '../../hooks/useData'
import { deleteTransaksi } from '../../lib/dataService'
import { formatHari, formatRupiah, formatTanggal } from '../../lib/format'
import { nominalOf } from '../../lib/kas'
import { btnCls, cardCls, inputCls } from '../../lib/styles'
import NotaModal from '../public/NotaModal'
import { JenisBadge, KategoriBadge } from '../ui/Badges'
import ConfirmDialog from '../ui/ConfirmDialog'
import { DemoNotice } from '../ui/DemoRibbon'
import { useToast } from '../ui/Toast'
import TransaksiFormModal from './TransaksiFormModal'

const PAGE_SIZE = 10

const JENIS_FILTERS = [
  { value: 'semua', label: 'Semua' },
  { value: 'masuk', label: 'Masuk' },
  { value: 'keluar', label: 'Keluar' },
]

function IconButton({ label, onClick, tone = 'brand', children }) {
  const toneCls =
    tone === 'danger'
      ? 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100'
      : 'border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100'
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition ${toneCls}`}
    >
      {children}
    </button>
  )
}

/** Kelola transaksi kas: daftar real-time, filter, tambah/edit, hapus, pratinjau nota. */
export default function AdminTransaksi() {
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const { transaksi, loading, error } = useTransaksi()

  const [jenis, setJenis] = useState('semua')
  const [kategori, setKategori] = useState('semua')
  const [search, setSearch] = useState('')
  const [visible, setVisible] = useState(PAGE_SIZE)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [nota, setNota] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  // Buka formulir otomatis bila datang dari tautan pintas "?tambah=1".
  useEffect(() => {
    if (searchParams.get('tambah') !== '1') return
    setEditing(null)
    setFormOpen(true)
    setSearchParams({}, { replace: true })
  }, [searchParams, setSearchParams])

  const counts = useMemo(() => {
    const result = { semua: transaksi.length, masuk: 0, keluar: 0 }
    for (const item of transaksi) {
      if (item.jenis === 'masuk') result.masuk += 1
      else result.keluar += 1
    }
    return result
  }, [transaksi])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return transaksi.filter((item) => {
      if (jenis !== 'semua' && item.jenis !== jenis) return false
      if (kategori !== 'semua' && item.kategori !== kategori) return false
      if (!query) return true
      return [
        item.kategori,
        item.keterangan,
        item.tanggal,
        formatTanggal(item.tanggal),
        item.jenis === 'masuk' ? 'masuk' : 'keluar',
        String(item.nominal ?? ''),
        formatRupiah(nominalOf(item)),
      ].some((value) => String(value || '').toLowerCase().includes(query))
    })
  }, [transaksi, jenis, kategori, search])

  const shown = filtered.slice(0, visible)
  const hasFilter = jenis !== 'semua' || kategori !== 'semua' || search.trim() !== ''

  const resetFilters = () => {
    setJenis('semua')
    setKategori('semua')
    setSearch('')
    setVisible(PAGE_SIZE)
  }

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }
  const openEdit = (item) => {
    setEditing(item)
    setFormOpen(true)
  }
  const closeForm = () => {
    setFormOpen(false)
    setEditing(null)
  }

  const handleDelete = async () => {
    if (!deleting || deleteLoading) return
    setDeleteLoading(true)
    try {
      await deleteTransaksi(deleting.id)
      toast.success('Transaksi berhasil dihapus.')
      setDeleting(null)
    } catch (err) {
      console.error('Gagal menghapus transaksi:', err)
      toast.error('Gagal menghapus transaksi. Periksa koneksi lalu coba lagi.')
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <DemoNotice />

      {/* Aksi utama */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl text-sm leading-relaxed text-slate-600">
          Catat setiap pemasukan dan pengeluaran kas mushola. Data tersinkron real-time ke halaman
          publik sehingga jamaah dapat memantau saldo dan riwayat transaksi.
        </p>
        <button type="button" onClick={openCreate} className={btnCls('primary', 'md', 'shrink-0')}>
          <Plus className="h-4 w-4" />
          Tambah Transaksi
        </button>
      </div>

      {error ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 sm:flex-row sm:items-center">
          <CircleAlert className="h-5 w-5 shrink-0 text-rose-500" />
          <p className="flex-1 leading-relaxed">
            Data transaksi gagal dimuat. Periksa koneksi internet dan aturan keamanan Firestore.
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

      <section className={cardCls}>
        {/* Filter */}
        <div className="flex flex-col gap-4 p-5 sm:p-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter jenis">
              {JENIS_FILTERS.map((item) => {
                const isActive = jenis === item.value
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => {
                      setJenis(item.value)
                      setVisible(PAGE_SIZE)
                    }}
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
                  onChange={(event) => {
                    setSearch(event.target.value)
                    setVisible(PAGE_SIZE)
                  }}
                  placeholder="Cari transaksi…"
                  aria-label="Cari transaksi"
                  className={`${inputCls()} py-2 pl-9 sm:w-56`}
                />
              </div>
              <select
                value={kategori}
                onChange={(event) => {
                  setKategori(event.target.value)
                  setVisible(PAGE_SIZE)
                }}
                aria-label="Filter kategori transaksi"
                className={`${inputCls()} py-2 sm:w-44`}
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

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-xs text-slate-500">
            <span>
              {loading ? (
                'Memuat data transaksi…'
              ) : (
                <>
                  Menampilkan{' '}
                  <strong className="font-bold text-slate-700">{shown.length}</strong> dari{' '}
                  <strong className="font-bold text-slate-700">{filtered.length}</strong> transaksi
                  {hasFilter ? ` (total ${transaksi.length})` : ''}
                </>
              )}
            </span>
            {hasFilter ? (
              <button type="button" onClick={resetFilters} className={btnCls('ghost', 'sm')}>
                <RefreshCw className="h-3.5 w-3.5" />
                Reset filter
              </button>
            ) : null}
          </div>
        </div>

        {/* Isi */}
        {loading ? (
          <div className="space-y-2.5 border-t border-slate-100 px-5 py-6 sm:px-6">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="h-14 animate-pulse rounded-2xl bg-slate-100/80" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center border-t border-slate-100 px-6 py-14 text-center">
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
                ? 'Mulai catat pemasukan atau pengeluaran kas mushola agar tampil di halaman publik.'
                : 'Coba ubah kata kunci pencarian atau filter jenis & kategori.'}
            </p>
            {transaksi.length === 0 ? (
              <button type="button" onClick={openCreate} className={btnCls('primary', 'sm', 'mt-4')}>
                <Plus className="h-3.5 w-3.5" />
                Tambah Transaksi
              </button>
            ) : (
              <button type="button" onClick={resetFilters} className={btnCls('outline', 'sm', 'mt-4')}>
                Reset filter
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Tabel desktop */}
            <div className="hidden overflow-x-auto border-t border-slate-100 xl:block">
              <table className="w-full min-w-[860px] border-collapse text-left">
                <thead>
                  <tr className="bg-slate-50/80 text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-slate-500">
                    <th scope="col" className="px-6 py-3.5 font-extrabold">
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
                    <th scope="col" className="px-3 py-3.5 text-right font-extrabold">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {shown.map((item) => {
                    const masuk = item.jenis === 'masuk'
                    return (
                      <tr key={item.id} className="align-middle transition hover:bg-brand-50/30">
                        <td className="whitespace-nowrap px-6 py-3.5">
                          <p className="text-[13px] font-bold text-slate-800">
                            {formatTanggal(item.tanggal)}
                          </p>
                          <p className="mt-0.5 text-[11.5px] font-medium text-slate-400">
                            {formatHari(item.tanggal)}
                          </p>
                        </td>
                        <td className="px-3 py-3.5">
                          <JenisBadge jenis={item.jenis} />
                        </td>
                        <td className="px-3 py-3.5">
                          <KategoriBadge kategori={item.kategori} />
                        </td>
                        <td
                          className={`whitespace-nowrap px-3 py-3.5 text-right text-sm font-extrabold tabular-nums ${
                            masuk ? 'text-brand-700' : 'text-slate-800'
                          }`}
                        >
                          {masuk ? '+' : '−'} {formatRupiah(nominalOf(item))}
                        </td>
                        <td className="max-w-[230px] px-3 py-3.5">
                          <p className="line-clamp-2 text-[13px] leading-relaxed text-slate-600">
                            {item.keterangan || <span className="text-slate-300">—</span>}
                          </p>
                          {item.url_nota ? (
                            <button
                              type="button"
                              onClick={() => setNota(item)}
                              className="mt-1 inline-flex items-center gap-1 text-[11.5px] font-bold text-brand-700 underline-offset-2 hover:underline"
                            >
                              <ReceiptText className="h-3.5 w-3.5" />
                              Lihat Nota
                            </button>
                          ) : null}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5">
                          <div className="flex items-center justify-end gap-2 pr-3">
                            <IconButton label="Edit transaksi" onClick={() => openEdit(item)}>
                              <Pencil className="h-4 w-4" />
                            </IconButton>
                            <IconButton
                              label="Hapus transaksi"
                              tone="danger"
                              onClick={() => setDeleting(item)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </IconButton>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Kartu mobile / tablet */}
            <ul className="divide-y divide-slate-100 border-t border-slate-100 xl:hidden">
              {shown.map((item) => {
                const masuk = item.jenis === 'masuk'
                return (
                  <li key={item.id} className="p-5 sm:px-6">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[12.5px] font-bold text-slate-700">
                          {formatTanggal(item.tanggal)}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <JenisBadge jenis={item.jenis} />
                          <KategoriBadge kategori={item.kategori} />
                        </div>
                      </div>
                      <p
                        className={`shrink-0 text-[15px] font-extrabold tabular-nums ${
                          masuk ? 'text-brand-700' : 'text-slate-800'
                        }`}
                      >
                        {masuk ? '+' : '−'} {formatRupiah(nominalOf(item))}
                      </p>
                    </div>

                    {item.keterangan ? (
                      <p className="mt-2.5 text-[13px] leading-relaxed text-slate-600">
                        {item.keterangan}
                      </p>
                    ) : null}

                    <div className="mt-3.5 flex items-center justify-between gap-2">
                      {item.url_nota ? (
                        <button
                          type="button"
                          onClick={() => setNota(item)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-[11.5px] font-bold text-brand-700 transition hover:bg-brand-100"
                        >
                          <ReceiptText className="h-3.5 w-3.5" />
                          Lihat Nota
                        </button>
                      ) : (
                        <span className="text-[11.5px] font-medium text-slate-400">
                          Tanpa nota
                        </span>
                      )}
                      <div className="flex items-center gap-2">
                        <IconButton label="Edit transaksi" onClick={() => openEdit(item)}>
                          <Pencil className="h-4 w-4" />
                        </IconButton>
                        <IconButton
                          label="Hapus transaksi"
                          tone="danger"
                          onClick={() => setDeleting(item)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </IconButton>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>

            {shown.length < filtered.length ? (
              <div className="border-t border-slate-100 px-5 py-4 text-center sm:px-6">
                <button
                  type="button"
                  onClick={() => setVisible((value) => value + PAGE_SIZE)}
                  className={btnCls('outline', 'md')}
                >
                  Tampilkan lebih banyak ({filtered.length - shown.length} lagi)
                </button>
              </div>
            ) : (
              <p className="border-t border-slate-100 px-5 py-3.5 text-center text-[11.5px] font-medium text-slate-400 sm:px-6">
                Semua transaksi yang sesuai telah ditampilkan
              </p>
            )}
          </>
        )}
      </section>

      <TransaksiFormModal open={formOpen} initial={editing} onClose={closeForm} />

      <NotaModal transaksi={nota} onClose={() => setNota(null)} />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => {
          if (!deleteLoading) setDeleting(null)
        }}
        onConfirm={handleDelete}
        title="Hapus Transaksi Kas?"
        description={
          deleting
            ? `${formatTanggal(deleting.tanggal)} · ${deleting.kategori || 'Lainnya'} · ${
                deleting.jenis === 'masuk' ? '+' : '−'
              } ${formatRupiah(nominalOf(deleting))}. Transaksi yang dihapus tidak dapat dikembalikan dan saldo di halaman publik akan langsung berubah.`
            : ''
        }
        confirmLabel={deleteLoading ? 'Menghapus…' : 'Ya, Hapus'}
        cancelLabel="Batal"
        loading={deleteLoading}
      />
    </div>
  )
}
