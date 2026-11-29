<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { useEventListener, useMediaQuery, useStorage } from '@vueuse/core'
import { DialogRoot } from 'reka-ui'
import { computed, ref, useId, watch } from 'vue'
import { cn } from '@/lib/utils'
import { provideSidebarContext } from './utils'

const props = withDefaults(
  defineProps<{
    defaultOpen?: boolean
    desktopBreakpoint?: number
    desktopCollapsible?: boolean
    class?: HTMLAttributes['class']
  }>(),
  { defaultOpen: true, desktopBreakpoint: 768, desktopCollapsible: true },
)

const id = useId()
const isDesktop = useMediaQuery(computed(() => `(min-width: ${props.desktopBreakpoint}px)`))
const isMobile = computed(() => !isDesktop.value)
const open = useStorage('simbg-sidebar-open', props.defaultOpen)
const openMobile = ref(false)

function setOpenMobile(value: boolean) {
  openMobile.value = value
}

function toggleSidebar() {
  if (isMobile.value) setOpenMobile(!openMobile.value)
  else if (props.desktopCollapsible) open.value = !open.value
}

watch(isMobile, (mobile) => {
  if (!mobile) setOpenMobile(false)
})

useEventListener('keydown', (event: KeyboardEvent) => {
  if (
    event.key === 'b' &&
    (event.metaKey || event.ctrlKey) &&
    (isMobile.value || props.desktopCollapsible)
  ) {
    event.preventDefault()
    toggleSidebar()
  }
})

provideSidebarContext({ id, isMobile, open, openMobile, setOpenMobile, toggleSidebar })
</script>

<template>
  <DialogRoot v-model:open="openMobile">
    <div data-slot="sidebar-wrapper" :class="cn('flex w-full flex-col md:flex-row', props.class)">
      <slot />
    </div>
  </DialogRoot>
</template>
