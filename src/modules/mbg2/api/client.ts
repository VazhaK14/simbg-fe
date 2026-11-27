import { env } from '@/lib/env'
import { buatHttp } from '@/shared/api/http'
import { ambilToken, tolakSesi } from '@/modules/profile/session'

export const requestMbg2 = buatHttp(env.MBG2_BASE_URL, {
  token: ambilToken,
  saatTidakSah: tolakSesi,
})
