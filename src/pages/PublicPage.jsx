import { usePrayerTimes } from '../hooks/usePrayerTimes'
import { usePengaturan } from '../hooks/useData'
import { useDocumentTitle } from '../hooks/useActiveSection'
import AgendaSection from '../components/public/AgendaSection'
import FasilitasSection from '../components/public/FasilitasSection'
import Footer from '../components/public/Footer'
import GaleriSection from '../components/public/GaleriSection'
import ClockCard from '../components/public/ClockCard'
import Header from '../components/public/Header'
import Hero from '../components/public/Hero'
import PengumumanBar from '../components/public/PengumumanBar'
import InfaqSection from '../components/public/InfaqSection'
import KasSection from '../components/public/KasSection'
import LayananSection from '../components/public/LayananSection'
import LocationSection from '../components/public/LocationSection'
import PengurusSection from '../components/public/PengurusSection'
import PrayerTimes from '../components/public/PrayerTimes'
import ProfilSection from '../components/public/ProfilSection'
import { DemoRibbon } from '../components/ui/DemoRibbon'

/**
 * Halaman publik — profil & pengenalan Mushola Al-Hidayah (tanpa login).
 * Seluruh data (profil, transaksi kas, agenda) berlangganan real-time.
 */
export default function PublicPage() {
  const { pengaturan } = usePengaturan()
  const prayer = usePrayerTimes(pengaturan.id_kota_myquran)

  useDocumentTitle(`${pengaturan.nama} — Situs Resmi`)

  return (
    <div className="min-h-screen overflow-x-clip bg-cream-50">
      <DemoRibbon />
      <Header nama={pengaturan.nama} />

      <main>
        <Hero pengaturan={pengaturan} />
        {/* Papan pengumuman + jam digital WIB di atas latar hijau tua agar teks terbaca jelas */}
        <section className="relative overflow-hidden bg-brand-950 text-white">
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(900px 420px at 15% 0%, rgba(22,163,74,0.35) 0%, rgba(22,163,74,0) 65%), radial-gradient(700px 380px at 90% 100%, rgba(251,191,36,0.12) 0%, rgba(251,191,36,0) 60%), linear-gradient(160deg, #0a3522 0%, #0f5132 55%, #0a3522 100%)',
            }}
            aria-hidden="true"
          />
          <div className="pattern-light pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
          <div className="relative">
            {/* Papan pengumuman / running text (1 baris) langsung di bawah hero */}
            <PengumumanBar pengaturan={pengaturan} />
            {/* Jam digital WIB + Tanggal Hijriah (samping tanggal Masehi) */}
            <div className="mx-auto w-full max-w-5xl px-4 pb-40 pt-7 sm:px-6 sm:pb-44 sm:pt-9 lg:px-8 lg:pb-48">
              <ClockCard prayer={prayer} />
            </div>
          </div>
        </section>
        {/* Kartu jadwal sholat menumpuk sedikit ke area padding bawah section hijau */}
        <PrayerTimes prayer={prayer} />
        <ProfilSection pengaturan={pengaturan} />
        <FasilitasSection />
        <PengurusSection />
        <AgendaSection />
        <GaleriSection />
        <LayananSection pengaturan={pengaturan} />
        <KasSection pengaturan={pengaturan} />
        <InfaqSection pengaturan={pengaturan} />
        <LocationSection pengaturan={pengaturan} />
      </main>

      <Footer pengaturan={pengaturan} />
    </div>
  )
}
