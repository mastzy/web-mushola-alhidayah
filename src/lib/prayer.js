import { FALLBACK_JADWAL_CILACAP } from '../config/constants'

/** Ambil 5 waktu sholat dari objek jadwal MyQuran. */
export function pickJadwal(jadwal = {}) {
  const clean = (v) => String(v || '').slice(0, 5)
  return {
    subuh: clean(jadwal.subuh),
    dzuhur: clean(jadwal.dzuhur),
    ashar: clean(jadwal.ashar),
    maghrib: clean(jadwal.maghrib),
    isya: clean(jadwal.isya),
  }
}

/** "KAB. CILACAP" → "Kab. Cilacap" */
export function rapikanLokasi(lokasi) {
  return String(lokasi || '')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim()
}

/** Jadwal cadangan offline untuk bulan 1–12 (wilayah Cilacap). */
export function getFallbackJadwal(month) {
  const m = Number(month) || 1
  return { ...(FALLBACK_JADWAL_CILACAP[m] || FALLBACK_JADWAL_CILACAP[1]) }
}

export function timeToSeconds(hhmm) {
  const [h, m] = String(hhmm || '00:00')
    .split(':')
    .map((v) => Number(v) || 0)
  return h * 3600 + m * 60
}

/**
 * Cari waktu sholat berikutnya berdasarkan jam WIB saat ini.
 * Mengembalikan { key, label, time, diffDetik, tomorrow } atau null.
 */
export function getNextPrayer(jadwal, nowParts, prayers) {
  if (!jadwal || !nowParts || !prayers?.length) return null
  const nowSec = nowParts.hour * 3600 + nowParts.minute * 60 + nowParts.second

  for (const p of prayers) {
    const time = jadwal[p.key]
    if (!time) continue
    const sec = timeToSeconds(time)
    if (sec > nowSec) {
      return { key: p.key, label: p.label, time, diffDetik: sec - nowSec, tomorrow: false }
    }
  }

  const first = prayers[0]
  const firstTime = jadwal[first.key] || '04:30'
  return {
    key: first.key,
    label: first.label,
    time: firstTime,
    diffDetik: 86400 - nowSec + timeToSeconds(firstTime),
    tomorrow: true,
  }
}

/**
 * Format durasi hitung mundur untuk badge di bawah jam: "02:14:09".
 */
export function formatHms(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const two = (n) => String(n).padStart(2, '0')
  return `${two(h)}:${two(m)}:${two(sec)}`
}
