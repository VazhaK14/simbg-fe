<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import DataTabel, { type KolomTabel } from '@/components/elements/DataTabel.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { NativeSelect } from '@/components/ui/native-select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ambilMenuSiklus, aksiMenu } from '../api/api'
import type { MenuSiklus } from '../api/schema'
import { getErrorMessage } from '@/lib/errorHandler'
import { sessionUser } from '@/shared/auth/session'
import { rupiah, tanggal } from '../utils/format'
import { ambilPesanBackend } from '../utils/pesanBackend'
import TombolKembali from '../components/TombolKembali.vue'

const data = ref<MenuSiklus[]>([])
const pending = ref(true)
const error = ref('')

const status = ref('')
const kelompok = ref('')
const dari = ref('')
const sampai = ref('')

// BE mengirim status dengan huruf campur ("Draft", "Ditolak"), jadi selalu
// dibandingkan dalam huruf besar supaya filter dan label konsisten.
const statusMenu = (x: MenuSiklus) => String(x.status ?? '').toUpperCase()

// Daftar kelompok sasaran
const groups = computed(() =>
  [...new Set(
    data.value.map(x => x.namaKelompok ?? x.kelompokSasaranId ?? '-')
  )].sort()
)

// Filter menu siklus (menu yang sudah dibatalkan tidak ditampilkan)
const filtered = computed(() =>
  data.value.filter(x =>
    (!status.value || statusMenu(x) === status.value) &&
    (!kelompok.value ||
      (x.namaKelompok ?? x.kelompokSasaranId ?? '-') === kelompok.value) &&
    (!dari.value || x.tanggal >= dari.value) &&
    (!sampai.value || x.tanggal <= sampai.value) &&
    statusMenu(x) !== 'DIBATALKAN'
  )
)

// Reset seluruh filter
function resetFilter() {
  status.value = ''
  kelompok.value = ''
  dari.value = ''
  sampai.value = ''
}

// Penyaring tabel
const filter = computed(() => {
  const ids = new Set(filtered.value.map(x => x.id))
  return (x: MenuSiklus) => ids.has(x.id)
})

/* ------------------------------ Hak akses ------------------------------ */
const role = computed(() => sessionUser.value?.role ?? '')

// Hak akses tambah
const canCreate = computed(() => ['ADMIN', 'AHLI_GIZI'].includes(role.value))

// Hak akses batalkan (sama dengan halaman detail)
const bolehBatal = computed(() =>
  ['ADMIN', 'KEPALA_SPPG', 'AHLI_GIZI'].includes(role.value)
)

/* ------------------------------ Kolom tabel ------------------------------ */
// Ikon mata (lucide "eye") untuk tombol Detail
const ikonMata =
  '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" ' +
  'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/>' +
  '<circle cx="12" cy="12" r="3"/></svg>'

const labelStatus: Record<string, string> = {
  DRAFT: 'Draft',
  REVIEW: 'Review',
  DISETUJUI: 'Disetujui',
  DITOLAK: 'Ditolak',
  DIBATALKAN: 'Dibatalkan',
  KEDALUWARSA: 'Kedaluwarsa',
}

const columns: KolomTabel<MenuSiklus>[] = [
  { judul: 'ID', data: x => x.id, kelas: 'font-mono' },
  { judul: 'Kelompok', data: x => x.namaKelompok ?? '-' },
  {
    judul: 'Tanggal',
    data: x => x.tanggal,
    tampil: x => tanggal(x.tanggal),
  },
  {
    judul: 'Nama Menu',
    data: x => x.namaMenu ?? x.namaResep ?? '-',
  },
  { judul: 'Sekolah Tujuan', data: x => x.namaSekolah ?? '-' },
  { judul: 'Target Penerima', data: x => x.targetPenerima },
  {
    judul: 'Biaya per Porsi',
    data: x => x.biayaPerPorsi ?? 0,
    tampil: x => x.biayaPerPorsi == null
      ? '-'
      : rupiah.format(x.biayaPerPorsi),
  },
  {
    judul: 'Status',
    data: x => statusMenu(x),
    tampil: x => labelStatus[statusMenu(x)] ?? String(x.status ?? '-'),
  },
  {
    // Detail di atas, Batalkan di bawah (hanya Draft/Review dan role yang berhak)
    judul: 'Aksi',
    data: x => x.id,
    tampil: x => {
      const id = encodeURIComponent(x.id)

      const detail =
        `<a data-rute="/mbg1/menu-siklus/${id}" ` +
        `class="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-primary/10 px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/20">` +
        `${ikonMata}Detail</a>`

      const bisaBatal = bolehBatal.value && ['DRAFT', 'REVIEW'].includes(statusMenu(x))
      const batal = bisaBatal
        ? `<button type="button" data-batalkan="${x.id}" ` +
          `class="inline-flex cursor-pointer items-center justify-center rounded-lg border-0 bg-red-100 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-200">` +
          `Batalkan</button>`
        : ''

      return `<div class="flex min-w-24 flex-col gap-2">${detail}${batal}</div>`
    },
    bisaUrut: false,
  },
]

