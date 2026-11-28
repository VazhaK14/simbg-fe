
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { ArrowLeft } from '@lucide/vue'

import {
  ambilDetailResep,
  ambilKelompokSasaran,
  nonaktifkanResep,
} from '../api/api'

import type { Resep, KelompokSasaran } from '../api/schema'
import { getErrorMessage } from '@/lib/errorHandler'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import StatusBadge from '../components/StatusBadge.vue'
import { sessionUser } from '@/shared/auth/session'
import { rupiah } from '../utils/format'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

const props = defineProps<{ id: string }>()
const router = useRouter()

const data = ref<Resep>()
const kelompokList = ref<KelompokSasaran[]>([])

const pending = ref(true)
const error = ref('')
const busy = ref(false)
const dialogKonfirmasi = ref(false)
const aksiError = ref('')

// Mencari target kelompok berdasarkan ID resep
const targetKelompok = computed(() =>
  kelompokList.value.find(
    item => item.id === data.value?.kelompokSasaranId
  )
)

// Hak akses
const canEdit = computed(() =>
  ['ADMIN', 'AHLI_GIZI'].includes(sessionUser.value?.role ?? '') &&
  data.value?.status !== 'NONAKTIF' &&
  data.value?.dipakaiMenuDisetujui !== true
)

// Total biaya seluruh bahan
const totalBiaya = computed(() =>
  data.value?.bahan.reduce(
    (total, item) => total + (item.subtotal ?? 0),
    0
  ) ?? 0
)

// Format angka
function angka(value: number | null | undefined) {
  if (value == null) return '-'

  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 2,
  }).format(value)
}

// Format rentang target gizi
function rentang(
  min: number | null | undefined,
  max: number | null | undefined,
  satuan: string
) {
  if (min != null && max != null) {
    return `${angka(min)}–${angka(max)} ${satuan}`
  }

  if (min != null) {
    return `Min. ${angka(min)} ${satuan}`
  }

  if (max != null) {
    return `Maks. ${angka(max)} ${satuan}`
  }

  return 'Belum ditentukan'
}

