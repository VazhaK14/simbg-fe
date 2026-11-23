<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { Utensils } from '@lucide/vue'
import { navigationGroups } from './navigation'

const tahun = new Date().getFullYear()
</script>

<template>
  <footer class="mt-auto border-t border-border bg-accent text-foreground">
    <div class="mx-auto w-full max-w-300 px-6 max-[600px]:px-4">
      <div class="flex items-center justify-between gap-8 py-8 pb-7 max-[700px]:flex-col max-[700px]:items-start max-[700px]:gap-5 max-[700px]:pt-7 max-[700px]:pb-5">
        <div class="max-w-prose">
          <RouterLink to="/" class="inline-flex items-center gap-2.5 text-primary focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" aria-label="SIMBG — Home"
            ><Utensils class="size-5" aria-hidden="true" /><span class="text-lg font-extrabold tracking-[-0.04em]">SIMBG</span></RouterLink
          >
          <p class="mt-2.5 text-xs leading-relaxed text-muted-foreground">
            Sistem Informasi Program Makan Bergizi Gratis.<br />Mendukung sekolah dan penerima
            manfaat.
          </p>
        </div>
        <nav class="flex flex-wrap justify-end gap-x-6 gap-y-2 max-[700px]:justify-start max-[700px]:gap-x-5 max-[700px]:gap-y-1" aria-label="Navigasi footer">
          <template v-for="group in navigationGroups" :key="group.label">
            <RouterLink v-for="item in group.items" :key="item.to" :to="item.to" class="inline-flex min-h-11 items-center text-xs no-underline hover:text-primary hover:underline hover:underline-offset-4 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">{{
              item.label
            }}</RouterLink>
          </template>
        </nav>
      </div>
      <div class="flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-border py-4 pb-5 text-xs text-muted-foreground">
        <span>© {{ tahun }} SIMBG</span><span>Sekolah dan Penerima Manfaat</span>
      </div>
    </div>
  </footer>
</template>
