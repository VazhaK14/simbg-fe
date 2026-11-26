<script setup lang="ts">
import type { ModuleDefinition } from '@/modules/catalog'

defineProps<{ module: ModuleDefinition }>()
</script>

<template>
  <section>
    <header class="border-b border-border pb-8">
      <div
        class="mb-5 grid size-12 place-items-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground"
      >
        <component :is="module.icon" class="size-6" aria-hidden="true" />
      </div>
      <h1>{{ module.name }}</h1>
      <p class="mt-3! max-w-prose text-muted-foreground">{{ module.description }}</p>
    </header>
    <div class="mt-8 max-w-prose">
      <h2>Ketersediaan fitur</h2>
      <p class="mt-3! text-muted-foreground">
        Fitur operasional modul ini belum tersedia. Daftar fitur yang direncanakan ada di menu
        modul.
      </p>
    </div>
  </section>
</template>
