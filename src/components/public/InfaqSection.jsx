import { useEffect, useState } from 'react'
import {
  Building2,
  Check,
  Copy,
  HandCoins,
  Landmark,
  QrCode,
  ScanLine,
} from 'lucide-react'
import { copyText } from '../../lib/clipboard'
import { formatRekening } from '../../lib/format'
import { btnCls } from '../../lib/styles'
import SectionHeading from '../ui/SectionHeading'
import { useToast } from '../ui/Toast'

const LANGKAH = [
  {
    no: '01',
    title: 'Pilih cara berinfaq',
    desc: 'Transfer ke rekening resmi, pindai QRIS, atau masukkan langsung ke kotak amal mushola.',
  },
  {
    no: '02',
    title: 'Niatkan infaq terbaik',
    desc: 'Sisihkan sebagian rezeki — berapa pun nilainya, insyaAllah menjadi keberkahan.',
  },
  {
    no: '03',
    title: 'Konfirmasi ke pengurus',
    desc: 'Kirim bukti transfer ke bendahara agar donasi tercatat rapi di laporan kas.',
  },
]

/** Rekening Infaq / QRIS + panduan singkat. Data dari dokumen `pengaturan/profil`. */
export default function InfaqSection({ pengaturan }) {
  const toast = useToast()
  const [copied, setCopied] = useState(false)
  const [qrisError, setQrisError] = useState(false)

  const nomor = (pengaturan.nomor_rekening || '').trim()
  const namaBank = (pengaturan.nama_bank || '').trim()
  const atasNama = (pengaturan.atas_nama || '').trim()
  const qrisUrl = (pengaturan.qris_url || '').trim()
  const adaRekening = Boolean(nomor)

  useEffect(() => {
    setQrisError(false)
  }, [qrisUrl])

  useEffect(() => {
    if (!copied) return undefined
    const timer = window.setTimeout(() => setCopied(false), 2400)
    return () => window.clearTimeout(timer)
  }, [copied])

  const handleCopy = async () => {
    if (!adaRekening) return
    const ok = await copyText(nomor)
    if (ok) {
      setCopied(true)
      toast.success('Nomor rekening disalin ke clipboard.')
    } else {
      toast.error('Gagal menyalin nomor rekening. Silakan salin secara manual.')
    }
  }

  return (
    <section id="infaq" className="relative overflow-hidden bg-brand-950 py-16 text-white sm:py-20 lg:py-24">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(900px 500px at 90% 0%, rgba(22,163,74,0.45) 0%, rgba(22,163,74,0) 60%), radial-gradient(700px 420px at 0% 100%, rgba(251,191,36,0.14) 0%, rgba(251,191,36,0) 60%), linear-gradient(160deg, #0a3522 0%, #0f5132 55%, #0a3522 100%)',
        }}
        aria-hidden="true"
      />
      <div className="pattern-light absolute inset-0 opacity-60" aria-hidden="true" />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          light
          kicker="Rekening Infaq"
          title="Salurkan Infaq & Sedekah Anda"
          description="Setiap titipan infaq dikelola secara amanah, dicatat rapi, dan dilaporkan terbuka kepada jamaah."
        />

        <div className="mt-10 grid gap-5 lg:grid-cols-12">
          {/* Kartu rekening bank */}
          <div className="flex flex-col rounded-[2rem] bg-white p-6 text-slate-800 shadow-lift sm:p-8 lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <Landmark className="h-6 w-6" />
              </span>
              <div className="min-w-0">
                <p className="text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-brand-600">
                  Transfer Bank
                </p>
                <h3 className="font-display text-2xl font-bold leading-tight text-brand-950">
                  {namaBank || 'Rekening Infaq'}
                </h3>
              </div>
            </div>

            {adaRekening ? (
              <>
                <div className="mt-7 rounded-2xl border border-brand-100 bg-brand-50/70 px-5 py-5">
                  <p className="text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-brand-600">
                    Nomor Rekening
                  </p>
                  <p className="mt-1.5 break-all font-sans text-[1.85rem] font-extrabold leading-tight tracking-wide text-brand-950 tabular-nums sm:text-[2.1rem]">
                    {formatRekening(nomor)}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-slate-600">
                    a.n. {atasNama || pengaturan.nama}
                  </p>
                </div>

                <button type="button" onClick={handleCopy} className={btnCls('primary', 'lg', 'mt-5 w-full')}>
                  {copied ? <Check className="h-[18px] w-[18px]" /> : <Copy className="h-[18px] w-[18px]" />}
                  {copied ? 'Nomor Rekening Tersalin!' : 'Salin Nomor Rekening'}
                </button>

                <p className="mt-4 text-xs leading-relaxed text-slate-500">
                  Setelah transfer, mohon konfirmasi ke bendahara
                  {pengaturan.bendahara ? ` (${pengaturan.bendahara})` : ''} agar infaq segera
                  dicatat dalam kas mushola.
                </p>
              </>
            ) : (
              <div className="mt-7 flex flex-1 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand-200 bg-brand-50/50 px-5 py-10 text-center">
                <Building2 className="h-8 w-8 text-brand-300" />
                <p className="mt-3 text-sm font-bold text-brand-950">
                  Rekening infaq belum diatur
                </p>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                  Pengurus dapat menambahkan nama bank, nomor rekening, dan atas nama melalui menu
                  Pengaturan di Panel Admin.
                </p>
              </div>
            )}
          </div>

          {/* Kartu QRIS */}
          <div className="flex flex-col rounded-[2rem] bg-white p-6 text-slate-800 shadow-lift sm:p-7 lg:col-span-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-50 text-gold-600">
                <ScanLine className="h-5 w-5" />
              </span>
              <h3 className="font-display text-[1.6rem] font-bold leading-none text-brand-950">QRIS</h3>
            </div>

            <div className="mt-5 flex flex-1 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-3">
              {qrisUrl && !qrisError ? (
                <img
                  key={qrisUrl}
                  src={qrisUrl}
                  alt={`Kode QRIS ${pengaturan.nama}`}
                  className="max-h-[280px] w-full rounded-xl object-contain"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setQrisError(true)}
                />
              ) : (
                <div className="flex aspect-square w-full max-w-[210px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 bg-white px-4 text-center">
                  <QrCode className="h-10 w-10 text-slate-300" />
                  <p className="text-xs font-bold text-slate-500">Gambar QRIS belum tersedia</p>
                  <p className="text-[11px] leading-relaxed text-slate-400">
                    Gunakan transfer rekening atau pindai QRIS di papan pengumuman mushola.
                  </p>
                </div>
              )}
            </div>

            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              Pindai dengan aplikasi bank atau e-wallet yang mendukung QRIS, lalu periksa nama
              penerima sebelum membayar.
            </p>
          </div>

          {/* Kartu panduan */}
          <div className="flex flex-col rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 backdrop-blur-sm sm:p-7 lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-400 text-brand-950">
                <HandCoins className="h-5 w-5" />
              </span>
              <h3 className="font-display text-[1.6rem] font-bold leading-none text-white">
                Cara Berinfaq
              </h3>
            </div>

            <ol className="mt-6 space-y-4">
              {LANGKAH.map((item) => (
                <li key={item.no} className="flex gap-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10 font-sans text-xs font-extrabold text-gold-300">
                    {item.no}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-brand-100/75">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-auto pt-6">
              <blockquote className="rounded-2xl border border-gold-300/20 bg-brand-950/40 p-4 text-[13px] italic leading-relaxed text-gold-100/90">
                “Perumpamaan orang yang menginfakkan hartanya di jalan Allah seperti sebutir biji
                yang menumbuhkan tujuh tangkai, pada setiap tangkai ada seratus biji.”
                <footer className="mt-2 text-[11px] font-bold not-italic tracking-wide text-gold-300">
                  QS. Al-Baqarah: 261
                </footer>
              </blockquote>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
