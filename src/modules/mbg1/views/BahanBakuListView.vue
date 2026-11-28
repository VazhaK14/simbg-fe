
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import DataTabel, { type KolomTabel } from '@/components/elements/DataTabel.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { ambilBahanBaku } from '../api/api'
import type { BahanBaku } from '../api/schema'
import { getErrorMessage } from '@/lib/errorHandler'
import { sessionUser } from '@/shared/auth/session'
import { rupiah } from '../utils/format'
import TombolKembali from '../components/TombolKembali.vue'

const daftar = ref<BahanBaku[]>([])
const memuat = ref(true)
const galat = ref('')

const kategori = ref('')
const nama = ref('')
const hargaMin = ref('')
const hargaMax = ref('')

// Daftar kategori
const categories = computed(() =>
  [...new Set(daftar.value.map((x) => x.kategori))].sort()
)

// Filter bahan baku
const hasil = computed(() =>
  daftar.value.filter((x) => {
    const term = nama.value.trim().toLocaleLowerCase('id-ID')

    return (
      (!kategori.value || x.kategori === kategori.value) &&
      (!term || x.nama.toLocaleLowerCase('id-ID').includes(term)) &&
      (hargaMin.value === '' || x.hargaPerSatuan >= Number(hargaMin.value)) &&
      (hargaMax.value === '' || x.hargaPerSatuan <= Number(hargaMax.value)) &&
      x.status === 'TERSEDIA'
    )
  })
)

// Reset seluruh filter
function resetFilter() {
  kategori.value = ''
  nama.value = ''
  hargaMin.value = ''
  hargaMax.value = ''
}

// Penyaring tabel
const penyaring = computed(() => {
  const ids = new Set(hasil.value.map((x) => x.id))
  return (row: BahanBaku) => ids.has(row.id)
})

// Hak akses detail
const canDetail = computed(() =>
  ['ADMIN', 'PETUGAS_SPPG', 'AHLI_GIZI'].includes(
    sessionUser.value?.role ?? ''
  )
)

// Kolom tabel
const kolom: KolomTabel<BahanBaku>[] = [
  { judul: 'ID', data: x => x.id, kelas: 'font-mono' },
  { judul: 'Nama', data: x => x.nama },
  { judul: 'Kategori', data: x => x.kategori },
  { judul: 'Satuan', data: x => x.satuan },
  {
    judul: 'Harga per Satuan',
    data: x => x.hargaPerSatuan,
    tampil: x => rupiah.format(x.hargaPerSatuan)
  },
  {
    judul: 'Status',
    data: x => x.status,
    tampil: x => ({
      'LAYAK': 'Layak',
      'PERLU_REVISI': 'Perlu Revisi',
      'TIDAK_LAYAK': 'Tidak Layak',
      'NONAKTIF': 'Nonaktif',
    }[x.status] ?? x.status),
  },
  {
    judul: 'Aksi',
    data: x => x.id,
    tampil: x => canDetail.value
      ? `<a data-rute="/mbg1/bahan-baku/${encodeURIComponent(x.id)}" class="inline-flex rounded-md border px-3 py-1.5 text-sm hover:bg-accent">Detail</a>`
      : '—',
    bisaUrut: false
  },
]

// Memuat data
async function muat() {
  memuat.value = true
  galat.value = ''

  try {
    daftar.value = await ambilBahanBaku()
  } catch (e) {
    galat.value = getErrorMessage(e)
  } finally {
    memuat.value = false
  }
}

onMounted(muat)

// Hak akses tambah
const bolehTambah = computed(() =>
  ['ADMIN', 'PETUGAS_SPPG'].includes(
    sessionUser.value?.role ?? ''
  )
)
</script>

<template>
  <section>
    <TombolKembali fallback="/mbg1" />
    <!-- Header Halaman -->
    <KepalaHalaman
      judul="Bahan Baku"
      sub="Master bahan pangan beserta harga dan kandungan gizi per satuan."
    >
      <Button v-if="bolehTambah" as-child>
        <RouterLink to="/mbg1/bahan-baku/create">
          + Tambah Bahan Baru
        </RouterLink>
      </Button>
    </KepalaHalaman>

    <!-- Filter Bahan Baku -->
    <div class="mb-5 rounded-xl border border-border bg-card p-4">

      <!-- Judul dan Reset -->
      <div class="mb-4 flex items-center justify-between gap-3">
        <h2 class="text-base font-semibold text-foreground">
          Filter Bahan Baku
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
          <Label for="bahan-nama">Nama</Label>
          <Input
            id="bahan-nama"
            v-model="nama"
            type="search"
            placeholder="Cari nama bahan..."
          />
        </div>

        <div class="grid gap-2">
          <Label for="bahan-kategori">Kategori</Label>
          <NativeSelect
            id="bahan-kategori"
            v-model="kategori"
          >
            <option value="">Semua kategori</option>
            <option v-for="c in categories" :key="c" :value="c">
              {{ c }}
            </option>
          </NativeSelect>
        </div>

        <div class="grid gap-2">
          <Label for="bahan-min">Harga Minimum</Label>
          <Input
            id="bahan-min"
            v-model="hargaMin"
            type="number"
            min="0"
            placeholder="0"
          />
        </div>

        <div class="grid gap-2">
          <Label for="bahan-max">Harga Maksimum</Label>
          <Input
            id="bahan-max"
            v-model="hargaMax"
            type="number"
            min="0"
            placeholder="Tanpa batas"
          />
        </div>

      </div>
    </div>

    <!-- Loading -->
    <KeadaanLayar
      v-if="memuat"
      jenis="memuat"
    />

    <!-- Error -->
    <KeadaanLayar
      v-else-if="galat"
      jenis="galat"
      judul="Daftar bahan baku gagal dimuat"
      :pesan="galat"
    >
      <Button variant="outline" @click="muat">
        Coba lagi
      </Button>
    </KeadaanLayar>

    <!-- Empty -->
    <KeadaanLayar
      v-else-if="hasil.length === 0"
      jenis="kosong"
      judul="Tidak ada bahan baku yang cocok"
      pesan="Coba ubah filter pencarian atau gunakan Reset Filter."
    />

    <!-- Data Tabel -->
    <div v-else class="space-y-3">

      <!-- Jumlah Hasil -->
      <div class="flex justify-end">
        <span
          class="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary"
        >
          Menampilkan {{ hasil.length }} bahan yang cocok
        </span>
      </div>

      <div
        class="tabel-bahan overflow-x-auto rounded-xl border border-border bg-card p-3"
      >
        <DataTabel
          :baris="daftar"
          :kolom="kolom"
          :urut-kolom="0"
          urut-arah="asc"
          :penyaring="penyaring"
          :nomor="true"
          teks-kosong="Tidak ada bahan baku yang cocok"
        />
      </div>

    </div>
  </section>
</template>


<style>
/* Header tabel berwarna hijau */
.tabel-bahan table thead,
.tabel-bahan table thead tr,
.tabel-bahan table thead th {
  background-color: #17664f !important;
  color: #ffffff !important;
}

/* Tulisan header */
.tabel-bahan table thead th {
  font-weight: 600 !important;
  border-color: #26785f !important;
}

/* Efek hover pada header tetap hijau */
.tabel-bahan table thead th:hover {
  background-color: #17664f !important;
  color: #ffffff !important;
}
</style>

