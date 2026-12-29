/**
 * Data profil Mushola Al-Hidayah (konten statis halaman publik).
 * Foto-foto berada di folder `public/images/` — cukup ganti file dengan nama
 * yang sama untuk memperbarui tampilan website.
 */

/** Slot foto utama (Hero) — tampak depan mushola. */
export const FOTO_HERO = '/images/depan-mushola.jpg'

/** Slot foto papan nama mushola. */
export const FOTO_PAPAN_NAMA = '/images/papan-nama.jpg'

/** Identitas resmi & organisasi. */
export const IDENTITAS = {
  organisasi: 'Anak Ranting NU Maoskidul',
  masa_hidmat: '2024–2029',
  sk: '073/MWC/A.I/H-34.08/1/2024',
}

/** Deskripsi pengenalan mushola (bagian Tentang / Profil). */
export const PROFIL_PARAGRAF = [
  'Mushola Al-Hidayah merupakan rumah ibadah bagi jamaah di lingkungan Maoskidul, Maos, Cilacap. Mushola ini berada di bawah naungan Nahdlatul Ulama melalui Anak Ranting NU Maoskidul.',
  'Selain menjadi tempat sholat berjamaah lima waktu, Mushola Al-Hidayah menjadi pusat kegiatan keagamaan dan sosial warga — mulai dari rutinan berjanjen, pengajian, kerja bakti, hingga santunan bagi jamaah yang membutuhkan.',
  'Dengan semangat gotong royong dan kebersamaan, pengurus bersama jamaah terus merawat mushola agar tetap bersih, nyaman, dan hidup dengan kegiatan yang bermanfaat.',
]

/** Keunggulan singkat yang ditampilkan sebagai chip di bagian Profil. */
export const PROFIL_SOROTAN = [
  'Tempat Ibadah',
  'Kegiatan Keagamaan',
  'Kegiatan Sosial',
  'Berbasis NU Maoskidul',
]

/** Fasilitas mushola (grid kartu ikon). */
export const FASILITAS = [
  {
    icon: 'landmark',
    judul: 'Ruang Sholat Utama',
    deskripsi: 'Ruang sholat utama yang bersih dan terawat untuk sholat berjamaah lima waktu.',
  },
  {
    icon: 'droplets',
    judul: 'Tempat Wudhu & Toilet',
    deskripsi: 'Tempat wudhu dan toilet yang tersedia untuk jamaah dan tamu mushola.',
  },
  {
    icon: 'volume',
    judul: 'Sound System',
    deskripsi: 'Pengeras suara untuk adzan, sholat berjamaah, serta kegiatan pengajian.',
  },
  {
    icon: 'car',
    judul: 'Area Parkir',
    deskripsi: 'Area parkir kendaraan jamaah di lingkungan sekitar mushola.',
  },
  {
    icon: 'book',
    judul: 'Perlengkapan Ibadah',
    deskripsi: 'Menyediakan perlengkapan ibadah seperti mukena, sajadah, dan Al-Qur\'an.',
  },
  {
    icon: 'info',
    judul: 'Papan Informasi',
    deskripsi: 'Papan informasi untuk jadwal kegiatan, pengumuman, dan laporan kas mushola.',
  },
]

/**
 * Struktur kepengurusan Mushola Al-Hidayah.
 * Masa Hidmat 2024–2029 · SK No: 073/MWC/A.I/H-34.08/1/2024
 */
export const KEPENGURUSAN = [
  {
    kelompok: 'Syuriyah',
    keterangan: 'Dewan Syuriyah',
    jabatan: [
      { jabatan: 'Rois Syuriyah', nama: ['Ky. Rekso Handoyo'], icon: 'user' },
      { jabatan: 'Wakil Rois Syuriyah', nama: ['Ky. Sohir', 'Ky. Amsar'], icon: 'users' },
      { jabatan: 'Katib Syuriyah', nama: ['Mahmudin', 'Harun Nur Rosyid, S.Pd'], icon: 'pen' },
      { jabatan: "A'wan", nama: ['Ky. Waryo', 'Ky. Triyono', 'Ky. Sujiman'], icon: 'shield' },
    ],
  },
  {
    kelompok: 'Tanfidziyah',
    keterangan: 'Badan Harian',
    jabatan: [
      { jabatan: 'Ketua', nama: ['Gunawan'], icon: 'user' },
      { jabatan: 'Wakil Ketua', nama: ['Teguh Priyadi'], icon: 'user' },
      { jabatan: 'Sekretaris', nama: ['Ghoyan Permadi'], icon: 'pen' },
      { jabatan: 'Wakil Sekretaris', nama: ['Arantiano'], icon: 'pen' },
      { jabatan: 'Bendahara', nama: ['Junaedi', 'Sigit Ruseno'], icon: 'wallet' },
    ],
  },
]

