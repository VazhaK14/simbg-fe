<script setup lang="ts">
import { Card } from '@/components/ui/card'
import { formatDate } from '@/lib/format'
import type { LaporanInsiden } from '../api/fineSchema'

defineProps<{ laporan: LaporanInsiden }>()
</script>

<template>
  <Card class="gap-4 p-5 sm:p-6">
    <h2 class="text-lg font-semibold">Laporan sumber</h2>
    <dl class="grid gap-4 sm:grid-cols-2">
      <div>
        <dt class="text-sm text-muted-foreground">ID laporan</dt>
        <dd class="font-mono">{{ laporan.id }}</dd>
      </div>
      <div>
        <dt class="text-sm text-muted-foreground">Sekolah</dt>
        <dd>{{ laporan.namaSekolah || laporan.sekolahId }}</dd>
      </div>
      <div>
        <dt class="text-sm text-muted-foreground">Kategori</dt>
        <dd class="capitalize">{{ laporan.jenis.replaceAll('_', ' ').toLowerCase() }}</dd>
      </div>
      <div>
        <dt class="text-sm text-muted-foreground">Tanggal kejadian</dt>
        <dd>{{ formatDate(laporan.tanggalKejadian) }}</dd>
      </div>
      <div>
        <dt class="text-sm text-muted-foreground">Status laporan</dt>
        <dd class="capitalize">{{ laporan.status.replaceAll('_', ' ').toLowerCase() }}</dd>
      </div>
      <div>
        <dt class="text-sm text-muted-foreground">Tingkat keparahan</dt>
        <dd class="capitalize">{{ laporan.tingkatKeparahan?.toLowerCase() ?? '—' }}</dd>
      </div>
      <div>
        <dt class="text-sm text-muted-foreground">Jumlah terdampak</dt>
        <dd>{{ laporan.jumlahTerdampak ?? '—' }}</dd>
      </div>
      <div class="sm:col-span-2">
        <dt class="text-sm text-muted-foreground">Deskripsi</dt>
        <dd class="wrap-anywhere whitespace-pre-wrap">{{ laporan.deskripsi || '—' }}</dd>
      </div>
    </dl>
  </Card>
</template>
