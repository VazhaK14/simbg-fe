import { describe, expect, it } from 'vitest'
import {
  bahanBakuSchema,
  kelompokSasaranSchema,
  menuSiklusSchema,
  resepSchema,
  sekolahSchema,
  statistikSchema,
} from '../api/schema'

describe('adapter kontrak API SIMBG 1', () => {
  it('membaca nama field target gizi dari KelompokSasaranResponse Backend', () => {
    const result = kelompokSasaranSchema.parse({
      id: 'KLS02',
      kode: 'SD',
      nama: 'Peserta Didik SD',
      targetKaloriMin: 500,
      targetKaloriMax: 600,
      targetProteinMin: 15,
      targetLemakMax: 25,
      targetKarbohidratMin: 70,
      targetKarbohidratMax: 90,
    })

    expect(result.targetKaloriMin).toBe(500)
    expect(result.targetKaloriMax).toBe(600)
    expect(result.targetProteinMin).toBe(15)
  })

  it('menormalkan status bahan dan memetakan kaloriPerSatuan ke alias tampilan', () => {
    const result = bahanBakuSchema.parse({
      id: 'BHN0001',
      nama: 'Beras',
      kategori: 'Karbohidrat',
      satuan: 'GRAM',
      hargaPerSatuan: 15,
      kaloriPerSatuan: 3.6,
      proteinPerSatuan: 0.07,
      lemakPerSatuan: 0.01,
      karbohidratPerSatuan: 0.8,
      status: 'Tersedia',
      dapurId: 'DPR0001',
    })

    expect(result.status).toBe('TERSEDIA')
    expect(result.energi).toBe(3.6)
    expect(result.protein).toBe(0.07)
  })

  it('menormalkan status, waktu makan, dan komposisi resep dari DTO Backend', () => {
    const result = resepSchema.parse({
      id: 'RSP0001',
      kelompokSasaranId: 'KLS01',
      kelompokSasaranNama: 'Peserta Didik PAUD/TK/RA',
      namaMenu: 'Nasi Tim',
      waktuMakan: 'Sarapan',
      deskripsi: 'Menu pagi',
      targetPorsi: 100,
      kaloriPerPorsi: 491.8,
      proteinPerPorsi: 20.77,
      lemakPerPorsi: 8.06,
      karbohidratPerPorsi: 83,
      biayaPerPorsi: 4110,
      status: 'Layak',
      dipakaiMenuDisetujui: false,
      dapurId: 'DPR0001',
      listOfResepBahan: [{
        id: 'RSB0001',
        bahanId: 'BHN0001',
        bahanNama: 'Beras',
        satuan: 'GRAM',
        hargaPerSatuan: 15,
        jumlah: 100,
        hargaTotal: 1500,
      }],
    })

    expect(result.status).toBe('LAYAK')
    expect(result.waktuMakan).toBe('SARAPAN')
    expect(result.energi).toBe(491.8)
    expect(result.bahan[0]!.bahanBakuId).toBe('BHN0001')
    expect(result.bahan[0]!.subtotal).toBe(1500)
  })

  it('memetakan properti MenuSiklusResponse dan status title-case', () => {
    const result = menuSiklusSchema.parse({
      id: 'MNS0001',
      kelompokSasaranId: 'KLS01',
      kelompokSasaranNama: 'PAUD',
      resepId: 'RSP0001',
      resepNamaMenu: 'Nasi Tim',
      resepWaktuMakan: 'Sarapan',
      tanggal: '2026-11-27',
      targetPenerima: 100,
      biayaPerPorsi: 4000,
      kaloriPerPorsi: 450,
      proteinPerPorsi: 20,
      lemakPerPorsi: 10,
      karbohidratPerPorsi: 60,
      totalBiayaHari: 400000,
      status: 'Disetujui',
      dapurId: 'DPR0001',
      sekolahId: null,
      namaSekolah: '-',
      listOfBahan: null,
    })

    expect(result.status).toBe('DISETUJUI')
    expect(result.namaMenu).toBe('Nasi Tim')
    expect(result.totalBiaya).toBe(400000)
    expect(result.nilaiGizi?.['Energi (kkal)']).toBe(450)
  })

  it('memetakan statusMitra sekolah menjadi status yang dipakai UI', () => {
    const result = sekolahSchema.parse({
      id: 'SKL0001',
      namaSekolah: 'SD Contoh',
      jenjang: 'SD',
      statusMitra: 'Aktif',
    })

    expect(result.status).toBe('AKTIF')
  })

  it('memetakan rataRataBiayaPerPorsi pada response statistik', () => {
    const result = statistikSchema.parse({
      label: 'Januari',
      jumlahMenu: 2,
      rataRataBiayaPerPorsi: 4500,
      totalBiayaPerPorsi: 9000,
    })

    expect(result.rataRataBiaya).toBe(4500)
  })
})
