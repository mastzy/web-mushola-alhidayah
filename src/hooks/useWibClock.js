import { useEffect, useState } from 'react'
import { getWibParts } from '../lib/format'

/** Jam real-time yang selalu mengikuti zona waktu WIB (Asia/Jakarta). */
export function useWibClock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  return { now, ...getWibParts(now) }
}
