export const APP_NAME = 'Mushola Al-Hidayah'
export const TZ = 'Asia/Jakarta'

/** Daftar kategori transaksi kas yang tersedia di formulir admin. */
export const KATEGORI_TRANSAKSI = [
  'Infaq Jumat',
  'Kotak Amal',
  'Listrik/Air',
  'Kebersihan',
  'Santunan',
  'Lainnya',
]

/** Lima waktu sholat yang ditampilkan (nama Indonesia + tulisan Arab). */
export const PRAYERS = [
  { key: 'subuh', label: 'Subuh', arabic: 'الفجر' },
  { key: 'dzuhur', label: 'Dzuhur', arabic: 'الظهر' },
  { key: 'ashar', label: 'Ashar', arabic: 'العصر' },
  { key: 'maghrib', label: 'Maghrib', arabic: 'المغرب' },
  { key: 'isya', label: 'Isya', arabic: 'العشاء' },
]

/**
 * Kode kota default untuk API MyQuran.
 * Catatan: pada data MyQuran, 1409 = KAB. CILACAP (Jawa Tengah).
 */
export const DEFAULT_ID_KOTA = '1409'

/**
 * Pengaturan default (aman untuk produksi): data yang bersifat pribadi
 * seperti nomor rekening & nama pengurus sengaja dikosongkan agar diisi
 * pengurus melalui Panel Admin.
 */
export const DEFAULT_PENGATURAN = {
  nama: 'Mushola Al-Hidayah',
  alamat: 'Jl. Pramuka Timur, RT 07/02 Maoskidul, Maos - Cilacap 53272',
  id_kota_myquran: DEFAULT_ID_KOTA,
  nama_bank: '',
  nomor_rekening: '',
  atas_nama: '',
  qris_url: '',
  pengumuman: 'Pembukaan rutin berjanjen malam Jumat — silakan datang ke mushola.',
  nomor_wa_pengurus: '',
  ketua: 'Gunawan',
  sekretaris: 'Ghoyan Permadi',
  bendahara: 'Junaedi',
  info_zakat:
    'Panitia zakat fitrah Mushola Al-Hidayah menerima pembayaran zakat fitrah berupa beras atau uang menjelang Idulfitri. Silakan hubungi pengurus untuk informasi besaran dan jadwal penyaluran.',
  info_santunan:
    'Sebagian dana kas disalurkan untuk santunan jamaah lansia, dhuafa, dan kegiatan sosial di lingkungan sekitar Mushola Al-Hidayah.',
}

/** Kredensial akun demo (hanya berlaku saat Firebase belum dikonfigurasi). */
export const DEMO_CREDENTIALS = {
  email: 'admin@masjidku.id',
  password: 'admin123',
}

/** Data contoh pengaturan untuk MODE DEMO (bukan data produksi). */
export const DEMO_PENGATURAN = {
  ...DEFAULT_PENGATURAN,
  nama_bank: 'Bank Syariah Indonesia (BSI)',
  nomor_rekening: '7123456789',
  atas_nama: 'Mushola Al-Hidayah',
  qris_url: '/qris-contoh.svg',
  ketua: 'Gunawan',
  sekretaris: 'Ghoyan Permadi',
  bendahara: 'Junaedi',
  info_zakat:
    'Rp 45.000 / jiwa (setara 2,5 kg beras). Pendaftaran dan penyaluran zakat fitrah dilayani panitia menjelang Idulfitri.',
}

/**
 * Jadwal sholat cadangan (offline) untuk wilayah Cilacap, per bulan (1–12).
 * Nilai diambil dari API MyQuran pertengahan tahun 2026; dipakai hanya jika
 * perangkat offline dan data hari ini belum pernah tersimpan di cache.
 */
export const FALLBACK_JADWAL_CILACAP = {
  1: { subuh: '04:16', dzuhur: '11:57', ashar: '15:20', maghrib: '18:12', isya: '19:27' },
  2: { subuh: '04:30', dzuhur: '12:02', ashar: '15:12', maghrib: '18:12', isya: '19:22' },
  3: { subuh: '04:33', dzuhur: '11:56', ashar: '15:05', maghrib: '18:00', isya: '19:09' },
  4: { subuh: '04:30', dzuhur: '11:48', ashar: '15:06', maghrib: '17:45', isya: '18:55' },
  5: { subuh: '04:29', dzuhur: '11:44', ashar: '15:04', maghrib: '17:36', isya: '18:49' },
  6: { subuh: '04:33', dzuhur: '11:48', ashar: '15:08', maghrib: '17:38', isya: '18:52' },
  7: { subuh: '04:38', dzuhur: '11:53', ashar: '15:14', maghrib: '17:45', isya: '18:58' },
  8: { subuh: '04:36', dzuhur: '11:52', ashar: '15:12', maghrib: '17:47', isya: '18:58' },
  9: { subuh: '04:23', dzuhur: '11:43', ashar: '14:58', maghrib: '17:44', isya: '18:53' },
  10: { subuh: '04:06', dzuhur: '11:33', ashar: '14:36', maghrib: '17:41', isya: '18:51' },
  11: { subuh: '03:54', dzuhur: '11:32', ashar: '14:52', maghrib: '17:46', isya: '18:59' },
  12: { subuh: '03:58', dzuhur: '11:42', ashar: '15:09', maghrib: '17:59', isya: '19:15' },
}
