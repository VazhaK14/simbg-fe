<script setup lang="ts">
import type { PrimitiveProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { Primitive } from 'reka-ui'
import { cn } from '@/lib/utils'

const props = withDefaults(
  defineProps<PrimitiveProps & { isActive?: boolean; class?: HTMLAttributes['class'] }>(),
  { as: 'button' },
)
</script>

<template>
  <Primitive
    data-slot="sidebar-menu-button"
    data-sidebar="menu-button"
    :data-active="isActive"
    :as="as"
    :as-child="asChild"
    :class="
      cn(
        'flex min-h-11 w-full items-center gap-3 rounded-2xl px-3.5 py-2 text-left text-sm text-background/75 outline-none transition-colors duration-150 hover:bg-background/10 hover:text-background focus-visible:ring-2 focus-visible:ring-secondary motion-reduce:transition-none data-[active=true]:bg-secondary data-[active=true]:font-semibold data-[active=true]:text-secondary-foreground [&>svg]:size-5 [&>svg]:shrink-0',
        props.class,
      )
    "
  >
    <slot />
  </Primitive>
</template>
