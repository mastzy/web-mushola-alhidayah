import { useEffect, useState } from 'react'
import {
  CalendarHeart,
  CircleAlert,
  Clock3,
  LoaderCircle,
  MapPin,
  Save,
  UserRound,
} from 'lucide-react'
import { createJadwal, updateJadwal } from '../../lib/dataService'
import { parseDateStr } from '../../lib/format'
import { btnCls, errorCls, helpCls, inputCls, labelCls } from '../../lib/styles'
import Modal from '../ui/Modal'
import { useToast } from '../ui/Toast'

function emptyForm(lokasiDefault) {
  return {
    tipe: 'agenda',
    judul: '',
    nama: '',
    tanggal: '',
    hari: '',
    waktu: '',
    lokasi: lokasiDefault || '',
    keterangan: '',
  }
}

/** Formulir tambah/edit agenda & kegiatan rutin mushola. */
export default function JadwalFormModal({ open, initial = null, lokasiDefault = '', onClose }) {
  const toast = useToast()
  const editing = Boolean(initial?.id)

  const [form, setForm] = useState(() => emptyForm(lokasiDefault))
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    if (initial) {
      setForm({
        tipe: 'agenda',
        judul: initial.judul || '',
        nama: initial.nama || '',
        tanggal: initial.tanggal || '',
        hari: initial.hari || '',
        waktu: initial.waktu || '',
        lokasi: initial.lokasi || '',
        keterangan: initial.keterangan || '',
      })
    } else {
      setForm(emptyForm(lokasiDefault))
    }
    setErrors({})
    setSubmitError('')
    setSubmitting(false)
  }, [open, initial, lokasiDefault])

  const clearError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
    if (submitError) setSubmitError('')
  }

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    clearError(field)
  }

  const validate = () => {
    const next = {}
    const judul = form.judul.trim()
    const nama = form.nama.trim()
    const hari = form.hari.trim()

    if (!judul) next.judul = 'Nama agenda/kegiatan wajib diisi.'
    if (form.tanggal && !parseDateStr(form.tanggal)) {
      next.tanggal = 'Format tanggal tidak valid.'
    }
    if (!form.tanggal && !hari) {
      next.hari = 'Isi tanggal pelaksanaan atau hari/pengulangan kegiatan.'
    }
    if (nama.length > 120) next.nama = 'Nama maksimal 120 karakter.'
    if (judul.length > 140) next.judul = 'Judul maksimal 140 karakter.'
    if (hari.length > 80) next.hari = 'Hari/pengulangan maksimal 80 karakter.'
    if (form.keterangan.length > 300) next.keterangan = 'Keterangan maksimal 300 karakter.'
    return next
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return

    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setSubmitError('Periksa kembali isian yang ditandai merah.')
      return
    }

    const payload = {
      tipe: 'agenda',
      judul: form.judul.trim(),
      nama: form.nama.trim(),
      tanggal: form.tanggal || '',
      hari: form.tanggal ? '' : form.hari.trim(),
      waktu: form.waktu || '',
      lokasi: form.lokasi.trim(),
      keterangan: form.keterangan.trim(),
    }

    setSubmitting(true)
    setSubmitError('')
    try {
      if (editing) {
        await updateJadwal(initial.id, payload)
        toast.success('Agenda berhasil diperbarui.')
      } else {
        await createJadwal(payload)
        toast.success('Agenda berhasil ditambahkan.')
      }
      onClose()
    } catch (err) {
      console.error('Gagal menyimpan agenda:', err)
      setSubmitError(
        'Gagal menyimpan agenda. Periksa koneksi internet dan aturan keamanan Firestore, lalu coba lagi.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit Agenda' : 'Tambah Agenda'}
      description="Agenda & kegiatan rutin langsung tampil di bagian Agenda & Kegiatan halaman publik."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {submitError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium leading-relaxed text-rose-700"
          >
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        ) : null}

        <div className="flex items-center gap-3 rounded-2xl border border-gold-200 bg-gold-50/70 p-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-400 text-brand-950">
            <CalendarHeart className="h-5 w-5" />
          </span>
          <p className="text-[12.5px] leading-relaxed text-brand-900">
            Contoh agenda: <strong>Rutinan Berjanjen</strong>, <strong>Pengajian</strong>, dan{' '}
            <strong>Kerja Bakti</strong>. Kosongkan tanggal untuk kegiatan rutin.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* Judul */}
          <div className="sm:col-span-2">
            <label htmlFor="jdw-judul" className={labelCls}>
              Nama Agenda / Kegiatan <span className="text-rose-500">*</span>
            </label>
            <input
              id="jdw-judul"
              type="text"
              maxLength={140}
              placeholder="Contoh: Rutinan Berjanjen, Pengajian, Kerja Bakti"
              value={form.judul}
              onChange={(event) => setField('judul', event.target.value)}
              className={inputCls(Boolean(errors.judul))}
              aria-invalid={Boolean(errors.judul)}
              data-autofocus
            />
            {errors.judul ? <p className={errorCls}>{errors.judul}</p> : null}
          </div>

          {/* Nama penanggung jawab */}
          <div>
            <label htmlFor="jdw-nama" className={labelCls}>
              Penanggung Jawab / Pemateri{' '}
              <span className="font-medium text-slate-400">(opsional)</span>
            </label>
            <div className="relative">
              <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="jdw-nama"
                type="text"
                maxLength={120}
                placeholder="Contoh: Pengurus Mushola / Ust. Ahmad"
                value={form.nama}
                onChange={(event) => setField('nama', event.target.value)}
                className={`${inputCls(Boolean(errors.nama))} pl-10`}
                aria-invalid={Boolean(errors.nama)}
              />
            </div>
            {errors.nama ? <p className={errorCls}>{errors.nama}</p> : null}
          </div>

          {/* Tanggal */}
          <div>
            <label htmlFor="jdw-tanggal" className={labelCls}>
              Tanggal <span className="font-medium text-slate-400">(opsional)</span>
            </label>
            <input
              id="jdw-tanggal"
              type="date"
              value={form.tanggal}
              onChange={(event) => setField('tanggal', event.target.value)}
              className={inputCls(Boolean(errors.tanggal))}
              aria-invalid={Boolean(errors.tanggal)}
            />
            {errors.tanggal ? (
              <p className={errorCls}>{errors.tanggal}</p>
            ) : (
              <p className={helpCls}>
                Kosongkan untuk kegiatan rutin (mis. setiap malam Jumat) agar tidak terikat tanggal.
              </p>
            )}
          </div>

          {/* Waktu */}
          <div>
            <label htmlFor="jdw-waktu" className={labelCls}>
              Waktu <span className="font-medium text-slate-400">(WIB, opsional)</span>
            </label>
            <div className="relative">
              <Clock3 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="jdw-waktu"
                type="time"
                value={form.waktu}
                onChange={(event) => setField('waktu', event.target.value)}
                className={`${inputCls(Boolean(errors.waktu))} pl-10`}
              />
            </div>
            <p className={helpCls}>Contoh: 19:30 untuk rutinan malam Jumat.</p>
          </div>

          {/* Hari / pengulangan */}
          <div>
            <label htmlFor="jdw-hari" className={labelCls}>
              Hari / Pengulangan
            </label>
            <input
              id="jdw-hari"
              type="text"
              maxLength={80}
              placeholder="Contoh: Setiap Malam Jumat"
              value={form.hari}
              onChange={(event) => setField('hari', event.target.value)}
              className={inputCls(Boolean(errors.hari))}
              aria-invalid={Boolean(errors.hari)}
            />
            {errors.hari ? (
              <p className={errorCls}>{errors.hari}</p>
            ) : (
              <p className={helpCls}>
                Diisi untuk agenda rutin tanpa tanggal, mis. “Setiap Malam Jumat”.
              </p>
            )}
          </div>

          {/* Lokasi */}
          <div>
            <label htmlFor="jdw-lokasi" className={labelCls}>
              Lokasi <span className="font-medium text-slate-400">(opsional)</span>
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="jdw-lokasi"
                type="text"
                maxLength={140}
                placeholder="Contoh: Mushola Al-Hidayah"
                value={form.lokasi}
                onChange={(event) => setField('lokasi', event.target.value)}
                className={`${inputCls(Boolean(errors.lokasi))} pl-10`}
                aria-invalid={Boolean(errors.lokasi)}
              />
            </div>
          </div>

          {/* Keterangan */}
          <div className="sm:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="jdw-keterangan" className={labelCls}>
                Keterangan <span className="font-medium text-slate-400">(opsional)</span>
              </label>
              <span className="mb-1.5 text-[11px] font-medium text-slate-400">
                {form.keterangan.length}/300
              </span>
            </div>
            <textarea
              id="jdw-keterangan"
              rows={3}
              maxLength={300}
              placeholder="Isi kegiatan atau catatan tambahan untuk jamaah…"
              value={form.keterangan}
              onChange={(event) => setField('keterangan', event.target.value)}
              className={`${inputCls(Boolean(errors.keterangan))} resize-y leading-relaxed`}
              aria-invalid={Boolean(errors.keterangan)}
            />
            {errors.keterangan ? <p className={errorCls}>{errors.keterangan}</p> : null}
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className={btnCls('outline', 'md')}
          >
            Batal
          </button>
          <button type="submit" disabled={submitting} className={btnCls('primary', 'md')}>
            {submitting ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {submitting ? 'Menyimpan…' : editing ? 'Simpan Perubahan' : 'Simpan Agenda'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
