import { jsPDF } from 'jspdf'
import type { PengirimanDetail } from '../api'

type Warna = [number, number, number]

// Warna mengikuti token tema aplikasi (src/assets/tailwind.css): hijau utama, satu aksen lime, netral kehijauan.
const HIJAU: Warna = [22, 99, 72]
const TEKS: Warna = [32, 56, 45]
const TEKS_REDUP: Warna = [93, 112, 98]
const LIMA: Warna = [217, 237, 146]
const LATAR: Warna = [247, 250, 245]
const AKSEN_MUDA: Warna = [232, 242, 234]
const GARIS: Warna = [215, 226, 212]
const PUTIH: Warna = [255, 255, 255]

const LEBAR = 210
const TINGGI = 297
const MARGIN = 14
const ISI = LEBAR - MARGIN * 2

const waktu = (iso?: string | null) => iso
  ? new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
  : '-'
const tanggal = (iso?: string | null) => iso
  ? new Date(iso).toLocaleDateString('id-ID', { dateStyle: 'full' })
  : '-'
const angka = (n?: number | null) => n === null || n === undefined ? '-' : n.toLocaleString('id-ID')
const label = (s?: string | null) => s ? s.replaceAll('_', ' ').toLowerCase().replace(/^\w/, c => c.toUpperCase()) : '-'

const isi = (doc: jsPDF, w: Warna) => doc.setFillColor(w[0], w[1], w[2])
const garis = (doc: jsPDF, w: Warna) => doc.setDrawColor(w[0], w[1], w[2])
const teks = (doc: jsPDF, w: Warna) => doc.setTextColor(w[0], w[1], w[2])

function kartu(doc: jsPDF, x: number, y: number, w: number, judul: string, baris: [string, string][]): number {
  const tinggi = 12 + baris.length * 6.2 + 2
  garis(doc, GARIS)
  isi(doc, LATAR)
  doc.roundedRect(x, y, w, tinggi, 2, 2, 'FD')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9.5)
  teks(doc, HIJAU)
  doc.text(judul, x + 4, y + 7)
  garis(doc, GARIS)
  doc.line(x + 4, y + 9.5, x + w - 4, y + 9.5)
  let yy = y + 15.5
  for (const [k, v] of baris) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    teks(doc, TEKS_REDUP)
    doc.text(k, x + 4, yy)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    teks(doc, TEKS)
    doc.text(doc.splitTextToSize(v || '-', w - 38)[0] as string, x + 33, yy)
    yy += 6.2
  }
  return tinggi
}

