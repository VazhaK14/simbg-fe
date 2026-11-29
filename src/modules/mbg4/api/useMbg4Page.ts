import { computed, ref, watch } from 'vue'
import { sessionUser } from '@/shared/auth/session'
import { useMbg4Resource, useMbg4ScopedResource } from './useMbg4Resource'

export interface Mbg4Page<T> {
  items: T[]
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
}

export function useMbg4Page<T>(
  load: (page: number, signal: AbortSignal) => Promise<Mbg4Page<T> | undefined>,
  options: { filterKey?: () => string; scoped?: boolean } = {},
) {
  const page = ref(1)
  const useResource = options.scoped ? useMbg4ScopedResource : useMbg4Resource
  const resource = useResource(async (signal) => {
    const requested = page.value
    const result = await load(requested, signal)
    if (!signal.aborted && result && requested > Math.max(1, result.totalPages)) {
      page.value = Math.max(1, result.totalPages)
      return undefined
    }
    return result
  })

  watch(
    [sessionUser, options.filterKey ?? (() => '')],
    () => {
      page.value = 1
      resource.data.value = undefined
    },
    { flush: 'sync' },
  )

  return {
    result: resource.data,
    rows: computed(() => resource.data.value?.items ?? []),
    rowOffset: computed(
      () => ((resource.data.value?.page ?? 1) - 1) * (resource.data.value?.pageSize ?? 0),
    ),
    pending: resource.pending,
    error: resource.error,
    retry: resource.retry,
    setPage: (value: number) => {
      page.value = value
    },
  }
}
