<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()
</script>

<template>
  <tr
    data-slot="table-row"
    :class="
      cn(
        'transition-colors duration-100 hover:bg-accent/50 data-[state=selected]:bg-accent motion-reduce:transition-none',
        props.class,
      )
    "
  >
    <slot />
  </tr>
</template>
