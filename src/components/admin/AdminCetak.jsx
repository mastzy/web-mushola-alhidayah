import { useMemo, useRef, useState } from 'react'
import { Printer, QrCode } from 'lucide-react'
import { QRCodeCanvas } from 'qrcode.react'
import { getPublicUrl } from '../../lib/clipboard'
import { APP_NAME } from '../../config/constants'
import { btnCls } from '../../lib/styles'

const SIZE_CSS = {
  a4: '@page { size: A4; margin: 0 } .poster { width: 190mm; height: 265mm; }',
  a5: '@page { size: A5; margin: 0 } .poster { width: 148mm; height: 210mm; }',
}

/**
 * Cetak Poster QR Code: membuka tampilan siap cetak (A4/A5) berisi
 * QR Code URL web publik, nama "Mushola Al-Hidayah", dan tulisan
 * "Scan untuk Cek Jadwal & Kas Transparan".
 */
export default function AdminCetak() {
  const publicUrl = useMemo(() => getPublicUrl(), [])
  const [size, setSize] = useState('a4')
  const qrHostRef = useRef(null)

  const openPrintView = async () => {
    const canvas = qrHostRef.current?.querySelector('canvas')
    if (!canvas) return
    let dataUrl = ''
    try {
      dataUrl = canvas.toDataURL('image/png')
    } catch {
      dataUrl = ''
    }
    if (!dataUrl) return

    const win = window.open('', '_blank', 'width=640,height=840')
    if (!win) return

    const safeName = APP_NAME
    const safeUrl = publicUrl
    win.document.write(`<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<title>Poster QR ${safeName}</title>
<style>
  ${SIZE_CSS[size] || SIZE_CSS.a4}
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #ffffff; font-family: "Plus Jakarta Sans", Arial, Helvetica, sans-serif; }
  .poster { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 24px; text-align: center; background: #ffffff; }
  h1 { font-size: 28px; margin: 0; color: #0a3522; }
  .sub { font-size: 14px; margin: 0; color: #334155; }
  .qr { margin: 18px 0; padding: 14px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 18px; }
  .qr img { display: block; width: 180px; height: auto; }
  .url { margin-top: 12px; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11px; color: #0f5132; word-break: break-all; max-width: 400px; }
</style>
</head>
<body>
  <div class="poster">
    <h1>${safeName}</h1>
    <p class="sub">Scan untuk Cek Jadwal &amp; Kas Transparan</p>
    <div class="qr"><img src="${dataUrl}" alt="QR Code ${safeName}" /></div>
    <p class="url">${safeUrl}</p>
  </div>
  <script>
    window.addEventListener('load', function () {
      setTimeout(function () { window.print(); }, 500);
    });
  </script>
</body>
</html>`)
    win.document.close()
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <p className="max-w-xl text-sm leading-relaxed text-slate-600">
        Poster siap cetak berisi QR Code menuju URL halaman publik, nama Mushola Al-Hidayah,
        dan tulisan "Scan untuk Cek Jadwal &amp; Kas Transparan". Pilih ukuran A4 atau A5.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {['a4', 'a5'].map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => setSize(opt)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
              size === opt
                ? 'bg-brand-900 text-white shadow-soft'
                : 'border border-brand-200 bg-white text-slate-600 hover:bg-brand-50'
            }`}
            aria-pressed={size === opt}
          >
            <QrCode className="h-3.5 w-3.5" />
            {opt === 'a4' ? 'Ukuran A4' : 'Ukuran A5'}
          </button>
        ))}
        <button
          type="button"
          onClick={openPrintView}
          className={btnCls('primary', 'md', 'shrink-0')}
        >
          <Printer className="h-4 w-4" />
          Buka Tampilan Cetak
        </button>
      </div>

      {/* Host tersembunyi untuk mengambil data URL QR Code sebelum popup dibuka. */}
      <div ref={qrHostRef} className="hidden" aria-hidden="true">
        <QRCodeCanvas
          value={publicUrl}
          size={250}
          level="M"
          marginSize={2}
          fgColor="#0a3522"
          bgColor="#ffffff"
        />
      </div>
    </div>
  )
}
