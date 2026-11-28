
<script setup lang="ts">
import { useMbg1Resource } from '../api/useMbg1Resource'
import { ambilKelompokSasaran } from '../api/api'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table'
import TombolKembali from '../components/TombolKembali.vue'

const { data, pending, error, retry } = useMbg1Resource(
  (signal) => ambilKelompokSasaran(signal),
)

function angka(nilai: number | null | undefined) {
  return nilai == null
    ? '-'
    : new Intl.NumberFormat('id-ID', {
        maximumFractionDigits: 2,
      }).format(nilai)
}

function rentang(
  min: number | null | undefined,
  max: number | null | undefined,
) {
  if (min == null && max == null) return '-'

  if (min != null && max != null) {
    return `${angka(min)}–${angka(max)}`
  }

  if (min != null) return `≥ ${angka(min)}`

  return `≤ ${angka(max)}`
}
</script>

<template>
  <section>
    <TombolKembali fallback="/mbg1" />
    <!-- Header Halaman -->
    <header class="mb-8 border-b border-border pb-6">
      <p class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Data Master
      </p>

      <h1 class="mt-2!">Kelompok Sasaran</h1>

      <p class="mt-2! text-muted-foreground">
        Lima kelompok sasaran beserta kode dan target kebutuhan gizinya.
        Data ini digunakan sebagai acuan validasi menu.
      </p>
    </header>

    <!-- Loading -->
    <KeadaanLayar
      v-if="pending"
      jenis="memuat"
      judul="Memuat data kelompok sasaran…"
    />

    <!-- Error -->
    <KeadaanLayar
      v-else-if="error"
      jenis="galat"
      :judul="error.title"
      :pesan="error.message"
    >
      <Button variant="outline" @click="retry">
        Coba lagi
      </Button>
    </KeadaanLayar>

    <!-- Tabel Kelompok Sasaran -->
    <div
      v-else-if="data?.length"
      class="overflow-hidden rounded-xl border border-border bg-card"
    >
      <div class="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow class="bg-primary hover:bg-primary">
              <TableHead class="whitespace-nowrap text-primary-foreground">
                ID
              </TableHead>

              <TableHead class="whitespace-nowrap text-primary-foreground">
                Kode
              </TableHead>

              <TableHead class="min-w-48 text-primary-foreground">
                Kelompok Sasaran
              </TableHead>

              <TableHead class="whitespace-nowrap text-primary-foreground">
                Energi (kkal)
              </TableHead>

              <TableHead class="whitespace-nowrap text-primary-foreground">
                Protein Min (g)
              </TableHead>

              <TableHead class="whitespace-nowrap text-primary-foreground">
                Lemak Max (g)
              </TableHead>

              <TableHead class="whitespace-nowrap text-primary-foreground">
                Karbohidrat (g)
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            <TableRow
              v-for="item in data"
              :key="item.id"
              class="hover:bg-muted/50"
            >
              <TableCell class="whitespace-nowrap font-medium">
                {{ item.id }}
              </TableCell>

              <TableCell>
                <span class="rounded-md bg-muted px-2 py-1 text-xs font-medium">
                  {{ item.kode }}
                </span>
              </TableCell>

              <TableCell class="font-medium">
                {{ item.nama }}
              </TableCell>

              <TableCell class="whitespace-nowrap">
                {{ rentang(item.targetKaloriMin, item.targetKaloriMax) }}
              </TableCell>

              <TableCell class="whitespace-nowrap">
                {{ angka(item.targetProteinMin) }}
              </TableCell>

              <TableCell class="whitespace-nowrap">
                {{ angka(item.targetLemakMax) }}
              </TableCell>

              <TableCell class="whitespace-nowrap">
                {{ rentang(
                  item.targetKarbohidratMin,
                  item.targetKarbohidratMax
                ) }}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>

    <!-- Data Kosong -->
    <KeadaanLayar
      v-else
      jenis="kosong"
      judul="Data kelompok sasaran belum tersedia"
    />
  </section>
</template>
