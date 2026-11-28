<script setup lang="ts">
import { RouterLink } from 'vue-router'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ambilAnggaran, ambilDaftarKomponen } from '../api/api'
import { useData } from '../api/useData'
import KeadaanData from '../components/KeadaanData.vue'
import { labelBasisTarif, rupiah } from '../format'

const props = defineProps<{ anggaranId: string }>()
const { data, pending, error, retry } = useData(async (signal) => {
  const [anggaran, komponen] = await Promise.all([
    ambilAnggaran(props.anggaranId, signal),
    ambilDaftarKomponen(props.anggaranId, signal),
  ])
  return { anggaran, komponen }
})
</script>

<template>
  <section>
    <KepalaHalaman judul="Komponen Anggaran">
      <Button as-child variant="outline">
        <RouterLink :to="{ name: 'mbg5-anggaran-detail', params: { anggaranId } }"
          >Kembali ke Anggaran</RouterLink
        >
      </Button>
      <Button v-if="data && !pending && !error" as-child>
        <RouterLink :to="{ name: 'mbg5-komponen-tambah', params: { anggaranId } }"
          >Tambah Komponen</RouterLink
        >
      </Button>
    </KepalaHalaman>
    <KeadaanData
      :pending="pending"
      :error="error"
      judul-galat="Daftar komponen gagal dimuat"
      judul-tidak-ditemukan="Anggaran tidak ditemukan"
      @retry="retry"
    >
      <template v-if="data">
        <Card class="mb-6 gap-2 p-5">
          <h2 class="mt-0! text-base! font-semibold!">
            {{ data.anggaran.namaSekolah || data.anggaran.sekolahId }}
          </h2>
          <dl class="flex flex-wrap gap-x-8 gap-y-3">
            <div>
              <dt class="text-sm text-muted-foreground">Total alokasi</dt>
              <dd class="font-semibold tabular-nums">
                {{ rupiah.format(data.anggaran.totalAllocated) }}
              </dd>
            </div>
            <div>
              <dt class="text-sm text-muted-foreground">Pagu anggaran</dt>
              <dd class="font-semibold tabular-nums">
                {{ rupiah.format(data.anggaran.totalAnggaran) }}
              </dd>
            </div>
          </dl>
        </Card>
        <KeadaanLayar
          v-if="!data.komponen.length"
          jenis="kosong"
          judul="Belum ada komponen anggaran"
        />
        <Table v-else>
          <TableCaption class="sr-only">Daftar komponen anggaran</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">ID</TableHead>
              <TableHead scope="col">Nama komponen</TableHead>
              <TableHead scope="col">ID bahan baku</TableHead>
              <TableHead scope="col" class="text-right">Alokasi</TableHead>
              <TableHead scope="col">Basis tarif</TableHead>
              <TableHead scope="col" class="text-right">Tarif maksimum</TableHead>
              <TableHead scope="col">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="komponen in data.komponen" :key="komponen.id">
              <TableCell class="font-mono text-xs">{{ komponen.id }}</TableCell>
              <TableCell>{{ komponen.componentName }}</TableCell>
              <TableCell class="font-mono text-xs">{{ komponen.bahanBakuId || '—' }}</TableCell>
              <TableCell class="text-right tabular-nums">{{
                rupiah.format(komponen.allocatedAmount)
              }}</TableCell>
              <TableCell>{{ labelBasisTarif[komponen.rateBasis] }}</TableCell>
              <TableCell class="text-right tabular-nums">{{
                rupiah.format(komponen.maxRate)
              }}</TableCell>
              <TableCell>
                <div class="flex gap-2">
                  <Button as-child variant="outline" size="sm">
                    <RouterLink
                      :to="{
                        name: 'mbg5-komponen-detail',
                        params: { anggaranId, komponenId: komponen.id },
                      }"
                      :aria-label="'Detail komponen ' + komponen.componentName"
                      >Detail</RouterLink
                    >
                  </Button>
                  <Button as-child variant="outline" size="sm">
                    <RouterLink
                      :to="{
                        name: 'mbg5-komponen-ubah',
                        params: { anggaranId, komponenId: komponen.id },
                      }"
                      :aria-label="'Ubah komponen ' + komponen.componentName"
                      >Ubah</RouterLink
                    >
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </template>
    </KeadaanData>
  </section>
</template>
