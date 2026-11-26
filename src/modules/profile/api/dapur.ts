import { z } from 'zod'
import { env } from '@/lib/env'
import { buatHttp } from '@/shared/api/http'
import { ambilToken, hapusSesi } from '../session'
import type { OpsiDapur } from '../types'

const requestMbg3 = buatHttp(env.MBG3_BASE_URL, {
  token: ambilToken,
  saatTidakSah: hapusSesi,
})

const dapurSchema = z.object({
  id: z.string(),
  namaDapur: z.string().nullish(),
  status: z.string().nullish(),
})

export async function ambilOpsiDapur(signal?: AbortSignal): Promise<OpsiDapur[]> {
  const hasil = await requestMbg3({ path: '/dapur', schema: dapurSchema.array(), signal })
  return hasil
    .filter((d) => !d.status || d.status.toUpperCase() === 'AKTIF')
    .map((d) => ({ id: d.id, nama: d.namaDapur?.trim() || d.id }))
}
