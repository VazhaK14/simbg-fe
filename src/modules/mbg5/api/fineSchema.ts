import { z } from 'zod'

export const laporanInsidenSchema = z.object({
  id: z.string(),
  sekolahId: z.string(),
  namaSekolah: z.string().nullish(),
  jenis: z.string(),
  tanggalKejadian: z.iso.date(),
  deskripsi: z.string().nullish(),
  status: z.string(),
  tingkatKeparahan: z.string().nullish(),
  jumlahTerdampak: z.number().nullish(),
  dendaId: z.string().nullish(),
  dapatDidenda: z.boolean(),
})

export const dendaInsidenSchema = z.object({
  id: z.string(),
  laporanInsidenId: z.string(),
  sekolahId: z.string(),
  jenisDenda: z.string(),
  nominal: z.number(),
  alasanPenetapan: z.string(),
  status: z.enum(['DITETAPKAN', 'LUNAS', 'DIBATALKAN']),
  ditetapkanAt: z.string(),
  ditetapkanOleh: z.string(),
  alasanPembatalan: z.string().nullish(),
  statusDiubahAt: z.string().nullish(),
  statusDiubahOleh: z.string().nullish(),
  laporanInsiden: laporanInsidenSchema.nullish(),
})

export type LaporanInsiden = z.infer<typeof laporanInsidenSchema>
export type DendaInsiden = z.infer<typeof dendaInsidenSchema>
export type DendaBaru = Pick<
  DendaInsiden,
  'laporanInsidenId' | 'jenisDenda' | 'nominal' | 'alasanPenetapan'
>
export type PerubahanStatusDenda =
  { status: 'LUNAS' } | { status: 'DIBATALKAN'; alasanPembatalan: string }
