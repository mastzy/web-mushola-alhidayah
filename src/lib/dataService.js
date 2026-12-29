import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore'
import { DEFAULT_PENGATURAN, DEFAULT_ID_KOTA } from '../config/constants'
import { auth, db, isFirebaseConfigured } from '../firebase'
import * as demo from './demoStore'

/** Nama koleksi & dokumen Firestore. */
export const COL_TRANSAKSI = 'transaksi_kas'
export const COL_JADWAL = 'jadwal_kegiatan'
export const COL_PENGATURAN = 'pengaturan'
export const DOC_PENGATURAN = 'profil_masjid'
export const COL_GALERI = 'galeri'
export const COL_PINJAMAN = 'peminjaman_inventaris'

/**
 * Lapisan data tunggal untuk aplikasi:
 * - Jika Firebase terkonfigurasi → Auth + Firestore asli (onSnapshot real-time).
 * - Jika belum → mode demo lokal dengan perilaku real-time yang sama.
 */

// ---------------------------------------------------------------------------
// Normalisasi payload (memastikan tipe data & field yang disimpan konsisten)
// ---------------------------------------------------------------------------

function cleanTransaksi(data = {}) {
  return {
    tanggal: String(data.tanggal || '').trim(),
    jenis: data.jenis === 'keluar' ? 'keluar' : 'masuk',
    kategori: String(data.kategori || 'Lainnya').trim(),
    nominal: Math.max(0, Math.round(Number(data.nominal) || 0)),
    keterangan: String(data.keterangan || '').trim(),
    url_nota: String(data.url_nota || '').trim(),
  }
}

function cleanJadwal(data = {}) {
  return {
    tipe: 'agenda',
    judul: String(data.judul || '').trim(),
    nama: String(data.nama || '').trim(),
    tanggal: String(data.tanggal || '').trim(),
    hari: String(data.hari || '').trim(),
    waktu: String(data.waktu || '').trim(),
    lokasi: String(data.lokasi || '').trim(),
    keterangan: String(data.keterangan || '').trim(),
  }
}

const PENGATURAN_FIELDS = [
  'nama',
  'alamat',
  'id_kota_myquran',
  'nama_bank',
  'nomor_rekening',
  'atas_nama',
  'qris_url',
  'ketua',
  'sekretaris',
  'bendahara',
  'info_zakat',
  'info_santunan',
  'pengumuman',
  'nomor_wa_pengurus',
]

export function cleanPengaturan(data = {}) {
  const out = {}
  for (const key of PENGATURAN_FIELDS) out[key] = String(data[key] ?? '').trim()
  out.id_kota_myquran = out.id_kota_myquran.replace(/\D/g, '') || DEFAULT_ID_KOTA
  out.nama = out.nama || DEFAULT_PENGATURAN.nama
  return out
}

// ---------------------------------------------------------------------------
// Helper Firestore
// ---------------------------------------------------------------------------

function fbSubscribeCollection(collectionName, onData, onError) {
  return onSnapshot(
    collection(db, collectionName),
    (snapshot) => {
      onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
    },
    (error) => {
      if (onError) onError(error)
      else console.error(`[Firestore] Gagal membaca koleksi ${collectionName}:`, error)
    },
  )
}

function fbSubscribePengaturan(onData, onError) {
  return onSnapshot(
    doc(db, COL_PENGATURAN, DOC_PENGATURAN),
    (snapshot) => {
      onData(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null)
    },
    (error) => {
      if (onError) onError(error)
      else console.error('[Firestore] Gagal membaca pengaturan:', error)
    },
  )
}

// ---------------------------------------------------------------------------
// TRANSAKSI KAS
// ---------------------------------------------------------------------------

export function subscribeTransaksi(onData, onError) {
  if (isFirebaseConfigured) return fbSubscribeCollection(COL_TRANSAKSI, onData, onError)
  return demo.demoSubscribe('transaksi', onData)
}

