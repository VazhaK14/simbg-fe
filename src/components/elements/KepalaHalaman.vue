<script setup lang="ts">
defineProps<{
  judul: string
  sub?: string
}>()
</script>

<template>
  <div class="kepala-halaman">
    <div>
      <h1>{{ judul }}</h1>
      <p v-if="sub" class="kepala-halaman__sub">{{ sub }}</p>
      <slot name="tambahan" />
    </div>
    <div class="kepala-halaman__aksi">
      <slot />
    </div>
  </div>
</template>
