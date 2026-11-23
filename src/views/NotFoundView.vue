<script setup lang="ts">
import { Button } from '@/components/ui/button'

import { RouterLink } from 'vue-router'
import KeadaanLayar from '@/shared/components/KeadaanLayar.vue'
</script>

<template>
  <KeadaanLayar
    jenis="kosong"
    judul="Halaman tidak ditemukan"
    pesan="Alamat yang kamu buka tidak tersedia."
  >
    <Button as-child variant="default"><RouterLink to="/">Kembali ke Home</RouterLink></Button>
  </KeadaanLayar>
</template>
