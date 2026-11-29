<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()
</script>

<template>
  <div
    data-slot="table-container"
    class="relative w-full overflow-auto rounded-2xl border border-border bg-card shadow-xs [[data-slot=mbg4-panel]_&]:rounded-none [[data-slot=mbg4-panel]_&]:border-0 [[data-slot=mbg4-panel]_&]:shadow-none"
  >
    <table
      data-slot="table"
      :class="cn('w-full caption-bottom border-separate border-spacing-0 text-sm', props.class)"
    >
      <slot />
    </table>
  </div>
</template>
