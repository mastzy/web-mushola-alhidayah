import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Building2,
  CalendarClock,
  CircleAlert,
  CircleCheck,
  CircleHelp,
  FlaskConical,
  ImageIcon,
  Landmark,
  ListChecks,
  Megaphone,
  LoaderCircle,
  MapPin,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  UserRound,
  UsersRound,
} from 'lucide-react'
import { isFirebaseConfigured } from '../../firebase'
import { usePengaturan } from '../../hooks/useData'
import {
  cleanPengaturan,
  resetDemoData,
  savePengaturan,
} from '../../lib/dataService'
import { formatTanggalPanjang, isValidNotaUrl, todayWibStr } from '../../lib/format'
import { useToast } from '../ui/Toast'
import { btnCls, cardCls, errorCls, helpCls, inputCls, labelCls } from '../../lib/styles'
import ConfirmDialog from '../ui/ConfirmDialog'
import { DemoNotice } from '../ui/DemoRibbon'

const KOTA_ENDPOINT = 'https://api.myquran.com/v2/sholat/kota'

function Card({ icon: Icon, title, desc, children, tone = 'brand' }) {
  return (
    <section className={cardCls}>
      <div className="flex items-start gap-3 border-b border-slate-100 px-5 py-4 sm:px-7 sm:py-5">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
            tone === 'gold' ? 'bg-gold-50 text-gold-600' : 'bg-brand-50 text-brand-700'
          }`}
        >
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-display text-[1.55rem] font-bold leading-tight text-brand-950">
            {title}
          </h2>
          {desc ? <p className="mt-0.5 text-[13px] text-slate-500">{desc}</p> : null}
        </div>
      </div>
      <div className="p-5 sm:p-7">{children}</div>
    </section>
  )
}

/**
 * Profil mushola: identitas, ID kota jadwal sholat (MyQuran), rekening & QRIS,
 * pengurus, serta informasi layanan. Perubahan langsung tampil di halaman publik.
 */
export default function AdminPengaturan() {
  const toast = useToast()
  const { pengaturan, loading } = usePengaturan()

  const saved = useMemo(() => cleanPengaturan(pengaturan), [pengaturan])
  const [form, setForm] = useState(saved)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [saving, setSaving] = useState(false)
  const [qrisFailed, setQrisFailed] = useState(false)
  const [kota, setKota] = useState({ status: 'idle', nama: '' })
  const [resetOpen, setResetOpen] = useState(false)
  const [resetting, setResetting] = useState(false)
  const hydratedRef = useRef(false)
  const requestRef = useRef(0)

  // Sinkronkan formulir saat data tersimpan berubah (mis. setelah simpan / reset demo).
  useEffect(() => {
    if (loading) return
    const first = !hydratedRef.current
    hydratedRef.current = true
    setForm(saved)
    setErrors({})
    setKota({ status: 'idle', nama: '' })
    setQrisFailed(false)
    if (first) setSubmitError('')
  }, [saved, loading])

  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(saved), [form, saved])
  const demoMode = !isFirebaseConfigured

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
    if (field === 'qris_url') setQrisFailed(false)
    if (field === 'id_kota_myquran') {
      setKota({ status: 'idle', nama: '' })
      requestRef.current += 1
    }
  }

  const validate = () => {
    const next = {}
    if (!form.nama.trim()) next.nama = 'Nama mushola wajib diisi.'
    else if (form.nama.trim().length > 80) next.nama = 'Nama mushola maksimal 80 karakter.'

    if (!form.alamat.trim()) next.alamat = 'Alamat wajib diisi.'
    else if (form.alamat.trim().length > 220) next.alamat = 'Alamat maksimal 220 karakter.'

    if (!/^\d{1,4}$/.test(form.id_kota_myquran.trim())) {
      next.id_kota_myquran = 'ID kota harus berupa angka (contoh: 1409).'
    }

    const rek = form.nomor_rekening.trim()
    if (rek && !/^[0-9\s-]{4,30}$/.test(rek)) {
      next.nomor_rekening = 'Nomor rekening hanya angka (boleh spasi/tanda hubung), 4–30 karakter.'
    }

    const qris = form.qris_url.trim()
    if (qris && !isValidNotaUrl(qris)) {
      next.qris_url = 'Gunakan tautan https://… atau path lokal seperti /qris-contoh.svg'
    } else if (qris.length > 2048) {
      next.qris_url = 'Tautan gambar QRIS terlalu panjang.'
    }

    for (const [field, label] of [
      ['nama_bank', 'Nama bank'],
      ['atas_nama', 'Atas nama'],
      ['ketua', 'Nama ketua'],
      ['sekretaris', 'Nama sekretaris'],
      ['bendahara', 'Nama bendahara'],
    ]) {
      if (form[field].trim().length > 80) next[field] = `${label} maksimal 80 karakter.`
    }

    const wa = form.nomor_wa_pengurus.trim()
    if (wa && !/^[+\d][\d\s().-]{3,25}$/.test(wa)) {
      next.nomor_wa_pengurus = 'Nomor WA hanya boleh berisi angka, +, spasi, tanda kurung, dan tanda hubung.'
    }

    if (form.info_zakat.trim().length > 500) next.info_zakat = 'Informasi maksimal 500 karakter.'
    if (form.info_santunan.trim().length > 500) {
      next.info_santunan = 'Informasi maksimal 500 karakter.'
    }

    return next
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (saving) return

    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setSubmitError('Periksa kembali isian yang ditandai merah sebelum menyimpan.')
      return
    }

    setSaving(true)
    setSubmitError('')
    try {
      await savePengaturan(form)
      toast.success('Pengaturan mushola berhasil disimpan dan langsung tampil di halaman publik.')
    } catch (err) {
      console.error('Gagal menyimpan pengaturan:', err)
      setSubmitError(
        'Gagal menyimpan pengaturan. Periksa koneksi internet dan aturan keamanan Firestore, lalu coba lagi.',
      )
    } finally {
      setSaving(false)
    }
  }

  const handleResetForm = () => {
    setForm(saved)
    setErrors({})
    setSubmitError('')
    setKota({ status: 'idle', nama: '' })
    setQrisFailed(false)
  }

  const checkKota = async () => {
    const id = form.id_kota_myquran.trim()
    if (!/^\d{1,4}$/.test(id)) {
      setKota({ status: 'error', nama: '' })
      return
    }
    const requestId = ++requestRef.current
    setKota({ status: 'loading', nama: '' })
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 9000)
    try {
      const response = await fetch(`${KOTA_ENDPOINT}/${id}`, { signal: controller.signal })
      const json = await response.json()
      if (requestId !== requestRef.current) return
      if (json?.status && json?.data?.lokasi) {
        setKota({ status: 'ok', nama: json.data.lokasi })
      } else {
        setKota({ status: 'error', nama: '' })
      }
    } catch {
      if (requestId === requestRef.current) setKota({ status: 'error', nama: '' })
    } finally {
      window.clearTimeout(timer)
    }
  }

  const handleResetDemo = async () => {
    if (resetting) return
    setResetting(true)
    try {
      resetDemoData()
      toast.success('Data contoh berhasil dikembalikan ke kondisi awal.')
      setResetOpen(false)
    } catch (err) {
      console.error('Gagal mereset data demo:', err)
      toast.error('Gagal mengembalikan data contoh.')
    } finally {
      setResetting(false)
    }
  }

  const qrisUrl = form.qris_url.trim()
  const showQrisPreview = Boolean(qrisUrl) && isValidNotaUrl(qrisUrl)
  const errorsCount = Object.keys(errors).length

  return (
    <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6" noValidate>
      <DemoNotice />

      {/* Bilah status & aksi */}
      <div className="flex flex-col gap-3 rounded-3xl border border-brand-900/[0.07] bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-start gap-2.5">
          {dirty ? (
            <>
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-100 text-gold-700">
                <CircleAlert className="h-3.5 w-3.5" />
              </span>
              <p className="text-[13px] font-semibold leading-relaxed text-gold-800">
                Ada perubahan yang belum disimpan. Klik <strong>Simpan Pengaturan</strong> agar
                tampil di halaman publik.
              </p>
            </>
          ) : (
            <>
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                <CircleCheck className="h-3.5 w-3.5" />
              </span>
              <p className="text-[13px] font-semibold leading-relaxed text-slate-600">
                {loading ? 'Memuat pengaturan…' : 'Semua perubahan sudah tersimpan.'}
              </p>
            </>
          )}
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={handleResetForm}
            disabled={!dirty || saving}
            className={btnCls('outline', 'md', 'flex-1 whitespace-nowrap sm:flex-none')}
          >
            <RefreshCw className="h-4 w-4" />
            Batalkan
          </button>
          <button
            type="submit"
            disabled={!dirty || saving || loading}
            className={btnCls('primary', 'md', 'flex-1 whitespace-nowrap sm:flex-none')}
          >
            {saving ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving ? 'Menyimpan…' : 'Simpan Pengaturan'}
          </button>
        </div>
      </div>

      {submitError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium leading-relaxed text-rose-700"
        >
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{submitError}</span>
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
        {/* Kolom kiri */}
        <div className="space-y-5">
          <Card
            icon={Building2}
            title="Identitas Mushola"
            desc="Nama dan alamat tampil di header, hero, peta, serta footer halaman publik."
          >
            <div className="space-y-4">
              <div>
                <label htmlFor="set-nama" className={labelCls}>
                  Nama Mushola <span className="text-rose-500">*</span>
                </label>
                <input
                  id="set-nama"
                  type="text"
                  maxLength={80}
                  value={form.nama}
                  onChange={(event) => setField('nama', event.target.value)}
                  className={inputCls(Boolean(errors.nama))}
                  aria-invalid={Boolean(errors.nama)}
                />
                {errors.nama ? <p className={errorCls}>{errors.nama}</p> : null}
              </div>

              <div>
                <label htmlFor="set-alamat" className={labelCls}>
                  Alamat Lengkap <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="set-alamat"
                  rows={2}
                  maxLength={220}
                  value={form.alamat}
                  onChange={(event) => setField('alamat', event.target.value)}
                  className={`${inputCls(Boolean(errors.alamat))} resize-y leading-relaxed`}
                  aria-invalid={Boolean(errors.alamat)}
                />
                {errors.alamat ? (
                  <p className={errorCls}>{errors.alamat}</p>
                ) : (
                  <p className={helpCls}>
                    Alamat ini dipakai untuk peta Google Maps dan embed lokasi di halaman publik.
                  </p>
                )}
              </div>
            </div>
          </Card>

          <Card
            icon={Landmark}
            title="Rekening Infaq & QRIS"
            desc="Tampil di bagian Rekening Infaq dan footer. Kosongkan jika belum diatur."
            tone="gold"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="set-bank" className={labelCls}>
                  Nama Bank / Lembaga
                </label>
                <input
                  id="set-bank"
                  type="text"
                  maxLength={80}
                  placeholder="Contoh: Bank Syariah Indonesia (BSI)"
                  value={form.nama_bank}
                  onChange={(event) => setField('nama_bank', event.target.value)}
                  className={inputCls(Boolean(errors.nama_bank))}
                  aria-invalid={Boolean(errors.nama_bank)}
                />
                {errors.nama_bank ? <p className={errorCls}>{errors.nama_bank}</p> : null}
              </div>

              <div>
                <label htmlFor="set-rek" className={labelCls}>
                  Nomor Rekening
                </label>
                <input
                  id="set-rek"
                  type="text"
                  inputMode="numeric"
                  maxLength={30}
                  placeholder="Contoh: 7123456789"
                  value={form.nomor_rekening}
                  onChange={(event) => setField('nomor_rekening', event.target.value)}
                  className={inputCls(Boolean(errors.nomor_rekening))}
                  aria-invalid={Boolean(errors.nomor_rekening)}
                />
                {errors.nomor_rekening ? (
                  <p className={errorCls}>{errors.nomor_rekening}</p>
                ) : (
                  <p className={helpCls}>Angka saja; pemisah ribuan ditambahkan otomatis.</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="set-atasnama" className={labelCls}>
                  Atas Nama
                </label>
                <input
                  id="set-atasnama"
                  type="text"
                  maxLength={80}
                  placeholder="Contoh: DKM Mushola Al-Hidayah"
                  value={form.atas_nama}
                  onChange={(event) => setField('atas_nama', event.target.value)}
                  className={inputCls(Boolean(errors.atas_nama))}
                  aria-invalid={Boolean(errors.atas_nama)}
                />
                {errors.atas_nama ? (
                  <p className={errorCls}>{errors.atas_nama}</p>
                ) : (
                  <p className={helpCls}>Jika kosong, halaman publik memakai nama mushola.</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="set-qris" className={labelCls}>
                  URL Gambar QRIS <span className="font-medium text-slate-400">(opsional)</span>
                </label>
                <div className="relative">
                  <ImageIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="set-qris"
                    type="url"
                    inputMode="url"
                    autoComplete="off"
                    placeholder="https://… atau /qris-contoh.svg"
                    value={form.qris_url}
                    onChange={(event) => setField('qris_url', event.target.value)}
                    className={`${inputCls(Boolean(errors.qris_url))} pl-10`}
                    aria-invalid={Boolean(errors.qris_url)}
                  />
                </div>
                {errors.qris_url ? (
                  <p className={errorCls}>{errors.qris_url}</p>
                ) : (
                  <p className={helpCls}>
                    Gunakan tautan gambar QRIS resmi (PNG/JPG/SVG) atau letakkan file di folder{' '}
                    <code className="rounded bg-slate-100 px-1 font-mono text-[11px]">public</code>,
                    lalu tulis <code className="rounded bg-slate-100 px-1 font-mono text-[11px]">/nama-file.png</code>.
                  </p>
                )}

                {showQrisPreview ? (
                  <div className="mt-3 flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5">
                      {qrisFailed ? (
                        <ImageIcon className="h-7 w-7 text-slate-300" />
                      ) : (
                        <img
                          key={qrisUrl}
                          src={qrisUrl}
                          alt="Pratinjau QRIS"
                          className="h-full w-full object-contain"
                          referrerPolicy="no-referrer"
                          onError={() => setQrisFailed(true)}
                        />
                      )}
                    </div>
                    <div className="min-w-0 text-xs leading-relaxed">
                      <p className="font-bold text-slate-700">Pratinjau QRIS</p>
                      <p className="mt-0.5 break-all text-slate-400">{qrisUrl}</p>
                      {qrisFailed ? (
                        <p className="mt-1 font-medium text-gold-700">
                          Gambar tidak dapat dimuat. Pastikan tautan dapat diakses publik.
                        </p>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </Card>

          <Card
            icon={Megaphone}
            title="Pengumuman & Kontak WA"
            desc="Tampil di papan pengumuman (running text) di bawah hero halaman publik."
          >
            <div className="space-y-4">
              <div>
                <label htmlFor="set-pengumuman" className={labelCls}>
                  Pengumuman / Running Text
                </label>
                <textarea
                  id="set-pengumuman"
                  rows={2}
                  maxLength={220}
                  value={form.pengumuman || ''}
                  onChange={(event) => setField('pengumuman', event.target.value)}
                  className={`${inputCls(Boolean(errors.pengumuman))} resize-y leading-relaxed`}
                  aria-invalid={Boolean(errors.pengumuman)}
                />
                {errors.pengumuman ? (
                  <p className={errorCls}>{errors.pengumuman}</p>
                ) : (
                  <p className={helpCls}>
                    Ditampilkan sebagai 1 baris di bawah hero. Kosongkan untuk menyembunyikan.
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="set-wa" className={labelCls}>
                  Nomor WA Pengurus
                </label>
                <input
                  id="set-wa"
                  type="tel"
                  value={form.nomor_wa_pengurus || ''}
                  onChange={(event) => setField('nomor_wa_pengurus', event.target.value)}
                  className={inputCls(Boolean(errors.nomor_wa_pengurus))}
                  aria-invalid={Boolean(errors.nomor_wa_pengurus)}
                />
                {errors.nomor_wa_pengurus ? (
                  <p className={errorCls}>{errors.nomor_wa_pengurus}</p>
                ) : (
                  <p className={helpCls}>
                    Digunakan untuk tombol "Hubungi Pengurus via WhatsApp" di bagian lokasi.
                  </p>
                )}
              </div>
            </div>
          </Card>

          <Card
            icon={ListChecks}
            title="Informasi Layanan"
            desc="Tampil di kartu layanan Zakat Fitrah dan Santunan & Sosial halaman publik."
          >
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="set-zakat" className={labelCls}>
                    Informasi Zakat Fitrah
                  </label>
                  <span className="mb-1.5 text-[11px] font-medium text-slate-400">
                    {form.info_zakat.length}/500
                  </span>
                </div>
                <textarea
                  id="set-zakat"
                  rows={3}
                  maxLength={500}
                  placeholder="Contoh: Rp 45.000 / jiwa (setara 2,5 kg beras). Pendaftaran menjelang Idulfitri."
                  value={form.info_zakat}
                  onChange={(event) => setField('info_zakat', event.target.value)}
                  className={`${inputCls(Boolean(errors.info_zakat))} resize-y leading-relaxed`}
                  aria-invalid={Boolean(errors.info_zakat)}
                />
                {errors.info_zakat ? <p className={errorCls}>{errors.info_zakat}</p> : null}
              </div>

              <div>
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="set-santunan" className={labelCls}>
                    Informasi Santunan &amp; Sosial
                  </label>
                  <span className="mb-1.5 text-[11px] font-medium text-slate-400">
                    {form.info_santunan.length}/500
                  </span>
                </div>
                <textarea
                  id="set-santunan"
                  rows={3}
                  maxLength={500}
                  placeholder="Program santunan dan kegiatan sosial mushola untuk jamaah."
                  value={form.info_santunan}
                  onChange={(event) => setField('info_santunan', event.target.value)}
                  className={`${inputCls(Boolean(errors.info_santunan))} resize-y leading-relaxed`}
                  aria-invalid={Boolean(errors.info_santunan)}
                />
                {errors.info_santunan ? <p className={errorCls}>{errors.info_santunan}</p> : null}
              </div>
            </div>
          </Card>
        </div>

        {/* Kolom kanan */}
        <div className="space-y-5">
          <Card
            icon={CalendarClock}
            title="Jadwal Sholat"
            desc="Sumber: API MyQuran (api.myquran.com)."
          >
            <div>
              <label htmlFor="set-kota" className={labelCls}>
                ID Kota MyQuran <span className="text-rose-500">*</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="set-kota"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="1409"
                  value={form.id_kota_myquran}
                  onChange={(event) =>
                    setField('id_kota_myquran', event.target.value.replace(/\D/g, '').slice(0, 4))
                  }
                  className={`${inputCls(Boolean(errors.id_kota_myquran))} font-bold tabular-nums`}
                  aria-invalid={Boolean(errors.id_kota_myquran)}
                />
                <button
                  type="button"
                  onClick={checkKota}
                  disabled={kota.status === 'loading'}
                  className={btnCls('outline', 'md', 'shrink-0')}
                >
                  {kota.status === 'loading' ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                  Cek
                </button>
              </div>
              {errors.id_kota_myquran ? (
                <p className={errorCls}>{errors.id_kota_myquran}</p>
              ) : null}

              {kota.status === 'ok' ? (
                <p className="mt-2.5 flex items-start gap-2 rounded-xl border border-brand-100 bg-brand-50 px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-brand-800">
                  <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Terdeteksi: <strong>{kota.nama}</strong>. Jadwal sholat halaman publik akan
                    memakai lokasi ini.
                  </span>
                </p>
              ) : null}
              {kota.status === 'error' ? (
                <p className="mt-2.5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-rose-700">
                  <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    ID kota tidak ditemukan atau layanan MyQuran sedang tidak dapat dihubungi.
                  </span>
                </p>
              ) : null}

              <div className="mt-4 rounded-2xl border border-gold-200 bg-gold-50/70 p-3.5 text-[12px] leading-relaxed text-brand-900">
                <p className="flex items-center gap-1.5 font-bold">
                  <CircleHelp className="h-4 w-4 text-gold-600" />
                  ID Kota MyQuran
                </p>
                <p className="mt-1.5">
                  Berdasarkan data MyQuran, <strong>1409 = KAB. CILACAP</strong> (Jawa Tengah).
                  Pastikan memakai <strong>1409</strong> untuk wilayah Cilacap. Tekan{' '}
                  <strong>Cek</strong> untuk memastikan nama lokasi sebelum menyimpan.
                </p>
                <a
                  href="https://api.myquran.com/v2/sholat/kota/semua"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex font-bold text-brand-700 underline underline-offset-2 hover:text-brand-900"
                >
                  Lihat daftar lengkap ID kota MyQuran
                </a>
              </div>
            </div>
          </Card>

          <Card
            icon={UsersRound}
            title="Pengurus Mushola"
            desc="Nama bendahara tampil pada informasi konfirmasi infaq di halaman publik."
          >
            <div className="space-y-4">
              {[
                { field: 'ketua', label: 'Ketua' },
                { field: 'sekretaris', label: 'Sekretaris' },
                { field: 'bendahara', label: 'Bendahara' },
              ].map((item) => (
                <div key={item.field}>
                  <label htmlFor={`set-${item.field}`} className={labelCls}>
                    {item.label}
                  </label>
                  <div className="relative">
                    <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id={`set-${item.field}`}
                      type="text"
                      maxLength={80}
                      placeholder="Nama pengurus"
                      value={form[item.field]}
                      onChange={(event) => setField(item.field, event.target.value)}
                      className={`${inputCls(Boolean(errors[item.field]))} pl-10`}
                      aria-invalid={Boolean(errors[item.field])}
                    />
                  </div>
                  {errors[item.field] ? <p className={errorCls}>{errors[item.field]}</p> : null}
                </div>
              ))}
              <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-500">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500" />
                Kosongkan nama yang belum diatur — halaman publik akan menampilkan “Belum diatur”.
              </p>
            </div>
          </Card>

          {demoMode ? (
            <section className="rounded-3xl border border-gold-200 bg-gold-50/70 p-5 sm:p-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-400 text-brand-950">
                  <FlaskConical className="h-4 w-4" />
                </span>
                <h3 className="font-display text-xl font-bold text-brand-950">Uji Coba Data</h3>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
                Kembalikan transaksi, jadwal, dan pengaturan ke data contoh awal. Cocok untuk
                mencoba fitur sebelum aplikasi dihubungkan ke Firebase.
              </p>
              <button
                type="button"
                onClick={() => setResetOpen(true)}
                className={btnCls('outline', 'md', 'mt-4 w-full')}
              >
                <RotateCcw className="h-4 w-4" />
                Kembalikan Data Contoh
              </button>
            </section>
          ) : null}

          <div className="rounded-3xl border border-brand-900/[0.07] bg-white p-5 text-xs leading-relaxed text-slate-500 shadow-soft sm:p-6">
            <p className="flex items-center gap-2 font-bold text-brand-900">
              <CircleHelp className="h-4 w-4 text-brand-600" />
              Tips penyimpanan
            </p>
            <p className="mt-1.5">
              Perubahan hanya berlaku setelah tombol <strong>Simpan Pengaturan</strong> ditekan.
              Tombol <strong>Batalkan</strong> mengembalikan isian ke data terakhir yang tersimpan.
            </p>
            <p className="mt-2">
              Data tersimpan di Firestore koleksi <code className="rounded bg-slate-100 px-1 font-mono text-[11px]">pengaturan</code>{' '}
              dokumen <code className="rounded bg-slate-100 px-1 font-mono text-[11px]">profil_masjid</code>.
            </p>
          </div>
        </div>
      </div>

      {/* Aksi bawah */}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          {errorsCount > 0
            ? `${errorsCount} isian perlu diperbaiki sebelum disimpan.`
            : dirty
              ? 'Jangan lupa menyimpan perubahan Anda.'
              : `Hari ini (WIB): ${formatTanggalPanjang(todayWibStr())}.`}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleResetForm}
            disabled={!dirty || saving}
            className={btnCls('outline', 'md', 'flex-1 whitespace-nowrap sm:flex-none')}
          >
            <RefreshCw className="h-4 w-4" />
            Batalkan
          </button>
          <button
            type="submit"
            disabled={!dirty || saving || loading}
            className={btnCls('primary', 'md', 'flex-1 whitespace-nowrap sm:flex-none')}
          >
            {saving ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving ? 'Menyimpan…' : 'Simpan Pengaturan'}
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => {
          if (!resetting) setResetOpen(false)
        }}
        onConfirm={handleResetDemo}
        icon={RotateCcw}
        tone="brand"
        title="Kembalikan Data Contoh?"
        description="Seluruh transaksi, jadwal, dan pengaturan yang Anda ubah pada mode demo akan diganti dengan data contoh awal. Tindakan ini tidak dapat dibatalkan."
        confirmLabel={resetting ? 'Mengembalikan…' : 'Ya, Kembalikan'}
        cancelLabel="Batal"
        loading={resetting}
      />
    </form>
  )
}
