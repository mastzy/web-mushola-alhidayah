import { DEMO_CREDENTIALS } from '../config/constants'
import { createDemoSeed } from './demoSeed'

/**
 * Penyimpanan MODE DEMO (tanpa Firebase):
 * meniru perilaku `onSnapshot` Firestore menggunakan localStorage + subscriber.
 * Data juga tersinkron antar-tab browser melalui event `storage`.
 */
const STORAGE_KEY = 'masjidku:demo:data:v1'
const AUTH_KEY = 'masjidku:demo:auth:v1'
const hasWindow = typeof window !== 'undefined'

const listeners = {
  transaksi: new Set(),
  jadwal: new Set(),
  pengaturan: new Set(),
  galeri: new Set(),
  pinjam: new Set(),
  auth: new Set(),
}

let state = loadState()

function safeParse(raw) {
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function isValidState(value) {
  return Boolean(
    value &&
      Array.isArray(value.transaksi) &&
      Array.isArray(value.jadwal) &&
      (Array.isArray(value.galeri) || Array.isArray(value.pinjam)) &&
      value.pengaturan &&
      typeof value.pengaturan === 'object',
  )
}

function persist(next) {
  if (!hasWindow) return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // localStorage penuh atau diblokir — data tetap hidup di memori.
  }
}

function loadState() {
  if (hasWindow) {
    try {
      const saved = safeParse(window.localStorage.getItem(STORAGE_KEY))
      if (isValidState(saved)) return saved
    } catch {
      // Abaikan dan buat data contoh baru.
    }
  }
  const seeded = createDemoSeed()
  persist(seeded)
  return seeded
}

function clone(value) {
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(value)
    } catch {
      /* fallback ke JSON */
    }
  }
  return JSON.parse(JSON.stringify(value))
}

function readSession() {
  if (!hasWindow) return null
  try {
    const session = safeParse(window.localStorage.getItem(AUTH_KEY))
    if (session?.email) {
      return { uid: 'demo-admin', email: session.email, displayName: 'Admin Demo' }
    }
  } catch {
    /* abaikan */
  }
  return null
}

function getValue(key) {
  if (key === 'auth') return readSession()
  return state[key]
}

/** Kirim snapshot terbaru ke semua subscriber (asinkron, meniru onSnapshot). */
function emit(key) {
  for (const callback of [...listeners[key]]) {
    queueMicrotask(() => {
      if (listeners[key].has(callback)) callback(clone(getValue(key)))
    })
  }
}

export function demoSubscribe(key, callback) {
  const set = listeners[key]
  set.add(callback)
  queueMicrotask(() => {
    if (set.has(callback)) callback(clone(getValue(key)))
  })
  return () => set.delete(callback)
}

function commit(key) {
  persist(state)
  emit(key)
}

function newId(prefix) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`
}

export function demoAdd(key, data) {
  const item = { id: newId(key), ...data }
  state = { ...state, [key]: [...state[key], item] }
  commit(key)
  return item.id
}

export function demoUpdate(key, id, data) {
  state = {
    ...state,
    [key]: state[key].map((item) => (item.id === id ? { ...item, ...data, id } : item)),
  }
  commit(key)
}

export function demoRemove(key, id) {
  state = { ...state, [key]: state[key].filter((item) => item.id !== id) }
  commit(key)
}

export function demoSetPengaturan(data) {
  state = { ...state, pengaturan: { ...data } }
  commit('pengaturan')
}

/** Kembalikan seluruh data demo ke kondisi contoh awal. */
export function demoReset() {
  state = createDemoSeed()
  persist(state)
  emit('transaksi')
  emit('jadwal')
  emit('pengaturan')
  emit('galeri')
  emit('pinjam')
}

export async function demoLogin(email, password) {
  // Jeda kecil agar indikator loading terlihat alami.
  await new Promise((resolve) => setTimeout(resolve, 350))
  const sameEmail =
    String(email || '')
      .trim()
      .toLowerCase() === DEMO_CREDENTIALS.email.toLowerCase()
  if (!sameEmail || password !== DEMO_CREDENTIALS.password) {
    throw new Error(
      'Email atau kata sandi salah. Gunakan akun demo: admin@masjidku.id / admin123',
    )
  }
  if (hasWindow) {
    try {
      window.localStorage.setItem(AUTH_KEY, JSON.stringify({ email: DEMO_CREDENTIALS.email }))
    } catch {
      /* abaikan */
    }
  }
  emit('auth')
  return { uid: 'demo-admin', email: DEMO_CREDENTIALS.email, displayName: 'Admin Demo' }
}

export async function demoLogout() {
  if (hasWindow) {
    try {
      window.localStorage.removeItem(AUTH_KEY)
    } catch {
      /* abaikan */
    }
  }
  emit('auth')
}

// Sinkronisasi real-time antar-tab browser.
if (hasWindow) {
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      const saved = safeParse(event.newValue)
      if (isValidState(saved)) {
        state = saved
        emit('transaksi')
        emit('jadwal')
        emit('pengaturan')
        emit('galeri')
        emit('pinjam')
      }
    } else if (event.key === AUTH_KEY) {
      emit('auth')
    }
  })
}