// Format tanggal
function tanggal(value?: string | null) {
  if (!value) return '-'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

// Memuat detail resep dan target kelompok sasaran
async function muat() {
  pending.value = true
  error.value = ''

  try {
    data.value = await ambilDetailResep(props.id)

    // Data kelompok dimuat terpisah agar kegagalannya
    // tidak menghalangi tampilan detail resep.
    try {
      kelompokList.value = await ambilKelompokSasaran()
    } catch {
      kelompokList.value = []
    }

  } catch (cause) {
    error.value = getErrorMessage(cause)
  } finally {
    pending.value = false
  }
}

onMounted(muat)

// Menonaktifkan resep
async function nonaktif() {
  if (busy.value) return

  busy.value = true
  aksiError.value = ''

  try {
    await nonaktifkanResep(props.id)
    dialogKonfirmasi.value = false
    await router.replace('/mbg1/resep')
  } catch (cause) {
    aksiError.value = getErrorMessage(cause)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="space-y-4">

    <!-- Loading -->
    <KeadaanLayar
      v-if="pending"
      jenis="memuat"
    />

    <!-- Error -->
    <KeadaanLayar
      v-else-if="error"
      jenis="galat"
      judul="Detail resep gagal dimuat"
      :pesan="error"
    >
      <Button variant="outline" @click="muat">
        Coba lagi
      </Button>
    </KeadaanLayar>

    <template v-else-if="data">

      <!-- Header Resep -->
      <header class="flex flex-wrap items-center justify-between gap-3">

        <div class="flex min-w-0 items-center gap-3">
          <Button
            as-child
            size="icon"
            class="size-9 shrink-0 rounded-full"
          >
            <RouterLink to="/mbg1/resep">
              <ArrowLeft class="size-4" />
            </RouterLink>
          </Button>

          <div class="min-w-0">
            <h1 class="text-lg font-semibold leading-snug">
              {{ data.namaMenu }}
            </h1>

            <p class="mt-1 text-xs text-muted-foreground">
              {{ data.namaKelompok || data.kelompokSasaranId }}
              ·
              {{ data.waktuMakan === 'SARAPAN' ? 'Sarapan' : 'Makan Siang' }}
            </p>
          </div>
        </div>

        <StatusBadge :status="data.status" />

      </header>

      <!-- Ringkasan dan Kandungan Gizi -->
      <div class="grid gap-4 lg:grid-cols-2">

        <!-- Ringkasan -->
        <div class="rounded-xl border border-border bg-card p-4">

          <h2 class="mb-3 text-sm font-semibold">
            Ringkasan
          </h2>

          <dl class="divide-y divide-border text-sm">

            <div class="flex justify-between gap-4 py-3">
              <dt class="text-muted-foreground">ID Resep</dt>
              <dd class="font-medium">{{ data.id }}</dd>
            </div>

            <div class="flex justify-between gap-4 py-3">
              <dt class="text-muted-foreground">Target Porsi</dt>
              <dd class="font-medium">
                {{ angka(data.targetPorsi) }} porsi
              </dd>
            </div>

            <div class="flex justify-between gap-4 py-3">
              <dt class="text-muted-foreground">Biaya per Porsi</dt>
              <dd class="font-medium">
                {{ data.biayaPerPorsi == null
                  ? '-'
                  : rupiah.format(data.biayaPerPorsi)
                }}
              </dd>
            </div>

            <div class="flex justify-between gap-4 py-3">
              <dt class="shrink-0 text-muted-foreground">Deskripsi</dt>
              <dd class="max-w-[70%] text-right">
                {{ data.deskripsi || '-' }}
              </dd>
            </div>

            <div class="flex justify-between gap-4 py-3">
              <dt class="text-muted-foreground">Terakhir Diperbarui</dt>
              <dd class="text-right font-medium">
                {{ tanggal(data.updatedAt) }}
              </dd>
            </div>

          </dl>
        </div>

        <!-- Kandungan Gizi -->
        <div class="rounded-xl border border-border bg-card p-4">

          <h2 class="mb-3 text-sm font-semibold">
            Kandungan Gizi per Porsi
          </h2>

          <div class="grid grid-cols-2 gap-3">

            <div class="rounded-lg bg-muted/60 p-3">
              <p class="text-xs text-muted-foreground">Kalori</p>
              <p class="mt-1 text-base font-semibold">
                {{ angka(data.energi) }}
                <span class="text-xs font-normal text-muted-foreground">kkal</span>
              </p>
            </div>

            <div class="rounded-lg bg-muted/60 p-3">
              <p class="text-xs text-muted-foreground">Protein</p>
              <p class="mt-1 text-base font-semibold">
                {{ angka(data.protein) }}
                <span class="text-xs font-normal text-muted-foreground">g</span>
              </p>
            </div>

            <div class="rounded-lg bg-muted/60 p-3">
              <p class="text-xs text-muted-foreground">Lemak</p>
              <p class="mt-1 text-base font-semibold">
                {{ angka(data.lemak) }}
                <span class="text-xs font-normal text-muted-foreground">g</span>
              </p>
            </div>

            <div class="rounded-lg bg-muted/60 p-3">
              <p class="text-xs text-muted-foreground">Karbohidrat</p>
              <p class="mt-1 text-base font-semibold">
                {{ angka(data.karbohidrat) }}
                <span class="text-xs font-normal text-muted-foreground">g</span>
              </p>
            </div>

          </div>

          <!-- Target Kelompok Sasaran -->
          <div class="mt-3 border-t border-border pt-3">

            <p class="text-xs font-medium text-muted-foreground">
              Target Kelompok Sasaran
            </p>

            <p class="mt-1 text-xs font-medium text-foreground">
              {{ targetKelompok?.nama || data.namaKelompok || '-' }}
            </p>

            <div
              v-if="targetKelompok"
              class="mt-2 space-y-1 text-xs text-muted-foreground"
            >
              <p>
                Kalori:
                {{ rentang(
                  targetKelompok.targetKaloriMin,
                  targetKelompok.targetKaloriMax,
                  'kkal'
                ) }}
              </p>

              <p>
                Protein:
                {{ rentang(
                  targetKelompok.targetProteinMin,
                  null,
                  'g'
                ) }}
                <span class="mx-1">·</span>
                Lemak:
                {{ rentang(
                  null,
                  targetKelompok.targetLemakMax,
                  'g'
                ) }}
              </p>

              <p>
                Karbohidrat:
                {{ rentang(
                  targetKelompok.targetKarbohidratMin,
                  targetKelompok.targetKarbohidratMax,
                  'g'
                ) }}
              </p>
            </div>

            <p
              v-else
              class="mt-2 text-xs text-muted-foreground"
            >
              Data target kelompok sasaran belum tersedia.
            </p>

          </div>
        </div>

      </div>

      <!-- Daftar Bahan -->
      <div class="rounded-xl border border-border bg-card p-4">

        <div class="mb-3 flex flex-wrap items-center justify-between gap-3">

          <h2 class="text-sm font-semibold">
            Daftar Bahan ({{ data.bahan.length }})
          </h2>

          <Button
            v-if="canEdit"
            as-child
            size="sm"
          >
            <RouterLink :to="`/mbg1/resep/${encodeURIComponent(props.id)}/bahan`">
              Ubah Bahan
            </RouterLink>
          </Button>

        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">

            <thead class="bg-primary text-primary-foreground">
              <tr>
                <th class="px-3 py-2.5 font-medium">Bahan</th>
                <th class="px-3 py-2.5 font-medium">Jumlah</th>
                <th class="px-3 py-2.5 font-medium">Satuan</th>
                <th class="px-3 py-2.5 font-medium whitespace-nowrap">
                  Harga per Satuan
                </th>
                <th class="px-3 py-2.5 font-medium whitespace-nowrap">
                  Subtotal
                </th>
              </tr>
            </thead>

            <tbody>

              <tr
                v-for="(bahan, index) in data.bahan"
                :key="bahan.bahanBakuId || index"
                class="border-b border-border"
              >
                <td class="px-3 py-3 font-medium">
                  {{ bahan.nama }}
                </td>

                <td class="px-3 py-3">
                  {{ angka(bahan.jumlah) }}
                </td>

                <td class="px-3 py-3">
                  {{ bahan.satuan }}
                </td>

                <td class="px-3 py-3 whitespace-nowrap">
                  {{ bahan.hargaPerSatuan == null
                    ? '-'
                    : rupiah.format(bahan.hargaPerSatuan)
                  }}
                </td>

                <td class="px-3 py-3 whitespace-nowrap">
                  {{ rupiah.format(bahan.subtotal ?? 0) }}
                </td>
              </tr>

              <tr v-if="data.bahan.length === 0">
                <td
                  colspan="5"
                  class="px-3 py-5 text-center text-muted-foreground"
                >
                  Belum ada bahan penyusun resep.
                </td>
              </tr>

              <tr class="bg-primary/10 font-semibold">
                <td colspan="4" class="px-3 py-3">
                  Total Biaya Bahan
                </td>
                <td class="px-3 py-3 whitespace-nowrap">
                  {{ rupiah.format(totalBiaya) }}
                </td>
              </tr>

            </tbody>
          </table>
        </div>
      </div>

      <!-- Informasi Resep -->
      <p
        v-if="data.dipakaiMenuDisetujui"
        class="text-xs text-muted-foreground"
      >
        Resep telah digunakan pada menu yang disetujui sehingga tidak dapat
        diubah atau dinonaktifkan.
      </p>

      <!-- Tombol Aksi -->
      <div v-if="canEdit" class="flex flex-wrap justify-end gap-2">

        <Button
          variant="destructive"
          @click="dialogKonfirmasi = true"
        >
          Nonaktifkan Resep
        </Button>

        <Button as-child>
          <RouterLink :to="`/mbg1/resep/${encodeURIComponent(props.id)}/update`">
            Ubah Resep
          </RouterLink>
        </Button>

      </div>

    </template>

    <!-- Dialog Konfirmasi -->
    <Dialog v-model:open="dialogKonfirmasi">
      <DialogContent class="sm:max-w-md">

        <DialogHeader>
          <DialogTitle>Nonaktifkan Resep?</DialogTitle>
          <DialogDescription>
            Resep {{ data?.namaMenu }} akan dinonaktifkan.
            Resep tidak lagi dapat digunakan untuk membuat menu baru.
          </DialogDescription>
        </DialogHeader>

        <p
          v-if="aksiError"
          class="text-sm text-destructive"
          role="alert"
        >
          {{ aksiError }}
        </p>

        <DialogFooter>
          <Button
            variant="outline"
            :disabled="busy"
            @click="dialogKonfirmasi = false"
          >
            Batal
          </Button>

          <Button
            variant="destructive"
            :disabled="busy"
            @click="nonaktif"
          >
            {{ busy ? 'Memproses...' : 'Nonaktifkan' }}
          </Button>
        </DialogFooter>

      </DialogContent>
    </Dialog>

  </section>
</template>
