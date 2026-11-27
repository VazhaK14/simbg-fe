<script setup lang="ts">
import { PanelLeft } from '@lucide/vue'
import { DialogTrigger } from 'reka-ui'
import { Button } from '@/components/ui/button'
import { useSidebar } from './utils'

const { id, isMobile, open, toggleSidebar } = useSidebar()
</script>

<template>
  <component :is="isMobile ? DialogTrigger : 'span'" :as-child="isMobile || undefined">
    <Button
      data-slot="sidebar-trigger"
      data-sidebar="trigger"
      type="button"
      variant="outline"
      v-bind="isMobile ? {} : { 'aria-controls': id, 'aria-expanded': open }"
      @click="!isMobile && toggleSidebar()"
    >
      <PanelLeft aria-hidden="true" />
      <slot />
    </Button>
  </component>
</template>
