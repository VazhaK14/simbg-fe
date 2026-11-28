<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatDateTime } from '@/lib/format'
import { ambilKomponen } from '../api/api'
import { useData } from '../api/useData'
import KeadaanData from '../components/KeadaanData.vue'
import { labelBasisTarif, rupiah } from '../format'

const props = defineProps<{ anggaranId: string; komponenId: string }>()
const { data, pending, error, retry } = useData((signal) =>
  ambilKomponen(props.anggaranId, props.komponenId, signal),
)
const rincian = computed(() => {
  const komponen = data.value
  if (!komponen) return []
  return [
    { label: 'Nama komponen', nilai: komponen.componentName },
    { label: 'ID komponen', nilai: komponen.id },
    { label: 'ID bahan baku', nilai: komponen.bahanBakuId || '—' },
    { label: 'Alokasi', nilai: rupiah.format(komponen.allocatedAmount) },
    { label: 'Dana terpakai', nilai: rupiah.format(komponen.usedAmount) },
    { label: 'Sisa alokasi', nilai: rupiah.format(komponen.remainingAmount) },
    { label: 'Basis tarif', nilai: labelBasisTarif[komponen.rateBasis] },
    { label: 'Tarif maksimum', nilai: rupiah.format(komponen.maxRate) },
    { label: 'Deskripsi', nilai: komponen.description || '—' },
    ...(komponen.createdAt ? [{ label: 'Dibuat', nilai: formatDateTime(komponen.createdAt) }] : []),
    ...(komponen.updatedAt
      ? [{ label: 'Diperbarui', nilai: formatDateTime(komponen.updatedAt) }]
      : []),
  ]
})
</script>

<template>
  <section>
    <KepalaHalaman judul="Detail Komponen">
      <Button as-child variant="outline">
        <RouterLink :to="{ name: 'mbg5-komponen', params: { anggaranId } }"
          >Kembali ke Daftar Komponen</RouterLink
        >
      </Button>
      <Button v-if="data && !pending && !error" as-child>
        <RouterLink :to="{ name: 'mbg5-komponen-ubah', params: { anggaranId, komponenId } }"
          >Ubah Komponen</RouterLink
        >
      </Button>
    </KepalaHalaman>
    <KeadaanData
      :pending="pending"
      :error="error"
      judul-galat="Komponen gagal dimuat"
      judul-tidak-ditemukan="Komponen tidak ditemukan"
      @retry="retry"
    >
      <Card v-if="data" class="p-5">
        <dl class="grid gap-5 sm:grid-cols-2">
          <div v-for="item in rincian" :key="item.label">
            <dt class="text-sm text-muted-foreground">{{ item.label }}</dt>
            <dd class="mt-1 wrap-anywhere whitespace-pre-line">{{ item.nilai }}</dd>
          </div>
        </dl>
      </Card>
    </KeadaanData>
  </section>
</template>
