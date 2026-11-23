<script setup lang="ts">
import type { Mbg4Item } from '../interface'

defineProps<{ item: Mbg4Item }>()
</script>

<template>
  <li class="rounded-md border bg-card p-4">{{ item.nama }}</li>
</template>
