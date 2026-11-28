<script setup lang="ts">
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'

defineProps<{
  pending: boolean
  error?: { message: string; notFound: boolean }
  judulGalat: string
  judulTidakDitemukan?: string
}>()

defineEmits<{ retry: [] }>()
</script>

<template>
  <KeadaanLayar v-if="pending" jenis="memuat" />
  <KeadaanLayar
    v-else-if="error"
    jenis="galat"
    :judul="error.notFound && judulTidakDitemukan ? judulTidakDitemukan : judulGalat"
    :pesan="error.message"
  >
    <Button
      v-if="!error.notFound || !judulTidakDitemukan"
      type="button"
      variant="outline"
      @click="$emit('retry')"
    >
      Coba lagi
    </Button>
  </KeadaanLayar>
  <slot v-else />
</template>
