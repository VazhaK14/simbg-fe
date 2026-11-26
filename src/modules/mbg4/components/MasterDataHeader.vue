<script setup lang="ts">
import { ref } from 'vue'
import { CheckCircle, RefreshCw, TriangleAlert } from '@lucide/vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { sessionUser } from '@/shared/auth/session'
import { ApiError, getErrorMessage } from '@/lib/errorHandler'
import { formatDateTime } from '@/lib/format'
import { canManageMasterData } from '../module'
import type { HasilSinkronisasi } from '../api/schema'

const props = defineProps<{
  judul: string
  deskripsi: string
  sumber: 'SIMBG1' | 'SIMBG3'
  sinkronkan: () => Promise<HasilSinkronisasi>
}>()

const emit = defineEmits<{ selesai: []; 'sync-state': [pending: boolean] }>()
const syncing = ref(false)
const hasil = ref<HasilSinkronisasi>()
const error = ref<{ title: string; message: string }>()

async function sinkron() {
  if (syncing.value || !canManageMasterData('sinkron', sessionUser.value?.role)) return

  syncing.value = true
  emit('sync-state', true)
  error.value = undefined
  hasil.value = undefined
  try {
    hasil.value = await props.sinkronkan()
    emit('selesai')
  } catch (cause) {
    error.value = {
      title:
        cause instanceof ApiError && cause.status === 503
          ? `Layanan ${props.sumber} sedang tidak tersedia`
          : 'Sinkronisasi belum berhasil',
      message: getErrorMessage(cause),
    }
  } finally {
    syncing.value = false
    emit('sync-state', false)
  }
}
</script>

<template>
  <KepalaHalaman :judul="judul" :sub="deskripsi">
    <Button
      v-if="canManageMasterData('sinkron', sessionUser?.role)"
      type="button"
      :disabled="syncing"
      class="min-h-11"
      @click="sinkron"
    >
      <RefreshCw
        class="size-4"
        :class="{ 'motion-safe:animate-spin': syncing }"
        aria-hidden="true"
      />
      {{ syncing ? 'Sedang menyinkronkan…' : `Sinkronkan dari ${sumber}` }}
    </Button>
  </KepalaHalaman>

  <p v-if="syncing" role="status" class="sr-only">Menyinkronkan data dari {{ sumber }}.</p>
  <Alert v-if="error" variant="destructive">
    <TriangleAlert aria-hidden="true" />
    <AlertTitle>{{ error.title }}</AlertTitle>
    <AlertDescription>{{ error.message }}</AlertDescription>
  </Alert>
  <Alert v-if="hasil" role="status">
    <CheckCircle class="text-primary!" aria-hidden="true" />
    <AlertTitle>Sinkronisasi selesai</AlertTitle>
    <AlertDescription>
      <span
        >{{ hasil.jumlahDitambahkan }} ditambahkan, {{ hasil.jumlahDiperbarui }} diperbarui.</span
      >
      <time :datetime="hasil.waktuSinkron">{{ formatDateTime(hasil.waktuSinkron) }}</time>
    </AlertDescription>
  </Alert>
</template>
