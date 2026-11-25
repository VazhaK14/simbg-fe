import { env } from '@/lib/env'
import { buatHttp } from '@/shared/api/http'
import { ambilToken, hapusSesi } from '@/modules/profile/session'

export const requestMbg2 = buatHttp(env.MBG2_BASE_URL, {
  token: ambilToken,
  saatTidakSah: hapusSesi,
})
