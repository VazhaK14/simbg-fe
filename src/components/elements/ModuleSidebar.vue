<script setup lang="ts">
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import { PanelLeftClose } from '@lucide/vue'
import { Sidebar, useSidebar } from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'
import type { ModuleDefinition } from '@/modules/catalog'
import ModuleSidebarContent from './ModuleSidebarContent.vue'
import SidebarAkun from './SidebarAkun.vue'

defineProps<{ module: ModuleDefinition }>()

const route = useRoute()
const { id, isMobile, open, setOpenMobile, toggleSidebar } = useSidebar()

watch(
  () => route.fullPath,
  () => setOpenMobile(false),
)
</script>

<template>
  <TooltipProvider>
    <Sidebar
      :title="module.label"
      :description="`Navigasi ${module.name}`"
      class="sticky top-0 z-50 flex h-svh flex-col overflow-hidden"
    >
      <ModuleSidebarContent
        :module="module"
        :path="route.path"
        :collapsed="!isMobile && !open"
        @navigate="setOpenMobile(false)"
      >
        <template #kaki>
          <div class="shrink-0 space-y-1 border-t border-background/10 px-3 py-3">
            <button
              v-if="!isMobile"
              type="button"
              class="flex min-h-11 w-full items-center gap-3 rounded-2xl px-3.5 text-sm text-background/70 transition-colors duration-150 outline-none hover:bg-background/10 hover:text-background focus-visible:ring-2 focus-visible:ring-secondary motion-reduce:transition-none"
              :aria-controls="id"
              :aria-expanded="open"
              :title="open ? 'Kecilkan sidebar (Ctrl+B)' : 'Besarkan sidebar (Ctrl+B)'"
              @click="toggleSidebar"
            >
              <PanelLeftClose
                class="size-5 shrink-0 transition-transform duration-300 motion-reduce:transition-none"
                :class="open ? '' : 'rotate-180'"
                aria-hidden="true"
              />
              <span
                class="whitespace-nowrap transition-opacity duration-200 motion-reduce:transition-none"
                :class="open ? 'opacity-100' : 'opacity-0'"
                >{{ open ? 'Kecilkan sidebar' : 'Besarkan sidebar' }}</span
              >
            </button>
            <SidebarAkun :collapsed="!isMobile && !open" />
          </div>
        </template>
      </ModuleSidebarContent>
    </Sidebar>
    <div
      v-if="!isMobile"
      class="pointer-events-none fixed inset-y-2 right-2 z-40 rounded-3xl shadow-[0_0_0_100vmax_var(--foreground)] transition-[left] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
      :class="open ? 'left-66' : 'left-20'"
      aria-hidden="true"
    />
  </TooltipProvider>
</template>
