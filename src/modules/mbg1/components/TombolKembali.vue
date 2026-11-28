
<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ArrowLeft } from '@lucide/vue'
import { Button } from '@/components/ui/button'

const props = withDefaults(
  defineProps<{
    fallback?: string
  }>(),
  {
    fallback: '/mbg1',
  },
)

const router = useRouter()

function kembali() {
  const previous = window.history.state?.back

  if (typeof previous === 'string' && previous.startsWith('/mbg1')) {
    router.back()
  } else {
    router.replace(props.fallback)
  }
}
</script>

<template>
  <Button
    type="button"
    size="sm"
    class="mb-5 gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
    @click="kembali"
  >
    <ArrowLeft class="size-4" />
    Back
  </Button>
</template>
