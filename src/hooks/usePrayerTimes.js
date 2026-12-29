import { useEffect, useState } from 'react'
import { DEFAULT_ID_KOTA } from '../config/constants'
import { pad2, parseDateStr, todayWibStr } from '../lib/format'
import { getFallbackJadwal, pickJadwal, rapikanLokasi } from '../lib/prayer'

function cacheKeyFor(kota, dateStr) {
  return `masjidku:jadwal:${kota}:${dateStr}`
}

function isValidJadwal(jadwal) {
  return Boolean(
    jadwal &&
      jadwal.subuh &&
      jadwal.dzuhur &&
      jadwal.ashar &&
      jadwal.maghrib &&
      jadwal.isya,
  )
}

function readCache(key) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && isValidJadwal(parsed.jadwal)) return parsed
  } catch {
    // Cache rusak / localStorage diblokir — abaikan.
  }
  return null
}

function writeCache(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Penyimpanan penuh / diblokir — tidak masalah, data tetap tampil.
  }
}

/**
 * Mengambil jadwal sholat hari ini (WIB) dari API MyQuran:
 * https://api.myquran.com/v2/sholat/jadwal/{idKota}/{tahun}/{bulan}/{hari}
 *
 * Alur ketahanan:
 * 1. Cache localStorage hari ini (jika ada) langsung ditampilkan.
 * 2. Fetch API (timeout 9 detik) → simpan ke cache.
 * 3. Jika gagal & ada cache → pakai cache.
 * 4. Jika gagal & tidak ada cache → jadwal cadangan offline (Cilacap) + status "fallback".
 *
 * `status`: 'loading' | 'ready'
 * `source`: 'api' | 'cache' | 'fallback'
 */
export function usePrayerTimes(idKota) {
  const kota = String(idKota || '').replace(/\D/g, '') || DEFAULT_ID_KOTA
  const today = todayWibStr()
  const [retryToken, setRetryToken] = useState(0)
  const [state, setState] = useState({
    status: 'loading',
    jadwal: null,
    lokasi: '',
    source: 'api',
    date: today,
  })

  // Coba lagi otomatis saat koneksi internet kembali tersedia.
  useEffect(() => {
    const onOnline = () => setRetryToken((n) => n + 1)
    window.addEventListener('online', onOnline)
    return () => window.removeEventListener('online', onOnline)
  }, [])

  useEffect(() => {
    const p = parseDateStr(today)
    if (!p) return undefined

    let cancelled = false
    const controller = new AbortController()
    const cacheKey = cacheKeyFor(kota, today)
    const cached = readCache(cacheKey)

    if (cached) {
      setState({
        status: 'ready',
        jadwal: cached.jadwal,
        lokasi: cached.lokasi || '',
        source: 'cache',
        date: today,
      })
    } else {
      setState({ status: 'loading', jadwal: null, lokasi: '', source: 'api', date: today })
    }

    const timer = window.setTimeout(() => controller.abort(), 9000)
    const url = `https://api.myquran.com/v2/sholat/jadwal/${encodeURIComponent(kota)}/${p.year}/${pad2(p.month)}/${pad2(p.day)}`

    fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then((json) => {
        const jadwal = pickJadwal(json?.data?.jadwal)
        if (!json?.status || !isValidJadwal(jadwal)) {
          throw new Error('Format respons API MyQuran tidak dikenali')
        }
        const lokasi = rapikanLokasi(json.data.lokasi || '')
        writeCache(cacheKey, { jadwal, lokasi })
        if (!cancelled) {
          setState({ status: 'ready', jadwal, lokasi, source: 'api', date: today })
        }
      })
      .catch(() => {
        if (cancelled) return
        if (cached) {
          setState({
            status: 'ready',
            jadwal: cached.jadwal,
            lokasi: cached.lokasi || '',
            source: 'cache',
            date: today,
          })
          return
        }
        setState({
          status: 'ready',
          jadwal: getFallbackJadwal(p.month),
          lokasi: 'Kab. Cilacap',
          source: 'fallback',
          date: today,
        })
      })
      .finally(() => window.clearTimeout(timer))

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [kota, today, retryToken])

  return state
}
