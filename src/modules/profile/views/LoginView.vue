<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { getErrorMessage } from '@/lib/errorHandler'
import { masuk } from '../api/auth'
import BidangForm from '../components/BidangForm.vue'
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

    <form class="mt-6 grid gap-6" novalidate @submit.prevent="kirim">
      <Alert v-if="galatKirim" variant="destructive" role="alert" data-uji="galat-login">
        <AlertDescription>{{ galatKirim }}</AlertDescription>
      </Alert>

      <BidangForm id="login-username" label="Username" :galat="kesalahan.username">
        <template #default="{ atribut }">
          <Input v-bind="atribut" v-model="form.username" autocomplete="username" />
        </template>
      </BidangForm>
      <BidangForm id="login-password" label="Password" :galat="kesalahan.password">
        <template #default="{ atribut }">
          <Input
            v-bind="atribut"
            v-model="form.password"
            type="password"
            autocomplete="current-password"
          />
        </template>
      </BidangForm>

      <Button type="submit" :disabled="mengirim" :aria-busy="mengirim">
        <Spinner v-if="mengirim" />
        {{ mengirim ? 'Memproses...' : 'Masuk' }}
      </Button>
    </form>
  </section>
</template>
