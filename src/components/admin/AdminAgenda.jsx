import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  CalendarDays,
  CalendarHeart,
  CircleAlert,
  Clock3,
  MapPin,
  Pencil,
  Plus,
  Repeat,
  Trash2,
  UserRound,
} from 'lucide-react'
import { useJadwal, usePengaturan } from '../../hooks/useData'
import { useWibDate } from '../../hooks/useWibDate'
import { deleteJadwal } from '../../lib/dataService'
import { formatTanggalBulanPanjang } from '../../lib/format'
import { jadwalWaktuText } from '../../lib/jadwal'
import { btnCls, cardCls } from '../../lib/styles'
import ConfirmDialog from '../ui/ConfirmDialog'
import { DemoNotice } from '../ui/DemoRibbon'
import { useToast } from '../ui/Toast'
import JadwalFormModal from './JadwalFormModal'

const FILTERS = [
  { value: 'semua', label: 'Semua' },
  { value: 'bertanggal', label: 'Agenda Bertanggal' },
  { value: 'rutin', label: 'Kegiatan Rutin' },
]

/** Kelola agenda & kegiatan rutin mushola (real-time). */
export default function AdminAgenda() {
  const toast = useToast()
  const today = useWibDate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { jadwal, loading, error } = useJadwal()
  const { pengaturan } = usePengaturan()

  const [filter, setFilter] = useState('semua')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  useEffect(() => {
    if (searchParams.get('tambah') !== '1') return
    setEditing(null)
    setFormOpen(true)
    setSearchParams({}, { replace: true })
  }, [searchParams, setSearchParams])

  const hanyaAgenda = useMemo(() => jadwal.filter((item) => item.tipe !== 'imam'), [jadwal])

  const counts = useMemo(
    () => ({
      semua: hanyaAgenda.length,
      bertanggal: hanyaAgenda.filter((item) => item.tanggal).length,
      rutin: hanyaAgenda.filter((item) => !item.tanggal).length,
    }),
    [hanyaAgenda],
  )

  const filtered = useMemo(() => {
    if (filter === 'bertanggal') return hanyaAgenda.filter((item) => item.tanggal)
    if (filter === 'rutin') return hanyaAgenda.filter((item) => !item.tanggal)
    return hanyaAgenda
  }, [hanyaAgenda, filter])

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
      await deleteJadwal(deleting.id)
      toast.success('Agenda berhasil dihapus.')
      setDeleting(null)
    } catch (err) {
      console.error('Gagal menghapus agenda:', err)
      toast.error('Gagal menghapus agenda. Periksa koneksi lalu coba lagi.')
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <DemoNotice />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl text-sm leading-relaxed text-slate-600">
          Atur agenda dan kegiatan rutin Mushola Al-Hidayah. Agenda bertanggal yang akan datang
          otomatis tampil di bagian Agenda &amp; Kegiatan halaman publik.
        </p>
        <button type="button" onClick={openCreate} className={btnCls('primary', 'md', 'shrink-0')}>
          <Plus className="h-4 w-4" />
          Tambah Agenda
        </button>
      </div>

      {error ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 sm:flex-row sm:items-center">
          <CircleAlert className="h-5 w-5 shrink-0 text-rose-500" />
          <p className="flex-1 leading-relaxed">
            Agenda gagal dimuat. Periksa koneksi internet dan aturan keamanan Firestore.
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

      {/* Filter */}
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter agenda">
        {FILTERS.map((item) => {
          const isActive = filter === item.value
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              aria-pressed={isActive}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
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

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-44 animate-pulse rounded-3xl bg-white/70 shadow-soft" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className={`${cardCls} flex flex-col items-center px-6 py-16 text-center`}>
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <CalendarDays className="h-6 w-6" />
          </span>
          <p className="mt-4 font-display text-xl font-bold text-brand-950">
            {hanyaAgenda.length === 0
              ? 'Belum ada agenda tersimpan'
              : 'Tidak ada agenda pada filter ini'}
          </p>
          <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-slate-500">
            {hanyaAgenda.length === 0
              ? 'Tambahkan agenda atau kegiatan rutin agar jamaah dapat melihat informasinya.'
              : 'Pilih filter lain atau tambahkan agenda baru.'}
          </p>
          <button type="button" onClick={openCreate} className={btnCls('primary', 'sm', 'mt-5')}>
            <Plus className="h-3.5 w-3.5" />
            Tambah Agenda
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            const isPast = Boolean(item.tanggal) && item.tanggal < today
            return (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-brand-900/[0.07] bg-white shadow-card"
              >
                <div className="flex items-start gap-3.5 p-5 sm:p-6">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold-50 text-gold-600">
                    {item.tanggal ? (
                      <CalendarDays className="h-5 w-5" />
                    ) : (
                      <CalendarHeart className="h-5 w-5" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-gold-50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-gold-700">
                        {item.tanggal ? 'Agenda' : 'Rutin'}
                      </span>
                      {!item.tanggal && item.hari ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-brand-700">
                          <Repeat className="h-3 w-3" />
                          {item.hari}
                        </span>
                      ) : null}
                      {isPast ? (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                          Sudah lewat
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-2 font-display text-xl font-bold leading-tight text-brand-950">
                      {item.judul || 'Kegiatan Mushola'}
                    </h3>
                    {item.nama ? (
                      <p className="mt-1.5 flex items-center gap-1.5 text-[13px] font-bold text-slate-700">
                        <UserRound className="h-3.5 w-3.5 shrink-0 text-brand-600" />
                        <span className="truncate">{item.nama}</span>
                      </p>
                    ) : (
                      <p className="mt-1.5 text-[13px] font-medium italic text-slate-400">
                        Tanpa penanggung jawab
                      </p>
                    )}
                  </div>
                </div>

                <div className="mx-5 space-y-1.5 rounded-2xl bg-slate-50/80 px-3.5 py-3 text-xs leading-relaxed text-slate-600 sm:mx-6">
                  <p className="flex items-start gap-2 font-semibold">
                    <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                    <span>{jadwalWaktuText(item)}</span>
                  </p>
                  {item.lokasi ? (
                    <p className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
                      <span>{item.lokasi}</span>
                    </p>
                  ) : null}
                  {item.keterangan ? (
                    <p className="border-t border-slate-200/70 pt-1.5 text-slate-500">
                      {item.keterangan}
                    </p>
                  ) : null}
                </div>

                <div className="mt-auto flex items-center justify-end gap-2 p-4 sm:px-6 sm:pb-5">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className={btnCls(
                      'outline',
                      'sm',
                      'border-brand-200 bg-brand-50 text-brand-700 hover:bg-brand-100',
                    )}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(item)}
                    className={btnCls(
                      'outline',
                      'sm',
                      'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100',
                    )}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <JadwalFormModal
        open={formOpen}
        initial={editing}
        lokasiDefault={pengaturan.nama}
        onClose={closeForm}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => {
          if (!deleteLoading) setDeleting(null)
        }}
        onConfirm={handleDelete}
        title="Hapus Agenda?"
        description={
          deleting
            ? `Agenda “${deleting.judul || 'Kegiatan Mushola'}”${
                deleting.tanggal
                  ? ` tanggal ${formatTanggalBulanPanjang(deleting.tanggal)}`
                  : ' (rutin)'
              }${deleting.nama ? ` untuk ${deleting.nama}` : ''} akan dihapus permanen dari halaman publik.`
            : ''
        }
        confirmLabel={deleteLoading ? 'Menghapus…' : 'Ya, Hapus'}
        cancelLabel="Batal"
        loading={deleteLoading}
      />
    </div>
  )
}