export function buatSuratJalanPdf(d: PengirimanDetail, logo?: string): jsPDF {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })

  // Header: logo SIMBG + nama modul di kiri, judul dokumen di kanan
  isi(doc, HIJAU)
  doc.rect(0, 0, LEBAR, 28, 'F')
  isi(doc, LIMA)
  doc.rect(0, 28, LEBAR, 1.6, 'F')
  isi(doc, PUTIH)
  doc.roundedRect(MARGIN, 6, 16, 16, 3, 3, 'F')
  if (logo) doc.addImage(logo, 'PNG', MARGIN + 1.5, 7.5, 13, 13)
  teks(doc, PUTIH)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(17)
  doc.text('SIMBG', MARGIN + 21, 14.5)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  doc.text('Distribusi Porsi (MBG3)', MARGIN + 21, 20)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(17)
  doc.text('SURAT JALAN', LEBAR - MARGIN, 14.5, { align: 'right' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.text(`Dicetak ${waktu(new Date().toISOString())}`, LEBAR - MARGIN, 20, { align: 'right' })

  // Nomor pengiriman dan status
  teks(doc, TEKS_REDUP)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  doc.text('Nomor pengiriman', MARGIN, 40)
  teks(doc, TEKS)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(21)
  doc.text(d.id, MARGIN, 49)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  teks(doc, TEKS_REDUP)
  doc.text(`Jadwal ${d.jadwalId}, ${tanggal(d.tanggalDistribusi)}`, MARGIN, 55)

  const statusTeks = label(d.status)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  const lebarStatus = doc.getTextWidth(statusTeks) + 9
  isi(doc, AKSEN_MUDA)
  garis(doc, HIJAU)
  doc.roundedRect(LEBAR - MARGIN - lebarStatus, 39, lebarStatus, 8, 2, 2, 'FD')
  teks(doc, HIJAU)
  doc.text(statusTeks, LEBAR - MARGIN - lebarStatus / 2, 44.4, { align: 'center' })

  // Kotak kode konfirmasi
  const yKode = 62
  isi(doc, AKSEN_MUDA)
  garis(doc, HIJAU)
  doc.setLineWidth(0.5)
  doc.setLineDashPattern([2, 1.5], 0)
  doc.roundedRect(MARGIN, yKode, ISI, 25, 2.5, 2.5, 'FD')
  doc.setLineDashPattern([], 0)
  doc.setLineWidth(0.2)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  teks(doc, TEKS_REDUP)
  doc.text('Kode konfirmasi penerimaan', MARGIN + 6, yKode + 7.5)
  doc.setFont('courier', 'bold')
  doc.setFontSize(26)
  teks(doc, HIJAU)
  doc.text((d.kodeKonfirmasi ?? '-').split('').join(' '), MARGIN + 6, yKode + 19)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  teks(doc, TEKS)
  doc.text(doc.splitTextToSize('Serahkan kode ini kepada operator sekolah untuk konfirmasi penerimaan. Kode terdiri dari 6 huruf kapital dan angka.', 78), LEBAR - MARGIN - 82, yKode + 9.5)

  // Kartu informasi
  const w = (ISI - 6) / 2
  let y = 95
  const t1 = kartu(doc, MARGIN, y, w, 'Dapur pengirim', [
    ['Nama dapur', d.dapur?.namaDapur ?? '-'],
    ['ID dapur', d.dapur?.id ?? '-'],
    ['Wilayah', d.dapur?.wilayah ?? '-'],
    ['Penanggung jawab', d.dapur?.namaPenanggungJawab ?? '-'],
    ['Telepon', d.dapur?.telepon ?? '-'],
  ])
  const t2 = kartu(doc, MARGIN + w + 6, y, w, 'Sekolah tujuan', [
    ['Nama sekolah', d.sekolah.namaSekolah],
    ['NPSN', d.sekolah.npsn],
    ['Jenjang', d.sekolah.jenjang],
    ['Kontak', d.sekolah.namaKontak ?? '-'],
    ['Telepon', d.sekolah.teleponKontak ?? '-'],
  ])
  y += Math.max(t1, t2) + 5
  const a1 = kartu(doc, MARGIN, y, w, 'Kurir dan kendaraan', [
    ['Kurir', d.kurir?.nama ?? '-'],
    ['Telepon', d.kurir?.telepon ?? '-'],
    ['Kendaraan', d.kurir?.jenisKendaraan ?? '-'],
    ['Plat nomor', d.kurir?.platNomor ?? '-'],
  ])
  const a2 = kartu(doc, MARGIN + w + 6, y, w, 'Waktu pengiriman', [
    ['Berangkat', waktu(d.waktuBerangkat)],
    ['Batas tiba', waktu(d.batasWaktuTiba)],
    ['Diterima', waktu(d.waktuDiterima)],
    ['Lama perjalanan', d.lamaPerjalananMenit === null || d.lamaPerjalananMenit === undefined ? '-' : `${d.lamaPerjalananMenit} menit`],
  ])
  y += Math.max(a1, a2) + 6

  // Ringkasan porsi
  const kolom = ['Porsi dikirim', 'Porsi diterima', 'Porsi terbuang', 'Kondisi']
  const nilai = [angka(d.jumlahPorsiDikirim), angka(d.jumlahPorsiDiterima), angka(d.porsiTerbuang), label(d.kondisiPenerimaan)]
  const lk = ISI / kolom.length
  isi(doc, HIJAU)
  doc.roundedRect(MARGIN, y, ISI, 8, 2, 2, 'F')
  doc.rect(MARGIN, y + 4, ISI, 4, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  teks(doc, PUTIH)
  kolom.forEach((k, i) => doc.text(k, MARGIN + lk * i + lk / 2, y + 5.4, { align: 'center' }))
  garis(doc, GARIS)
  isi(doc, PUTIH)
  doc.rect(MARGIN, y + 8, ISI, 14, 'FD')
  teks(doc, TEKS)
  nilai.forEach((n, i) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(i === 3 ? 11 : 16)
    doc.text(n, MARGIN + lk * i + lk / 2, y + 17.5, { align: 'center' })
    if (i > 0) doc.line(MARGIN + lk * i, y + 8, MARGIN + lk * i, y + 22)
  })
  y += 29

  // Catatan
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9.5)
  teks(doc, HIJAU)
  doc.text('Catatan', MARGIN, y)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  teks(doc, TEKS)
  const barisCatatan = doc.splitTextToSize(d.catatanPenerimaan || 'Tidak ada catatan.', ISI).slice(0, 3) as string[]
  doc.text(barisCatatan, MARGIN, y + 5.5)
  y += 5.5 + barisCatatan.length * 4.5 + 4

  // Tanda tangan
  const yTtd = Math.max(y, 218)
  const lebarTtd = (ISI - 10) / 2
  const ttd: [string, string][] = [['Pengirim (Kurir)', d.kurir?.nama ?? ''], ['Penerima (Sekolah)', d.namaPenerimaSekolah ?? '']]
  ttd.forEach(([judul, nama], i) => {
    const x = MARGIN + i * (lebarTtd + 10)
    garis(doc, GARIS)
    isi(doc, LATAR)
    doc.roundedRect(x, yTtd, lebarTtd, 40, 2, 2, 'FD')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9.5)
    teks(doc, HIJAU)
    doc.text(judul, x + 4, yTtd + 7)
    garis(doc, HIJAU)
    doc.line(x + 4, yTtd + 33, x + lebarTtd - 4, yTtd + 33)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.5)
    teks(doc, TEKS_REDUP)
    doc.text(nama ? `( ${nama} )` : '( nama jelas )', x + lebarTtd / 2, yTtd + 37.5, { align: 'center' })
  })

  // Footer
  isi(doc, LIMA)
  doc.rect(0, TINGGI - 12, LEBAR, 0.8, 'F')
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  teks(doc, TEKS_REDUP)
  doc.text(`${d.id} | ${d.sekolah.namaSekolah}`, MARGIN, TINGGI - 6)
  doc.text('Dokumen ini dihasilkan otomatis oleh SIMBG', LEBAR - MARGIN, TINGGI - 6, { align: 'right' })
  return doc
}

async function muatLogo(): Promise<string | undefined> {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}assets/logo-bgn.png`)
    if (!res.ok) return undefined
    const blob = await res.blob()
    return await new Promise<string>((ok, gagal) => {
      const r = new FileReader()
      r.onload = () => ok(String(r.result))
      r.onerror = () => gagal(r.error)
      r.readAsDataURL(blob)
    })
  } catch { return undefined }
}

export async function unduhSuratJalan(d: PengirimanDetail): Promise<void> {
  buatSuratJalanPdf(d, await muatLogo()).save(`SuratJalan-${d.id}.pdf`)
}
