<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { LoaderCircle } from '@lucide/vue'
import { cn } from '@/lib/utils'

defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <LoaderCircle
    data-slot="spinner"
    aria-hidden="true"
    :class="cn('size-4 shrink-0 animate-spin motion-reduce:animate-none', $props.class)"
  />
</template>