/** Agenda & kegiatan rutin yang selalu ditampilkan di halaman publik. */
export const AGENDA_RUTIN = [
  {
    icon: 'book',
    judul: 'Rutinan Berjanjen',
    jadwal: 'Setiap Malam Jumat',
    waktu: '19.30 WIB',
    lokasi: 'Mushola Al-Hidayah',
    deskripsi: 'Pembacaan Maulid Al-Barzanji, tahlil, dan doa bersama jamaah.',
  },
  {
    icon: 'bookopen',
    judul: 'Pengajian Rutin',
    jadwal: 'Setiap Ahad Pagi',
    waktu: '05.30 WIB',
    lokasi: 'Mushola Al-Hidayah',
    deskripsi: 'Kajian tafsir dan fiqih bersama jamaah Mushola Al-Hidayah.',
  },
  {
    icon: 'broom',
    judul: 'Kerja Bakti',
    jadwal: 'Setiap Ahad Pertama',
    waktu: '07.00 WIB',
    lokasi: 'Mushola Al-Hidayah',
    deskripsi: 'Bersih-bersih ruang sholat, tempat wudhu, dan lingkungan sekitar mushola.',
  },
]

/** Layanan mushola untuk jamaah. */
export const LAYANAN = [
  {
    key: 'zakat',
    icon: 'handcoins',
    judul: 'Zakat Fitrah',
    deskripsi:
      'Penerimaan dan penyaluran zakat fitrah bagi jamaah menjelang Idulfitri.',
    catatan: 'Dikelola panitia zakat mushola',
  },
  {
    key: 'infaq',
    icon: 'handheart',
    judul: 'Infaq & Shodaqoh',
    deskripsi:
      'Menerima dan menyalurkan infaq, shodaqoh, serta kotak amal jamaah untuk kemakmuran mushola dan kegiatan sosial.',
    catatan: 'Rekening resmi tersedia di bagian Infaq',
    aksi: { label: 'Lihat Rekening Infaq', href: '#infaq' },
  },
  {
    key: 'inventaris',
    icon: 'boxes',
    judul: 'Peminjaman Inventaris',
    deskripsi:
      'Peminjaman inventaris mushola seperti kursi, meja, sound system, dan perlengkapan kegiatan untuk warga sekitar.',
    catatan: 'Ajukan permohonan ke pengurus mushola',
  },
  {
    key: 'sosial',
    icon: 'heartHandshake',
    judul: 'Santunan & Kegiatan Sosial',
    deskripsi:
      'Santunan bagi jamaah lansia, dhuafa, dan kegiatan sosial di lingkungan sekitar mushola.',
    catatan: 'Didanai dari kas & infaq jamaah',
  },
]

/** Galeri foto kegiatan — ganti file di `public/images/` dengan nama yang sama. */
export const GALERI = [
  {
    src: '/images/kegiatan-rutinan-berjanjen.jpg',
    judul: 'Rutinan Berjanjen',
    keterangan: 'Pembacaan Maulid Al-Barzanji • Malam Jumat',
  },
  {
    src: '/images/kegiatan-pengajian.jpg',
    judul: 'Pengajian Rutin',
    keterangan: 'Kajian & tausiyah jamaah • Ahad pagi',
  },
  {
    src: '/images/kegiatan-kerja-bakti.jpg',
    judul: 'Kerja Bakti',
    keterangan: 'Bersih-bersih mushola • Ahad pertama',
  },
  {
    src: '/images/kegiatan-santunan.jpg',
    judul: 'Santunan & Sosial',
    keterangan: 'Kepedulian jamaah untuk sesama',
  },
  {
    src: '/images/kegiatan-hari-besar.jpg',
    judul: 'Peringatan Hari Besar Islam',
    keterangan: 'Kegiatan bersama jamaah Mushola Al-Hidayah',
  },
  {
    src: '/images/kegiatan-ramah-tamah.jpg',
    judul: 'Ramah Tamah & Silaturahmi',
    keterangan: 'Kebersamaan pengurus dan jamaah',
  },
]
