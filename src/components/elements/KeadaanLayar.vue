<script setup lang="ts">
import { Spinner } from '@/components/ui/spinner'
import { Alert } from '@/components/ui/alert'
defineProps<{
  jenis: 'memuat' | 'kosong' | 'galat'
  judul?: string
  pesan?: string
}>()
</script>

<template>
  <div v-if="jenis === 'memuat'" class="keadaan-memuat" role="status" aria-live="polite">
    <Spinner class="size-8 text-primary" />
    <p>{{ judul ?? 'Memuat data...' }}</p>
    <p v-if="pesan" class="text-sm text-muted-foreground">{{ pesan }}</p>
    <div v-if="$slots.default" class="keadaan__aksi"><slot /></div>
  </div>
  <Alert
    v-else
    class="keadaan block"
    :class="{ 'pesan-galat': jenis === 'galat' }"
    :role="jenis === 'galat' ? 'alert' : 'status'"
  >
    <strong>{{ judul ?? (jenis === 'galat' ? 'Terjadi masalah' : 'Data tidak ditemukan') }}</strong>
    <span v-if="pesan">{{ pesan }}</span>
    <div v-if="$slots.default" class="keadaan__aksi">
      <slot />
    </div>
  </Alert>
</template>

<style scoped>
.keadaan-memuat {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 200px;
  padding: 40px 24px;
  text-align: center;
  color: var(--muted-foreground);
}
</style>
