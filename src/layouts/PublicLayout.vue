<script setup lang="ts">
import { RouterView } from 'vue-router'
import { AppFooter, AppNavbar } from '@/components/elements'
import { getPageKey } from '@/router/page'
</script>

<template>
  <div class="flex min-h-svh flex-col">
    <AppNavbar />
    <RouterView v-slot="{ Component, route }">
      <main
        id="konten-utama"
        class="flex-1"
        :class="{ 'kontainer halaman': route.name !== 'home' }"
      >
        <component :is="Component" :key="getPageKey(route)" />
      </main>
    </RouterView>
    <AppFooter />
  </div>
</template>
