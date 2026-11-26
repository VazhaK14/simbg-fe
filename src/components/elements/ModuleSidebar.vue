<script setup lang="ts">
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import { Sidebar, useSidebar } from '@/components/ui/sidebar'
import type { ModuleDefinition } from '@/modules/catalog'
import ModuleSidebarContent from './ModuleSidebarContent.vue'

defineProps<{ module: ModuleDefinition }>()

const route = useRoute()
const { setOpenMobile } = useSidebar()

watch(
  () => route.fullPath,
  () => setOpenMobile(false),
)
</script>

<template>
  <Sidebar
    :title="module.label"
    :description="`Navigasi ${module.name}`"
    class="sticky top-0 flex h-svh w-64 flex-col overflow-hidden rounded-none border-0 border-r"
  >
    <ModuleSidebarContent :module="module" :path="route.path" @navigate="setOpenMobile(false)" />
  </Sidebar>
</template>
