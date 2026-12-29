import { useMemo, useRef } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { Copy, Download, MapPin, MessageCircle, Navigation, Printer, QrCode } from 'lucide-react'
import { copyText, getPublicUrl } from '../../lib/clipboard'
import { slugify } from '../../lib/format'
import { btnCls } from '../../lib/styles'
import SectionHeading from '../ui/SectionHeading'
import { useToast } from '../ui/Toast'

function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char],
  )
}

/**
 * Lokasi mushola (embed Google Maps) + QR Code publik otomatis.
 * QR mengarah ke URL halaman ini dan dapat diunduh (PNG) atau dicetak pengurus.
 */
export default function LocationSection({ pengaturan }) {
  const toast = useToast()
  const qrWrapRef = useRef(null)
  const publicUrl = useMemo(() => getPublicUrl(), [])

  const nama = (pengaturan.nama || 'Mushola Al-Hidayah').trim()
  const nomorWa = String(pengaturan.nomor_wa_pengurus || '').trim()
  const alamat = (pengaturan.alamat || 'Cilacap, Jawa Tengah').trim()
  const query = encodeURIComponent(alamat)
  const embedSrc = `https://www.google.com/maps?q=${query}&z=16&hl=id&output=embed`
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${query}`

  const getCanvas = () => qrWrapRef.current?.querySelector('canvas') || null

  const handleDownload = () => {
    const canvas = getCanvas()
    if (!canvas) {
      toast.error('QR Code belum siap. Coba lagi sebentar.')
      return
    }
    try {
      const link = document.createElement('a')
      link.href = canvas.toDataURL('image/png')
      link.download = `qr-${slugify(nama) || 'mushola'}.png`
      document.body.appendChild(link)
      link.click()
      link.remove()
      toast.success('QR Code berhasil diunduh (PNG).')
    } catch {
      toast.error('Gagal mengunduh QR Code.')
    }
  }

  const handlePrint = () => {
    const canvas = getCanvas()
    if (!canvas) {
      toast.error('QR Code belum siap. Coba lagi sebentar.')
      return
    }
    let dataUrl = ''
    try {
      dataUrl = canvas.toDataURL('image/png')
    } catch {
      toast.error('Gagal menyiapkan QR Code untuk dicetak.')
      return
    }

    const win = window.open('', '_blank', 'width=680,height=860')
    if (!win) {
      toast.error('Pop-up diblokir browser. Izinkan pop-up untuk mencetak QR Code.')
      return
    }

    const safeName = escapeHtml(nama)
    const safeUrl = escapeHtml(publicUrl)
    win.document.write(`<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>QR Code ${safeName}</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 28px; background: #f8faf5; color: #0a3522; font-family: "Plus Jakarta Sans", Arial, Helvetica, sans-serif; }
  .card { width: 380px; padding: 36px 30px 28px; text-align: center; background: #ffffff; border: 1px solid #dcfce7; border-radius: 28px; box-shadow: 0 24px 60px -36px rgba(15, 81, 50, 0.45); }
  .badge { display: inline-block; padding: 6px 12px; border-radius: 999px; background: #fef3c7; color: #92400e; font-size: 10px; font-weight: 800; letter-spacing: 1.6px; text-transform: uppercase; }
  h1 { margin: 14px 0 6px; font-size: 22px; line-height: 1.2; }
  p { margin: 0; color: #64748b; font-size: 12.5px; line-height: 1.6; }
  .qr { width: 250px; margin: 20px auto 16px; padding: 12px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 22px; }
  .qr img { display: block; width: 100%; height: auto; }
  .url { margin-top: 12px; padding: 8px 10px; border-radius: 10px; background: #f8fafc; color: #0f5132; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11px; word-break: break-all; }
  @media print {
    body { background: #ffffff; padding: 0; }
    .card { border: none; box-shadow: none; }
  }
</style>
</head>
<body>
  <div class="card">
    <span class="badge">QR Code Halaman Publik</span>
    <h1>${safeName}</h1>
    <p>Pindai untuk membuka situs resmi, jadwal sholat, dan laporan kas mushola.</p>
    <div class="qr"><img src="${dataUrl}" alt="QR Code ${safeName}"></div>
    <p class="url">${safeUrl}</p>
  </div>
</body>
</html>`)
    win.document.close()
    win.focus()
    window.setTimeout(() => {
      try {
        win.print()
      } catch {
        // Pengguna tetap bisa mencetak manual dari jendela yang terbuka.
      }
    }, 450)
  }

  const handleCopyLink = async () => {
    const ok = await copyText(publicUrl)
    if (ok) toast.success('Tautan halaman publik disalin.')
    else toast.error('Gagal menyalin tautan halaman.')
  }

  return (
    <section id="lokasi" className="relative py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Lokasi & QR Publik"
          title="Temukan Kami, Bagikan Halamannya"
          description="Kunjungi mushola di alamat berikut, atau pindai QR Code untuk membuka halaman ini dari ponsel jamaah lain."
        />

        <div className="mt-10 grid gap-5 lg:grid-cols-[1.55fr_1fr]">
          {/* Peta lokasi */}
          <div className="flex flex-col overflow-hidden rounded-3xl border border-brand-900/[0.07] bg-white shadow-card">
            <div className="relative min-h-[300px] flex-1 bg-brand-50 sm:min-h-[380px]">
              <iframe
                title={`Peta lokasi ${nama}`}
                src={embedSrc}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 h-full w-full border-0"
              />
            </div>

            <div className="flex flex-col gap-4 border-t border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-brand-600">
                    Alamat Mushola
                  </p>
                  <p className="mt-0.5 max-w-md text-sm font-semibold leading-relaxed text-brand-950">
                    {alamat}
                  </p>
                </div>
              </div>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={btnCls('primary', 'md', 'shrink-0')}
              >
                <Navigation className="h-4 w-4" />
                Buka di Google Maps
              </a>
              {nomorWa ? (
                <a
                  href={`https://wa.me/${encodeURIComponent(nomorWa)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={btnCls('outline', 'md', 'shrink-0')}
                >
                  <MessageCircle className="h-4 w-4" />
                  Hubungi Pengurus via WhatsApp
                </a>
              ) : null}
            </div>
          </div>

          {/* Kartu QR Code publik */}
          <div className="relative flex flex-col overflow-hidden rounded-3xl border border-brand-900/[0.07] bg-white p-5 text-center shadow-card sm:p-7">
            <div className="pattern-dark pointer-events-none absolute inset-x-0 top-0 h-28 opacity-70" aria-hidden="true" />

            <div className="relative mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-900 text-gold-300 shadow-soft">
              <QrCode className="h-5 w-5" />
            </div>
            <h3 className="relative mt-3 font-display text-2xl font-bold text-brand-950">
              QR Code Halaman Publik
            </h3>
            <p className="relative mx-auto mt-1.5 max-w-xs text-[13px] leading-relaxed text-slate-500">
              Pindai untuk membuka situs ini. Unduh atau cetak untuk ditempel di papan pengumuman,
              kotak amal, atau dibagikan ke jamaah.
            </p>

            <div
              ref={qrWrapRef}
              className="relative mx-auto mt-5 w-fit rounded-3xl border border-brand-100 bg-white p-3.5 shadow-soft"
            >
              <QRCodeCanvas
                value={publicUrl}
                size={212}
                level="M"
                marginSize={2}
                fgColor="#0f5132"
                bgColor="#ffffff"
                className="h-auto w-[196px] sm:w-[212px]"
                aria-label={`QR Code menuju ${publicUrl}`}
              />
            </div>

            <p className="relative mt-3 break-all rounded-xl bg-slate-50 px-3 py-2 font-mono text-[11px] leading-relaxed text-slate-500">
              {publicUrl}
            </p>

            <div className="relative mt-4 grid gap-2 sm:grid-cols-2">
              <button type="button" onClick={handleDownload} className={btnCls('primary', 'md', 'w-full')}>
                <Download className="h-4 w-4" />
                Unduh PNG
              </button>
              <button type="button" onClick={handlePrint} className={btnCls('outline', 'md', 'w-full')}>
                <Printer className="h-4 w-4" />
                Cetak QR
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyLink}
              className="relative mx-auto mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 underline-offset-4 hover:underline"
            >
              <Copy className="h-3.5 w-3.5" />
              Salin tautan halaman
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
