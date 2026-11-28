
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import DataTabel, { type KolomTabel } from '@/components/elements/DataTabel.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import { NativeSelect } from '@/components/ui/native-select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ambilResep } from '../api/api'
import type { Resep } from '../api/schema'
import { getErrorMessage } from '@/lib/errorHandler'
import { sessionUser } from '@/shared/auth/session'
import { rupiah } from '../utils/format'
import TombolKembali from '../components/TombolKembali.vue'

const daftar = ref<Resep[]>([])
const pending = ref(true)
const error = ref('')

// Filter
const status = ref('')
const kelompok = ref('')
const min = ref('')
const max = ref('')

// Daftar kelompok sasaran
const kelompokList = computed(() =>
  [...new Set(
    daftar.value.map(x =>
      x.namaKelompok ?? x.kelompokSasaranId ?? '-'
    )
  )].sort()
)

// Filter data resep
const filtered = computed(() =>
  daftar.value.filter(x =>
    (!status.value || x.status === status.value) &&
    (!kelompok.value ||
      (x.namaKelompok ?? x.kelompokSasaranId ?? '-') === kelompok.value) &&
    (min.value === '' ||
      (x.biayaPerPorsi ?? 0) >= Number(min.value)) &&
    (max.value === '' ||
      (x.biayaPerPorsi ?? 0) <= Number(max.value))
  )
)

// Reset seluruh filter
function resetFilter() {
  status.value = ''
  kelompok.value = ''
  min.value = ''
  max.value = ''
}

// Penyaring tabel
const filter = computed(() => {
  const ids = new Set(filtered.value.map(x => x.id))
  return (x: Resep) => ids.has(x.id)
})

// Format tampilan status
const labelStatus: Record<string, string> = {
  LAYAK: 'Layak',
  PERLU_REVISI: 'Perlu Revisi',
  TIDAK_LAYAK: 'Tidak Layak',
  NONAKTIF: 'Nonaktif',
}

// Kolom tabel
const columns: KolomTabel<Resep>[] = [
  {
    judul: 'ID',
    data: x => x.id,
  },
  {
    judul: 'Kelompok',
    data: x => x.namaKelompok ?? '-',
  },
  {
    judul: 'Nama Menu',
    data: x => x.namaMenu,
  },
  {
    judul: 'Waktu Makan',
    data: x => x.waktuMakan,
  },
  {
    judul: 'Target Porsi',
    data: x => x.targetPorsi,
  },
  {
    judul: 'Biaya per Porsi',
    data: x => x.biayaPerPorsi ?? 0,
    tampil: x =>
      x.biayaPerPorsi == null
        ? '-'
        : rupiah.format(x.biayaPerPorsi),
  },
  {
    judul: 'Status',
    data: x => x.status,
    tampil: x => labelStatus[x.status] ?? x.status,
  },
  {
    judul: 'Aksi',
    data: x => x.id,
    tampil: x =>
      `<a data-rute="/mbg1/resep/${encodeURIComponent(x.id)}" class="inline-flex rounded-md border px-3 py-1.5 text-sm hover:bg-accent">Detail</a>`,
    bisaUrut: false,
  },
]

// Memuat data resep
async function muat() {
  pending.value = true
  error.value = ''

  try {
    daftar.value = await ambilResep()
  } catch (e) {
    error.value = getErrorMessage(e)
  } finally {
    pending.value = false
  }
}

onMounted(muat)

// Hak akses tambah resep
const canCreate = computed(() =>
  ['ADMIN', 'AHLI_GIZI'].includes(
    sessionUser.value?.role ?? ''
  )
)
</script>

<template>
  <section>
    <TombolKembali fallback="/mbg1" />

    <!-- Header Halaman -->
    <KepalaHalaman
      judul="Resep"
      sub="Daftar resep berdasarkan kelompok sasaran, waktu makan, target porsi, dan status."
    >
      <Button v-if="canCreate" as-child>
        <RouterLink to="/mbg1/resep/create">
          + Tambah Resep Baru
        </RouterLink>
      </Button>
    </KepalaHalaman>

    <!-- Filter Resep -->
    <div class="mb-5 rounded-xl border border-border bg-card p-4">

      <!-- Judul dan Reset -->
      <div class="mb-4 flex items-center justify-between gap-3">
        <h2 class="text-base font-semibold text-foreground">
          Filter Resep
        </h2>

        <Button
          type="button"
          variant="outline"
          class="border-amber-400 bg-amber-400 text-slate-900 hover:bg-amber-500"
          @click="resetFilter"
        >
          Reset Filter
        </Button>
      </div>

      <!-- Input Filter -->
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div class="grid gap-2">
          <Label>Status</Label>
          <NativeSelect v-model="status">
            <option value="">Semua status</option>
            <option value="LAYAK">Layak</option>
            <option value="PERLU_REVISI">Perlu Revisi</option>
            <option value="TIDAK_LAYAK">Tidak Layak</option>
            <option value="NONAKTIF">Nonaktif</option>
          </NativeSelect>
        </div>

        <div class="grid gap-2">
          <Label>Kelompok Sasaran</Label>
          <NativeSelect v-model="kelompok">
            <option value="">Semua kelompok</option>
            <option
              v-for="x in kelompokList"
              :key="x"
              :value="x"
            >
              {{ x }}
            </option>
          </NativeSelect>
        </div>

        <div class="grid gap-2">
          <Label>Biaya Minimum</Label>
          <Input
            v-model="min"
            type="number"
            min="0"
            placeholder="0"
          />
        </div>

        <div class="grid gap-2">
          <Label>Biaya Maksimum</Label>
          <Input
            v-model="max"
            type="number"
            min="0"
            placeholder="Tanpa batas"
          />
        </div>

      </div>
    </div>

    <!-- Loading -->
    <KeadaanLayar
      v-if="pending"
      jenis="memuat"
    />

    <!-- Error -->
    <KeadaanLayar
      v-else-if="error"
      jenis="galat"
      judul="Daftar resep gagal dimuat"
      :pesan="error"
    >
      <Button variant="outline" @click="muat">
        Coba lagi
      </Button>
    </KeadaanLayar>

    <!-- Data Kosong -->
    <KeadaanLayar
      v-else-if="filtered.length === 0"
      jenis="kosong"
      judul="Tidak ada resep yang cocok"
      pesan="Coba ubah filter pencarian atau gunakan Reset Filter."
    />

    <!-- Data Tabel -->
    <div v-else class="space-y-3">

      <!-- Jumlah Hasil -->
      <div class="flex justify-end">
        <span
          class="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary"
        >
          Menampilkan {{ filtered.length }} resep yang cocok
        </span>
      </div>

      <div
        class="tabel-resep overflow-x-auto rounded-xl border border-border bg-card p-3"
      >
        <DataTabel
          :baris="daftar"
          :kolom="columns"
          :urut-kolom="0"
          urut-arah="asc"
          :penyaring="filter"
          :nomor="true"
          teks-kosong="Tidak ada resep yang cocok"
        />
      </div>

    </div>
  </section>
</template>

<style>
/* Header tabel hijau */
.tabel-resep table thead,
.tabel-resep table thead tr,
.tabel-resep table thead th {
  background-color: #17664f !important;
  color: #ffffff !important;
}

/* Tulisan header */
.tabel-resep table thead th {
  font-weight: 600 !important;
  border-color: #26785f !important;
}

/* Hover header */
.tabel-resep table thead th:hover {
  background-color: #17664f !important;
  color: #ffffff !important;
}
</style>
