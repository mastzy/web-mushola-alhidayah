import { useEffect, useState } from 'react'
import { isFirebaseConfigured } from '../firebase'
import { subscribeAuth } from '../lib/dataService'

/** Memantau sesi login admin (Firebase Auth atau sesi demo). */
export function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(
    () =>
      subscribeAuth((nextUser) => {
        setUser(nextUser)
        setLoading(false)
      }),
    [],
  )

  return { user, loading, isDemo: !isFirebaseConfigured }
}
