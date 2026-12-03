<script setup lang="ts">
import { ChevronRight, LogOut } from '@lucide/vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import ModuleSidebar from '@/components/elements/ModuleSidebar.vue'
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'
import { moduleEntry } from '@/modules/catalog'
import type { ModuleDefinition } from '@/modules/types'
import { getPageKey } from '@/router/page'
import { clearSession, sessionUser } from '@/shared/auth/session'

defineProps<{ module: ModuleDefinition }>()

const route = useRoute()
const router = useRouter()

function signOut() {
  clearSession()
  void router.replace({ name: 'login' })
}

function pageKey(page: typeof route) {
  const key = getPageKey(page)
  if (page.meta.preserveFiltersOnAccountSwitch) return key
  return JSON.stringify([key, sessionUser.value?.id, sessionUser.value?.role])
}
</script>

<template>
  <SidebarProvider
    :desktop-breakpoint="1024"
    class="min-h-svh bg-foreground lg:flex-row"
  >
    <ModuleSidebar :module="module" />
    <div class="flex min-w-0 flex-1 flex-col bg-background lg:pt-2 lg:pr-2 lg:pb-2">
      <div class="min-w-0 flex-1">
        <header
          class="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-md lg:top-2"
        >
          <div class="flex h-16 items-center gap-3 px-4 sm:px-6 xl:px-8">
            <SidebarTrigger class="min-h-11 lg:hidden" aria-label="Menu modul">
              <span class="hidden min-[420px]:inline">Menu modul</span>
            </SidebarTrigger>
            <nav class="min-w-0 flex-1 overflow-hidden text-sm" aria-label="Breadcrumb">
              <ol class="flex min-w-0 items-center gap-1.5">
                <li class="shrink-0">
                  <RouterLink
                    to="/"
                    class="rounded-sm text-muted-foreground hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >SIMBG</RouterLink
                  >
                </li>
                <li class="flex shrink-0 items-center gap-1.5">
                  <ChevronRight class="size-4 text-muted-foreground" aria-hidden="true" />
                  <RouterLink
                    :to="moduleEntry(module, sessionUser?.role)"
                    aria-current-value="false"
                    class="rounded-sm text-muted-foreground hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >{{ module.label }}</RouterLink
                  >
                </li>
                <li
                  class="sr-only min-w-0 items-center gap-1.5 font-semibold min-[420px]:not-sr-only min-[420px]:flex"
                  aria-current="page"
                >
                  <ChevronRight class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span class="truncate">{{
                    route.name === `${module.id}-home` ? 'Beranda' : route.meta.pageTitle
                  }}</span>
                </li>
              </ol>
            </nav>
            <Button
              v-if="sessionUser"
              variant="ghost"
              class="ml-auto min-h-11 shrink-0 rounded-full lg:hidden"
              @click="signOut"
              ><LogOut aria-hidden="true" />Keluar</Button
            >
          </div>
        </header>
        <main
          id="konten-utama"
          class="mx-auto w-full max-w-300 px-4 pt-8 pb-16 sm:px-6 xl:px-8 xl:pt-10"
        >
          <RouterView v-slot="{ Component, route: page }">
            <component
              :is="Component"
              v-if="!page.meta.roles || (sessionUser && page.meta.roles.includes(sessionUser.role))"
              :key="pageKey(page)"
            />
          </RouterView>
        </main>
      </div>
    </div>
  </SidebarProvider>
</template>
