import { useEffect, useState } from 'react'
import { DEFAULT_PENGATURAN } from '../config/constants'
import {
  subscribeGaleri,
  subscribeJadwal,
  subscribePengaturan,
  subscribePinjam,
  subscribeTransaksi,
} from '../lib/dataService'
import { sortJadwal } from '../lib/jadwal'
import { sortTransaksiDesc } from '../lib/kas'

/** Daftar transaksi kas real-time (onSnapshot) terurut dari yang terbaru. */
export function useTransaksi() {
  const [transaksi, setTransaksi] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(
    () =>
      subscribeTransaksi(
        (data) => {
          setTransaksi(sortTransaksiDesc(data || []))
          setError(null)
          setLoading(false)
        },
        (err) => {
          console.error('Gagal memuat transaksi kas:', err)
          setError(err)
          setLoading(false)
        },
      ),
    [],
  )

  return { transaksi, loading, error }
}

/** Daftar agenda & kegiatan real-time. */
export function useJadwal() {
  const [jadwal, setJadwal] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(
    () =>
      subscribeJadwal(
        (data) => {
          setJadwal(sortJadwal(data || []))
          setError(null)
          setLoading(false)
        },
        (err) => {
          console.error('Gagal memuat jadwal kegiatan:', err)
          setError(err)
          setLoading(false)
        },
      ),
    [],
  )

  return { jadwal, loading, error }
}

/** Daftar galeri foto kegiatan real-time. */
export function useGaleri() {
  const [galeri, setGaleri] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(
    () =>
      subscribeGaleri(
        (data) => {
          setGaleri(data || [])
          setError(null)
          setLoading(false)
        },
        (err) => {
          console.error('Gagal memuat galeri:', err)
          setError(err)
          setLoading(false)
        },
      ),
    [],
  )

  return { galeri, loading, error }
}

/** Daftar peminjaman inventaris real-time. */
export function usePinjam() {
  const [pinjam, setPinjam] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(
    () =>
      subscribePinjam(
        (data) => {
          setPinjam(data || [])
          setError(null)
          setLoading(false)
        },
        (err) => {
          console.error('Gagal memuat peminjaman inventaris:', err)
          setError(err)
          setLoading(false)
        },
      ),
    [],
  )

  return { pinjam, loading, error }
}

/** Pengaturan profil mushola real-time, digabung dengan nilai default. */
export function usePengaturan() {
  const [pengaturan, setPengaturan] = useState({ ...DEFAULT_PENGATURAN })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(
    () =>
      subscribePengaturan(
        (data) => {
          setPengaturan({ ...DEFAULT_PENGATURAN, ...(data || {}) })
          setError(null)
          setLoading(false)
        },
        (err) => {
          console.error('Gagal memuat pengaturan:', err)
          setError(err)
          setLoading(false)
        },
      ),
    [],
  )

  return { pengaturan, loading, error }
}
