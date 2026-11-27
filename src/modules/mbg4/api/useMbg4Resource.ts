import { useRouter } from 'vue-router'
import { ref, shallowRef, triggerRef, watchEffect } from 'vue'
import { ApiError, getErrorMessage } from '@/lib/errorHandler'
import { sessionUser } from '@/shared/auth/session'

export function useMbg4Resource<T>(load: (signal: AbortSignal) => Promise<T>) {
  const data = shallowRef<T>()
  const pending = ref(true)
  const error = ref<{ title: string; message: string }>()
  const loader = shallowRef(load)
  let previousUser = sessionUser.value

  watchEffect(async (onCleanup) => {
    const controller = new AbortController()
    onCleanup(() => controller.abort())

    pending.value = true
    error.value = undefined
    if (sessionUser.value !== previousUser) {
      previousUser = sessionUser.value
      data.value = undefined
    }
    try {
      const result = await loader.value(controller.signal)
      if (!controller.signal.aborted) data.value = result
    } catch (cause) {
      if (controller.signal.aborted) return
      error.value = {
        title:
          cause instanceof ApiError && cause.status === 503
            ? 'Layanan Pengadaan dan Persediaan sedang tidak tersedia'
            : 'Data belum dapat dimuat',
        message: getErrorMessage(cause),
      }
    } finally {
      if (!controller.signal.aborted) pending.value = false
    }
  })

  function retry() {
    triggerRef(loader)
  }

  return { data, error, pending, retry }
}

export function useMbg4ScopedResource<T>(load: (signal: AbortSignal) => Promise<T>) {
  const router = useRouter()
  return useMbg4Resource(async (signal) => {
    try {
      return await load(signal)
    } catch (error) {
      if (!signal.aborted && error instanceof ApiError && error.status === 403) {
        void router.replace({ name: 'forbidden' })
      }
      throw error
    }
  })
}
