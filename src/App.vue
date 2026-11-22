<script setup lang="ts">
import { RouterView } from 'vue-router'
import AppNavbar from '@/components/AppNavbar.vue'
import ToastHost from '@/shared/components/ToastHost.vue'
</script>

<template>
  <AppNavbar />
  <main class="kontainer halaman">
    <RouterView />
  </main>
  <ToastHost />
</template>
