<script setup lang="ts">
import { ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { Menu, X, Utensils } from '@lucide/vue'
import { useEventListener, useMediaQuery } from '@vueuse/core'
import { menuUtama, menuAktif } from '@/shared/navigation'

const rute = useRoute()
const terbuka = ref(false)
const header = ref<HTMLElement | null>(null)
const tombol = ref<HTMLButtonElement | null>(null)
const desktop = useMediaQuery('(min-width: 900px)')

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
  <header ref="header" class="app-header">
    <div class="kontainer app-header__row">
      <RouterLink to="/" class="app-header__brand" aria-label="SIMBG — Home">
        <span class="app-header__mark"><Utensils aria-hidden="true" /></span>
        <span class="app-header__identity"
          ><span class="app-header__name">SIMBG</span
          ><span class="app-header__description">Sekolah dan Penerima Manfaat</span></span
        >
      </RouterLink>
      <nav class="app-header__desktop" aria-label="Navigasi utama">
        <RouterLink
          v-for="item in menuUtama"
          :key="item.ke"
          :to="item.ke"
          class="app-header__link"
          :class="{ 'app-header__link--active': menuAktif(rute.path, item.awalan) }"
          :aria-current="menuAktif(rute.path, item.awalan) ? 'page' : undefined"
        >
          <component :is="item.ikon" aria-hidden="true" /><span>{{ item.label }}</span>
        </RouterLink>
      </nav>
      <button
        ref="tombol"
        class="app-header__toggle"
        type="button"
        :aria-label="terbuka ? 'Tutup menu navigasi' : 'Buka menu navigasi'"
        :aria-expanded="terbuka"
        aria-controls="navigasi-mobile"
        @click="terbuka = !terbuka"
      >
        <X v-if="terbuka" aria-hidden="true" /><Menu v-else aria-hidden="true" />
      </button>
    </div>
    <div v-show="terbuka" id="navigasi-mobile" class="app-header__panel">
      <nav class="kontainer app-header__mobile" aria-label="Navigasi utama mobile">
        <RouterLink
          v-for="item in menuUtama"
          :key="item.ke"
          :to="item.ke"
          class="app-header__link"
          :class="{ 'app-header__link--active': menuAktif(rute.path, item.awalan) }"
          :aria-current="menuAktif(rute.path, item.awalan) ? 'page' : undefined"
          @click="terbuka = false"
        >
          <component :is="item.ikon" aria-hidden="true" /><span>{{ item.label }}</span>
        </RouterLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 30;
  background: var(--card);
  border-bottom: 1px solid var(--border);
}
.app-header__row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  min-height: 80px;
}
.app-header__brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  flex-shrink: 0;
  border-radius: var(--radius);
}
.app-header__mark {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: var(--primary);
  color: var(--primary-foreground);
}
.app-header__mark svg {
  width: 23px;
  height: 23px;
}
.app-header__identity {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.app-header__name {
  font-size: 1.5rem;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.045em;
  color: var(--foreground);
}
.app-header__description {
  font-size: 0.6875rem;
  color: var(--muted-foreground);
}
.app-header__desktop {
  display: flex;
  align-items: center;
  gap: 6px;
}
.app-header__link {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border-radius: calc(var(--radius) - 2px);
  text-decoration: none;
  color: var(--muted-foreground);
  font-size: 0.875rem;
  font-weight: 500;
  transition:
    background-color 0.15s,
    color 0.15s;
}
.app-header__link svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}
.app-header__link:hover {
  background: var(--muted);
  color: var(--foreground);
}
.app-header__link--active,
.app-header__link--active:hover {
  background: var(--accent);
  color: var(--primary);
  font-weight: 600;
}
.app-header__brand:focus-visible,
.app-header__link:focus-visible,
.app-header__toggle:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 4px;
}
.app-header__toggle {
  display: none;
  width: 42px;
  height: 42px;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--card);
  color: var(--primary);
  cursor: pointer;
  flex-shrink: 0;
}
.app-header__toggle:hover {
  background: var(--accent);
}
.app-header__toggle svg {
  width: 22px;
  height: 22px;
}
.app-header__panel {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: var(--card);
  border-bottom: 1px solid var(--border);
  box-shadow: var(--shadow-md);
}
.app-header__mobile {
  display: grid;
  gap: 6px;
  padding-top: 12px;
  padding-bottom: 16px;
}
@media (min-width: 900px) {
  .app-header__panel {
    display: none !important;
  }
}
@media (max-width: 899px) {
  .app-header__row {
    min-height: 72px;
    gap: 12px;
  }
  .app-header__desktop {
    display: none;
  }
  .app-header__toggle {
    display: inline-flex;
  }
  .app-header__link {
    min-height: 44px;
  }
  .app-header__mark {
    width: 40px;
    height: 40px;
    border-radius: 12px;
  }
}
@media (max-width: 360px) {
  .app-header__description {
    font-size: 0.625rem;
  }
  .app-header__brand {
    gap: 8px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .app-header__link {
    transition: none;
  }
}
</style>
