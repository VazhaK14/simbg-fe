<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { Button } from '@/components/ui/button'
</script>

<template>
  <section class="halaman-404" aria-labelledby="judul-404">
    <p class="halaman-404__angka" aria-hidden="true">404</p>
    <h1 id="judul-404"><span class="sr-only">404: </span>Halaman tidak ditemukan</h1>
    <Button as-child class="halaman-404__kembali"
      ><RouterLink to="/">Kembali ke Home</RouterLink></Button
    >
  </section>
</template>

<style scoped>
.halaman-404 {
  min-height: calc(100svh - 208px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 24px 0;
}
.halaman-404__angka {
  font-size: clamp(7rem, 24vw, 16rem);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.07em;
  color: var(--primary);
}
.halaman-404 h1 {
  margin-top: 20px;
  font-size: clamp(1.25rem, 3vw, 2rem);
  font-weight: 600;
  line-height: 1.3;
}
.halaman-404__kembali {
  margin-top: 32px;
}
</style>
