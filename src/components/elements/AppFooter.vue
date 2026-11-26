<script setup lang="ts">
import { RouterLink } from 'vue-router'

const year = new Date().getFullYear()
</script>

<template>
  <footer class="border-t border-border bg-accent text-foreground">
    <div
      class="mx-auto flex w-full max-w-300 flex-wrap items-center justify-between gap-x-8 gap-y-4 px-4 py-6 sm:px-6"
    >
      <p class="text-sm text-muted-foreground">
        © {{ year }} SIMBG · Sistem Informasi Makan Bergizi Gratis
      </p>
      <RouterLink
        :to="{ name: 'home', hash: '#modul' }"
        class="rounded-sm text-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring"
        >Modul SIMBG</RouterLink
      >
    </div>
  </footer>
</template>
