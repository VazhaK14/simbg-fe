<script setup lang="ts">
import { RouterView } from 'vue-router'
import { getPageKey } from '@/router'
import AppNavbar from '@/components/AppNavbar.vue'
import AppFooter from '@/components/AppFooter.vue'
import ToastHost from '@/shared/components/ToastHost.vue'
</script>

<template>
  <div class="app-shell">
    <AppNavbar />
    <main id="konten-utama" class="kontainer halaman app-main">
      <RouterView v-slot="{ Component, route }">
        <component :is="Component" :key="getPageKey(route)" />
      </RouterView>
    </main>
    <AppFooter />
    <ToastHost />
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100svh;
  display: flex;
  flex-direction: column;
}
.app-main {
  flex: 1;
  display: flex;
  flex-direction: column;
}
</style>