export async function createTransaksi(data) {
  const payload = cleanTransaksi(data)
  if (isFirebaseConfigured) {
    await addDoc(collection(db, COL_TRANSAKSI), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    return
  }
  const now = new Date().toISOString()
  demo.demoAdd('transaksi', { ...payload, createdAt: now, updatedAt: now })
}

export async function updateTransaksi(id, data) {
  const payload = cleanTransaksi(data)
  if (isFirebaseConfigured) {
    await updateDoc(doc(db, COL_TRANSAKSI, id), {
      ...payload,
      updatedAt: serverTimestamp(),
    })
    return
  }
  demo.demoUpdate('transaksi', id, { ...payload, updatedAt: new Date().toISOString() })
}

export async function deleteTransaksi(id) {
  if (isFirebaseConfigured) {
    await deleteDoc(doc(db, COL_TRANSAKSI, id))
    return
  }
  demo.demoRemove('transaksi', id)
}

// ---------------------------------------------------------------------------
// AGENDA & KEGIATAN
// ---------------------------------------------------------------------------

export function subscribeJadwal(onData, onError) {
  if (isFirebaseConfigured) return fbSubscribeCollection(COL_JADWAL, onData, onError)
  return demo.demoSubscribe('jadwal', onData)
}

export async function createJadwal(data) {
  const payload = cleanJadwal(data)
  if (isFirebaseConfigured) {
    await addDoc(collection(db, COL_JADWAL), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    return
  }
  const now = new Date().toISOString()
  demo.demoAdd('jadwal', { ...payload, createdAt: now, updatedAt: now })
}

export async function updateJadwal(id, data) {
  const payload = cleanJadwal(data)
  if (isFirebaseConfigured) {
    await updateDoc(doc(db, COL_JADWAL, id), {
      ...payload,
      updatedAt: serverTimestamp(),
    })
    return
  }
  demo.demoUpdate('jadwal', id, { ...payload, updatedAt: new Date().toISOString() })
}

export async function deleteJadwal(id) {
  if (isFirebaseConfigured) {
    await deleteDoc(doc(db, COL_JADWAL, id))
    return
  }
  demo.demoRemove('jadwal', id)
}

/**
 * Normalisasi data galeri foto kegiatan (src = path di /public, judul).
 */
function cleanGaleri(data = {}) {
  return {
    src: String(data.src || '').trim(),
    judul: String(data.judul || '').trim(),
  }
}

/**
 * Normalisasi data peminjaman inventaris.
 * status_kembali: 'belum' (belum kembali) atau 'kembali'.
 */
function cleanPinjam(data = {}) {
  return {
    nama_peminjam: String(data.nama_peminjam || '').trim(),
    barang: String(data.barang || '').trim(),
    tanggal_pinjam: String(data.tanggal_pinjam || '').trim(),
    status_kembali: data.status_kembali === 'kembali' ? 'kembali' : 'belum',
  }
}

// ---------------------------------------------------------------------------
// GALERI FOTO KEGIATAN
// ---------------------------------------------------------------------------

export function subscribeGaleri(onData, onError) {
  if (isFirebaseConfigured) return fbSubscribeCollection(COL_GALERI, onData, onError)
  return demo.demoSubscribe('galeri', onData)
}

export async function createGaleri(data) {
  const payload = cleanGaleri(data)
  if (isFirebaseConfigured) {
    await addDoc(collection(db, COL_GALERI), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    return
  }
  const now = new Date().toISOString()
  demo.demoAdd('galeri', { ...payload, createdAt: now, updatedAt: now })
}

export async function updateGaleri(id, data) {
  const payload = cleanGaleri(data)
  if (isFirebaseConfigured) {
    await updateDoc(doc(db, COL_GALERI, id), { ...payload, updatedAt: serverTimestamp() })
    return
  }
  demo.demoUpdate('galeri', id, { ...payload, updatedAt: new Date().toISOString() })
}

export async function deleteGaleri(id) {
  if (isFirebaseConfigured) {
    await deleteDoc(doc(db, COL_GALERI, id))
    return
  }
  demo.demoRemove('galeri', id)
}

// ---------------------------------------------------------------------------
// PEMINJAMAN INVENTARIS
// ---------------------------------------------------------------------------

export function subscribePinjam(onData, onError) {
  if (isFirebaseConfigured) return fbSubscribeCollection(COL_PINJAMAN, onData, onError)
  return demo.demoSubscribe('pinjam', onData)
}

export async function createPinjam(data) {
  const payload = cleanPinjam(data)
  if (isFirebaseConfigured) {
    await addDoc(collection(db, COL_PINJAMAN), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    return
  }
  const now = new Date().toISOString()
  demo.demoAdd('pinjam', { ...payload, createdAt: now, updatedAt: now })
}

export async function updatePinjam(id, data) {
  const payload = cleanPinjam(data)
  if (isFirebaseConfigured) {
    await updateDoc(doc(db, COL_PINJAMAN, id), { ...payload, updatedAt: serverTimestamp() })
    return
  }
  demo.demoUpdate('pinjam', id, { ...payload, updatedAt: new Date().toISOString() })
}

export async function deletePinjam(id) {
  if (isFirebaseConfigured) {
    await deleteDoc(doc(db, COL_PINJAMAN, id))
    return
  }
  demo.demoRemove('pinjam', id)
}

// ---------------------------------------------------------------------------
// PENGATURAN PROFIL MUSHOLA
// ---------------------------------------------------------------------------

export function subscribePengaturan(onData, onError) {
  if (isFirebaseConfigured) return fbSubscribePengaturan(onData, onError)
  return demo.demoSubscribe('pengaturan', onData)
}

export async function savePengaturan(data) {
  const payload = cleanPengaturan(data)
  if (isFirebaseConfigured) {
    await setDoc(doc(db, COL_PENGATURAN, DOC_PENGATURAN), {
      ...payload,
      updatedAt: serverTimestamp(),
    })
    return payload
  }
  demo.demoSetPengaturan(payload)
  return payload
}

// ---------------------------------------------------------------------------
// AUTENTIKASI ADMIN
// ---------------------------------------------------------------------------

const AUTH_ERROR_MESSAGES = {
  'auth/invalid-credential': 'Email atau kata sandi salah.',
  'auth/wrong-password': 'Kata sandi salah.',
  'auth/user-not-found': 'Akun dengan email tersebut tidak ditemukan.',
  'auth/invalid-email': 'Format email tidak valid.',
  'auth/user-disabled': 'Akun admin ini dinonaktifkan.',
  'auth/too-many-requests': 'Terlalu banyak percobaan masuk. Coba lagi beberapa saat lagi.',
  'auth/network-request-failed':
    'Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.',
  'auth/operation-not-allowed':
    'Metode login Email/Password belum diaktifkan di Firebase Console (Authentication → Sign-in method).',
  'auth/configuration-not-found':
    'Firebase Authentication belum diaktifkan untuk proyek ini. Buka Firebase Console → Authentication → Get started.',
  'auth/missing-password': 'Kata sandi wajib diisi.',
}

export function subscribeAuth(callback) {
  if (isFirebaseConfigured) {
    return onAuthStateChanged(
      auth,
      (user) => {
        callback(
          user
            ? {
                uid: user.uid,
                email: user.email || '',
                displayName: user.displayName || 'Admin',
              }
            : null,
        )
      },
      (error) => {
        console.error('[Auth] Gagal memantau status login:', error)
        callback(null)
      },
    )
  }
  return demo.demoSubscribe('auth', callback)
}

export async function loginAdmin(email, password) {
  if (!isFirebaseConfigured) return demo.demoLogin(email, password)
  try {
    const credential = await signInWithEmailAndPassword(auth, String(email).trim(), password)
    const user = credential.user
    return { uid: user.uid, email: user.email || '', displayName: user.displayName || 'Admin' }
  } catch (error) {
    const message =
      AUTH_ERROR_MESSAGES[error?.code] ||
      'Gagal masuk ke panel admin. Periksa email, kata sandi, dan koneksi internet Anda.'
    throw new Error(message, { cause: error })
  }
}

export async function logoutAdmin() {
  if (!isFirebaseConfigured) return demo.demoLogout()
  await signOut(auth)
}

/** Khusus mode demo: kembalikan data contoh ke kondisi awal. */
export function resetDemoData() {
  demo.demoReset()
}
