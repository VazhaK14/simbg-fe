<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { login } from '../api'
import { pesanGalat } from '@/shared/api/http'

const router = useRouter(); const route = useRoute(); const username = ref(''); const password = ref(''); const galat = ref(''); const memuat = ref(false)
const sesiBerakhir = computed(() => route.query.expired === '1')
async function masuk() {
  memuat.value = true; galat.value = ''
  try {
    const user = await login(username.value, password.value)
    sessionStorage.setItem('simbg_token', user.token)
    sessionStorage.setItem('simbg_user', JSON.stringify(user))
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    await router.replace(redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : '/')
  }
  catch (e) { galat.value = pesanGalat(e) }
  finally { memuat.value = false }
}
</script>

<template><main class="kontainer masuk"><form class="kartu kartu--putih formulir" @submit.prevent="masuk"><p class="label">SIMBG / MBG3</p><h1>Masuk</h1><p class="teks-redup">Gunakan akun layanan distribusi porsi.</p><p v-if="sesiBerakhir" class="pesan-info" role="status">Sesi berakhir, silakan login kembali.</p><p v-if="galat" class="pesan-galat" role="alert">{{ galat }}</p><div class="bidang"><label for="username">Username</label><input id="username" v-model="username" class="masukan" autocomplete="username" required></div><div class="bidang"><label for="password">Password</label><input id="password" v-model="password" class="masukan" type="password" autocomplete="current-password" required></div><button class="tombol tombol--utama" type="submit" :disabled="memuat">{{ memuat ? 'Memeriksa…' : 'Masuk' }}</button></form></main></template>

<style scoped>.masuk{min-height:70vh;display:grid;place-items:center}.formulir{width:min(100%,480px);display:grid;gap:18px}</style>
