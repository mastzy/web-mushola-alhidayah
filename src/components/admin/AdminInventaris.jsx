import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { usePinjam } from '../../hooks/useData'
import { createPinjam, deletePinjam, updatePinjam } from '../../lib/dataService'
import { todayWibStr } from '../../lib/format'
import { useToast } from '../ui/Toast'
import Modal from '../ui/Modal'
import ConfirmDialog from '../ui/ConfirmDialog'
import { btnCls, inputCls, labelCls } from '../../lib/styles'

const EMPTY_FORM = { nama_peminjam: '', barang: '', tanggal_pinjam: todayWibStr(), status_kembali: 'belum' }

/** Pencatatan Peminjaman Inventaris: nama peminjam, barang, tanggal pinjam, status kembali. */
export default function AdminInventaris() {
  const toast = useToast()
  const { pinjam, loading } = usePinjam()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [deleting, setDeleting] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setFormError('')
    setFormOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      nama_peminjam: item.nama_peminjam || '',
      barang: item.barang || '',
      tanggal_pinjam: item.tanggal_pinjam || todayWibStr(),
      status_kembali: item.status_kembali || 'belum',
    })
    setFormError('')
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditing(null)
  }

  const setField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!form.nama_peminjam.trim() || !form.barang.trim()) {
      setFormError('Nama peminjam dan barang wajib diisi.')
      return
    }
    try {
      if (editing) {
        await updatePinjam(editing.id, {
          nama_peminjam: form.nama_peminjam.trim(),
          barang: form.barang.trim(),
          tanggal_pinjam: form.tanggal_pinjam,
          status_kembali: form.status_kembali,
        })
        toast.success('Peminjaman berhasil diperbarui.')
      } else {
        await createPinjam({
          nama_peminjam: form.nama_peminjam.trim(),
          barang: form.barang.trim(),
          tanggal_pinjam: form.tanggal_pinjam,
          status_kembali: form.status_kembali,
        })
        toast.success('Peminjaman berhasil dicatat.')
      }
      closeForm()
    } catch (err) {
      console.error('Gagal menyimpan peminjaman:', err)
      setFormError('Gagal menyimpan peminjaman. Periksa koneksi lalu coba lagi.')
    }
  }

  const handleDelete = async () => {
    if (!deleting) return
    setDeleteLoading(true)
    try {
      await deletePinjam(deleting.id)
      toast.success('Peminjaman berhasil dihapus.')
      setDeleting(null)
    } catch (err) {
      console.error('Gagal menghapus peminjaman:', err)
      toast.error('Gagal menghapus peminjaman. Periksa koneksi lalu coba lagi.')
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl text-sm leading-relaxed text-slate-600">
          Catat nama peminjam, barang yang dipinjam, tanggal pinjam, dan status kembali.
        </p>
        <button type="button" onClick={openCreate} className={btnCls('primary', 'md', 'shrink-0')}>
          <Plus className="h-4 w-4" />
          Catat Peminjaman
        </button>
      </div>

      <section className="overflow-hidden rounded-3xl border border-brand-900/[0.07] bg-white shadow-card">
        {loading ? (
          <div className="space-y-2.5 p-5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-2xl bg-slate-100/80" />
            ))}
          </div>
        ) : !pinjam || pinjam.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">Belum ada peminjaman inventaris.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {pinjam.map((item) => (
              <li key={item.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-brand-950">{item.nama_peminjam || '—'}</p>
                  <p className="text-sm text-slate-600">{item.barang || '—'}</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Pinjam: {item.tanggal_pinjam || '—'} · Status: {item.status_kembali === 'kembali' ? 'Kembali' : 'Belum kembali'}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label={`Edit peminjaman ${item.nama_peminjam || ''}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-brand-200 bg-brand-50 text-brand-700 transition hover:bg-brand-100"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(item)}
                    aria-label={`Hapus peminjaman ${item.nama_peminjam || ''}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={editing ? 'Edit Peminjaman' : 'Catat Peminjaman'}
        description="Nama peminjam, barang, tanggal pinjam, dan status kembali."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="pj-nama" className={labelCls}>
              Nama Peminjam
            </label>
            <input
              id="pj-nama"
              type="text"
              value={form.nama_peminjam}
              onChange={(event) => setField('nama_peminjam', event.target.value)}
              className={inputCls()}
            />
          </div>
          <div>
            <label htmlFor="pj-barang" className={labelCls}>
              Barang yang Dipinjam
            </label>
            <input
              id="pj-barang"
              type="text"
              value={form.barang}
              onChange={(event) => setField('barang', event.target.value)}
              className={inputCls()}
            />
          </div>
          <div>
            <label htmlFor="pj-tanggal" className={labelCls}>
              Tanggal Pinjam
            </label>
            <input
              id="pj-tanggal"
              type="date"
              value={form.tanggal_pinjam}
              onChange={(event) => setField('tanggal_pinjam', event.target.value)}
              className={inputCls()}
            />
          </div>
          <div>
            <label htmlFor="pj-status" className={labelCls}>
              Status Kembali
            </label>
            <select
              id="pj-status"
              value={form.status_kembali}
              onChange={(event) => setField('status_kembali', event.target.value)}
              className={inputCls()}
            >
              <option value="belum">Belum kembali</option>
              <option value="kembali">Kembali</option>
            </select>
          </div>
          {formError ? <p className="text-sm font-medium text-rose-600">{formError}</p> : null}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={closeForm} className={btnCls('outline', 'md')}>
              Batal
            </button>
            <button type="submit" className={btnCls('primary', 'md')}>
              Simpan
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        icon={Trash2}
        title="Hapus Peminjaman?"
        description={`Peminjaman "${deleting?.nama_peminjam || ''}" akan dihapus.`}
        confirmLabel="Ya, Hapus"
        loading={deleteLoading}
      />
    </div>
  )
}
