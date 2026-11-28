<script setup lang="ts">
defineProps<{ judul: string }>()
</script>

<template>
  <section
    class="min-w-0 space-y-3 border-t border-border pt-6 [header+&]:border-t-0 [header+&]:pt-0"
  >
    <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
      <h2 class="text-lg! leading-snug! font-semibold!">{{ judul }}</h2>
      <slot name="aksi" />
    </div>
    <slot name="keterangan" />
    <slot />
  </section>
</template>
