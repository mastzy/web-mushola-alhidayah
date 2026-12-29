import { useEffect, useMemo, useState } from 'react'
import { Check, Copy, MessageCircle, Printer, Send } from 'lucide-react'
import { buildWeeklyReport } from '../../lib/kas'
import { copyText, whatsappShareUrl } from '../../lib/clipboard'
import { formatRupiah } from '../../lib/format'
import { openKasReportPrint } from '../../lib/laporanPrint'
import { btnCls } from '../../lib/styles'
import { useToast } from '../ui/Toast'

function Row({ label, value, valueCls = 'text-slate-800', loading }) {
  return (
    <div className="flex items-center justify-between gap-3 text-[13px]">
      <dt className="font-medium text-slate-500">{label}</dt>
      {loading ? (
        <span className="h-4 w-24 animate-pulse rounded bg-slate-100" />
      ) : (
        <dd className={`font-bold tabular-nums ${valueCls}`}>{value}</dd>
      )}
    </div>
  )
}

/**
 * Ringkasan kas 7 hari terakhir + tombol salin teks laporan siap-tempel
 * ke WhatsApp (format *tebal* & bold khas WhatsApp).
 */
export default function WeeklyReportCard({
  transaksi = [],
  pengaturan = {},
  today,
  loading = false,
  className = '',
}) {
  const toast = useToast()
  const [copied, setCopied] = useState(false)
  const report = useMemo(
    () => buildWeeklyReport(transaksi, pengaturan, today),
    [transaksi, pengaturan, today],
  )

  useEffect(() => {
    if (!copied) return undefined
    const timer = window.setTimeout(() => setCopied(false), 2400)
    return () => window.clearTimeout(timer)
  }, [copied])

  const handleCopy = async () => {
    const ok = await copyText(report.text)
    if (ok) {
      setCopied(true)
      toast.success('Ringkasan kas mingguan tersalin! Tempel di grup WhatsApp.')
    } else {
      toast.error(
        'Gagal menyalin otomatis. Gunakan tombol "Buka di WhatsApp" untuk membagikan laporan.',
      )
    }
  }

  const handlePrint = () => {
    const opened = openKasReportPrint({ transaksi, pengaturan, today, now: new Date() })
    if (opened) {
      toast.success('Jendela cetak dibuka. Pilih "Simpan sebagai PDF" untuk menyimpan laporan.')
    } else {
      toast.error('Pop-up diblokir browser. Izinkan pop-up untuk mencetak laporan kas.')
    }
  }

  const adaTransaksi = report.masukList.length > 0 || report.keluarList.length > 0

  return (
    <div
      className={`flex flex-col rounded-3xl border border-brand-900/[0.07] bg-white p-5 shadow-card sm:p-7 ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl font-bold leading-tight text-brand-950">
            Laporan Mingguan
          </h3>
          <p className="mt-1 text-[13px] text-slate-500">
            7 hari terakhir · {report.periodeLabel}
          </p>
        </div>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gold-50 text-gold-600">
          <MessageCircle className="h-5 w-5" />
        </span>
      </div>

      <dl className="mt-5 space-y-2.5">
        <Row label="Saldo awal" value={formatRupiah(report.saldoAwal)} loading={loading} />
        <Row
          label="Pemasukan"
          value={`+ ${formatRupiah(report.masuk)}`}
          valueCls="text-brand-700"
          loading={loading}
        />
        <Row
          label="Pengeluaran"
          value={`− ${formatRupiah(report.keluar)}`}
          valueCls="text-gold-700"
          loading={loading}
        />
      </dl>

      <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-brand-900 px-4 py-3.5 text-white">
        <span className="text-xs font-bold text-brand-100">Selisih minggu ini</span>
        {loading ? (
          <span className="h-5 w-24 animate-pulse rounded bg-white/15" />
        ) : (
          <span
            className={`text-base font-extrabold tabular-nums ${
              report.selisih < 0 ? 'text-rose-300' : 'text-gold-300'
            }`}
          >
            {report.selisih < 0 ? '−' : '+'} {formatRupiah(Math.abs(report.selisih))}
          </span>
        )}
      </div>

      <p className="mt-4 text-[12.5px] leading-relaxed text-slate-500">
        {adaTransaksi
          ? 'Salin laporan siap-tempel untuk grup WhatsApp, atau cetak / simpan sebagai PDF (A4) lengkap dengan rincian dan kolom tanda tangan pengurus.'
          : 'Belum ada transaksi pada 7 hari terakhir. Ringkasan tetap dapat disalin atau dicetak sebagai laporan periode ini.'}
      </p>

      <div className="mt-auto space-y-2.5 pt-5">
        <button
          type="button"
          onClick={handleCopy}
          disabled={loading}
          className={btnCls('primary', 'md', 'w-full')}
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Ringkasan Tersalin!' : 'Salin Ringkasan ke WA'}
        </button>
        <button
          type="button"
          onClick={handlePrint}
          disabled={loading}
          className={btnCls('outline', 'md', 'w-full')}
        >
          <Printer className="h-4 w-4" />
          Cetak Laporan (PDF)
        </button>
        <a
          href={whatsappShareUrl(report.text)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Buka ringkasan di WhatsApp"
          className={btnCls('outline', 'md', 'w-full')}
        >
          <Send className="h-4 w-4" />
          Buka di WhatsApp
        </a>
      </div>
    </div>
  )
}
