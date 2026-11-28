<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ApiError, getErrorMessage, isAbortError } from '@/lib/errorHandler'
import { loginDestination } from '@/shared/auth/redirect'
import { signIn, signInPending } from '@/shared/auth/session'

const route = useRoute()
const router = useRouter()
const username = ref('')
const password = ref('')
const pending = ref(false)
const error = ref('')
const sessionExpired = computed(() => route.query.expired === '1')

async function submit() {
  if (pending.value || signInPending.value) return
  pending.value = true
  error.value = ''
  try {
    await signIn(username.value.trim(), password.value)
    password.value = ''
    await router.replace(loginDestination(route.query.redirect))
  } catch (cause) {
    if (isAbortError(cause)) return
    const message = getErrorMessage(cause)
    error.value =
      cause instanceof ApiError && cause.status === 503
        ? `Layanan Profile sedang tidak tersedia. ${message}`
        : message
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <section class="mx-auto w-full max-w-md rounded-xl border border-border bg-card p-5 sm:p-8">
    <h1>Masuk ke SIMBG</h1>
    <form class="mt-6 grid gap-5" @submit.prevent="submit">
      <Alert v-if="sessionExpired" role="status"><AlertDescription>Sesi berakhir, silakan login kembali.</AlertDescription></Alert>
      <Alert v-if="error" variant="destructive"
        ><AlertDescription>{{ error }}</AlertDescription></Alert
      >
      <div class="grid gap-2">
        <Label for="username">Nama pengguna</Label>
        <Input id="username" v-model="username" name="username" autocomplete="username" required />
      </div>
      <div class="grid gap-2">
        <Label for="password">Kata sandi</Label>
        <Input
          id="password"
          v-model="password"
          name="password"
          type="password"
          autocomplete="current-password"
          required
        />
      </div>
      <Button type="submit" size="lg" :disabled="pending || signInPending">{{
        pending ? 'Sedang masuk…' : 'Masuk'
      }}</Button>
    </form>
  </section>
</template>
