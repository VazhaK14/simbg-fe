<script setup lang="ts">
<<<<<<< HEAD
import { onMounted, onUnmounted, ref } from 'vue'
=======
import { defineAsyncComponent } from 'vue'
>>>>>>> becbd5e5b619de45b95c9e11650a88bfc1b402e8
import { RouterView } from 'vue-router'
import { useRouter } from 'vue-router'
import { ToastHost } from '@/components/elements'

<<<<<<< HEAD
const router = useRouter()
const banner = ref('')
function aksesDitolak() { void router.replace({ name: 'forbidden' }) }
function layananGagal(event: Event) {
  const { service, message } = (event as CustomEvent<{ service: string; message: string }>).detail
  banner.value = `${service} sedang tidak tersedia. ${message}`
}
onMounted(() => {
  window.addEventListener('simbg:forbidden', aksesDitolak)
  window.addEventListener('simbg:service-unavailable', layananGagal)
})
onUnmounted(() => {
  window.removeEventListener('simbg:forbidden', aksesDitolak)
  window.removeEventListener('simbg:service-unavailable', layananGagal)
})
=======
const DummyAccountSwitcher = import.meta.env.DEV
  ? defineAsyncComponent(() => import('@/components/elements/DummyAccountSwitcher.vue'))
  : null
>>>>>>> becbd5e5b619de45b95c9e11650a88bfc1b402e8
</script>

<template>
  <div v-if="banner" class="fixed inset-x-0 top-0 z-50 mx-auto flex max-w-5xl items-start justify-between gap-4 border-x border-b border-amber-400 bg-amber-50 px-4 py-3 text-sm text-amber-950 shadow-md" role="status" aria-live="polite">
    <span><strong>Layanan sementara tidak tersedia.</strong> {{ banner }}</span>
    <button type="button" class="shrink-0 rounded px-2 py-1 font-semibold hover:bg-amber-100" aria-label="Tutup pemberitahuan" @click="banner = ''">Tutup</button>
  </div>
  <RouterView />
  <ToastHost />
  <DummyAccountSwitcher v-if="DummyAccountSwitcher" />
</template>
