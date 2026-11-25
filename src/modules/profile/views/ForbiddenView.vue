<script setup lang="ts">
import { RouterLink } from 'vue-router'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import { Button } from '@/components/ui/button'
</script>

<template>
  <section>
    <KepalaHalaman judul="403" sub="Akses ditolak." />
    <KeadaanLayar
      jenis="galat"
      judul="Anda tidak memiliki akses ke halaman ini"
      pesan="Halaman ini hanya dapat dibuka oleh pengguna dengan role yang sesuai."
    >
      <Button as-child variant="outline"><RouterLink to="/">Kembali ke beranda</RouterLink></Button>
    </KeadaanLayar>
  </section>
</template>
