<script setup lang="ts">
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'

defineProps<{
  pending: boolean
  error?: { title: string; message: string }
  hasRows: boolean
  jumlah?: number
  emptyMessage: string
}>()

defineEmits<{ retry: [] }>()
</script>

<template>
  <div class="space-y-4">
    <KeadaanLayar v-if="pending && !hasRows" jenis="memuat" />
    <p v-else-if="pending" role="status" class="text-sm text-muted-foreground">
      Memuat ulang daftar…
    </p>
    <KeadaanLayar v-else-if="error" jenis="galat" :judul="error.title" :pesan="error.message">
      <Button variant="outline" @click="$emit('retry')">Coba lagi</Button>
    </KeadaanLayar>
    <KeadaanLayar v-else-if="!hasRows" jenis="kosong" :judul="emptyMessage" />
    <div v-if="hasRows" class="min-w-0 space-y-2" :aria-busy="pending">
      <slot />
      <p v-if="jumlah !== undefined" class="px-1 text-xs text-muted-foreground tabular-nums">
        Menampilkan {{ jumlah }} data
      </p>
    </div>
  </div>
</template>
