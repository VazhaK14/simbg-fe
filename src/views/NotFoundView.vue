<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { Button } from '@/components/ui/button'
</script>

<template>
  <section
    class="flex min-h-[360px] flex-1 flex-col items-center justify-center px-0 py-6 text-center"
    aria-labelledby="judul-404"
  >
    <p
      class="text-[clamp(7rem,24vw,16rem)] leading-none font-extrabold tracking-[-0.07em] text-primary"
      aria-hidden="true"
    >
      404
    </p>
    <h1 id="judul-404" class="mt-5 text-[clamp(1.25rem,3vw,2rem)] leading-[1.3] font-semibold">
      <span class="sr-only">404: </span>Halaman tidak ditemukan
    </h1>
    <Button as-child class="mt-8"
      ><RouterLink to="/">Kembali ke Home</RouterLink></Button
    >
  </section>
</template>
