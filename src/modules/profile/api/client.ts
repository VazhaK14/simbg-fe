import { env } from '@/lib/env'
import { buatHttp } from '@/shared/api/http'
import { ambilToken, hapusSesi } from '../session'

export const requestProfile = buatHttp(env.PROFILE_BASE_URL, {
  token: ambilToken,
  saatTidakSah: hapusSesi,
})
