import {
  formatJamWib,
  formatRupiah,
  formatTanggal,
  formatTanggalBulanPanjang,
} from './format'
import { buildWeeklyReport, nominalOf } from './kas'

function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char],
  )
}

function rincianTable(list, { jenis, emptyText, total }) {
  if (!list.length) {
    return `<div class="empty">${escapeHtml(emptyText)}</div>`
  }

  const rows = list
    .map((item, index) => {
      const keterangan = String(item.keterangan || '').trim()
      return `<tr>
        <td class="num">${index + 1}</td>
        <td class="nowrap">${escapeHtml(formatTanggal(item.tanggal))}</td>
        <td>${escapeHtml(item.kategori || 'Lainnya')}</td>
        <td>${keterangan ? escapeHtml(keterangan) : '<span class="muted">—</span>'}</td>
        <td class="num nowrap">${escapeHtml(formatRupiah(nominalOf(item)))}</td>
      </tr>`
    })
    .join('')

  return `<table>
    <thead>
      <tr>
        <th class="num col-no">No</th>
        <th class="col-date">Tanggal</th>
        <th class="col-kat">Kategori</th>
        <th>Keterangan</th>
        <th class="num col-nom">Nominal</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
    <tfoot>
      <tr class="total total-${jenis}">
        <td colspan="4">Total ${jenis === 'masuk' ? 'Pemasukan' : 'Pengeluaran'} (${list.length} transaksi)</td>
        <td class="num nowrap">${escapeHtml(formatRupiah(total))}</td>
      </tr>
    </tfoot>
  </table>`
}

/**
 * Susun dokumen HTML laporan kas mingguan yang ramah cetak (A4).
 * Dipakai tombol "Cetak Laporan (PDF)" di halaman publik (window.print()).
 */
