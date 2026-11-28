import { z } from 'zod'
import { env } from '@/lib/env'
import { buatHttp } from '@/shared/api/http'
import { ambilToken } from '../session'

const requestMbg3 = buatHttp(env.MBG3_BASE_URL, { token: ambilToken })

const dapurSchema = z.object({
  id: z.string(),
  namaDapur: z.string().nullish(),
  status: z.string().nullish(),
})

export interface OpsiDapur {
  id: string
  nama: string
}

export async function ambilOpsiDapur(): Promise<OpsiDapur[]> {
  const hasil = await requestMbg3({ path: '/dapur', schema: dapurSchema.array() })
  return hasil
    .filter((dapur) => !dapur.status || dapur.status.toUpperCase() === 'AKTIF')
    .map((dapur) => ({ id: dapur.id, nama: dapur.namaDapur?.trim() || dapur.id }))
}
