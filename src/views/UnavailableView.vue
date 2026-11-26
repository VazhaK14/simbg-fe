<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { ArrowLeft } from '@lucide/vue'
import { Button } from '@/components/ui/button'

withDefaults(
  defineProps<{
    title: string
    description: string
    actionTo?: string
    actionLabel?: string
    replace?: boolean
  }>(),
  {
    actionTo: '/',
    actionLabel: 'Kembali ke beranda',
  },
)
</script>

<template>
  <section class="mx-auto w-full max-w-lg px-6 py-10 text-center">
    <h1>{{ title }}</h1>
    <p class="mt-4! text-muted-foreground">{{ description }}</p>
    <Button as-child variant="outline" class="mt-7">
      <RouterLink :to="actionTo" :replace="replace"
        ><ArrowLeft aria-hidden="true" /> {{ actionLabel }}</RouterLink
      >
    </Button>
  </section>
</template>
