<script setup lang="ts">
import { Layers3, Palette, PanelsTopLeft } from '@lucide/vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  Sidebar,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'

const route = useRoute()
const { setOpenMobile } = useSidebar()

const bagian = [
  { hash: '#fondasi', label: 'Fondasi', icon: Palette },
  { hash: '#komponen', label: 'Komponen', icon: Layers3 },
  { hash: '#pola', label: 'Pola aplikasi', icon: PanelsTopLeft },
]
</script>

<template>
  <Sidebar
    title="Bagian design system"
    description="Pilih bagian yang ingin dibuka."
    class="sticky top-26 mt-6 mr-8 max-h-[calc(100dvh-7.5rem)] lg:mr-12"
  >
    <nav aria-label="Bagian design system" class="p-3">
      <p class="mb-2! hidden px-2.5 pt-1 text-xs font-semibold text-muted-foreground md:block">
        Bagian halaman
      </p>
      <SidebarMenu>
        <SidebarMenuItem v-for="item in bagian" :key="item.hash">
          <RouterLink v-slot="{ href, navigate }" :to="{ hash: item.hash }" custom>
            <SidebarMenuButton as-child :is-active="route.hash === item.hash">
              <a
                :href="href"
                :aria-current="route.hash === item.hash ? 'location' : undefined"
                @click="navigate"
                @click.exact="setOpenMobile(false)"
              >
                <component :is="item.icon" aria-hidden="true" />
                {{ item.label }}
              </a>
            </SidebarMenuButton>
          </RouterLink>
        </SidebarMenuItem>
      </SidebarMenu>
    </nav>
  </Sidebar>
</template>
