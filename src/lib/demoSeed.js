import { DEMO_PENGATURAN } from '../config/constants'
import {
  addDaysStr,
  formatRupiah,
  formatTanggal,
  getWibParts,
  pad2,
  weekdayOfStr,
} from './format'

function daysInMonth(year, month) {
  return new Date(Date.UTC(year, month, 0, 6)).getUTCDate()
}

function escapeXml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** Nota contoh (SVG data URL) untuk mode demo — ditampilkan saat tombol "Lihat Nota" diklik. */
function sampleNotaUrl({ kategori, nominal, tanggal, keterangan }) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="600" viewBox="0 0 420 600" font-family="Arial, Helvetica, sans-serif">
  <rect width="420" height="600" fill="#f3f1ea"/>
  <rect x="34" y="26" width="352" height="548" rx="20" fill="#ffffff" stroke="#e2e8f0"/>
  <rect x="34" y="26" width="352" height="104" rx="20" fill="#0f5132"/>
  <rect x="34" y="100" width="352" height="30" fill="#0f5132"/>
  <text x="58" y="66" fill="#fbbf24" font-size="12" font-weight="700" letter-spacing="2">KWITANSI PEMBAYARAN</text>
  <text x="58" y="94" fill="#ffffff" font-size="21" font-weight="800">${escapeXml('Mushola Al-Hidayah')}</text>
  <text x="58" y="114" fill="#bbf7d0" font-size="10.5">${escapeXml('Jl. Pramuka Timur, RT 07/02 Maoskidul, Maos - Cilacap 53272')}</text>
  <text x="58" y="170" fill="#64748b" font-size="11" font-weight="700">KATEGORI</text>
  <text x="58" y="190" fill="#0f172a" font-size="16" font-weight="700">${escapeXml(kategori)}</text>
  <text x="362" y="170" text-anchor="end" fill="#64748b" font-size="11" font-weight="700">TANGGAL</text>
  <text x="362" y="190" text-anchor="end" fill="#0f172a" font-size="14" font-weight="700">${escapeXml(formatTanggal(tanggal, { month: 'long' }))}</text>
  <line x1="58" y1="212" x2="362" y2="212" stroke="#cbd5e1" stroke-dasharray="5 5"/>
  <text x="58" y="246" fill="#64748b" font-size="11" font-weight="700">KETERANGAN</text>
  <text x="58" y="268" fill="#334155" font-size="13.5">${escapeXml(keterangan)}</text>
  <rect x="58" y="300" width="304" height="112" rx="16" fill="#f0faf4" stroke="#bbf7d0"/>
  <text x="82" y="334" fill="#15803d" font-size="11.5" font-weight="700" letter-spacing="1">TOTAL PEMBAYARAN / PENERIMAAN</text>
  <text x="82" y="384" fill="#0f5132" font-size="38" font-weight="800">${escapeXml(formatRupiah(nominal))}</text>
  <rect x="58" y="436" width="150" height="34" rx="17" fill="#16a34a"/>
  <text x="133" y="458" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="800" letter-spacing="1">TERCATAT ✓</text>
  <line x1="58" y1="496" x2="362" y2="496" stroke="#e2e8f0"/>
  <text x="58" y="522" fill="#94a3b8" font-size="11">Dicetak otomatis dari sistem kas Mushola Al-Hidayah</text>
  <text x="58" y="542" fill="#94a3b8" font-size="11">Contoh nota untuk MODE DEMO — bukan bukti transaksi nyata.</text>
</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const TEMPLATE = [
  { pos: 0.1, jenis: 'masuk', kategori: 'Infaq Jumat', base: 525000, ket: 'Infaq Jumat jamaah mushola' },
  { pos: 0.24, jenis: 'masuk', kategori: 'Kotak Amal', base: 315000, ket: 'Kotak amal Jumat' },
  { pos: 0.4, jenis: 'masuk', kategori: 'Infaq Jumat', base: 480000, ket: "Infaq Jumat ba'da sholat berjamaah" },
  { pos: 0.52, jenis: 'keluar', kategori: 'Listrik/Air', base: 268000, ket: 'Token listrik & iuran air PDAM' },
  { pos: 0.66, jenis: 'masuk', kategori: 'Kotak Amal', base: 290000, ket: 'Kotak amal Jumat' },
  { pos: 0.78, jenis: 'keluar', kategori: 'Kebersihan', base: 150000, ket: 'Honor petugas kebersihan mushola' },
  { pos: 0.88, jenis: 'keluar', kategori: 'Santunan', base: 300000, ket: 'Santunan jamaah lansia & dhuafa' },
  { pos: 1.0, jenis: 'masuk', kategori: 'Infaq Jumat', base: 610000, ket: 'Infaq Jumat & sedekah jamaah' },
]

const BULAN = [
  { monthsAgo: 0, mult: 1 },
  { monthsAgo: 1, mult: 0.92 },
  { monthsAgo: 2, mult: 0.86 },
]


/**
 * Membuat data contoh yang selalu relevan dengan tanggal hari ini (WIB):
 * transaksi 3 bulan terakhir, agenda & kegiatan rutin, serta pengaturan contoh.
 */