/* ------------------------------ Memuat data ------------------------------ */
async function muat() {
  pending.value = true
  error.value = ''

  try {
    data.value = await ambilMenuSiklus()
  } catch (e) {
    error.value = getErrorMessage(e)
  } finally {
    pending.value = false
  }
}

onMounted(muat)

/* ------------------------------ Batalkan menu ------------------------------ */
const dialogBatal = ref(false)
const idBatal = ref('')
const busyBatal = ref(false)
const errorBatal = ref('')

// Klik tombol "Batalkan" di dalam tabel (delegasi klik pada pembungkus tabel)
function klikTabel(e: MouseEvent) {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-batalkan]')
  if (!el) return

  idBatal.value = el.dataset.batalkan ?? ''
  errorBatal.value = ''
  dialogBatal.value = true
}

async function batalkan() {
  if (busyBatal.value || !idBatal.value) return

  busyBatal.value = true
  errorBatal.value = ''
  try {
    await aksiMenu(idBatal.value, 'batalkan')
    dialogBatal.value = false
    await muat() // menu yang dibatalkan hilang dari daftar
  } catch (e) {
    // Pesan dari backend tampil di modal, pengguna bisa menutup atau mencoba lagi
    errorBatal.value = ambilPesanBackend(e)
  } finally {
    busyBatal.value = false
  }
}
</script>

<template>
  <section>
    <TombolKembali fallback="/mbg1" />

    <!-- Header Halaman -->
    <KepalaHalaman
      judul="Menu Siklus"
      sub="Rencana menu harian, sekolah tujuan, target penerima, biaya, dan status persetujuan."
    >
      <Button v-if="canCreate" as-child>
        <RouterLink to="/mbg1/menu-siklus/create">
          + Tambah Menu Siklus
        </RouterLink>
      </Button>

      <Button as-child variant="outline">
        <RouterLink to="/mbg1/statistik">
          Statistik
        </RouterLink>
      </Button>
    </KepalaHalaman>

    <!-- Filter Menu Siklus -->
    <div class="mb-5 rounded-xl border border-border bg-card p-4">

      <!-- Judul dan Reset -->
      <div class="mb-4 flex items-center justify-between gap-3">
        <h2 class="text-base font-semibold text-foreground">
          Filter Menu Siklus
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
            <option value="DRAFT">Draft</option>
            <option value="REVIEW">Review</option>
            <option value="DISETUJUI">Disetujui</option>
            <option value="DITOLAK">Ditolak</option>
          </NativeSelect>
        </div>

        <div class="grid gap-2">
          <Label>Kelompok Sasaran</Label>
          <NativeSelect v-model="kelompok">
            <option value="">Semua kelompok</option>
            <option
              v-for="g in groups"
              :key="g"
              :value="g"
            >
              {{ g }}
            </option>
          </NativeSelect>
        </div>

        <div class="grid gap-2">
          <Label>Tanggal Mulai</Label>
          <Input
            v-model="dari"
            type="date"
          />
        </div>

        <div class="grid gap-2">
          <Label>Tanggal Akhir</Label>
          <Input
            v-model="sampai"
            type="date"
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
      judul="Daftar menu siklus gagal dimuat"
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
      judul="Tidak ada menu siklus yang cocok"
      pesan="Coba ubah filter pencarian atau gunakan Reset Filter."
    />

    <!-- Data Tabel -->
    <div v-else class="space-y-3">

      <!-- Jumlah Hasil -->
      <div class="flex justify-end">
        <span
          class="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary"
        >
          Menampilkan {{ filtered.length }} menu yang cocok
        </span>
      </div>

      <div
        class="tabel-menu overflow-x-auto rounded-xl border border-border bg-card p-3"
        @click="klikTabel"
      >
        <DataTabel
          :baris="data"
          :kolom="columns"
          :urut-kolom="2"
          urut-arah="desc"
          :penyaring="filter"
          :nomor="true"
          teks-kosong="Tidak ada menu siklus yang cocok"
        />
      </div>

    </div>

    <!-- Modal konfirmasi pembatalan -->
    <Dialog v-model:open="dialogBatal">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Batalkan menu siklus {{ idBatal }}?</DialogTitle>
          <DialogDescription>
            Menu hanya dapat dibatalkan ketika berstatus Draft atau Review.
            Tindakan ini akan divalidasi oleh server.
          </DialogDescription>
        </DialogHeader>

        <p v-if="errorBatal" class="text-sm text-destructive" role="alert">
          {{ errorBatal }}
        </p>

        <DialogFooter>
          <Button variant="outline" :disabled="busyBatal" @click="dialogBatal = false">
            Batal
          </Button>
          <Button variant="destructive" :disabled="busyBatal" @click="batalkan">
            {{ busyBatal ? 'Memproses…' : 'Ya, batalkan menu' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </section>
</template>

<style>
/* Header tabel hijau */
.tabel-menu table thead,
.tabel-menu table thead tr,
.tabel-menu table thead th {
  background-color: #17664f !important;
  color: #ffffff !important;
}

/* Tulisan header */
.tabel-menu table thead th {
  font-weight: 600 !important;
  border-color: #26785f !important;
}

/* Hover header */
.tabel-menu table thead th:hover {
  background-color: #17664f !important;
  color: #ffffff !important;
}
</style>