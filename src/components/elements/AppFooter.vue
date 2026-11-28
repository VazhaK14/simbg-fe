<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { sessionUser } from '@/shared/auth/session'

const year = new Date().getFullYear()
const logo = `${import.meta.env.BASE_URL}assets/logo-bgn.png`
const linkClass =
  'inline-flex min-h-11 items-center rounded-sm text-sm font-medium text-primary-foreground/80 transition-colors hover:text-primary-foreground active:text-secondary focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-secondary'
</script>

<template>
  <footer class="bg-foreground text-primary-foreground">
    <div class="mx-auto w-full max-w-300 px-4 pt-8 pb-6 sm:px-6 sm:pt-10">
      <div class="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex min-w-0 items-center gap-4">
          <img
            :src="logo"
            alt=""
            aria-hidden="true"
            width="56"
            height="56"
            loading="lazy"
            class="size-12 shrink-0 rounded-full bg-primary-foreground object-contain p-0.5 sm:size-14"
          />
          <div class="min-w-0">
            <p
              class="text-xl leading-tight font-extrabold tracking-[-0.03em] text-primary-foreground"
            >
              SIMBG
            </p>
            <p class="mt-0.5! text-sm text-primary-foreground/70">
              Sistem Informasi Makan Bergizi Gratis
            </p>
            <p class="text-sm text-primary-foreground/70">Badan Gizi Nasional</p>
          </div>
        </div>

        <nav aria-label="Navigasi footer" class="flex flex-wrap gap-x-6">
          <RouterLink :to="{ name: 'home', hash: '#alur' }" :class="linkClass"
            >Alur Kerja</RouterLink
          >
          <RouterLink :to="{ name: 'home', hash: '#modul' }" :class="linkClass"
            >Modul SIMBG</RouterLink
          >
          <RouterLink v-if="!sessionUser" :to="{ name: 'login' }" :class="linkClass"
            >Masuk</RouterLink
          >
        </nav>
      </div>

      <div
        class="mt-6 flex flex-col gap-1 border-t border-primary-foreground/20 pt-4 text-sm text-primary-foreground/60 sm:flex-row sm:justify-between"
      >
        <p>© {{ year }} SIMBG</p>
        <p>Platform Operasional Terpadu</p>
      </div>
    </div>
  </footer>
</template>
