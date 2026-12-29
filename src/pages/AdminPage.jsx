import { useAuth } from '../hooks/useAuth'
import AdminLogin from '../components/admin/AdminLogin'
import AdminLayout, { AdminLoading } from '../components/admin/AdminLayout'

/**
 * Gerbang Panel Admin:
 * - Memeriksa status autentikasi (Firebase Auth atau sesi demo).
 * - Belum login → tampilkan formulir login.
 * - Sudah login → kerangka admin dengan rute bersarang (Outlet).
 */
export default function AdminPage() {
  const { user, loading } = useAuth()

  if (loading) return <AdminLoading />
  if (!user) return <AdminLogin />

  return <AdminLayout />
}
