<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { RouterView } from 'vue-router'
import AppNavbar from '@/components/AppNavbar.vue'
import ToastHost from '@/shared/components/ToastHost.vue'

const router = useRouter()
const layananTidakTersedia = ref('')
function saat401() {
  const redirect = router.currentRoute.value.fullPath
  void router.replace({ path: '/login', query: { expired: '1', redirect } })
}
function saat403() { void router.replace('/403') }
function saat503(event: Event) {
  const detail = (event as CustomEvent<{ service: string; message: string }>).detail
  layananTidakTersedia.value = `${detail.service} tidak tersedia. ${detail.message}`
}
onMounted(() => {
  window.addEventListener('simbg:unauthorized', saat401)
  window.addEventListener('simbg:forbidden', saat403)
  window.addEventListener('simbg:service-unavailable', saat503)
})
onUnmounted(() => {
  window.removeEventListener('simbg:unauthorized', saat401)
  window.removeEventListener('simbg:forbidden', saat403)
  window.removeEventListener('simbg:service-unavailable', saat503)
})
</script>

<template>
  <AppNavbar />
  <div v-if="layananTidakTersedia" class="kontainer pesan-info" role="status">
    {{ layananTidakTersedia }}
    <button type="button" class="tombol" @click="layananTidakTersedia = ''">Tutup</button>
  </div>
  <main class="kontainer halaman">
    <RouterView />
  </main>
  <ToastHost />
</template>
