import { jsPDF } from 'jspdf'
import type { PengirimanDetail } from '../api'

const LEBAR = 210
const TINGGI = 297
const MARGIN = 14
const ISI = LEBAR - MARGIN * 2

const waktu = (iso?: string | null) => iso
  ? new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
  : '—'
const tanggal = (iso?: string | null) => iso
  ? new Date(iso).toLocaleDateString('id-ID', { dateStyle: 'full' })
  : '—'
const angka = (n?: number | null) => n === null || n === undefined ? '—' : n.toLocaleString('id-ID')
const label = (s?: string | null) => s ? s.replaceAll('_', ' ').toLowerCase().replace(/^\w/, c => c.toUpperCase()) : '—'

function kartu(doc: jsPDF, x: number, y: number, w: number, judul: string, baris: [string, string][]): number {
  const tinggi = 11 + baris.length * 6.2 + 2
  doc.setDrawColor(210, 210, 210)
  doc.setFillColor(250, 250, 250)
  doc.roundedRect(x, y, w, tinggi, 1.5, 1.5, 'FD')
  doc.setFillColor(225, 6, 0)
  doc.rect(x, y + 3, 1.2, 5, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(0, 0, 0)
  doc.text(judul.toUpperCase(), x + 4, y + 7)
  let yy = y + 13.5
  for (const [k, v] of baris) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(110, 110, 110)
    doc.text(k, x + 4, yy)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    doc.setTextColor(0, 0, 0)
    doc.text(doc.splitTextToSize(v || '—', w - 38)[0] as string, x + 32, yy)
    yy += 6.2
  }
  return tinggi
}

