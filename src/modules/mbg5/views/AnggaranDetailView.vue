<script setup lang="ts">
import { RouterLink } from 'vue-router'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatDate, formatDateTime } from '@/lib/format'
import { ambilAnggaran } from '../api/api'
import { useData } from '../api/useData'
import KeadaanData from '../components/KeadaanData.vue'
import StatusAnggaran from '../components/StatusAnggaran.vue'
import { rupiah } from '../format'

const props = defineProps<{ anggaranId: string }>()
const { data, pending, error, retry } = useData((signal) => ambilAnggaran(props.anggaranId, signal))
</script>

<template>
  <section>
    <KepalaHalaman judul="Detail Anggaran">
      <Button as-child variant="outline">
        <RouterLink :to="{ name: 'mbg5-anggaran' }">Kembali ke Daftar Anggaran</RouterLink>
      </Button>
    </KepalaHalaman>

    <KeadaanData
      :pending="pending"
      :error="error"
      judul-galat="Anggaran gagal dimuat"
      judul-tidak-ditemukan="Anggaran tidak ditemukan"
      @retry="retry"
    >
      <template v-if="data">
        <dl class="mb-6 grid gap-3 sm:grid-cols-3">
          <Card
            v-for="item in [
              { label: 'Total anggaran', nilai: data.totalAnggaran },
              { label: 'Total alokasi', nilai: data.totalAllocated },
              { label: 'Sisa dana untuk alokasi', nilai: data.remainingAmount },
            ]"
            :key="item.label"
            class="gap-2 p-5"
          >
            <dt class="text-sm text-muted-foreground">{{ item.label }}</dt>
            <dd class="text-xl font-semibold wrap-anywhere tabular-nums">
              {{ rupiah.format(item.nilai) }}
            </dd>
          </Card>
        </dl>
        <Card class="p-5">
          <dl
            class="grid gap-5 sm:grid-cols-2 [&_dt]:text-sm [&_dt]:text-muted-foreground [&_dd]:mt-1"
          >
            <div>
              <dt>Nama sekolah</dt>
              <dd>{{ data.namaSekolah || data.sekolahId }}</dd>
            </div>
            <div>
              <dt>ID anggaran</dt>
              <dd class="font-mono text-sm wrap-anywhere">{{ data.id }}</dd>
            </div>
            <div>
              <dt>Awal periode</dt>
              <dd>{{ formatDate(data.startPeriod) }}</dd>
            </div>
            <div>
              <dt>Akhir periode</dt>
              <dd>{{ formatDate(data.endPeriod) }}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd><StatusAnggaran :status="data.status" /></dd>
            </div>
            <div>
              <dt>Deskripsi</dt>
              <dd class="wrap-anywhere whitespace-pre-line">{{ data.description || '—' }}</dd>
            </div>
            <div v-if="data.createdAt">
              <dt>Dibuat</dt>
              <dd>{{ formatDateTime(data.createdAt) }}</dd>
            </div>
            <div v-if="data.updatedAt">
              <dt>Diperbarui</dt>
              <dd>{{ formatDateTime(data.updatedAt) }}</dd>
            </div>
          </dl>
        </Card>
        <div class="mt-6 flex flex-wrap gap-3">
          <Button as-child variant="outline">
            <RouterLink :to="{ name: 'mbg5-komponen', params: { anggaranId } }"
              >Lihat Komponen</RouterLink
            >
          </Button>
          <Button as-child>
            <RouterLink :to="{ name: 'mbg5-komponen-tambah', params: { anggaranId } }"
              >Tambah Komponen</RouterLink
            >
          </Button>
        </div>
      </template>
    </KeadaanData>
  </section>
</template>
