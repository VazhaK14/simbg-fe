<script setup lang="ts">
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import { MODULE_NAME } from './const'
import Mbg4ListSection from './sections/Mbg4ListSection.vue'

defineOptions({ name: 'Mbg4Module' })
</script>

<template>
  <section>
    <KepalaHalaman :judul="MODULE_NAME" />
    <Mbg4ListSection />
  </section>
</template>
