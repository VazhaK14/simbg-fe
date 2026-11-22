<script setup lang="ts">
defineProps<{
  tampil: boolean
  judul: string
  pesan: string
  labelTombol?: string
}>()

defineEmits<{
  tutup: []
}>()
</script>

<template>
  <div v-if="tampil" class="latar-modal" @click.self="$emit('tutup')">
    <div class="modal" role="dialog" aria-modal="true" :aria-label="judul">
      <h2>{{ judul }}</h2>
      <p class="modal__isi">{{ pesan }}</p>
      <div class="modal__aksi">
        <button type="button" class="tombol tombol--utama" @click="$emit('tutup')">
          {{ labelTombol ?? 'Lanjut' }}
        </button>
      </div>
    </div>
  </div>
</template>
