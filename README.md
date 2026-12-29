# Mushola Al-Hidayah — Situs Resmi

Website profil resmi **Mushola Al-Hidayah** — Anak Ranting NU Maoskidul, Jl. Pramuka Timur,
RT 07/02 Maoskidul, Maos - Cilacap 53272. Berisi profil, fasilitas, struktur kepengurusan,
agenda & kegiatan rutin, galeri foto, layanan, jadwal sholat, transparansi kas, dan infaq.
Panel admin tersedia terpisah di `/admin` (tidak ditampilkan di halaman publik).
Dibangun dengan **React 19 + Vite + Tailwind CSS v4** dan **Firebase (Auth + Firestore)**.

- **Halaman publik** (`/`) — tanpa login, responsif HP/desktop.
- **Panel admin** (`/admin`) — wajib login (Firebase Auth Email/Password, atau akun demo saat mode demo).

---

## Fitur

### Halaman Publik

| Bagian | Isi |
| --- | --- |
| Header | Nama mushola, navigasi (Beranda, Profil, Fasilitas, Pengurus, Agenda, Galeri, Layanan, Kontak) — tanpa tombol login admin |
| Hero | Nama mushola, alamat resmi, **foto utama (tampak depan)** dari `public/images/foto-depan-mushola.jpg` |
| Jadwal Sholat | 5 kartu (Subuh, Dzuhur, Ashar, Maghrib, Isya) dari **API MyQuran**, otomatis sesuai tanggal WIB; caching harian + fallback offline |
| Profil Mushola | Deskripsi pengenalan Mushola Al-Hidayah (Anak Ranting NU Maoskidul) + **foto papan nama** + identitas (alamat, masa hidmat, SK) |
| Fasilitas | Grid kartu ikon: Ruang Sholat Utama, Tempat Wudhu & Toilet, Sound System, Area Parkir, Perlengkapan Ibadah, Papan Informasi |
| Kepengurusan | Struktur Syuriyah & Tanfidziyah, Masa Hidmat 2024–2029, SK No: 073/MWC/A.I/H-34.08/1/2024 |
| Agenda & Kegiatan | Kegiatan rutin (Rutinan Berjanjen, Pengajian Rutin, Kerja Bakti) + agenda tambahan dari Firestore |
| Galeri Foto | Grid foto responsif dengan **lightbox** (klik untuk memperbesar, navigasi panah/keyboard) |
| Layanan | Zakat Fitrah, Infaq & Shodaqoh, Peminjaman Inventaris, Santunan & Kegiatan Sosial |
| Transparansi Kas | Ringkasan real-time: **Saldo Akhir Kas**, **Pemasukan Bulan Ini**, **Pengeluaran Bulan Ini**; grafik batang pemasukan vs pengeluaran; tabel riwayat (tanggal, jenis, kategori, nominal, keterangan, tombol **Lihat Nota** bila ada link nota); pencarian & filter jenis; tombol **Salin Ringkasan ke WA** (laporan kas 7 hari terakhir siap tempel ke WhatsApp) dan **Cetak Laporan (PDF)** (laporan A4 print-friendly via `window.print()`); empty state rapi bila koleksi masih kosong |
| Rekening Infaq | Nomor rekening (dengan tombol salin), gambar QRIS, panduan berinfaq |
| QR Code Publik | QR otomatis mengarah ke URL halaman ini, bisa **diunduh PNG** dan **dicetak** |
| Lokasi | Alamat mushola + peta Google Maps |
| Footer | Ringkasan kontak, tautan cepat, tahun berjalan |

### Panel Admin (`/admin`)

- **Ringkasan** — statistik kas, grafik bulanan, agenda mendatang, aksi cepat, aktivitas terbaru.
- **Transaksi Kas** — CRUD transaksi: tanggal, jenis (Pemasukan/Pengeluaran), kategori
  (Infaq Jumat, Kotak Amal, Listrik/Air, Kebersihan, Santunan, Lainnya), nominal, keterangan,
  dan link/URL foto nota (dengan pratinjau). Pencarian & filter.
- **Agenda & Kegiatan** — CRUD agenda kegiatan (rutin atau bertanggal). Agenda yang akan datang tampil di halaman publik.
- **Pengaturan** — profil mushala (nama, alamat), ID kota jadwal sholat + tombol **Cek ID Kota**
  ke API MyQuran, rekening & QRIS, nama pengurus, informasi layanan.
- Semua perubahan langsung tampil di halaman publik (real-time via `onSnapshot`).

### Mode Demo (tanpa Firebase)

Jika file `.env` belum diisi (atau masih berisi placeholder `your_...`), aplikasi otomatis
berjalan dalam **MODE DEMO**:

- Data contoh (transaksi, jadwal, pengaturan) tersimpan di `localStorage` browser dan
  real-time antar-tab.
- Login admin memakai akun demo:
  - Email: `admin@masjidku.id`
  - Kata sandi: `admin123`
