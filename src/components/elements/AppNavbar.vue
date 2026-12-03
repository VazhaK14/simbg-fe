<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { ChevronDown, LayoutGrid, Menu } from '@lucide/vue'
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { Button } from '@/components/ui/button'
import { moduleCatalog, moduleEntry } from '@/modules/catalog'
import { clearSession, restoreSession, sessionUser } from '@/shared/auth/session'

const route = useRoute()
const router = useRouter()
const open = ref(false)
const menuOpen = ref(false)
const logo = `${import.meta.env.BASE_URL}assets/logo-bgn.png`

watch(
  () => route.fullPath,
  () => {
    open.value = false
    menuOpen.value = false
  },
)
onMounted(() => {
  void restoreSession().catch(() => undefined)
})

function signOut() {
  menuOpen.value = false
  clearSession()
  void router.push({ name: 'home' })
}
</script>

<template>
  <header class="sticky top-0 z-30 border-b border-border bg-background">
    <div
      class="mx-auto flex min-h-18 max-w-300 items-center justify-between gap-2 px-4 sm:min-h-20 sm:px-6"
    >
      <RouterLink
        :to="{ name: 'home' }"
        aria-label="SIMBG, beranda"
        class="group flex shrink-0 items-center gap-2 rounded-md transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:gap-3"
      >
        <img
          :src="logo"
          alt="Logo Badan Gizi Nasional"
          width="48"
          height="48"
          class="size-9 object-contain sm:size-12"
        />
        <span class="text-xl leading-none font-extrabold tracking-tight sm:text-2xl">SIMBG</span>
      </RouterLink>

      <nav aria-label="Navigasi utama" class="flex items-center gap-1 sm:gap-3">
        <PopoverRoot v-model:open="open">
          <PopoverTrigger as-child>
            <Button
              variant="ghost"
              aria-label="Modul SIMBG"
              class="min-h-11 gap-1.5 px-2 text-xs sm:px-4 sm:text-sm"
            >
              <LayoutGrid class="hidden sm:block" aria-hidden="true" />
              <span class="sm:hidden">Modul</span><span class="hidden sm:inline">Modul SIMBG</span>
              <ChevronDown aria-hidden="true" />
            </Button>
          </PopoverTrigger>
          <PopoverPortal>
            <PopoverContent
              align="end"
              :side-offset="10"
              :collision-padding="12"
              class="z-40 w-[min(22rem,calc(100vw-1.5rem))] rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-lg"
            >
              <ul class="grid gap-0.5">
                <li v-for="module in moduleCatalog" :key="module.id">
                  <RouterLink
                    :to="moduleEntry(module, sessionUser?.role)"
                    class="flex min-h-12 items-center gap-3 rounded-lg p-2 text-sm hover:bg-accent focus-visible:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
                    @click="open = false"
                  >
                    <component
                      :is="module.icon"
                      class="size-5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span
                      ><span class="block text-xs text-muted-foreground">{{ module.label }}</span
                      >{{ module.name }}</span
                    >
                  </RouterLink>
                </li>
              </ul>
            </PopoverContent>
          </PopoverPortal>
        </PopoverRoot>
        <Button
          v-if="sessionUser"
          as-child
          variant="ghost"
          class="hidden min-h-11 sm:inline-flex"
          ><RouterLink :to="{ name: 'profil' }" data-uji="tombol-profil">Profil</RouterLink></Button
        >
        <Button
          v-if="sessionUser?.role === 'ADMIN'"
          as-child
          variant="ghost"
          class="hidden min-h-11 sm:inline-flex"
          ><RouterLink :to="{ name: 'akun' }">Akun</RouterLink></Button
        >
        <Button
          v-if="sessionUser"
          variant="outline"
          class="hidden min-h-11 sm:inline-flex"
          @click="signOut"
          >Keluar</Button
        >
        <PopoverRoot v-if="sessionUser" v-model:open="menuOpen">
          <PopoverTrigger as-child>
            <Button
              variant="outline"
              size="icon"
              aria-label="Menu akun"
              class="size-11 sm:hidden"
            >
              <Menu aria-hidden="true" />
            </Button>
          </PopoverTrigger>
          <PopoverPortal>
            <PopoverContent
              align="end"
              :side-offset="10"
              :collision-padding="12"
              class="z-40 w-[min(14rem,calc(100vw-1.5rem))] rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-lg sm:hidden"
            >
              <ul class="grid gap-0.5">
                <li>
                  <RouterLink
                    :to="{ name: 'profil' }"
                    class="flex min-h-11 items-center rounded-lg px-3 text-sm hover:bg-accent focus-visible:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
                    >Profil</RouterLink
                  >
                </li>
                <li v-if="sessionUser.role === 'ADMIN'">
                  <RouterLink
                    :to="{ name: 'akun' }"
                    class="flex min-h-11 items-center rounded-lg px-3 text-sm hover:bg-accent focus-visible:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
                    >Akun</RouterLink
                  >
                </li>
                <li>
                  <button
                    type="button"
                    class="flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm hover:bg-accent focus-visible:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
                    @click="signOut"
                  >
                    Keluar
                  </button>
                </li>
              </ul>
            </PopoverContent>
          </PopoverPortal>
        </PopoverRoot>
        <Button v-else as-child class="min-h-11"
          ><RouterLink :to="{ name: 'login' }">Masuk</RouterLink></Button
        >
      </nav>
    </div>
  </header>
</template>
