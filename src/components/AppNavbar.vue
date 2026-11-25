<script setup lang="ts">
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { computed, ref, watch } from 'vue'
import { modul } from '@/modules'

const rute = useRoute()
const router = useRouter()
const masuk = ref(typeof window !== 'undefined' && !!sessionStorage.getItem('simbg_token'))
const userLabel = ref('')
const userRole = ref('')
function refreshAuth() {
  masuk.value = !!sessionStorage.getItem('simbg_token')
  try { const user = JSON.parse(sessionStorage.getItem('simbg_user') ?? '{}'); userLabel.value = user.nama ? `${user.nama} · ${user.roleLabel ?? user.role}` : ''; userRole.value = user.role ?? '' }
  catch { userLabel.value = ''; userRole.value = '' }
}
refreshAuth()
watch(() => rute.fullPath, refreshAuth)

const menu = computed(() => {
  if (!masuk.value) return [{ label: 'Beranda', ke: '/', awalan: '' }]
  if (userRole.value === 'OPERATOR_SEKOLAH') return [
    { label: 'Beranda', ke: '/mbg3', awalan: '/mbg3' },
    { label: 'Pengiriman Saya', ke: '/mbg3/pengiriman', awalan: '/mbg3/pengiriman' },
    { label: 'Konfirmasi Penerimaan', ke: '/mbg3/pengiriman?view=konfirmasi', awalan: '/mbg3/pengiriman' },
  ]
  return [{ label: 'Home', ke: '/', awalan: '' }, ...modul.flatMap((m) => m.menu)]
    .filter((item) => !item.roles || item.roles.includes(userRole.value))
})

function aktif(awalan: string): boolean {
  if (awalan === '') {
    return rute.path === '/'
  }
  return rute.path === awalan || rute.path.startsWith(`${awalan}/`)
}
function keluar() { sessionStorage.removeItem('simbg_token'); sessionStorage.removeItem('simbg_user'); masuk.value = false; void router.replace('/login') }
</script>

<template>
  <header class="navbar">
    <div class="kontainer navbar__isi">
      <RouterLink :to="userRole === 'OPERATOR_SEKOLAH' ? '/mbg3' : '/'" class="navbar__merek">
        <span class="navbar__logo">SIMBG</span>
        <span class="navbar__sub">Layanan Makan Bergizi Gratis</span>
      </RouterLink>
      <nav class="navbar__menu" aria-label="Navigasi utama">
        <RouterLink
          v-for="item in menu"
          :key="item.ke"
          :to="item.ke"
          class="navbar__tautan"
          :class="{ 'navbar__tautan--aktif': aktif(item.awalan) }"
        >
          {{ item.label }}
        </RouterLink>
        <span v-if="masuk" class="navbar__tautan">{{ userLabel }}</span>
        <button v-if="masuk" type="button" class="navbar__tautan" @click="keluar">Keluar</button>
      </nav>
    </div>
  </header>
</template>
