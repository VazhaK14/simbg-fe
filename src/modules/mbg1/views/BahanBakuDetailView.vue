
<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { ArrowLeft } from '@lucide/vue'

import { ambilDetailBahan, nonaktifkanBahan } from '../api/api'
import type { BahanBaku } from '../api/schema'
import { getErrorMessage } from '@/lib/errorHandler'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import StatusBadge from '../components/StatusBadge.vue'
import { sessionUser } from '@/shared/auth/session'
import { rupiah } from '../utils/format'

const props = defineProps<{ id: string }>()
const router = useRouter()

const data = ref<BahanBaku>()
const pending = ref(true)
const error = ref('')
const busy = ref(false)

const dialogMode = ref<'konfirmasi' | null>(null)

// State toast
const toastMessage = ref('')
const toastType = ref<'success' | 'error'>('success')

let toastTimer: ReturnType<typeof setTimeout> | undefined

function tampilkanToast(
  pesan: string,
  tipe: 'success' | 'error',
) {
  toastMessage.value = pesan
  toastType.value = tipe

  clearTimeout(toastTimer)

  toastTimer = setTimeout(() => {
    toastMessage.value = ''
  }, 3000)
}

onUnmounted(() => {
  clearTimeout(toastTimer)
})

const dialogTerbuka = computed({
  get: () => dialogMode.value !== null,
  set: (value: boolean) => {
    if (!value && !busy.value) {
      dialogMode.value = null
    }
  },
})

const canEdit = computed(() =>
  ['ADMIN', 'PETUGAS_SPPG'].includes(
    sessionUser.value?.role ?? '',
  ) && data.value?.status === 'TERSEDIA',
)

async function muat() {
  pending.value = true
  error.value = ''

  try {
    data.value = await ambilDetailBahan(props.id)
  } catch (cause) {
    error.value = getErrorMessage(cause)
  } finally {
    pending.value = false
  }
}

onMounted(muat)

function angka(nilai: number | null | undefined) {
  if (nilai == null) return '-'

  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 2,
  }).format(nilai)
}

function formatTanggal(nilai?: string | null) {
  if (!nilai) return '-'

  const tanggal = new Date(nilai)
  if (Number.isNaN(tanggal.getTime())) return nilai

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(tanggal)
}

function bukaKonfirmasi() {
  dialogMode.value = 'konfirmasi'
}

function tutupDialog() {
  if (!busy.value) {
    dialogMode.value = null
  }
}