- Tombol **Kembalikan Data Contoh** di halaman Pengaturan (dan tombol pintas di halaman login)
  mengembalikan seluruh data ke kondisi awal.
- Rekening/QRIS pada data contoh hanyalah **fiktif/contoh** dan diberi tanda.

> Saat Firebase asli sudah terhubung, data demo tidak dipakai lagi. Profil default sengaja
> mengosongkan rekening, QRIS, dan nama pengurus (ditampilkan "Belum diatur" di halaman publik)
> sampai diisi melalui panel admin.

---

## Teknologi

- [React 19](https://react.dev) + [Vite 8](https://vite.dev)
- [Tailwind CSS v4](https://tailwindcss.com) (`@tailwindcss/vite`)
- [React Router 7](https://reactrouter.com)
- [Firebase 13](https://firebase.google.com) (Authentication + Cloud Firestore)
- [Recharts](https://recharts.org) — grafik kas
- [qrcode.react](https://github.com/zpao/qrcode.react) — QR code publik
- [lucide-react](https://lucide.dev) — ikon
- Font: Plus Jakarta Sans & Amiri (Google Fonts)

---

## Menjalankan di Lokal

Prasyarat: Node.js 20+ (diuji dengan Node 24) dan npm.

```bash
npm install
npm run dev      # http://localhost:5173
```

Perintah lain:

```bash
npm run build    # build produksi ke folder dist/
npm run preview  # pratinjau hasil build
npm run lint     # cek kode dengan oxlint
```

Tanpa `.env`, aplikasi langsung berjalan dalam mode demo.

---

## Menghubungkan Firebase (Produksi)

Ikuti langkah berikut agar data tersimpan di Firestore dan login memakai Firebase Auth.

### 1. Buat proyek Firebase & aplikasi web

1. Buka [Firebase Console](https://console.firebase.google.com) → **Add project**.
2. Di **Project settings → General → Your apps**, pilih **Web (`</>`)** lalu daftarkan aplikasi.
3. Salin konfigurasi `firebaseConfig` yang muncul.

### 2. Isi file `.env`

Salin `.env.example` menjadi `.env`, lalu isi nilainya dari `firebaseConfig`:

```env
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=nama-proyek.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=nama-proyek
VITE_FIREBASE_STORAGE_BUCKET=nama-proyek.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

Restart `npm run dev` setelah mengubah `.env`. File `.env` sudah masuk `.gitignore` — jangan
di-commit.

### 3. Aktifkan Authentication Email/Password

1. Firebase Console → **Build → Authentication → Get started**.
2. Tab **Sign-in method** → aktifkan **Email/Password**.
3. Tab **Users** → **Add user** → buat akun admin (mis. `admin@mushola.id` + kata sandi kuat).
   Aplikasi ini **tidak menyediakan pendaftaran publik**; akun admin hanya dibuat manual di sini.
4. (Opsional) Nonaktifkan pendaftaran mandiri di **Authentication → Settings → User actions**
   bila tersedia.

### 4. Aktifkan Cloud Firestore

1. **Build → Firestore Database → Create database**.
2. Pilih mode produksi dan lokasi server (mis. `asia-southeast` / `asia-southeast2`).
3. Koleksi dibuat otomatis saat admin pertama kali menyimpan data:
   - `transaksi_kas`
   - `jadwal_kegiatan`
   - `pengaturan` (dokumen `profil`)

### 5. Deploy aturan keamanan Firestore

File `firestore.rules` sudah disiapkan: publik boleh **membaca**, semua operasi **tulis** wajib
login (`request.auth != null`), path lain ditolak.

```bash
npm install -g firebase-tools   # sekali saja
firebase login
firebase use --add              # pilih proyek Firebase Anda
firebase deploy --only firestore:rules
```

Atau tempel isi `firestore.rules` secara manual di **Firestore Database → Rules → Publish**.

> **Catatan keamanan:** aturan `write: if request.auth != null` berarti setiap akun yang bisa
> login boleh menulis data. Karena pendaftaran publik tidak disediakan dan akun hanya dibuat
> manual di Firebase Console, hal ini aman untuk pengurus. Jangan pernah mengaktifkan
> pendaftaran publik/anonim pada proyek ini.

### 6. Deploy ke Firebase Hosting (opsional)

`firebase.json` sudah berisi rewrite SPA ke `/index.html` sehingga rute `/admin/...` aman saat
di-refresh.

```bash
npm run build
firebase deploy --only hosting
```

---

## Struktur Data Firestore

| Koleksi | Dokumen | Field |
| --- | --- | --- |
| `transaksi_kas` | auto ID | `tanggal` (`YYYY-MM-DD`), `jenis` (`masuk`/`keluar`), `kategori`, `nominal` (angka), `keterangan`, `url_nota`, `created_at`, `updated_at` |
| `jadwal_kegiatan` | auto ID | `tipe` (`imam`/`agenda`), `judul`, `nama`, `tanggal` (`YYYY-MM-DD`, opsional), `hari`, `waktu` (`HH:mm`), `lokasi`, `keterangan`, `created_at`, `updated_at` |
| `pengaturan` | `profil` | `nama`, `alamat`, `id_kota_myquran`, `nama_bank`, `nomor_rekening`, `atas_nama`, `qris_url`, `ketua`, `sekretaris`, `bendahara`, `info_zakat`, `info_santunan` |

Urutan data dilakukan di sisi klien (bukan `orderBy` server) agar transaksi lama tanpa field
`tanggal` tetap tampil.

---

## Jadwal Sholat & ID Kota MyQuran

Jadwal diambil dari:

```
GET https://api.myquran.com/v2/sholat/jadwal/{idKota}/{tahun}/{bulan}/{hari}
```

- **ID kota default: `1407`** — berdasarkan data MyQuran, `1407` = **KAB. CILACAP** (Jawa Tengah).
- **Perhatian:** `1409` = **KAB. GROBOGAN**, **bukan** Cilacap. Sebelumnya banyak contoh di
  internet menyebut 1409 untuk Cilacap — itu keliru.
- Anda bisa memverifikasi ID lewat tombol **Cek ID Kota** di **Admin → Pengaturan**
  (memanggil `https://api.myquran.com/v2/sholat/kota/{id}`) atau membuka daftar lengkap di
  <https://api.myquran.com/v2/sholat/kota/semua>.

Jika perangkat offline atau API tidak dapat dihubungi, aplikasi memakai cache harian di
`localStorage`; bila belum ada cache, dipakai jadwal cadangan wilayah Cilacap yang tertanam di
`src/config/constants.js`.

---

## Struktur Proyek

```
├── public/
│   ├── images/                  # Foto hero, papan nama & galeri (ganti file dengan nama sama)
│   ├── favicon.svg
│   └── qris-contoh.svg          # QRIS contoh (hanya mode demo)
├── src/
│   ├── components/
│   │   ├── admin/               # Login, Layout, Overview, Transaksi, Agenda, Pengaturan
│   │   ├── charts/              # Grafik bulanan (Recharts)
│   │   ├── public/              # Header, Hero, Profil, Fasilitas, Pengurus, Agenda, Galeri, Layanan, Kas, Infaq, Lokasi, Footer
│   │   └── ui/                  # Modal, Toast, ConfirmDialog, DemoRibbon, Badges, Logo
│   ├── config/constants.js      # Kategori, pengaturan default, demo, fallback jadwal
│   ├── config/profil.js         # Konten profil: fasilitas, kepengurusan, agenda, layanan, galeri
│   ├── hooks/                   # useAuth, useData, useWibClock, usePrayerTimes, dll.
│   ├── lib/                     # dataService (Firestore/demo), format, kas, jadwal, prayer, styles
│   ├── pages/                   # PublicPage, AdminPage
│   ├── App.jsx                  # Routing
│   ├── firebase.js              # Inisialisasi Firebase dari env Vite
│   ├── index.css                # Tema Tailwind v4
│   └── main.jsx
├── .env.example
├── firebase.json                # Hosting rewrite SPA + lokasi rules
├── firestore.rules
└── firestore.indexes.json
```

---

## Tips

- **Masuk Panel Admin**: buka `/admin` langsung di browser (tidak ada tombol login di halaman publik).
- **Mengganti foto**: timpa file di `public/images/` dengan nama yang sama — `foto-depan-mushola.jpg` (hero), `papan-nama-mushola.jpg` (profil), dan `kegiatan-*.jpg` (galeri). Ukuran ideal 1600×1000 px (4:3).
- **Mengunduh QR publik**: bagian QR di halaman publik menyediakan tombol **Unduh PNG** dan
  **Cetak QR**. QR mengarah ke URL halaman tempat QR dibuat (saat diakses dari domain hosting,
  QR berisi domain tersebut).
- **Cetak laporan kas (PDF)**: tombol **Cetak Laporan (PDF)** di kartu Laporan Mingguan membuka
  pratinjau A4 yang ramah cetak (ringkasan saldo, rincian pemasukan & pengeluaran, kolom tanda
  tangan Ketua & Bendahara) lalu memanggil `window.print()`. Pada dialog cetak browser,
  pilih tujuan **Simpan sebagai PDF** untuk mengunduh laporan. Izinkan pop-up untuk situs ini.
- **Koleksi Firestore kosong**: halaman publik tetap tampil normal — kartu ringkasan
  menampilkan `Rp 0`, bagian kas menampilkan empty state, jadwal menampilkan kotak "belum ada
  jadwal/agenda", dan rekening menampilkan "belum diatur" sampai pengurus mengisi data lewat
  Panel Admin.
- **Foto nota**: gunakan tautan gambar yang bisa diakses publik (Google Drive "anyone with the
  link", Imgur, atau file di folder `public/` dengan path `/nama-file.png`).
- **Zona waktu**: semua perhitungan tanggal & jam memakai `Asia/Jakarta` (WIB).
