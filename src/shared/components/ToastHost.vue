<script setup lang="ts">
import { Alert } from '@/components/ui/alert'
import { useNotifikasiStore } from '@/shared/stores/notifikasi'

const notifikasi = useNotifikasiStore()
</script>

<template>
  <div class="toast-tumpukan" role="status" aria-live="polite">
    <Alert
      v-for="item in notifikasi.daftar"
      :key="item.id"
      class="toast block"
      role="status"
      :class="{ 'toast--galat': item.jenis === 'galat' }"
      @click="notifikasi.tutup(item.id)"
    >
      {{ item.pesan }}
    </Alert>
  </div>
</template>
