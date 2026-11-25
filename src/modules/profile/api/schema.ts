import { z } from 'zod'

export const roleSchema = z.enum([
  'ADMIN',
  'KOORDINATOR_BGN',
  'KEPALA_SPPG',
  'AHLI_GIZI',
  'PETUGAS_SPPG',
  'OPERATOR_SEKOLAH',
])

export const statusAkunSchema = z.enum(['ACTIVE', 'INACTIVE'])

export const akunSchema = z.object({
  id: z.string(),
  username: z.string(),
  nama: z.string(),
  email: z.string().nullish(),
  role: roleSchema,
  roleLabel: z.string(),
  dapurId: z.string().nullish(),
  sekolahId: z.string().nullish(),
  telepon: z.string().nullish(),
  status: statusAkunSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
})

export const loginSchema = z.object({
  token: z.string(),
  tokenType: z.string(),
  id: z.string(),
  username: z.string(),
  nama: z.string(),
  role: roleSchema,
  roleLabel: z.string(),
})

export const penggunaSaatIniSchema = z.object({
  id: z.string(),
  username: z.string(),
  nama: z.string(),
  email: z.string().nullish(),
  role: roleSchema,
  dapurId: z.string().nullish(),
  sekolahId: z.string().nullish(),
  telepon: z.string().nullish(),
})
