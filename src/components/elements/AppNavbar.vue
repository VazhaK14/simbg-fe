<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { LogIn, LogOut, Menu, UserRound, X, Utensils } from '@lucide/vue'
import { useEventListener, useMediaQuery } from '@vueuse/core'
import { Button } from '@/components/ui/button'
import { useSesi } from '@/modules/profile/session'
import { grupNavigasiUntuk, menuAktif } from './navigation'

const rute = useRoute()
const router = useRouter()
const { pengguna, hapusSesi } = useSesi()
const navigationGroups = computed(() => grupNavigasiUntuk(pengguna.value?.role))

async function keluar() {
  hapusSesi()
  terbuka.value = false
  await router.replace('/login')
}
const terbuka = ref(false)
const header = ref<HTMLElement | null>(null)
const tombol = ref<HTMLButtonElement | null>(null)
const desktop = useMediaQuery('(min-width: 1100px)')

watch(
  () => rute.fullPath,
  () => {
    terbuka.value = false
  },
)
watch(desktop, () => {
  terbuka.value = false
})
useEventListener('pointerdown', (event: PointerEvent) => {
  if (terbuka.value && event.target instanceof Node && !header.value?.contains(event.target)) {
    terbuka.value = false
  }
})
useEventListener('keydown', (event: KeyboardEvent) => {
  if (event.key === 'Escape' && terbuka.value) {
    terbuka.value = false
    tombol.value?.focus()
  }
})
</script>

<template>
  <header ref="header" class="sticky top-0 z-30 border-b border-border bg-card">
    <div
      class="mx-auto flex min-h-20 w-full max-w-300 items-center justify-between gap-4 px-6 max-[1099px]:min-h-18 max-[1099px]:gap-3 max-[600px]:px-4"
    >
      <RouterLink
        to="/"
        class="inline-flex shrink-0 items-center gap-3 rounded-(--radius) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring max-[360px]:gap-2"
        aria-label="SIMBG — Home"
      >
        <span
          class="grid size-11 place-items-center rounded-2xl bg-primary text-primary-foreground max-[1099px]:size-10 max-[1099px]:rounded-xl"
        >
          <Utensils class="size-6" aria-hidden="true" />
        </span>
        <span class="flex flex-col gap-1"
          ><span class="text-2xl leading-none font-extrabold tracking-[-0.045em] text-foreground"
            >SIMBG</span
          ><span class="text-xs text-muted-foreground">Sekolah dan Penerima Manfaat</span></span
        >
      </RouterLink>
      <nav class="flex items-center gap-1 max-[1099px]:hidden" aria-label="Navigasi utama">
        <template v-for="group in navigationGroups" :key="group.label">
          <RouterLink
            v-for="item in group.items"
            :key="item.to"
            :to="item.to"
            class="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none"
            :class="
              menuAktif(rute.path, item.to)
                ? 'bg-accent font-semibold text-primary hover:bg-accent hover:text-primary'
                : ''
            "
            :aria-current="menuAktif(rute.path, item.to) ? 'page' : undefined"
          >
            <component :is="item.icon" class="size-4.5 shrink-0" aria-hidden="true" /><span>{{
              item.label
            }}</span>
          </RouterLink>
        </template>
      </nav>
      <div class="flex items-center gap-2 max-[1099px]:hidden" data-uji="area-akun">
        <template v-if="pengguna">
          <span
            class="flex flex-col rounded-lg bg-accent px-3 py-1.5 text-xs leading-tight max-[1279px]:hidden"
            data-uji="chip-pengguna"
            ><span class="font-semibold text-foreground">{{ pengguna.nama }}</span
            ><span class="text-muted-foreground">{{ pengguna.roleLabel }}</span></span
          >
          <Button as-child variant="outline" size="sm" data-uji="tombol-profil"
            ><RouterLink to="/profil"><UserRound aria-hidden="true" />Profil</RouterLink></Button
          >
          <Button type="button" variant="outline" size="sm" data-uji="keluar" @click="keluar"
            ><LogOut aria-hidden="true" />Keluar</Button
          >
        </template>
        <Button v-else as-child variant="outline" size="sm"
          ><RouterLink to="/login"><LogIn aria-hidden="true" />Masuk</RouterLink></Button
        >
      </div>
      <button
        ref="tombol"
        class="inline-flex size-10.5 shrink-0 items-center justify-center rounded-(--radius) border border-border bg-card text-primary hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring min-[1100px]:hidden"
        :aria-label="terbuka ? 'Tutup menu navigasi' : 'Buka menu navigasi'"
        :aria-expanded="terbuka"
        aria-controls="navigasi-mobile"
        @click="terbuka = !terbuka"
      >
        <X v-if="terbuka" class="size-5.5" aria-hidden="true" />
        <Menu v-else class="size-5.5" aria-hidden="true" />
      </button>
    </div>
    <div
      v-show="terbuka"
      id="navigasi-mobile"
      class="absolute top-full right-0 left-0 border-b border-border bg-card shadow-md min-[1100px]:hidden"
    >
      <nav
        class="mx-auto grid w-full max-w-300 gap-1.5 px-6 pt-3 pb-4 max-[600px]:px-4"
        aria-label="Navigasi utama mobile"
      >
        <template v-for="group in navigationGroups" :key="group.label">
          <RouterLink
            v-for="item in group.items"
            :key="item.to"
            :to="item.to"
            class="flex min-h-11 items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none"
            :class="
              menuAktif(rute.path, item.to)
                ? 'bg-accent font-semibold text-primary hover:bg-accent hover:text-primary'
                : ''
            "
            :aria-current="menuAktif(rute.path, item.to) ? 'page' : undefined"
            @click="terbuka = false"
          >
            <component :is="item.icon" class="size-4.5 shrink-0" aria-hidden="true" /><span>{{
              item.label
            }}</span>
          </RouterLink>
        </template>
        <div class="mt-1 flex flex-wrap items-center gap-2 border-t border-border pt-3">
          <template v-if="pengguna">
            <span class="text-sm"
              ><span class="font-semibold">{{ pengguna.nama }}</span> ·
              <span class="text-muted-foreground">{{ pengguna.roleLabel }}</span></span
            >
            <Button as-child variant="outline" size="sm"
              ><RouterLink to="/profil" @click="terbuka = false"
                ><UserRound aria-hidden="true" />Profil</RouterLink
              ></Button
            >
            <Button type="button" variant="outline" size="sm" @click="keluar"
              ><LogOut aria-hidden="true" />Keluar</Button
            >
          </template>
          <Button v-else as-child variant="outline" size="sm"
            ><RouterLink to="/login" @click="terbuka = false"
              ><LogIn aria-hidden="true" />Masuk</RouterLink
            ></Button
          >
        </div>
      </nav>
    </div>
  </header>
</template>
