<script setup lang="ts">
import { RouterLink } from 'vue-router'
import KeadaanLayar from '@/shared/components/KeadaanLayar.vue'
</script>

<template>
  <KeadaanLayar jenis="kosong" judul="Halaman tidak ditemukan" pesan="Alamat yang kamu buka tidak tersedia.">
    <RouterLink to="/" class="tombol tombol--utama">Kembali ke Home</RouterLink>
  </KeadaanLayar>
</template>
