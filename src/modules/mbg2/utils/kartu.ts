import { jsPDF } from 'jspdf'
import { formatDate } from '@/lib/format'
import { labelJenisKelamin, labelKondisiKhusus } from '@/modules/mbg2/utils/format'
import type { PenerimaDetail } from '@/modules/mbg2/types/api'

const LEBAR = 120
const TINGGI = 76

export function buatKartuPdf(penerima: PenerimaDetail): jsPDF {
  const dokumen = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [TINGGI, LEBAR] })

  dokumen.setFillColor(0, 0, 0)
  dokumen.rect(0, 0, LEBAR, 16, 'F')
  dokumen.setTextColor(255, 255, 255)
  dokumen.setFont('helvetica', 'bold')
  dokumen.setFontSize(13)
  dokumen.text('KARTU PENERIMA MBG', 8, 10.5)
  dokumen.setFont('helvetica', 'normal')
  dokumen.setFontSize(8)
  dokumen.text('SIMBG', LEBAR - 8, 10.5, { align: 'right' })

  dokumen.setFillColor(225, 6, 0)
  dokumen.rect(0, 16, LEBAR, 1.5, 'F')

  dokumen.setTextColor(0, 0, 0)
  dokumen.setFont('helvetica', 'bold')
  dokumen.setFontSize(14)
  dokumen.text(penerima.nama, 8, 29, { maxWidth: LEBAR - 16 })

  const baris: [string, string][] = [
    ['ID', penerima.id],
    ['NISN', penerima.nisn],
    ['Sekolah', penerima.namaSekolah],
    ['Rombel', penerima.namaRombel],
    ['Jenis kelamin', labelJenisKelamin[penerima.jenisKelamin]],
    ['Kondisi khusus', labelKondisiKhusus[penerima.kondisiKhusus]],
    ['Aktif sejak', formatDate(penerima.tanggalAktivasi)],
  ]

  dokumen.setFontSize(8.5)
  let y = 38
  for (const [label, nilai] of baris) {
    dokumen.setFont('helvetica', 'normal')
    dokumen.setTextColor(90, 90, 90)
    dokumen.text(label, 8, y)
    dokumen.setFont('helvetica', 'bold')
    dokumen.setTextColor(0, 0, 0)
    dokumen.text(nilai, 38, y, { maxWidth: LEBAR - 46 })
    y += 5.2
  }

  return dokumen
}

export function unduhKartu(penerima: PenerimaDetail): void {
  buatKartuPdf(penerima).save(`Kartu-${penerima.id}.pdf`)
}
