import { describe, expect, it } from 'vitest'
import { buatKartuPdf } from '@/modules/mbg2/utils/kartu'
import type { PenerimaDetail } from '@/modules/mbg2/types/api'

const penerima: PenerimaDetail = {
  id: 'PNR0001',
  nama: 'Anak Uji',
  nisn: '0000000011',
  rombelId: 'RBL0001',
  namaRombel: 'Kelas 4A',
  namaSekolah: 'SDN Menteng 01',
  jenisKelamin: 'L',
  kondisiKhusus: 'TIDAK_ADA',
  status: 'AKTIF',
  tanggalPengajuan: '2026-10-01T08:00:00.000+07:00',
  sekolahId: 'SKL0001',
  tanggalLahir: '2015-03-01',
  keterangan: null,
  tanggalVerifikasi: '2026-10-02T08:00:00.000+07:00',
  tanggalAktivasi: '2026-10-03T08:00:00.000+07:00',
  petugasVerifikasi: null,
  createdAt: '2026-10-01T08:00:00.000+07:00',
  updatedAt: '2026-10-03T08:00:00.000+07:00',
  riwayat: [],
}

describe('buatKartuPdf', () => {
  it('membuat satu halaman PDF berukuran kartu', () => {
    const dokumen = buatKartuPdf(penerima)
    expect(dokumen.getNumberOfPages()).toBe(1)
    const ukuran = dokumen.internal.pageSize
    expect(ukuran.getWidth()).toBeCloseTo(120)
    expect(ukuran.getHeight()).toBeCloseTo(76)
  })

  it('menghasilkan berkas PDF yang valid', () => {
    const keluaran = buatKartuPdf(penerima).output('arraybuffer')
    const awal = new TextDecoder().decode(keluaran.slice(0, 5))
    expect(awal).toBe('%PDF-')
  })
})
