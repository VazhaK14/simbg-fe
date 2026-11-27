<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { sessionUser } from '@/shared/auth/session'

const year = new Date().getFullYear()
</script>

<template>
  <footer class="border-t border-border bg-card/70 text-foreground">
    <div
      class="mx-auto flex w-full max-w-300 flex-wrap items-center justify-between gap-x-8 gap-y-4 px-4 py-7 sm:px-6"
    >
      <div class="space-y-1">
        <p class="text-sm font-semibold text-foreground">
          © {{ year }} SIMBG · Sistem Informasi Makan Bergizi Gratis
        </p>
        <p class="text-xs text-muted-foreground">
          Badan Gizi Nasional · Platform Operasional Terpadu
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-x-6 gap-y-2">
        <RouterLink
          :to="{ name: 'home', hash: '#alur' }"
          class="rounded-sm text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring"
          >Alur Kerja</RouterLink
        >
        <RouterLink
          :to="{ name: 'home', hash: '#modul' }"
          class="rounded-sm text-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring"
          >Modul SIMBG</RouterLink
        >
        <RouterLink
          v-if="!sessionUser"
          :to="{ name: 'login' }"
          class="rounded-sm text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring"
          >Masuk</RouterLink
        >
      </div>
    </div>
  </footer>
</template>
