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
    <DialogOverlay class="bg-black/35 motion-reduce:animate-none" />
    <DialogContent
      data-slot="sidebar"
      data-mobile="true"
      class="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[calc(100%-2rem)] flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground shadow-lg outline-none duration-200 data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:animate-in data-[state=open]:slide-in-from-left motion-reduce:animate-none"
    >
      <div
        class="flex items-center justify-between gap-2 border-b border-sidebar-border py-2 pr-2 pl-4"
      >
        <DialogTitle class="text-base! leading-tight! font-semibold!">{{ title }}</DialogTitle>
        <DialogDescription class="sr-only">{{ description }}</DialogDescription>
        <DialogClose
          class="grid size-10 shrink-0 place-items-center rounded-md hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none"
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
    v-show="open"
    :id="id"
    data-slot="sidebar"
    :data-state="open ? 'expanded' : 'collapsed'"
    :class="
      cn(
        'w-52 shrink-0 self-start overflow-y-auto rounded-lg border border-sidebar-border bg-sidebar text-sidebar-foreground',
        props.class,
      )
    "
  >
    <slot />
  </aside>
</template>
