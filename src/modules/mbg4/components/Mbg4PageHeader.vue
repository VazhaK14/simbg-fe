<script setup lang="ts">
defineProps<{
  judul: string
  sub?: string
}>()
</script>

<template>
  <header
    class="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b border-border pb-5"
  >
    <div class="min-w-0 space-y-1.5">
      <slot name="kembali" />
      <h1
        class="text-2xl! leading-tight! font-semibold! tracking-tight text-balance sm:text-[1.75rem]!"
      >
        {{ judul }}
      </h1>
      <p v-if="sub" class="text-sm text-muted-foreground">{{ sub }}</p>
      <slot name="tambahan" />
    </div>
    <div v-if="$slots.default" class="flex flex-wrap items-center gap-2">
      <slot />
    </div>
  </header>
</template>
