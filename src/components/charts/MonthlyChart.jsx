import { useMemo } from 'react'
import { ChartColumn } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatRupiah, formatRupiahRingkas } from '../../lib/format'
import { buildMonthlySeries } from '../../lib/kas'

const BAR_COLORS = { masuk: '#16a34a', keluar: '#fbbf24' }

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload
  return (
    <div className="rounded-2xl border border-brand-900/10 bg-white/95 px-4 py-3 shadow-lift">
      <p className="text-xs font-extrabold text-slate-500">{row.fullLabel}</p>
      <div className="mt-2 space-y-1.5 text-[13px]">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-6">
            <span className="flex items-center gap-2 font-semibold text-slate-600">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: BAR_COLORS[entry.dataKey] || '#94a3b8' }}
              />
              {entry.name}
            </span>
            <span className="font-extrabold tabular-nums text-slate-800">
              {formatRupiah(entry.value)}
            </span>
          </div>
        ))}
        <div className="mt-1.5 flex items-center justify-between gap-6 border-t border-slate-100 pt-1.5">
          <span className="font-semibold text-slate-500">Selisih</span>
          <span
            className={`font-extrabold tabular-nums ${
              row.masuk - row.keluar < 0 ? 'text-rose-600' : 'text-brand-700'
            }`}
          >
            {row.masuk - row.keluar < 0 ? '−' : '+'} {formatRupiah(Math.abs(row.masuk - row.keluar))}
          </span>
        </div>
      </div>
    </div>
  )
}

/**
 * Grafik batang berkelompok: pemasukan (hijau) vs pengeluaran (kuning hangat)
 * untuk 6 bulan terakhir. Dipakai di halaman publik & ringkasan admin.
 */
export default function MonthlyChartCard({
  transaksi = [],
  today,
  loading = false,
  title = 'Arus Kas 6 Bulan Terakhir',
  subtitle = 'Perbandingan pemasukan dan pengeluaran kas mushola setiap bulan.',
  className = '',
}) {
  const data = useMemo(() => buildMonthlySeries(transaksi, today, 6), [transaksi, today])
  const totalMasuk = data.reduce((sum, item) => sum + item.masuk, 0)
  const totalKeluar = data.reduce((sum, item) => sum + item.keluar, 0)
  const hasData = data.some((item) => item.masuk > 0 || item.keluar > 0)

  return (
    <div
      className={`flex flex-col rounded-3xl border border-brand-900/[0.07] bg-white p-5 shadow-card sm:p-7 ${className}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="font-display text-2xl font-bold leading-tight text-brand-950">{title}</h3>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-500">{subtitle}</p>
        </div>
        {!loading && !hasData ? null : (
          <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] font-bold text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-brand-600" /> Pemasukan
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-gold-400" /> Pengeluaran
            </span>
          </div>
        )}
      </div>

      <div className="mt-6 h-[270px] w-full sm:h-[290px]">
        {loading ? (
          <div className="flex h-full items-end gap-4 px-2 sm:gap-6 sm:px-6">
            {[55, 78, 46, 86, 64, 94].map((height, index) => (
              <div key={index} className="flex flex-1 items-end gap-1.5">
                <div
                  className="w-1/2 animate-pulse rounded-t-lg bg-brand-100"
                  style={{ height: `${height * 0.72}%` }}
                />
                <div
                  className="w-1/2 animate-pulse rounded-t-lg bg-gold-100"
                  style={{ height: `${height * 0.42}%` }}
                />
              </div>
            ))}
          </div>
        ) : !hasData ? (
          <div className="flex h-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 px-5 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-300 shadow-soft">
              <ChartColumn className="h-6 w-6" />
            </span>
            <p className="mt-3.5 text-sm font-bold text-slate-600">
              Belum ada transaksi dalam 6 bulan terakhir
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-400">
              Grafik pemasukan dan pengeluaran akan muncul otomatis setelah pengurus mencatat
              transaksi kas.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barGap={5}>
              <CartesianGrid strokeDasharray="4 6" vertical={false} stroke="#e2e8f0" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                dy={8}
                tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={58}
                tickFormatter={formatRupiahRingkas}
                tick={{ fill: '#94a3b8', fontSize: 10.5 }}
              />
              <Tooltip
                content={<ChartTooltip />}
                cursor={{ fill: 'rgba(22,163,74,0.06)' }}
                wrapperStyle={{ outline: 'none' }}
              />
              <Bar
                dataKey="masuk"
                name="Pemasukan"
                fill={BAR_COLORS.masuk}
                radius={[7, 7, 0, 0]}
                maxBarSize={26}
              />
              <Bar
                dataKey="keluar"
                name="Pengeluaran"
                fill={BAR_COLORS.keluar}
                radius={[7, 7, 0, 0]}
                maxBarSize={26}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="mt-5 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-brand-50/70 px-4 py-3">
          <span className="text-xs font-bold text-brand-800">Total pemasukan 6 bulan</span>
          {loading ? (
            <span className="h-4 w-24 animate-pulse rounded bg-brand-100" />
          ) : (
            <span className="text-sm font-extrabold tabular-nums text-brand-800">
              {formatRupiah(totalMasuk)}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-gold-50 px-4 py-3">
          <span className="text-xs font-bold text-gold-700">Total pengeluaran 6 bulan</span>
          {loading ? (
            <span className="h-4 w-24 animate-pulse rounded bg-gold-100" />
          ) : (
            <span className="text-sm font-extrabold tabular-nums text-gold-700">
              {formatRupiah(totalKeluar)}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
