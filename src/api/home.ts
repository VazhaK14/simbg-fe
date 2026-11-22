import { http } from '@/api/http'
import type { Home } from '@/types/api'

export const ambilRingkasanHome = () => http.get<Home>('/home')
