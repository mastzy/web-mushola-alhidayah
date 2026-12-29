import { useEffect, useState } from 'react'
import { todayWibStr } from '../lib/format'

/**
 * Tanggal hari ini (WIB) yang hanya berubah re-render saat pergantian hari,
 * sehingga ringkasan "bulan ini" & jadwal mendatang tetap akurat tanpa
 * me-render ulang komponen setiap detik.
 */
export function useWibDate() {
  const [dateStr, setDateStr] = useState(() => todayWibStr())

  useEffect(() => {
    const id = window.setInterval(() => {
      setDateStr((prev) => {
        const next = todayWibStr()
        return next === prev ? prev : next
      })
    }, 30000)
    return () => window.clearInterval(id)
  }, [])

  return dateStr
}