async function nonaktifkan() {
  if (busy.value) return

  busy.value = true

  try {
    await nonaktifkanBahan(props.id)

    dialogMode.value = null

    tampilkanToast(
      'Bahan berhasil dinonaktifkan',
      'success',
    )

    // Beri waktu agar toast terlihat sebelum kembali ke daftar
    await new Promise(resolve => setTimeout(resolve, 1500))

    await router.replace('/mbg1/bahan-baku')
  } catch (cause) {
    dialogMode.value = null

    // Pesan error langsung diambil dari response backend
    tampilkanToast(
      getErrorMessage(cause),
      'error',
    )
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="space-y-5">

    <!-- Toast Notifikasi -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="toastMessage"
        class="fixed right-5 top-5 z-[100] flex max-w-sm items-start gap-3 rounded-lg border bg-card p-4 shadow-lg"
        :class="toastType === 'success'
          ? 'border-green-500/30'
          : 'border-destructive/30'"
        role="status"
        aria-live="polite"
      >
        <span
          class="mt-0.5 text-lg font-bold"
          :class="toastType === 'success'
            ? 'text-green-600'
            : 'text-destructive'"
        >
          {{ toastType === 'success' ? '✓' : '!' }}
        </span>

        <div class="min-w-0">
          <p class="text-sm font-semibold">
            {{ toastType === 'success'
              ? 'Berhasil'
              : 'Gagal'
            }}
          </p>
          <p class="mt-1 text-sm text-muted-foreground">
            {{ toastMessage }}
          </p>
        </div>
      </div>
    </Transition>

    <!-- Loading -->
    <KeadaanLayar
      v-if="pending"
      jenis="memuat"
      judul="Memuat detail bahan baku..."
    />

    <!-- Error memuat -->
    <KeadaanLayar
      v-else-if="error"
      jenis="galat"
      judul="Detail bahan gagal dimuat"
      :pesan="error"
    >
      <Button variant="outline" @click="muat">
        Coba lagi
      </Button>
    </KeadaanLayar>

    <template v-else-if="data">

      <!-- Header -->
      <header class="flex flex-wrap items-center justify-between gap-4">
        <div class="flex min-w-0 items-center gap-3">
          <Button
            as-child
            size="icon"
            class="size-9 shrink-0 rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <RouterLink
              to="/mbg1/bahan-baku"
              aria-label="Kembali ke daftar bahan baku"
            >
              <ArrowLeft class="size-4" />
            </RouterLink>
          </Button>

          <div class="min-w-0">
            <h1
              class="font-semibold tracking-tight"
              style="font-size:20px!important;line-height:1.4!important;margin:0!important"
            >
              {{ data.nama }}
            </h1>

            <p class="text-sm text-muted-foreground">
              Kategori {{ data.kategori }}
              <span class="mx-1">·</span>
              Satuan {{ data.satuan }}
            </p>
          </div>
        </div>

        <StatusBadge :status="data.status" />
      </header>

      <!-- Informasi utama -->
      <div class="rounded-xl border border-border bg-card p-4">
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <div>
            <p class="text-xs text-muted-foreground">ID</p>
            <p class="mt-1 font-semibold text-base">{{ data.id }}</p>
          </div>

          <div>
            <p class="text-xs text-muted-foreground">
              Harga / {{ data.satuan }}
            </p>
            <p class="mt-1 font-semibold text-base">
              {{ rupiah.format(data.hargaPerSatuan) }}
            </p>
          </div>

          <div>
            <p class="text-xs text-muted-foreground">Dibuat</p>
            <p class="mt-1 font-medium text-sm">
              {{ formatTanggal(data.createdAt) }}
            </p>
          </div>

          <div>
            <p class="text-xs text-muted-foreground">Diperbarui</p>
            <p class="mt-1 font-medium text-sm">
              {{ formatTanggal(data.updatedAt) }}
            </p>
          </div>

        </div>
      </div>

      <!-- Kandungan gizi -->
      <div class="rounded-xl border border-border bg-card p-4">
        <h2
          class="font-semibold"
          style="font-size:16px!important;line-height:1.5!important;margin:0 0 12px 0!important"
        >
          Kandungan Gizi per {{ data.satuan }}
        </h2>

        <div class="grid grid-cols-2 gap-3 xl:grid-cols-4">

          <div class="rounded-xl border border-primary/10 bg-primary/5 p-3">
            <p class="text-xs text-muted-foreground">Kalori</p>
            <p class="mt-1 text-lg font-semibold">
              {{ angka(data.energi) }}
              <span class="text-xs font-normal">kkal</span>
            </p>
          </div>

          <div class="rounded-xl border border-primary/10 bg-primary/5 p-3">
            <p class="text-xs text-muted-foreground">Protein</p>
            <p class="mt-1 text-lg font-semibold">
              {{ angka(data.protein) }}
              <span class="text-xs font-normal">g</span>
            </p>
          </div>

          <div class="rounded-xl border border-primary/10 bg-primary/5 p-3">
            <p class="text-xs text-muted-foreground">Lemak</p>
            <p class="mt-1 text-lg font-semibold">
              {{ angka(data.lemak) }}
              <span class="text-xs font-normal">g</span>
            </p>
          </div>

          <div class="rounded-xl border border-primary/10 bg-primary/5 p-3">
            <p class="text-xs text-muted-foreground">Karbohidrat</p>
            <p class="mt-1 text-lg font-semibold">
              {{ angka(data.karbohidrat) }}
              <span class="text-xs font-normal">g</span>
            </p>
          </div>

        </div>
      </div>

      <!-- Tombol aksi -->
      <div
        v-if="canEdit"
        class="flex flex-wrap justify-end gap-2"
      >
        <Button
          variant="destructive"
          @click="bukaKonfirmasi"
        >
          Nonaktifkan Bahan
        </Button>

        <Button as-child>
          <RouterLink
            :to="`/mbg1/bahan-baku/${encodeURIComponent(id)}/update`"
          >
            Ubah Bahan
          </RouterLink>
        </Button>
      </div>

    </template>

    <!-- Modal konfirmasi -->
    <Dialog v-model:open="dialogTerbuka">
      <DialogContent class="sm:max-w-md">

        <DialogHeader>
          <DialogTitle>
            Nonaktifkan bahan baku?
          </DialogTitle>

          <DialogDescription>
            Bahan {{ data?.nama }} akan dinonaktifkan dan tidak lagi
            dapat dipilih saat membuat resep baru.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter class="gap-2">
          <Button
            variant="outline"
            :disabled="busy"
            @click="tutupDialog"
          >
            Batal
          </Button>

          <Button
            variant="destructive"
            :disabled="busy"
            @click="nonaktifkan"
          >
            {{ busy ? 'Memproses...' : 'Nonaktifkan' }}
          </Button>
        </DialogFooter>

      </DialogContent>
    </Dialog>

  </section>
</template>
