import { useRouter } from 'vue-router'
import { ApiError } from '@/lib/errorHandler'
import { fetchDetailPesanan } from './api'
import { useMbg4Resource } from './useMbg4Resource'

export function usePesananDetail(orderId: () => string | undefined) {
  const router = useRouter()
  return useMbg4Resource(async (signal) => {
    const id = orderId()
    if (!id) return
    try {
      return await fetchDetailPesanan(id, signal)
    } catch (error) {
      if (!signal.aborted && error instanceof ApiError && error.status === 403) {
        void router.replace({ name: 'forbidden' })
      }
      throw error
    }
  })
}
