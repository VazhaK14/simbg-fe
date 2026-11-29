<script setup lang="ts">
import type { Component, HTMLAttributes } from 'vue'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

const props = defineProps<{
  icon: Component
  label: string
  for?: string
  class?: HTMLAttributes['class']
}>()
</script>

<template>
  <div
    data-slot="mbg4-filter"
    :title="label"
    :class="
      cn(
        'relative min-w-0 [&_input]:h-9 [&_input]:rounded-lg [&_input]:bg-background [&_input]:pl-9 [&_select]:h-9 [&_select]:rounded-lg [&_select]:bg-background [&_select]:pl-9',
        props.class,
      )
    "
  >
    <Label v-if="props.for" :for="props.for" class="sr-only">{{ label }}</Label>
    <component
      :is="icon"
      class="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted-foreground"
      aria-hidden="true"
    />
    <slot />
  </div>
</template>
