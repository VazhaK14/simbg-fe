<script setup lang="ts">
import { useNotifikasiStore } from '@/shared/stores/notifikasi'

const notifikasi = useNotifikasiStore()
</script>

<template>
  <div class="toast-tumpukan" role="status" aria-live="polite">
    <div
      v-for="item in notifikasi.daftar"
      :key="item.id"
      class="toast"
      :class="{ 'toast--galat': item.jenis === 'galat' }"
      @click="notifikasi.tutup(item.id)"
    >
      {{ item.pesan }}
    </div>
  </div>
</template>
