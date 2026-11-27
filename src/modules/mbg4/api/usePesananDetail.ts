import { fetchDetailPesanan } from './api'
import { useMbg4ScopedResource } from './useMbg4Resource'

export function usePesananDetail(orderId: () => string | undefined) {
  return useMbg4ScopedResource(async (signal) => {
    const id = orderId()
    if (id) return fetchDetailPesanan(id, signal)
  })
}
