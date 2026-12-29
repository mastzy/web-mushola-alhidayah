import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import AdminAgenda from './components/admin/AdminAgenda'
import AdminCetak from './components/admin/AdminCetak'
import AdminGaleri from './components/admin/AdminGaleri'
import AdminInventaris from './components/admin/AdminInventaris'
import AdminOverview from './components/admin/AdminOverview'
import AdminPengaturan from './components/admin/AdminPengaturan'
import AdminTransaksi from './components/admin/AdminTransaksi'
import AdminPage from './pages/AdminPage'
import PublicPage from './pages/PublicPage'

/**
 * Saat berpindah halaman: gulir ke atas, atau ke bagian tertentu bila URL memiliki
 * hash (mis. /#kas). Pergeseran di dalam halaman publik memakai anchor biasa.
 */
function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1))
      const frame = window.requestAnimationFrame(() => {
        const element = id ? document.getElementById(id) : null
        if (element) element.scrollIntoView({ block: 'start' })
      })
      return () => window.cancelAnimationFrame(frame)
    }
    window.scrollTo(0, 0)
    return undefined
  }, [pathname, hash])

  return null
}

export default function App() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

  return (
    <BrowserRouter basename={basename}>
      <ScrollToTop />
      <Routes>
        {/* Halaman publik (tanpa login) */}
        <Route path="/" element={<PublicPage />} />

        {/* Panel admin (wajib login Firebase Auth / akun demo) */}
        <Route path="/admin" element={<AdminPage />}>
          <Route index element={<AdminOverview />} />
          <Route path="transaksi" element={<AdminTransaksi />} />
          <Route path="agenda" element={<AdminAgenda />} />
          <Route path="jadwal" element={<Navigate to="/admin/agenda" replace />} />
          <Route path="galeri" element={<AdminGaleri />} />
          <Route path="pinjam" element={<AdminInventaris />} />
          <Route path="pengaturan" element={<AdminPengaturan />} />
          <Route path="cetak" element={<AdminCetak />} />
        </Route>

        {/* Rute tidak dikenal dikembalikan ke beranda */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
