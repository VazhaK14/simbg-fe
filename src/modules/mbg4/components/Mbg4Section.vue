<script setup lang="ts">
defineProps<{ judul: string }>()
</script>

<template>
  <section
    data-slot="mbg4-panel"
    class="min-w-0 space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6"
  >
    <div
      class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-b border-border/70 pb-3"
    >
      <h2 class="text-base! leading-snug! font-semibold!">{{ judul }}</h2>
      <slot name="aksi" />
    </div>
    <slot name="keterangan" />
    <slot />
  </section>
</template>
