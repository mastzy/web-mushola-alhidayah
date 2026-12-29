import { getApp, getApps, initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

/**
 * Konfigurasi Firebase dibaca dari environment variable Vite (file `.env`).
 * Lihat `.env.example` untuk daftar variabel yang dibutuhkan.
 */
export const firebaseConfig = {
  apiKey: (import.meta.env.VITE_FIREBASE_API_KEY || '').trim(),
  authDomain: (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '').trim(),
  projectId: (import.meta.env.VITE_FIREBASE_PROJECT_ID || '').trim(),
  storageBucket: (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '').trim(),
  messagingSenderId: (import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '').trim(),
  appId: (import.meta.env.VITE_FIREBASE_APP_ID || '').trim(),
}

/**
 * Nilai placeholder dari `.env.example` (mis. "your_api_key") dianggap belum diisi,
 * sehingga aplikasi tidak crash saat dijalankan tanpa kredensial Firebase.
 */
function isFilled(value) {
  return Boolean(value) && !/^(your[_-]|ganti[_-]|xxx|placeholder|contoh)/i.test(value)
}

/**
 * `true` bila kredensial Firebase yang wajib sudah diisi → memakai Auth & Firestore asli.
 * `false` → aplikasi berjalan dalam MODE DEMO (data contoh di localStorage browser).
 */
export const isFirebaseConfigured = [
  firebaseConfig.apiKey,
  firebaseConfig.authDomain,
  firebaseConfig.projectId,
  firebaseConfig.appId,
].every(isFilled)

let app = null
let auth = null
let db = null

if (isFirebaseConfigured) {
  // getApps() mencegah inisialisasi ganda saat Hot Module Replacement (HMR).
  app = getApps().length ? getApp() : initializeApp(firebaseConfig)
  auth = getAuth(app)
  db = getFirestore(app)
}

export { app, auth, db }

export default firebaseConfig
