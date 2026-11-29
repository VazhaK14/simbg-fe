<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'

const props = withDefaults(
  defineProps<{ tone?: 'default' | 'danger' | 'success'; class?: HTMLAttributes['class'] }>(),
  { tone: 'default' },
)

const tones = {
  default: 'bg-accent text-accent-foreground',
  danger: 'bg-destructive/10 text-destructive',
  success: 'bg-secondary text-secondary-foreground',
}
</script>

<template>
  <span
    data-slot="dialog-icon"
    aria-hidden="true"
    :class="
      cn(
        'mb-2 grid size-12 shrink-0 place-items-center rounded-2xl [&_svg]:size-6',
        tones[props.tone],
        props.class,
      )
    "
  >
    <slot />
  </span>
</template>
