<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { X } from '@lucide/vue'
import { DialogClose, DialogContent, DialogDescription, DialogPortal, DialogTitle } from 'reka-ui'
import { DialogOverlay } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { useSidebar } from './utils'

const props = defineProps<{
  title: string
  description: string
  class?: HTMLAttributes['class']
}>()

const { id, isMobile, open } = useSidebar()
</script>

<template>
  <DialogPortal v-if="isMobile">
    <DialogOverlay class="motion-reduce:animate-none" />
    <DialogContent
      data-slot="sidebar"
      data-mobile="true"
      data-state-sidebar="expanded"
      class="group/sidebar fixed inset-y-2 left-2 z-50 flex w-72 max-w-[calc(100%-2rem)] flex-col overflow-hidden rounded-3xl bg-foreground text-background shadow-2xl outline-none duration-200 data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:animate-in data-[state=open]:slide-in-from-left motion-reduce:animate-none"
    >
      <div class="flex items-center justify-between gap-2 py-2 pr-2 pl-5">
        <DialogTitle class="text-base! leading-tight! font-semibold!">{{ title }}</DialogTitle>
        <DialogDescription class="sr-only">{{ description }}</DialogDescription>
        <DialogClose
          class="grid size-10 shrink-0 place-items-center rounded-full hover:bg-background/10 focus-visible:ring-2 focus-visible:ring-secondary focus-visible:outline-none"
          aria-label="Tutup sidebar"
        >
          <X class="size-5" aria-hidden="true" />
        </DialogClose>
      </div>
      <div class="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <slot />
      </div>
    </DialogContent>
  </DialogPortal>

  <aside
    v-else
    :id="id"
    data-slot="sidebar"
    :data-state="open ? 'expanded' : 'collapsed'"
    :class="
      cn(
        'group/sidebar shrink-0 bg-foreground text-background transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
        open ? 'w-64' : 'w-18',
        props.class,
      )
    "
  >
    <slot />
  </aside>
</template>
