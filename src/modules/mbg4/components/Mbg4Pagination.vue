<script setup lang="ts">
import { computed } from 'vue'
import { Button } from '@/components/ui/button'
import type { Mbg4Page } from '../api/useMbg4Page'

const props = defineProps<{ result?: Mbg4Page<unknown>; pending: boolean }>()
const emit = defineEmits<{ change: [page: number] }>()
const firstRow = computed(() =>
  props.result ? (props.result.page - 1) * props.result.pageSize + 1 : 0,
)
</script>

<template>
  <nav
    v-if="result?.items.length"
    aria-label="Paginasi tabel"
    class="flex flex-wrap items-center justify-between gap-3 px-1 py-3"
  >
    <p aria-live="polite" class="text-sm text-muted-foreground tabular-nums">
      Menampilkan {{ firstRow }}–{{ firstRow + result.items.length - 1 }} dari
      {{ result.totalItems }} data
    </p>
    <div v-if="result.totalPages > 1" class="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        size="sm"
        variant="outline"
        :disabled="pending || result.page <= 1"
        @click="emit('change', result.page - 1)"
      >
        Sebelumnya
      </Button>
      <span class="text-sm tabular-nums"
        >Halaman {{ result.page }} dari {{ result.totalPages }}</span
      >
      <Button
        type="button"
        size="sm"
        variant="outline"
        :disabled="pending || result.page >= result.totalPages"
        @click="emit('change', result.page + 1)"
      >
        Berikutnya
      </Button>
    </div>
  </nav>
</template>
