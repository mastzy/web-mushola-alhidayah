import { formatTanggal } from './format'
import { toMillis } from './kas'

/**
 * Urutan tampilan agenda:
 * 1. Agenda bertanggal (terdekat).
 * 2. Agenda rutin (tanpa tanggal).
 */
export function sortJadwal(items = []) {
  const group = (t) => (t.tanggal ? 0 : 1)
  return [...items].sort((a, b) => {
    const ga = group(a)
    const gb = group(b)
    if (ga !== gb) return ga - gb
    const ta = String(a.tanggal || '')
    const tb = String(b.tanggal || '')
    if (ta && tb && ta !== tb) return ta.localeCompare(tb)
    return toMillis(a.createdAt) - toMillis(b.createdAt)
  })
}

/** "Jumat, 26 Desember 2026 · 11:45 WIB" atau "Setiap Malam Jumat · 19:30 WIB" */
export function jadwalWaktuText(item) {
  const waktu = item?.waktu ? `${item.waktu} WIB` : ''
  if (item?.tanggal) {
    return [formatTanggal(item.tanggal, { weekday: true, month: 'long' }), waktu]
      .filter(Boolean)
      .join(' · ')
  }
  return [item?.hari || '', waktu].filter(Boolean).join(' · ') || 'Waktu menyusul'
}
