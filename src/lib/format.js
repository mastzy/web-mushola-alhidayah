import { TZ } from '../config/constants'

export function pad2(n) {
  return String(n).padStart(2, '0')
}

/** Tanggal & jam saat ini menurut zona waktu WIB (Asia/Jakarta), bukan zona perangkat. */
export function getWibParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)

  const map = {}
  for (const part of parts) {
    if (part.type !== 'literal') map[part.type] = part.value
  }

  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour) % 24,
    minute: Number(map.minute),
    second: Number(map.second),
    dateStr: `${map.year}-${map.month}-${map.day}`,
  }
}

/** Tanggal hari ini (WIB) dalam format YYYY-MM-DD. */
export function todayWibStr(date = new Date()) {
  return getWibParts(date).dateStr
}

/** Ubah 'YYYY-MM-DD' menjadi { year, month, day } tanpa terpengaruh zona waktu. */
export function parseDateStr(dateStr) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dateStr || ''))
  if (!match) return null
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) }
}

/** Geser tanggal 'YYYY-MM-DD' sebanyak `days` hari (boleh negatif). */
export function addDaysStr(dateStr, days) {
  const p = parseDateStr(dateStr)
  if (!p) return dateStr
  // Pukul 06.00 UTC = 13.00 WIB, aman dari pergeseran tanggal.
  const d = new Date(Date.UTC(p.year, p.month - 1, p.day + days, 6))
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`
}

/** Hari dalam seminggu untuk 'YYYY-MM-DD' (0 = Ahad, 5 = Jumat). */
export function weekdayOfStr(dateStr) {
  const p = parseDateStr(dateStr)
  if (!p) return 0
  return new Date(Date.UTC(p.year, p.month - 1, p.day, 6)).getUTCDay()
}

function dateFromStr(dateStr) {
  const p = parseDateStr(dateStr)
  if (!p) return null
  return new Date(Date.UTC(p.year, p.month - 1, p.day, 6))
}

/**
 * Format tanggal Indonesia dari 'YYYY-MM-DD'.
 * Contoh: formatTanggal('2026-12-26') → "26 Des 2026"
 */
export function formatTanggal(
  dateStr,
  { weekday = false, month = 'short', year = 'numeric' } = {},
) {
  const d = dateFromStr(dateStr)
  if (!d) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'UTC',
    weekday: weekday ? 'long' : undefined,
    day: 'numeric',
    month,
    year,
  }).format(d)
}

/** "Sabtu, 26 Desember 2026" */
export function formatTanggalPanjang(dateStr) {
  return formatTanggal(dateStr, { weekday: true, month: 'long' })
}

/** "26 Desember 2026" */
export function formatTanggalBulanPanjang(dateStr) {
  return formatTanggal(dateStr, { weekday: false, month: 'long' })
}

/** "Sabtu, 26 Desember 2026" dari objek Date (dikonversi ke WIB). */
export function formatTanggalObj(date = new Date()) {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: TZ,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

/** Tanggal Hijriah hari ini, mis. "17 Rajab 1448 H". */
export function formatHijri(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura', {
      timeZone: TZ,
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date)
  } catch {
    return ''
  }
}

/** "Desember 2026" dari tahun & bulan (1–12). */
export function formatBulanTahun(year, month) {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'UTC',
    month: 'long',
    year: 'numeric',
  }).format(new Date(Date.UTC(year, month - 1, 1, 6)))
}

/** Nama bulan singkat, mis. "Des". */
export function formatBulanSingkat(year, month) {
  return new Intl.DateTimeFormat('id-ID', { timeZone: 'UTC', month: 'short' })
    .format(new Date(Date.UTC(year, month - 1, 1, 6)))
    .replace('.', '')
}

/** Jam saat ini dalam WIB, mis. "14.32 WIB". */
export function formatJamWib(date = new Date()) {
  const time = new Intl.DateTimeFormat('id-ID', {
    timeZone: TZ,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
    .format(date)
    .replace(':', '.')
  return `${time} WIB`
}

/** "Rp 1.250.000" (nilai negatif menjadi "−Rp 5.000"). */
export function formatRupiah(value) {
  const n = Math.round(Number(value) || 0)
  const sign = n < 0 ? '−' : ''
  return `${sign}Rp ${new Intl.NumberFormat('id-ID').format(Math.abs(n))}`
}

/** Format ringkas untuk sumbu grafik: "Rp 1,2 jt", "Rp 500 rb". */
export function formatRupiahRingkas(value) {
  const n = Math.round(Number(value) || 0)
  const abs = Math.abs(n)
  const fmt = (v) =>
    new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(v)
  if (abs >= 1_000_000_000) return `Rp ${fmt(n / 1_000_000_000)} M`
  if (abs >= 1_000_000) return `Rp ${fmt(n / 1_000_000)} jt`
  if (abs >= 1_000) return `Rp ${fmt(n / 1_000)} rb`
  return `Rp ${n}`
}

/** Format angkaribuan untuk input nominal: "525000" → "525.000". */
export function formatRibuan(digits) {
  const clean = String(digits ?? '').replace(/\D/g, '')
  if (!clean) return ''
  return new Intl.NumberFormat('id-ID').format(Number(clean))
}

/** Nama hari dari 'YYYY-MM-DD', mis. "Sabtu". */
export function formatHari(dateStr) {
  const d = dateFromStr(dateStr)
  if (!d) return '-'
  return new Intl.DateTimeFormat('id-ID', { timeZone: 'UTC', weekday: 'long' }).format(d)
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function truncate(text, max = 80) {
  const str = String(text || '').trim()
  if (str.length <= max) return str
  return `${str.slice(0, Math.max(0, max - 1)).trimEnd()}…`
}

/** URL pratinjau nota: tautan Google Drive diubah agar bisa tampil sebagai gambar. */
export function getNotaPreviewUrl(url) {
  const raw = String(url || '').trim()
  if (!raw) return ''
  const driveFile = /drive\.google\.com\/file\/d\/([^/?#]+)/.exec(raw)
  if (driveFile) return `https://drive.google.com/thumbnail?id=${driveFile[1]}&sz=w1200`
  const driveOpen = /drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([^&#]+)/.exec(raw)
  if (driveOpen) return `https://drive.google.com/thumbnail?id=${driveOpen[1]}&sz=w1200`
  return raw
}

/** Validasi URL nota: http(s), data:image, atau path lokal '/...' */
export function isValidNotaUrl(url) {
  const raw = String(url || '').trim()
  if (!raw) return true
  return /^(https?:\/\/\S+|data:image\/\S+|\/\S*)$/i.test(raw)
}

/** Tautan aman untuk atribut href (hanya http, https, mailto, tel, atau path '/'). */
export function safeHref(url) {
  const raw = String(url || '').trim()
  if (/^(https?:\/\/|mailto:|tel:|\/)/i.test(raw)) return raw
  return ''
}

export function formatRekening(nomor) {
  const raw = String(nomor || '').trim()
  if (!raw) return ''
  if (!/^\d+$/.test(raw)) return raw
  return raw.replace(/(\d{4})(?=\d)/g, '$1 ')
}