export function buatSuratJalanPdf(d: PengirimanDetail): jsPDF {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })

  // Header
  doc.setFillColor(0, 0, 0)
  doc.rect(0, 0, LEBAR, 26, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.text('SURAT JALAN', MARGIN, 14)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text('Distribusi Porsi Makan Bergizi Gratis', MARGIN, 20.5)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text('SIMBG · MBG3', LEBAR - MARGIN, 14, { align: 'right' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.text(`Dicetak ${waktu(new Date().toISOString())}`, LEBAR - MARGIN, 20.5, { align: 'right' })
  doc.setFillColor(225, 6, 0)
  doc.rect(0, 26, LEBAR, 1.8, 'F')

  // Nomor + status
  doc.setTextColor(110, 110, 110)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.text('NOMOR PENGIRIMAN', MARGIN, 38)
  doc.setTextColor(0, 0, 0)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.text(d.id, MARGIN, 47)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(90, 90, 90)
  doc.text(`Jadwal ${d.jadwalId} · ${tanggal(d.tanggalDistribusi)}`, MARGIN, 53)

  const statusTeks = label(d.status)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  const lebarStatus = doc.getTextWidth(statusTeks) + 8
  doc.setFillColor(0, 0, 0)
  doc.roundedRect(LEBAR - MARGIN - lebarStatus, 38, lebarStatus, 8, 4, 4, 'F')
  doc.setTextColor(255, 255, 255)
  doc.text(statusTeks, LEBAR - MARGIN - lebarStatus / 2, 43.4, { align: 'center' })

  // Kotak kode konfirmasi
  const yKode = 60
  doc.setDrawColor(0, 0, 0)
  doc.setLineWidth(0.6)
  doc.setLineDashPattern([2, 1.5], 0)
  doc.roundedRect(MARGIN, yKode, ISI, 24, 2, 2, 'S')
  doc.setLineDashPattern([], 0)
  doc.setLineWidth(0.2)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(110, 110, 110)
  doc.text('KODE KONFIRMASI PENERIMAAN', MARGIN + 6, yKode + 7)
  doc.setFont('courier', 'bold')
  doc.setFontSize(26)
  doc.setTextColor(0, 0, 0)
  doc.text((d.kodeKonfirmasi ?? '—').split('').join(' '), MARGIN + 6, yKode + 18)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(90, 90, 90)
  doc.text(doc.splitTextToSize('Serahkan kode ini kepada operator sekolah untuk konfirmasi penerimaan. Kode terdiri dari huruf kapital dan angka (6 karakter).', 78), LEBAR - MARGIN - 82, yKode + 9)

  // Kartu info
  const w = (ISI - 6) / 2
  let y = 92
  const t1 = kartu(doc, MARGIN, y, w, 'Dapur pengirim', [
    ['Nama dapur', d.dapur?.namaDapur ?? '—'],
    ['ID dapur', d.dapur?.id ?? '—'],
    ['Wilayah', d.dapur?.wilayah ?? '—'],
    ['Penanggung jawab', d.dapur?.namaPenanggungJawab ?? '—'],
    ['Telepon', d.dapur?.telepon ?? '—'],
  ])
  const t2 = kartu(doc, MARGIN + w + 6, y, w, 'Sekolah tujuan', [
    ['Nama sekolah', d.sekolah.namaSekolah],
    ['NPSN', d.sekolah.npsn],
    ['Jenjang', d.sekolah.jenjang],
    ['Kontak', d.sekolah.namaKontak ?? '—'],
    ['Telepon', d.sekolah.teleponKontak ?? '—'],
  ])
  y += Math.max(t1, t2) + 5
  const a1 = kartu(doc, MARGIN, y, w, 'Kurir & kendaraan', [
    ['Kurir', d.kurir?.nama ?? '—'],
    ['Telepon', d.kurir?.telepon ?? '—'],
    ['Kendaraan', d.kurir?.jenisKendaraan ?? '—'],
    ['Plat nomor', d.kurir?.platNomor ?? '—'],
  ])
  const a2 = kartu(doc, MARGIN + w + 6, y, w, 'Waktu pengiriman', [
    ['Berangkat', waktu(d.waktuBerangkat)],
    ['Batas tiba', waktu(d.batasWaktuTiba)],
    ['Diterima', waktu(d.waktuDiterima)],
    ['Lama perjalanan', d.lamaPerjalananMenit === null || d.lamaPerjalananMenit === undefined ? '—' : `${d.lamaPerjalananMenit} menit`],
  ])
  y += Math.max(a1, a2) + 6

  // Tabel porsi
  const kolom: [string, number][] = [['PORSI DIKIRIM', 0], ['PORSI DITERIMA', 1], ['PORSI TERBUANG', 2], ['KONDISI', 3]]
  const nilai = [angka(d.jumlahPorsiDikirim), angka(d.jumlahPorsiDiterima), angka(d.porsiTerbuang), label(d.kondisiPenerimaan)]
  const lk = ISI / kolom.length
  doc.setFillColor(0, 0, 0)
  doc.rect(MARGIN, y, ISI, 8, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  doc.setTextColor(255, 255, 255)
  kolom.forEach(([k, i]) => doc.text(k, MARGIN + lk * i + lk / 2, y + 5.3, { align: 'center' }))
  doc.setDrawColor(210, 210, 210)
  doc.rect(MARGIN, y + 8, ISI, 14, 'S')
  doc.setTextColor(0, 0, 0)
  kolom.forEach(([, i]) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(i === 3 ? 11 : 16)
    doc.text(nilai[i] as string, MARGIN + lk * i + lk / 2, y + 17.5, { align: 'center' })
    if (i > 0) doc.line(MARGIN + lk * i, y + 8, MARGIN + lk * i, y + 22)
  })
  y += 28

  // Catatan
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(0, 0, 0)
  doc.text('CATATAN', MARGIN, y)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(60, 60, 60)
  const catatan = d.catatanPenerimaan || 'Tidak ada catatan.'
  const barisCatatan = doc.splitTextToSize(catatan, ISI).slice(0, 3) as string[]
  doc.text(barisCatatan, MARGIN, y + 5.5)
  y += 5.5 + barisCatatan.length * 4.5 + 4

  // Tanda tangan
  const yTtd = Math.max(y, 218)
  const lebarTtd = (ISI - 10) / 2
  const ttd: [string, string][] = [['Pengirim (Kurir)', d.kurir?.nama ?? ''], ['Penerima (Sekolah)', d.namaPenerimaSekolah ?? '']]
  ttd.forEach(([judul, nama], i) => {
    const x = MARGIN + i * (lebarTtd + 10)
    doc.setDrawColor(210, 210, 210)
    doc.roundedRect(x, yTtd, lebarTtd, 40, 1.5, 1.5, 'S')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.setTextColor(0, 0, 0)
    doc.text(judul, x + 4, yTtd + 7)
    doc.setDrawColor(0, 0, 0)
    doc.line(x + 4, yTtd + 33, x + lebarTtd - 4, yTtd + 33)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(90, 90, 90)
    doc.text(nama ? `( ${nama} )` : '( nama jelas )', x + lebarTtd / 2, yTtd + 37.5, { align: 'center' })
  })

  // Footer
  doc.setFillColor(225, 6, 0)
  doc.rect(0, TINGGI - 12, LEBAR, 0.8, 'F')
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.5)
  doc.setTextColor(110, 110, 110)
  doc.text(`${d.id} · ${d.sekolah.namaSekolah}`, MARGIN, TINGGI - 6)
  doc.text('Dokumen ini dihasilkan otomatis oleh SIMBG', LEBAR - MARGIN, TINGGI - 6, { align: 'right' })
  return doc
}

export function unduhSuratJalan(d: PengirimanDetail): void {
  buatSuratJalanPdf(d).save(`SuratJalan-${d.id}.pdf`)
}
