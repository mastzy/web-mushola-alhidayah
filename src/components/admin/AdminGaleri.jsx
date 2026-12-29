import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useGaleri } from '../../hooks/useData'
import { createGaleri, deleteGaleri, updateGaleri } from '../../lib/dataService'
import { useToast } from '../ui/Toast'
import Modal from '../ui/Modal'
import ConfirmDialog from '../ui/ConfirmDialog'
import { btnCls, inputCls, labelCls } from '../../lib/styles'

const EMPTY_FORM = { src: '', judul: '' }

/** Kelola galeri foto kegiatan: tambah/edit/hapus URL foto & judul. */
export default function AdminGaleri() {
  const toast = useToast()
  const { galeri, loading } = useGaleri()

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
    setForm({ src: item.src || '', judul: item.judul || '' })
    setFormError('')
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditing(null)
  }

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!form.src.trim() || !form.judul.trim()) {
      setFormError('URL foto dan judul wajib diisi.')
      return
    }
    try {
      if (editing) {
        await updateGaleri(editing.id, { src: form.src.trim(), judul: form.judul.trim() })
        toast.success('Galeri berhasil diperbarui.')
      } else {
        await createGaleri({ src: form.src.trim(), judul: form.judul.trim() })
        toast.success('Galeri berhasil ditambahkan.')
      }
      closeForm()
    } catch (err) {
      console.error('Gagal menyimpan galeri:', err)
      setFormError('Gagal menyimpan galeri. Periksa koneksi lalu coba lagi.')
    }
  }

  const handleDelete = async () => {
    if (!deleting) return
    setDeleteLoading(true)
    try {
      await deleteGaleri(deleting.id)
      toast.success('Galeri berhasil dihapus.')
      setDeleting(null)
    } catch (err) {
      console.error('Gagal menghapus galeri:', err)
      toast.error('Gagal menghapus galeri. Periksa koneksi lalu coba lagi.')
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl text-sm leading-relaxed text-slate-600">
          Tambah, edit, atau hapus foto kegiatan yang tampil di galeri halaman publik.
        </p>
        <button type="button" onClick={openCreate} className={btnCls('primary', 'md', 'shrink-0')}>
          <Plus className="h-4 w-4" />
          Tambah Galeri
        </button>
      </div>

      <section className="overflow-hidden rounded-3xl border border-brand-900/[0.07] bg-white shadow-card">
        {loading ? (
          <div className="space-y-2.5 p-5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-2xl bg-slate-100/80" />
            ))}
          </div>
        ) : !galeri || galeri.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">Belum ada galeri foto.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {galeri.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-brand-950">{item.judul || '—'}</p>
                  <p className="truncate text-xs text-slate-500">{item.src}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label={`Edit galeri ${item.judul || ''}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-brand-200 bg-brand-50 text-brand-700 transition hover:bg-brand-100"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(item)}
                    aria-label={`Hapus galeri ${item.judul || ''}`}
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
        title={editing ? 'Edit Galeri' : 'Tambah Galeri'}
        description="URL gambar (path di /public) dan judul kegiatan."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="gal-src" className={labelCls}>
              URL Foto
            </label>
            <input
              id="gal-src"
              type="text"
              value={form.src}
              onChange={(event) => setField('src', event.target.value)}
              className={inputCls()}
            />
          </div>
          <div>
            <label htmlFor="gal-judul" className={labelCls}>
              Judul Kegiatan
            </label>
            <input
              id="gal-judul"
              type="text"
              value={form.judul}
              onChange={(event) => setField('judul', event.target.value)}
              className={inputCls()}
            />
          </div>
          {formError ? (
            <p className="text-sm font-medium text-rose-600">{formError}</p>
          ) : null}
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
        title="Hapus Galeri?"
        description={`Galeri "${deleting?.judul || ''}" akan dihapus dari halaman publik.`}
        confirmLabel="Ya, Hapus"
        loading={deleteLoading}
      />
    </div>
  )
}
