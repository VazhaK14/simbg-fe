<template>
  <section class="kartu kartu--putih">
    <p class="label">403</p>
    <h1>Akses ditolak</h1>
    <p class="teks-redup">Peran akun Anda tidak memiliki akses ke halaman ini.</p>
    <RouterLink class="tombol tombol--utama" to="/">Kembali ke beranda</RouterLink>
  </section>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>
