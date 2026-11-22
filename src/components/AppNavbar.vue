<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'

const rute = useRoute()

const menu = [
  { label: 'Home', ke: '/', awalan: '' },
  { label: 'Sekolah', ke: '/sekolah', awalan: '/sekolah' },
  { label: 'Rombel', ke: '/rombel', awalan: '/rombel' },
  { label: 'Penerima Manfaat', ke: '/penerima', awalan: '/penerima' },
]

function aktif(awalan: string): boolean {
  if (awalan === '') {
    return rute.path === '/'
  }
  return rute.path === awalan || rute.path.startsWith(`${awalan}/`)
}
</script>

<template>
  <header class="navbar">
    <div class="kontainer navbar__isi">
      <RouterLink to="/" class="navbar__merek">
        <span class="navbar__logo">SIMBG</span>
        <span class="navbar__sub">Sekolah dan Penerima Manfaat</span>
      </RouterLink>
      <nav class="navbar__menu" aria-label="Navigasi utama">
        <RouterLink
          v-for="item in menu"
          :key="item.ke"
          :to="item.ke"
          class="navbar__tautan"
          :class="{ 'navbar__tautan--aktif': aktif(item.awalan) }"
        >
          {{ item.label }}
        </RouterLink>
      </nav>
    </div>
  </header>
</template>
