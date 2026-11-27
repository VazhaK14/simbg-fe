<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { RouterView } from 'vue-router'
import { ToastHost } from '@/components/elements'

const DummyAccountSwitcher = import.meta.env.DEV
  ? defineAsyncComponent(() => import('@/components/elements/DummyAccountSwitcher.vue'))
  : null
</script>

<template>
  <RouterView />
  <ToastHost />
  <DummyAccountSwitcher v-if="DummyAccountSwitcher" />
</template>
