import {
  addDaysStr,
  formatBulanSingkat,
  formatJamWib,
  formatRupiah,
  formatTanggal,
  pad2,
  parseDateStr,
  truncate,
} from './format'

/** Ubah createdAt (Firestore Timestamp | ISO string | number) menjadi milidetik. */
export function toMillis(value) {
  if (!value) return 0
  if (typeof value === 'number') return value
  if (typeof value === 'string') return Date.parse(value) || 0
  if (typeof value?.toMillis === 'function') return value.toMillis()
  if (typeof value?.seconds === 'number') return value.seconds * 1000
  return 0
}

/** Urutkan transaksi: tanggal terbaru dulu, lalu createdAt terbaru. */
export function sortTransaksiDesc(items = []) {
  return [...items].sort((a, b) => {
    const byDate = String(b.tanggal || '').localeCompare(String(a.tanggal || ''))
    if (byDate !== 0) return byDate
    return toMillis(b.createdAt) - toMillis(a.createdAt)
  })
}

/** Urutkan transaksi: tanggal terlama dulu (untuk perhitungan saldo berjalan). */
export function sortTransaksiAsc(items = []) {
  return [...items].sort((a, b) => {
    const byDate = String(a.tanggal || '').localeCompare(String(b.tanggal || ''))
    if (byDate !== 0) return byDate
    return toMillis(a.createdAt) - toMillis(b.createdAt)
  })
}

export function nominalOf(transaksi) {
  const n = Number(transaksi?.nominal)
  return Number.isFinite(n) && n > 0 ? n : 0
}

/**
 * Ringkasan kas:
 * - saldo: seluruh pemasukan dikurangi seluruh pengeluaran
 * - masukBulanIni / keluarBulanIni: hanya transaksi pada bulan berjalan (WIB)
 */
export function computeKasSummary(items = [], todayStr) {
  const monthKey = String(todayStr || '').slice(0, 7)
  let saldo = 0
  let masukBulanIni = 0
  let keluarBulanIni = 0
  let countMasukBulanIni = 0
  let countKeluarBulanIni = 0
  let totalTransaksi = items.length

  for (const t of items) {
    const n = nominalOf(t)
    const masuk = t.jenis === 'masuk'
    saldo += masuk ? n : -n
    if (String(t.tanggal || '').startsWith(monthKey)) {
      if (masuk) {
        masukBulanIni += n
        countMasukBulanIni += 1
      } else {
        keluarBulanIni += n
        countKeluarBulanIni += 1
      }
    }
  }

  return {
    saldo,
    masukBulanIni,
    keluarBulanIni,
    countMasukBulanIni,
    countKeluarBulanIni,
    totalTransaksi,
    selisihBulanIni: masukBulanIni - keluarBulanIni,
  }
}

/**
 * Data grafik bulanan (default 6 bulan terakhir, urut dari terlama ke terbaru).
 * Setiap bulan berisi total pemasukan & pengeluaran.
 */
export function buildMonthlySeries(items = [], todayStr, months = 6) {
  const p = parseDateStr(todayStr) || { year: 2026, month: 1, day: 1 }
  const series = []
  const index = new Map()

  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(p.year, p.month - 1 - i, 1, 6))
    const year = d.getUTCFullYear()
    const month = d.getUTCMonth() + 1
    const key = `${year}-${pad2(month)}`
    const fullLabel = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'UTC',
      month: 'long',
      year: 'numeric',
    }).format(d)
    const entry = {
      key,
      label: formatBulanSingkat(year, month),
      fullLabel,
      masuk: 0,
      keluar: 0,
    }
    index.set(key, entry)
    series.push(entry)
  }

  for (const t of items) {
    const entry = index.get(String(t.tanggal || '').slice(0, 7))
    if (!entry) continue
    if (t.jenis === 'masuk') entry.masuk += nominalOf(t)
    else entry.keluar += nominalOf(t)
  }

  return series
}

/**
 * Laporan kas 7 hari terakhir (termasuk hari ini) siap tempel ke WhatsApp.
 * Saldo awal = saldo sebelum periode; saldo akhir = saldo pada akhir periode.
 */
export function buildWeeklyReport(items = [], pengaturan = {}, todayStr, now = new Date()) {
  const end = todayStr
  const start = addDaysStr(todayStr, -6)
  const nama = (pengaturan.nama || 'Mushola Al-Hidayah').trim()

  let saldoAwal = 0
  let masuk = 0
  let keluar = 0
  const masukList = []
  const keluarList = []

  for (const t of sortTransaksiAsc(items)) {
    const n = nominalOf(t)
    const isMasuk = t.jenis === 'masuk'
    const tanggal = String(t.tanggal || '')
    if (tanggal < start) {
      saldoAwal += isMasuk ? n : -n
    } else if (tanggal <= end) {
      if (isMasuk) {
        masuk += n
        masukList.push(t)
      } else {
        keluar += n
        keluarList.push(t)
      }
    }
  }

  const saldoAkhir = saldoAwal + masuk - keluar
  const periodeLabel = `${formatTanggal(start)} – ${formatTanggal(end)}`

  const lines = []
  lines.push(`*LAPORAN KAS ${nama.toUpperCase()}*`)
  lines.push(`Periode: ${periodeLabel} (7 hari terakhir)`)
  lines.push('')
  lines.push(`Saldo awal: ${formatRupiah(saldoAwal)}`)
  lines.push(`Pemasukan: ${formatRupiah(masuk)} (${masukList.length} transaksi)`)
  lines.push(`Pengeluaran: ${formatRupiah(keluar)} (${keluarList.length} transaksi)`)
  lines.push(`*Saldo akhir: ${formatRupiah(saldoAkhir)}*`)

  const formatRincian = (t) => {
    const ket = t.keterangan ? ` — ${truncate(t.keterangan, 70)}` : ''
    return `• ${formatTanggal(t.tanggal)} · ${t.kategori || 'Lainnya'} · ${formatRupiah(nominalOf(t))}${ket}`
  }

  if (masukList.length) {
    lines.push('', '*Rincian Pemasukan*')
    for (const t of masukList) lines.push(formatRincian(t))
  }
  if (keluarList.length) {
    lines.push('', '*Rincian Pengeluaran*')
    for (const t of keluarList) lines.push(formatRincian(t))
  }
  if (!masukList.length && !keluarList.length) {
    lines.push('', '_Belum ada transaksi pada periode ini._')
  }

  lines.push(
    '',
    `_Diperbarui ${formatTanggal(end, { month: 'long' })} pukul ${formatJamWib(now)} · ${nama}_`,
  )

  return {
    text: lines.join('\n'),
    start,
    end,
    periodeLabel,
    saldoAwal,
    masuk,
    keluar,
    selisih: masuk - keluar,
    saldoAkhir,
    masukList,
    keluarList,
    nama,
  }
}
