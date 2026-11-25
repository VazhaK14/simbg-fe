<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { getErrorMessage } from '@/lib/errorHandler'
import { masuk } from '../api/auth'
import { simpanSesi } from '../session'
import { tujuanAman } from '../utils'

const rute = useRoute()
const router = useRouter()

const form = reactive({ username: '', password: '' })
const kesalahan = reactive<Record<string, string>>({})
const galatKirim = ref('')
const mengirim = ref(false)

function validasi(): boolean {
  for (const k of Object.keys(kesalahan)) delete kesalahan[k]
  if (!form.username.trim()) kesalahan.username = 'Username wajib diisi.'
  if (!form.password) kesalahan.password = 'Password wajib diisi.'
  return Object.keys(kesalahan).length === 0
}

async function kirim() {
  galatKirim.value = ''
  if (!validasi()) return
  mengirim.value = true
  try {
    simpanSesi(await masuk(form.username.trim(), form.password))
    await router.replace(tujuanAman(rute.query.redirect))
  } catch (e) {
    galatKirim.value = getErrorMessage(e)
  } finally {
    mengirim.value = false
  }
}
</script>

<template>
  <section class="mx-auto w-full max-w-md">
    <KepalaHalaman judul="Masuk" sub="Masuk dengan akun SIMBG Anda." />

    <form class="formulir" novalidate @submit.prevent="kirim">
      <p v-if="galatKirim" class="pesan-galat" role="alert" data-uji="galat-login">
        {{ galatKirim }}
      </p>

      <div class="bidang">
        <Label for="login-username">Username</Label>
        <Input id="login-username" v-model="form.username" autocomplete="username" />
        <span v-if="kesalahan.username" class="pesan-galat">{{ kesalahan.username }}</span>
      </div>
      <div class="bidang">
        <Label for="login-password">Password</Label>
        <Input
          id="login-password"
          v-model="form.password"
          type="password"
          autocomplete="current-password"
        />
        <span v-if="kesalahan.password" class="pesan-galat">{{ kesalahan.password }}</span>
      </div>

      <div class="formulir__aksi">
        <Button type="submit" :disabled="mengirim" :aria-busy="mengirim">
          <Spinner v-if="mengirim" />
          {{ mengirim ? 'Memproses...' : 'Masuk' }}
        </Button>
      </div>
    </form>
  </section>
</template>