export function buildKasReportHtml({ transaksi = [], pengaturan = {}, today, now = new Date() }) {
  const report = buildWeeklyReport(transaksi, pengaturan, today, now)
  const nama = escapeHtml(report.nama)
  const alamat = escapeHtml((pengaturan.alamat || '').trim() || 'Cilacap, Jawa Tengah')
  const ketua = String(pengaturan.ketua || '').trim()
  const bendahara = String(pengaturan.bendahara || '').trim()
  const tempat = /cilacap/i.test(pengaturan.alamat || '') ? 'Cilacap' : ''
  const tanggalCetak = formatTanggalBulanPanjang(today)
  const waktuCetak = `${tempat ? `${tempat}, ` : ''}${tanggalCetak}`
  const selisihTanda = report.selisih < 0 ? '−' : '+'

  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Laporan Kas ${nama} — ${escapeHtml(report.periodeLabel)}</title>
<style>
  * { box-sizing: border-box; }
  html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body {
    margin: 0;
    background: #eef2ee;
    color: #0f172a;
    font-family: "Plus Jakarta Sans", "Segoe UI", Arial, Helvetica, sans-serif;
    font-size: 13px;
    line-height: 1.5;
  }

  /* Bilah pratinjau (tidak ikut tercetak) */
  .toolbar {
    position: sticky;
    top: 0;
    z-index: 10;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 12px 20px;
    background: #0f5132;
    color: #ffffff;
    font-size: 12px;
  }
  .toolbar p { margin: 0; color: #d1fae5; }
  .toolbar strong { color: #fde68a; }
  .toolbar button {
    border: 0;
    border-radius: 999px;
    background: #fbbf24;
    color: #0a3522;
    font: inherit;
    font-weight: 800;
    padding: 9px 18px;
    cursor: pointer;
    white-space: nowrap;
  }
  .toolbar button:hover { background: #fcd34d; }

  /* Lembar A4 */
  .sheet {
    width: 210mm;
    max-width: 100%;
    margin: 22px auto 40px;
    padding: 15mm 14mm 14mm;
    background: #ffffff;
    border-radius: 6px;
    box-shadow: 0 24px 60px -30px rgba(15, 81, 50, 0.45);
  }

  .head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 20px;
    padding-bottom: 14px;
    border-bottom: 3px solid #0f5132;
  }
  .eyebrow {
    margin: 0;
    color: #15803d;
    font-size: 9.5px;
    font-weight: 800;
    letter-spacing: 0.18em;
    text-transform: uppercase;
  }
  h1 {
    margin: 4px 0 0;
    color: #0a3522;
    font-size: 25px;
    line-height: 1.12;
    font-weight: 800;
    letter-spacing: -0.01em;
  }
  .sub { margin: 3px 0 0; color: #475569; font-size: 11.5px; }
  .sub strong { color: #0f5132; font-weight: 700; }
  .head-meta { flex-shrink: 0; text-align: right; }
  .pill {
    display: inline-block;
    padding: 4px 10px;
    border-radius: 999px;
    background: #fef3c7;
    color: #92400e;
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .meta-label {
    margin: 8px 0 0;
    color: #94a3b8;
    font-size: 8.5px;
    font-weight: 800;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }
  .meta-value { margin: 1px 0 0; color: #0f172a; font-size: 12.5px; font-weight: 700; }

  .summary {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-top: 14px;
  }
  .stat {
    padding: 10px 11px;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    background: #f8fafc;
  }
  .stat-label {
    margin: 0;
    color: #64748b;
    font-size: 8.5px;
    font-weight: 800;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  .stat-value { margin: 3px 0 0; font-size: 15px; font-weight: 800; line-height: 1.2; color: #0f172a; }
  .stat-value.in { color: #15803d; }
  .stat-value.out { color: #b45309; }
  .stat-note { margin: 2px 0 0; color: #94a3b8; font-size: 9.5px; font-weight: 600; }
  .stat.highlight {
    border-color: #0f5132;
    background: #0f5132;
  }
  .stat.highlight .stat-label { color: #fde68a; }
  .stat.highlight .stat-value { color: #ffffff; }
  .stat.highlight .stat-note { color: #bbf7d0; }

  .block { margin-top: 16px; }
  .block-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 6px;
  }
  h2 {
    margin: 0;
    color: #0a3522;
    font-size: 13.5px;
    font-weight: 800;
  }
  .block-head span { color: #64748b; font-size: 10.5px; font-weight: 700; }

  table { width: 100%; border-collapse: collapse; font-size: 10.8px; }
  thead { display: table-header-group; }
  th {
    padding: 6px 8px;
    background: #f0fdf4;
    border-bottom: 1px solid #bbf7d0;
    color: #166534;
    font-size: 8.5px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-align: left;
    text-transform: uppercase;
  }
  td {
    padding: 5.5px 8px;
    border-bottom: 1px solid #eef2f6;
    vertical-align: top;
    color: #1e293b;
  }
  tr { break-inside: avoid; }
  .num { text-align: right; font-variant-numeric: tabular-nums; }
  .nowrap { white-space: nowrap; }
  .col-no { width: 26px; }
  .col-date { width: 78px; }
  .col-kat { width: 104px; }
  .col-nom { width: 104px; }
  .muted { color: #cbd5e1; }
  tfoot td {
    border-top: 2px solid #0f5132;
    border-bottom: 0;
    padding-top: 6px;
    font-weight: 800;
    color: #0a3522;
  }
  tfoot .total-masuk td:last-child { color: #15803d; }
  tfoot .total-keluar td:last-child { color: #b45309; }

  .empty {
    padding: 12px 14px;
    border: 1px dashed #cbd5e1;
    border-radius: 10px;
    background: #f8fafc;
    color: #64748b;
    font-size: 11px;
    font-weight: 600;
    text-align: center;
  }

  .sign {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 28px;
    margin-top: 22px;
    break-inside: avoid;
  }
  .sign-col { text-align: center; font-size: 11.5px; color: #334155; }
  .sign-col p { margin: 0; }
  .sign-col .role { font-weight: 700; color: #0f172a; }
  .sign-space { height: 52px; }
  .sign-name {
    display: inline-block;
    min-width: 180px;
    padding-top: 4px;
    border-top: 1px solid #94a3b8;
    color: #0a3522;
    font-weight: 800;
  }
  .sign-name.empty-name { color: #94a3b8; font-weight: 600; }

  .foot {
    margin-top: 18px;
    padding-top: 9px;
    border-top: 1px solid #e2e8f0;
    color: #94a3b8;
    font-size: 9.5px;
    line-height: 1.6;
  }
  .foot p { margin: 0; }

  @page { size: A4; margin: 13mm 12mm; }
  @media print {
    html, body { background: #ffffff !important; }
    body { font-size: 11px; }
    .toolbar { display: none !important; }
    .sheet {
      width: auto;
      max-width: none;
      margin: 0;
      padding: 0;
      border-radius: 0;
      box-shadow: none;
    }
    .summary, .block, .sign, .stat { break-inside: avoid; }
    h1, h2 { break-after: avoid; }
    .block tbody tr:first-child { break-before: avoid; }
  }
  @media (max-width: 640px) {
    .toolbar { flex-direction: column; align-items: stretch; text-align: center; }
    .sheet { margin: 12px auto; padding: 22px 16px; border-radius: 0; }
    .head { flex-direction: column; }
    .head-meta { text-align: left; }
    .summary { grid-template-columns: repeat(2, 1fr); }
    .sign { gap: 12px; }
  }
</style>
</head>
<body>
  <div class="toolbar">
    <p><strong>Pratinjau cetak</strong> — pilih tombol cetak, lalu gunakan tujuan <em>Simpan sebagai PDF</em> untuk menyimpan laporan.</p>
    <button type="button" onclick="window.print()">Cetak / Simpan PDF</button>
  </div>

  <main class="sheet">
    <header class="head">
      <div>
        <p class="eyebrow">Mushola Al-Hidayah · Laporan Keuangan</p>
        <h1>Laporan Kas Mushola Al-Hidayah</h1>
        <p class="sub"><strong>${nama}</strong></p>
        <p class="sub">${alamat}</p>
      </div>
      <div class="head-meta">
        <span class="pill">Mingguan · 7 Hari Terakhir</span>
        <p class="meta-label">Periode Laporan</p>
        <p class="meta-value">${escapeHtml(report.periodeLabel)}</p>
      </div>
    </header>

    <section class="summary" aria-label="Ringkasan kas">
      <div class="stat">
        <p class="stat-label">Saldo Awal</p>
        <p class="stat-value">${escapeHtml(formatRupiah(report.saldoAwal))}</p>
        <p class="stat-note">Sebelum periode</p>
      </div>
      <div class="stat">
        <p class="stat-label">Pemasukan</p>
        <p class="stat-value in">+ ${escapeHtml(formatRupiah(report.masuk))}</p>
        <p class="stat-note">${report.masukList.length} transaksi</p>
      </div>
      <div class="stat">
        <p class="stat-label">Pengeluaran</p>
        <p class="stat-value out">− ${escapeHtml(formatRupiah(report.keluar))}</p>
        <p class="stat-note">${report.keluarList.length} transaksi</p>
      </div>
      <div class="stat highlight">
        <p class="stat-label">Saldo Akhir</p>
        <p class="stat-value">${escapeHtml(formatRupiah(report.saldoAkhir))}</p>
        <p class="stat-note">Selisih ${selisihTanda} ${escapeHtml(formatRupiah(Math.abs(report.selisih)))}</p>
      </div>
    </section>

    <section class="block">
      <div class="block-head">
        <h2>Rincian Pemasukan</h2>
        <span>${report.masukList.length} transaksi</span>
      </div>
      ${rincianTable(report.masukList, {
        jenis: 'masuk',
        emptyText: 'Belum ada transaksi pemasukan pada periode ini.',
        total: report.masuk,
      })}
    </section>

    <section class="block">
      <div class="block-head">
        <h2>Rincian Pengeluaran</h2>
        <span>${report.keluarList.length} transaksi</span>
      </div>
      ${rincianTable(report.keluarList, {
        jenis: 'keluar',
        emptyText: 'Belum ada transaksi pengeluaran pada periode ini.',
        total: report.keluar,
      })}
    </section>

    <section class="sign" aria-label="Pengesahan">
      <div class="sign-col">
        <p>Mengetahui,</p>
        <p class="role">Ketua DKM</p>
        <div class="sign-space"></div>
        <p class="sign-name${ketua ? '' : ' empty-name'}">${ketua ? escapeHtml(ketua) : '(................................)'}</p>
      </div>
      <div class="sign-col">
        <p>${escapeHtml(waktuCetak)}</p>
        <p class="role">Bendahara</p>
        <div class="sign-space"></div>
        <p class="sign-name${bendahara ? '' : ' empty-name'}">${bendahara ? escapeHtml(bendahara) : '(................................)'}</p>
      </div>
    </section>

    <footer class="foot">
      <p>Dicetak otomatis dari sistem Mushola Al-Hidayah pada ${escapeHtml(formatTanggalBulanPanjang(today))} pukul ${escapeHtml(formatJamWib(now))}.</p>
      <p>Laporan berisi transaksi 7 hari terakhir (${escapeHtml(report.periodeLabel)}) dan dapat diverifikasi oleh jamaah.</p>
    </footer>
  </main>
</body>
</html>`
}

/**
 * Buka jendela pratinjau laporan kas lalu panggil window.print().
 * Mengembalikan `false` bila pop-up diblokir browser.
 */
export function openKasReportPrint({ transaksi, pengaturan, today, now = new Date() }) {
  if (typeof window === 'undefined') return false
  const win = window.open('', '_blank', 'width=960,height=1040')
  if (!win) return false

  win.document.open()
  win.document.write(buildKasReportHtml({ transaksi, pengaturan, today, now }))
  win.document.close()
  win.focus()

  window.setTimeout(() => {
    try {
      win.print()
    } catch {
      // Pengguna tetap dapat menekan tombol "Cetak / Simpan PDF" di jendela pratinjau.
    }
  }, 500)

  return true
}
