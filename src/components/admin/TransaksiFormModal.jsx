import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  CircleAlert,
  ImageIcon,
  Link2,
  LoaderCircle,
  Save,
  Wallet,
} from 'lucide-react'
import { KATEGORI_TRANSAKSI } from '../../config/constants'
import { createTransaksi, updateTransaksi } from '../../lib/dataService'
import {
  formatRibuan,
  formatRupiah,
  getNotaPreviewUrl,
  isValidNotaUrl,
  parseDateStr,
  todayWibStr,
} from '../../lib/format'
import { errorCls, helpCls, inputCls, labelCls, btnCls } from '../../lib/styles'
import Modal from '../ui/Modal'
import { useToast } from '../ui/Toast'

const MASUK_SUGGEST = ['Infaq Jumat', 'Kotak Amal']
const KELUAR_SUGGEST = ['Listrik/Air', 'Kebersihan']

function emptyForm() {
  return {
    tanggal: todayWibStr(),
    jenis: 'masuk',
    kategori: 'Infaq Jumat',
    nominal: '',
    keterangan: '',
    url_nota: '',
  }
}

/** Formulir tambah/edit transaksi kas (divalidasi di sisi klien sebelum disimpan). */
export default function TransaksiFormModal({ open, initial = null, onClose }) {
  const toast = useToast()
  const editing = Boolean(initial?.id)

  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [notaFailed, setNotaFailed] = useState(false)

  useEffect(() => {
    if (!open) return
    if (initial) {
      setForm({
        tanggal: initial.tanggal || todayWibStr(),
        jenis: initial.jenis === 'keluar' ? 'keluar' : 'masuk',
        kategori: KATEGORI_TRANSAKSI.includes(initial.kategori) ? initial.kategori : 'Lainnya',
        nominal: initial.nominal ? formatRibuan(String(initial.nominal)) : '',
        keterangan: initial.keterangan || '',
        url_nota: initial.url_nota || '',
      })
    } else {
      setForm(emptyForm())
    }
    setErrors({})
    setSubmitError('')
    setNotaFailed(false)
    setSubmitting(false)
  }, [open, initial])

  const digits = useMemo(() => form.nominal.replace(/\D/g, ''), [form.nominal])
  const nominalValue = Number(digits || 0)
  const notaUrl = form.url_nota.trim()
  const notaPreview = useMemo(() => getNotaPreviewUrl(notaUrl), [notaUrl])
  const showPreview = Boolean(notaUrl) && isValidNotaUrl(notaUrl)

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

  const handleJenis = (value) => {
    setForm((prev) => {
      let kategori = prev.kategori
      if (value === 'keluar' && MASUK_SUGGEST.includes(kategori)) kategori = 'Listrik/Air'
      if (value === 'masuk' && KELUAR_SUGGEST.includes(kategori)) kategori = 'Infaq Jumat'
      return { ...prev, jenis: value, kategori }
    })
    clearError('jenis')
  }

  const handleNominal = (event) => {
    const raw = event.target.value.replace(/\D/g, '').slice(0, 12)
    setField('nominal', formatRibuan(raw))
  }

  const validate = () => {
    const next = {}
    if (!parseDateStr(form.tanggal)) next.tanggal = 'Tanggal wajib diisi dengan benar.'
    if (!KATEGORI_TRANSAKSI.includes(form.kategori)) next.kategori = 'Pilih kategori transaksi.'
    if (!digits) next.nominal = 'Nominal wajib diisi.'
    else if (nominalValue <= 0) next.nominal = 'Nominal harus lebih dari Rp 0.'
    else if (nominalValue > 999_999_999_999) next.nominal = 'Nominal terlalu besar.'

    if (form.keterangan.length > 300) next.keterangan = 'Keterangan maksimal 300 karakter.'

    const url = form.url_nota.trim()
    if (url && !isValidNotaUrl(url)) {
      next.url_nota = 'Gunakan tautan http(s)://…, data:image/…, atau path lokal /…'
    } else if (url.length > 2048) {
      next.url_nota = 'Tautan nota terlalu panjang (maksimal 2048 karakter).'
    }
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
      tanggal: form.tanggal,
      jenis: form.jenis,
      kategori: form.kategori,
      nominal: nominalValue,
      keterangan: form.keterangan.trim(),
      url_nota: notaUrl,
    }

    setSubmitting(true)
    setSubmitError('')
    try {
      if (editing) {
        await updateTransaksi(initial.id, payload)
        toast.success('Transaksi kas berhasil diperbarui.')
      } else {
        await createTransaksi(payload)
        toast.success('Transaksi kas berhasil dicatat.')
      }
      onClose()
    } catch (err) {
      console.error('Gagal menyimpan transaksi:', err)
      setSubmitError(
        'Gagal menyimpan transaksi. Periksa koneksi internet dan aturan keamanan Firestore, lalu coba lagi.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit Transaksi Kas' : 'Catat Transaksi Kas'}
      description={
        editing
          ? 'Perbarui data transaksi. Perubahan langsung tampil di halaman publik.'
          : 'Catat pemasukan atau pengeluaran kas mushola. Data langsung tampil di halaman publik.'
      }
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

        <div className="grid gap-4 sm:grid-cols-2">
          {/* Jenis */}
          <div>
            <span className={labelCls}>Jenis Transaksi</span>
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Jenis transaksi">
              <button
                type="button"
                onClick={() => handleJenis('masuk')}
                aria-pressed={form.jenis === 'masuk'}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-bold transition ${
                  form.jenis === 'masuk'
                    ? 'border-brand-500 bg-brand-50 text-brand-800 ring-4 ring-brand-500/10'
                    : 'border-slate-200 bg-white text-slate-500 hover:border-brand-200 hover:bg-brand-50/50'
                }`}
              >
                <ArrowDownLeft className="h-4 w-4" />
                Pemasukan
              </button>
              <button
                type="button"
                onClick={() => handleJenis('keluar')}
                aria-pressed={form.jenis === 'keluar'}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-bold transition ${
                  form.jenis === 'keluar'
                    ? 'border-gold-400 bg-gold-50 text-gold-700 ring-4 ring-gold-400/15'
                    : 'border-slate-200 bg-white text-slate-500 hover:border-gold-200 hover:bg-gold-50/50'
                }`}
              >
                <ArrowUpRight className="h-4 w-4" />
                Pengeluaran
              </button>
            </div>
          </div>

          {/* Tanggal */}
          <div>
            <label htmlFor="trx-tanggal" className={labelCls}>
              Tanggal <span className="text-rose-500">*</span>
            </label>
            <input
              id="trx-tanggal"
              type="date"
              value={form.tanggal}
              onChange={(event) => setField('tanggal', event.target.value)}
              className={inputCls(Boolean(errors.tanggal))}
              aria-invalid={Boolean(errors.tanggal)}
            />
            {errors.tanggal ? <p className={errorCls}>{errors.tanggal}</p> : null}
          </div>

          {/* Kategori */}
          <div>
            <label htmlFor="trx-kategori" className={labelCls}>
              Kategori <span className="text-rose-500">*</span>
            </label>
            <select
              id="trx-kategori"
              value={form.kategori}
              onChange={(event) => setField('kategori', event.target.value)}
              className={inputCls(Boolean(errors.kategori))}
              aria-invalid={Boolean(errors.kategori)}
            >
              {KATEGORI_TRANSAKSI.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            {errors.kategori ? <p className={errorCls}>{errors.kategori}</p> : null}
          </div>

          {/* Nominal */}
          <div>
            <label htmlFor="trx-nominal" className={labelCls}>
              Nominal <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                Rp
              </span>
              <input
                id="trx-nominal"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                value={form.nominal}
                onChange={handleNominal}
                className={`${inputCls(Boolean(errors.nominal))} pl-10 font-bold tabular-nums`}
                aria-invalid={Boolean(errors.nominal)}
                aria-describedby="trx-nominal-hint"
              />
            </div>
            {errors.nominal ? (
              <p className={errorCls}>{errors.nominal}</p>
            ) : (
              <p id="trx-nominal-hint" className={helpCls}>
                {digits ? (
                  <span className="font-bold text-brand-700">{formatRupiah(nominalValue)}</span>
                ) : (
                  'Masukkan angka tanpa titik, pemisah ribuan otomatis.'
                )}
              </p>
            )}
          </div>
        </div>

        {/* Keterangan */}
        <div>
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="trx-keterangan" className={labelCls}>
              Keterangan
            </label>
            <span className="mb-1.5 text-[11px] font-medium text-slate-400">
              {form.keterangan.length}/300
            </span>
          </div>
          <textarea
            id="trx-keterangan"
            rows={3}
            maxLength={300}
            placeholder="Contoh: Infaq Jumat jamaah mushola, pembayaran token listrik, santunan dhuafa…"
            value={form.keterangan}
            onChange={(event) => setField('keterangan', event.target.value)}
            className={`${inputCls(Boolean(errors.keterangan))} resize-y leading-relaxed`}
            aria-invalid={Boolean(errors.keterangan)}
          />
          {errors.keterangan ? <p className={errorCls}>{errors.keterangan}</p> : null}
        </div>

        {/* URL Nota */}
        <div>
          <label htmlFor="trx-nota" className={labelCls}>
            Link / URL Foto Nota{' '}
            <span className="font-medium text-slate-400">(opsional)</span>
          </label>
          <div className="relative">
            <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="trx-nota"
              type="url"
              inputMode="url"
              autoComplete="off"
              placeholder="https://… (Google Drive, Imgur, atau tautan gambar lain)"
              value={form.url_nota}
              onChange={(event) => {
                setField('url_nota', event.target.value)
                setNotaFailed(false)
              }}
              className={`${inputCls(Boolean(errors.url_nota))} pl-10`}
              aria-invalid={Boolean(errors.url_nota)}
            />
          </div>
          {errors.url_nota ? (
            <p className={errorCls}>{errors.url_nota}</p>
          ) : (
            <p className={helpCls}>
              Tautan akan ditampilkan sebagai tombol <strong>Lihat Nota</strong> di tabel kas publik.
              Tautan Google Drive otomatis dipratinjau.
            </p>
          )}

          {showPreview ? (
            <div className="mt-3 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
                {notaFailed ? (
                  <ImageIcon className="h-6 w-6 text-slate-300" />
                ) : (
                  <img
                    key={notaPreview}
                    src={notaPreview}
                    alt="Pratinjau nota"
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                    onError={() => setNotaFailed(true)}
                  />
                )}
              </div>
              <div className="min-w-0 text-xs leading-relaxed">
                <p className="font-bold text-slate-700">Pratinjau nota</p>
                <p className="mt-0.5 truncate text-slate-400">{notaUrl}</p>
                {notaFailed ? (
                  <p className="mt-0.5 font-medium text-gold-700">
                    Gambar tidak dapat dimuat, tetapi tautan tetap bisa dibuka.
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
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
          <button
            type="submit"
            disabled={submitting}
            data-autofocus
            className={btnCls('primary', 'md')}
          >
            {submitting ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : editing ? (
              <Save className="h-4 w-4" />
            ) : (
              <Wallet className="h-4 w-4" />
            )}
            {submitting ? 'Menyimpan…' : editing ? 'Simpan Perubahan' : 'Simpan Transaksi'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
