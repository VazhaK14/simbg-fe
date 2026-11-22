<script setup lang="ts">
defineProps<{
  jenis: 'memuat' | 'kosong' | 'galat'
  judul?: string
  pesan?: string
}>()
</script>

<template>
  <div class="keadaan" :class="{ 'pesan-galat': jenis === 'galat' }" :role="jenis === 'galat' ? 'alert' : 'status'">
    <strong v-if="jenis === 'memuat'">Memuat data...</strong>
    <strong v-else>{{ judul ?? (jenis === 'galat' ? 'Terjadi masalah' : 'Data tidak ditemukan') }}</strong>
    <span v-if="pesan">{{ pesan }}</span>
    <div v-if="$slots.default" class="keadaan__aksi">
      <slot />
    </div>
  </div>
</template>
