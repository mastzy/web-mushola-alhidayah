import { useEffect, useState } from 'react'
import { ExternalLink, FileText, ReceiptText } from 'lucide-react'
import {
  formatRupiah,
  formatTanggalPanjang,
  getNotaPreviewUrl,
  isValidNotaUrl,
} from '../../lib/format'
import { nominalOf } from '../../lib/kas'
import { btnCls } from '../../lib/styles'
import { JenisBadge, KategoriBadge } from '../ui/Badges'
import Modal from '../ui/Modal'

/** Modal pratinjau nota transaksi (gambar) dengan fallback tautan eksternal. */
export default function NotaModal({ transaksi, onClose }) {
  const [failed, setFailed] = useState(false)
  const url = (transaksi?.url_nota || '').trim()
  const safe = Boolean(url) && isValidNotaUrl(url)
  const previewUrl = getNotaPreviewUrl(url)

  useEffect(() => {
    setFailed(false)
  }, [transaksi?.id, url])

  const open = Boolean(transaksi)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Nota Transaksi"
      description={open ? formatTanggalPanjang(transaksi.tanggal) : undefined}
      size="lg"
    >
      {open ? (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <JenisBadge jenis={transaksi.jenis} />
            <KategoriBadge kategori={transaksi.kategori} />
            <span
              className={`ml-auto text-lg font-extrabold tabular-nums ${
                transaksi.jenis === 'masuk' ? 'text-brand-700' : 'text-slate-800'
              }`}
            >
              {transaksi.jenis === 'masuk' ? '+' : '−'} {formatRupiah(nominalOf(transaksi))}
            </span>
          </div>

          {transaksi.keterangan ? (
            <p className="mt-3 rounded-2xl bg-slate-50 px-4 py-3 text-[13px] leading-relaxed text-slate-600">
              <ReceiptText className="mr-1.5 inline h-4 w-4 text-slate-400" />
              {transaksi.keterangan}
            </p>
          ) : null}

          <div className="mt-4 flex min-h-[220px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-3">
            {!safe || failed ? (
              <div className="flex flex-col items-center px-4 py-8 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-soft">
                  <FileText className="h-6 w-6" />
                </span>
                <p className="mt-3 text-sm font-bold text-slate-700">
                  Pratinjau gambar tidak tersedia
                </p>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                  Tautan nota tetap dapat dibuka langsung di tab baru.
                </p>
              </div>
            ) : (
              <img
                key={previewUrl}
                src={previewUrl}
                alt={`Nota transaksi ${transaksi.kategori || ''} sebesar ${formatRupiah(nominalOf(transaksi))}`}
                className="max-h-[58vh] w-auto max-w-full rounded-xl object-contain"
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setFailed(true)}
              />
            )}
          </div>

          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className={btnCls('outline', 'md')}>
              Tutup
            </button>
            {safe ? (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className={btnCls('primary', 'md')}
              >
                <ExternalLink className="h-4 w-4" />
                Buka Nota di Tab Baru
              </a>
            ) : null}
          </div>
        </>
      ) : null}
    </Modal>
  )
}
