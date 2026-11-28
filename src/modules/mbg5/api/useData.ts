import { ref, shallowRef, watchEffect } from 'vue'
import { ApiError, getErrorMessage } from '@/lib/errorHandler'

export function useData<T>(load: (signal: AbortSignal) => Promise<T>) {
  const data = shallowRef<T>()
  const pending = ref(true)
  const error = ref<{ message: string; notFound: boolean }>()
  const attempt = ref(0)

  watchEffect(async (onCleanup) => {
    const controller = new AbortController()
    onCleanup(() => controller.abort())
    pending.value = true
    error.value = undefined
    void attempt.value

    try {
      const result = await load(controller.signal)
      if (!controller.signal.aborted) data.value = result
    } catch (cause) {
      if (!controller.signal.aborted) {
        error.value = {
          message: getErrorMessage(cause),
          notFound: cause instanceof ApiError && cause.status === 404,
        }
      }
    } finally {
      if (!controller.signal.aborted) pending.value = false
    }
  })

  function retry() {
    attempt.value++
  }

  return { data, pending, error, retry }
}