export function createDemoSeed(now = new Date()) {
  const wib = getWibParts(now)
  const todayStr = wib.dateStr
  const transaksi = []
  let counter = 0
  const nextId = (prefix) => `${prefix}_seed_${pad2(++counter)}`

  for (const { monthsAgo, mult } of BULAN) {
    const first = new Date(Date.UTC(wib.year, wib.month - 1 - monthsAgo, 1, 6))
    const year = first.getUTCFullYear()
    const month = first.getUTCMonth() + 1
    const lastDay = monthsAgo === 0 ? wib.day : daysInMonth(year, month)

    const items = [...TEMPLATE]
    if (monthsAgo === 1) {
      items.push({
        pos: 0.96,
        jenis: 'keluar',
        kategori: 'Lainnya',
        base: 175000,
        ket: 'Perbaikan kabel & sound system mushola',
      })
    }

    items.forEach((item, index) => {
      const day = Math.min(lastDay, Math.max(1, Math.round(item.pos * lastDay)))
      const tanggal = `${year}-${pad2(month)}-${pad2(day)}`
      const delta = (((index * 3 + monthsAgo * 2) % 5) - 2) * 5000
      const nominal = Math.max(5000, Math.round((item.base * mult + delta) / 5000) * 5000)
      const withNota = monthsAgo === 0 && item.kategori === 'Listrik/Air'
      transaksi.push({
        id: nextId('trx'),
        tanggal,
        jenis: item.jenis,
        kategori: item.kategori,
        nominal,
        keterangan: item.ket,
        url_nota: withNota
          ? sampleNotaUrl({ kategori: item.kategori, nominal, tanggal, keterangan: item.ket })
          : '',
        createdAt: `${tanggal}T${pad2(8 + ((index + monthsAgo) % 9))}:${pad2(
          (index * 11 + monthsAgo * 7) % 60,
        )}:00+07:00`,
        updatedAt: null,
      })
    })
  }

  const dow = weekdayOfStr(todayStr)
  const jadwal = []

  // Agenda rutin (tanpa tanggal) — selalu tampil di bagian Agenda.
  jadwal.push({
    id: 'jadwal_seed_agenda_1',
    tipe: 'agenda',
    judul: 'Rutinan Berjanjen',
    nama: 'Pengurus Mushola',
    tanggal: '',
    hari: 'Setiap Malam Jumat',
    waktu: '19:30',
    lokasi: 'Mushola Al-Hidayah',
    keterangan: 'Pembacaan Maulid Al-Barzanji, tahlil, dan doa bersama jamaah.',
    createdAt: `${todayStr}T07:10:00+07:00`,
  })
  jadwal.push({
    id: 'jadwal_seed_agenda_2',
    tipe: 'agenda',
    judul: 'Pengajian Rutin',
    nama: 'Pengurus Mushola',
    tanggal: '',
    hari: 'Setiap Ahad Pagi',
    waktu: '05:30',
    lokasi: 'Mushola Al-Hidayah',
    keterangan: 'Kajian tafsir dan fiqih untuk jamaah.',
    createdAt: `${todayStr}T07:11:00+07:00`,
  })

  // Agenda bertanggal.
  jadwal.push({
    id: 'jadwal_seed_agenda_3',
    tipe: 'agenda',
    judul: 'Kerja Bakti Bersih Mushola',
    nama: 'Seluruh Jamaah',
    tanggal: addDaysStr(todayStr, (7 - dow) % 7),
    hari: '',
    waktu: '07:00',
    lokasi: 'Mushola Al-Hidayah',
    keterangan:
      'Bersih-bersih ruang sholat, tempat wudhu, dan lingkungan sekitar. Mohon membawa peralatan kebersihan.',
    createdAt: `${todayStr}T07:12:00+07:00`,
  })
  jadwal.push({
    id: 'jadwal_seed_agenda_4',
    tipe: 'agenda',
    judul: 'Santunan & Kunjungan Dhuafa',
    nama: 'Pengurus Mushola',
    tanggal: addDaysStr(todayStr, 9),
    hari: '',
    waktu: '09:00',
    lokasi: 'Rumah jamaah di lingkungan RT 01–02',
    keterangan: 'Penyaluran santunan bulanan bagi jamaah lansia dan dhuafa.',
    createdAt: `${todayStr}T07:13:00+07:00`,
  })

  // Galeri foto kegiatan (mode demo).
  const galeri = [
    {
      id: 'galeri_seed_1',
      src: '/images/kegiatan-rutinan-berjanjen.jpg',
      judul: 'Rutinan Berjanjen',
    },
    {
      id: 'galeri_seed_2',
      src: '/images/kegiatan-pengajian.jpg',
      judul: 'Pengajian Rutin',
    },
    {
      id: 'galeri_seed_3',
      src: '/images/kegiatan-kerja-bakti.jpg',
      judul: 'Kerja Bakti',
    },
  ]

  // Peminjaman inventaris (mode demo).
  const pinjam = [
    {
      id: 'pinjam_seed_1',
      nama_peminjam: 'Warga RT 01',
      barang: 'Kursi panjang',
      tanggal_pinjam: todayStr,
      status_kembali: 'belum',
      createdAt: `${todayStr}T08:00:00+07:00`,
      updatedAt: null,
    },
    {
      id: 'pinjam_seed_2',
      nama_peminjam: 'Warga RT 03',
      barang: "Meja & Al-Qur'an",
      tanggal_pinjam: addDaysStr(todayStr, -2),
      status_kembali: 'kembali',
      createdAt: `${addDaysStr(todayStr, -2)}T08:00:00+07:00`,
      updatedAt: `${todayStr}T08:00:00+07:00`,
    },
  ]

  return {
    transaksi,
    jadwal,
    galeri,
    pinjam,
    pengaturan: { ...DEMO_PENGATURAN },
  }
}
