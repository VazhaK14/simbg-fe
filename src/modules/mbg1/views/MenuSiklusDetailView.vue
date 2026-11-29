<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { ArrowLeft } from '@lucide/vue'
import { ambilDetailMenu, aksiMenu } from '../api/api'
import type { MenuSiklus } from '../api/schema'
import { getErrorMessage } from '@/lib/errorHandler'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import StatusBadge from '../components/StatusBadge.vue'
import { boleh, ROLE_KELOLA_MENU, ROLE_REVIEW_MENU, ROLE_ATUR_SEKOLAH } from '../utils/akses'
import { sessionUser } from '@/shared/auth/session'
import { rupiah } from '../utils/format'
import {
  angka,
  bacaBahan,
  bacaGizi,
  bacaRingkas,
  subjudulMenu,
  tanggalWaktu,
  type Raw,
} from '../utils/menuSiklusView'

const props = defineProps<{ id: string }>()
const router = useRouter()

const data = ref<MenuSiklus>()
const pending = ref(true)
const error = ref('')
const busy = ref(false)
const dialogBatal = ref(false)

const raw = computed<Raw>(() => (data.value ?? {}) as unknown as Raw)
const bahanList = computed(() => bacaBahan(raw.value))
const gizi = computed(() => bacaGizi(raw.value))
const ringkas = computed(() => bacaRingkas(raw.value))
const subjudul = computed(() => subjudulMenu(ringkas.value))

// Kolom stok hanya muncul kalau BE mengirim datanya (KEPALA_SPPG, AHLI_GIZI, PETUGAS_SPPG, ADMIN). Jika SIMBG4 tidak tersedia, kolom disembunyikan
const adaStok = computed(() => bahanList.value.some(b => b.stokLayak != null))

/* ------------------------------ Hak akses ------------------------------ */
const role = computed(() => sessionUser.value?.role)
const status = computed(() => String(data.value?.status ?? '').toUpperCase())

const canSubmit = computed(() =>
  boleh(role.value, ROLE_KELOLA_MENU) && status.value === 'DRAFT'
)

const canReview = computed(() =>
  boleh(role.value, ROLE_REVIEW_MENU) && status.value === 'REVIEW'
)

const canCancel = computed(() =>
  boleh(role.value, ['ADMIN', 'KEPALA_SPPG', 'AHLI_GIZI']) &&
  ['DRAFT', 'REVIEW'].includes(status.value)
)

// BE menolak (409) perubahan sekolah selain Draft atau Review
const canSetSchool = computed(() =>
  boleh(role.value, ROLE_ATUR_SEKOLAH) &&
  ['DRAFT', 'REVIEW'].includes(status.value)
)

const adaAksi = computed(() =>
  canSubmit.value || canReview.value || canCancel.value || canSetSchool.value
)

const pathAjukan = computed(() => `/mbg1/menu-siklus/${encodeURIComponent(props.id)}/ajukan`)
const pathReview = computed(() => `/mbg1/menu-siklus/${encodeURIComponent(props.id)}/review`)
const pathSekolah = computed(() => `/mbg1/menu-siklus/${encodeURIComponent(props.id)}/sekolah`)

/* ------------------------------ Aksi ------------------------------ */
async function muat() {
  pending.value = true
  error.value = ''
  try {
    data.value = await ambilDetailMenu(props.id)
  } catch (e) {
    error.value = getErrorMessage(e)
  } finally {
    pending.value = false
  }
}

onMounted(muat)

// Pengajuan dan peninjauan dilakukan di halaman Ajukan dan Tinjau masing-masing
async function batalkan() {
  busy.value = true
  error.value = ''
  try {
    await aksiMenu(props.id, 'batalkan')
    // Menu yang dibatalkan hilang dari daftar, jadi langsung kembali ke daftar
    dialogBatal.value = false
    await router.replace('/mbg1/menu-siklus')
  } catch (e) {
    // Tutup modal supaya pesan error dari backend terlihat di halaman
    error.value = getErrorMessage(e)
    dialogBatal.value = false
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="space-y-4">
    <KeadaanLayar v-if="pending" jenis="memuat" />

    <KeadaanLayar
      v-else-if="error && !data"
      jenis="galat"
      judul="Detail menu gagal dimuat"
      :pesan="error"
    >
      <Button variant="outline" @click="muat">Coba lagi</Button>
    </KeadaanLayar>

    <template v-else-if="data">
      <!-- Header -->
      <header class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex min-w-0 items-center gap-3">
          <Button
            as-child
            size="icon"
            class="size-9 shrink-0 rounded-full"
          >
            <RouterLink to="/mbg1/menu-siklus" aria-label="Kembali">
              <ArrowLeft class="size-4" />
            </RouterLink>
          </Button>

          <div class="min-w-0">
            <h1 class="m-0! text-lg! font-semibold! leading-snug!">{{ ringkas.namaMenu }}</h1>
            <p class="mt-1 text-xs text-muted-foreground">{{ subjudul }}</p>
          </div>
        </div>

        <StatusBadge :status="data.status" />
      </header>

      <!-- Ringkasan dan Kandungan Gizi -->
      <div class="grid gap-4 lg:grid-cols-2">
        <div class="rounded-xl border border-border bg-card p-4">
          <h2 class="mt-0! mb-3! text-sm! font-semibold! leading-snug!">Ringkasan</h2>

          <dl class="divide-y divide-border text-sm">
            <div class="flex justify-between gap-4 py-3">
              <dt class="text-muted-foreground">ID menu</dt>
              <dd class="font-medium">{{ data.id }}</dd>
            </div>

            <div class="flex justify-between gap-4 py-3">
              <dt class="text-muted-foreground">Resep</dt>
              <dd class="text-right font-medium">{{ ringkas.resep }}</dd>
            </div>

            <div class="flex justify-between gap-4 py-3">
              <dt class="text-muted-foreground">Sekolah tujuan</dt>
              <dd class="text-right font-medium">{{ ringkas.sekolah }}</dd>
            </div>

            <div class="flex justify-between gap-4 py-3">
              <dt class="text-muted-foreground">Target penerima</dt>
              <dd class="font-medium">{{ angka(ringkas.targetPenerima) }}</dd>
            </div>

            <div class="flex justify-between gap-4 py-3">
              <dt class="text-muted-foreground">Biaya per porsi</dt>
              <dd class="font-medium">
                {{ ringkas.biayaPerPorsi == null ? '-' : rupiah.format(ringkas.biayaPerPorsi) }}
              </dd>
            </div>

            <div class="flex justify-between gap-4 py-3">
              <dt class="text-muted-foreground">Total biaya hari</dt>
              <dd class="font-medium">
                {{ ringkas.totalBiaya == null ? '-' : rupiah.format(ringkas.totalBiaya) }}
              </dd>
            </div>

            <div class="flex justify-between gap-4 py-3">
              <dt class="text-muted-foreground">Dibuat</dt>
              <dd class="text-right font-medium">{{ tanggalWaktu(ringkas.dibuat) }}</dd>
            </div>

            <div class="flex justify-between gap-4 py-3">
              <dt class="text-muted-foreground">Terakhir diperbarui</dt>
              <dd class="text-right font-medium">{{ tanggalWaktu(ringkas.diperbarui) }}</dd>
            </div>
          </dl>
        </div>

        <div class="rounded-xl border border-border bg-card p-4">
          <h2 class="mt-0! mb-3! text-sm! font-semibold! leading-snug!">Kandungan gizi per porsi</h2>

          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-lg bg-muted/60 p-3">
              <p class="text-xs text-muted-foreground">Kalori</p>
              <p class="mt-1 text-base font-semibold">
                {{ angka(gizi.kalori) }}
                <span class="text-xs font-normal text-muted-foreground">kkal</span>
              </p>
            </div>

            <div class="rounded-lg bg-muted/60 p-3">
              <p class="text-xs text-muted-foreground">Protein</p>
              <p class="mt-1 text-base font-semibold">
                {{ angka(gizi.protein) }}
                <span class="text-xs font-normal text-muted-foreground">g</span>
              </p>
            </div>

            <div class="rounded-lg bg-muted/60 p-3">
              <p class="text-xs text-muted-foreground">Lemak</p>
              <p class="mt-1 text-base font-semibold">
                {{ angka(gizi.lemak) }}
                <span class="text-xs font-normal text-muted-foreground">g</span>
              </p>
            </div>

            <div class="rounded-lg bg-muted/60 p-3">
              <p class="text-xs text-muted-foreground">Karbohidrat</p>
              <p class="mt-1 text-base font-semibold">
                {{ angka(gizi.karbohidrat) }}
                <span class="text-xs font-normal text-muted-foreground">g</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Daftar Bahan -->
      <div class="rounded-xl border border-border bg-card p-4">
        <h2 class="mt-0! mb-3! text-sm! font-semibold! leading-snug!">Daftar Bahan ({{ bahanList.length }})</h2>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="bg-primary text-primary-foreground">
              <tr>
                <th class="px-3 py-2.5 font-medium">Bahan</th>
                <th class="px-3 py-2.5 font-medium">Jumlah</th>
                <th class="px-3 py-2.5 font-medium">Satuan</th>
                <th v-if="adaStok" class="px-3 py-2.5 font-medium whitespace-nowrap">Stok layak</th>
                <th v-if="adaStok" class="px-3 py-2.5 font-medium">Kondisi</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="bahan in bahanList"
                :key="bahan.key"
                class="border-b border-border even:bg-primary/5"
              >
                <td class="px-3 py-3 font-medium">{{ bahan.nama }}</td>
                <td class="px-3 py-3">{{ angka(bahan.jumlah) }}</td>
                <td class="px-3 py-3">{{ bahan.satuan }}</td>
                <td v-if="adaStok" class="px-3 py-3 whitespace-nowrap">
                  {{ angka(bahan.stokLayak) }}
                </td>
                <td v-if="adaStok" class="px-3 py-3">
                  <span v-if="bahan.kondisiStok == null" class="text-muted-foreground">-</span>
                  <span
                    v-else
                    class="rounded-full px-2 py-0.5 text-xs font-medium"
                    :class="bahan.kondisiStok.toUpperCase() === 'AMAN'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-red-100 text-red-800'"
                  >
                    {{ bahan.kondisiStok.toUpperCase() === 'AMAN' ? 'Aman' : 'Stok rendah' }}
                  </span>
                </td>
              </tr>

              <tr v-if="bahanList.length === 0">
                <td
                  :colspan="adaStok ? 5 : 3"
                  class="px-3 py-5 text-center text-muted-foreground"
                >
                  Belum ada bahan penyusun resep.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <p v-if="error" class="text-sm text-destructive" role="alert">{{ error }}</p>

      <!-- Tombol aksi -->
      <div v-if="adaAksi" class="flex flex-wrap justify-end gap-2">
        <Button v-if="canSetSchool" as-child variant="outline">
          <RouterLink :to="pathSekolah">Atur Sekolah Tujuan</RouterLink>
        </Button>

        <Dialog v-if="canCancel" v-model:open="dialogBatal">
          <DialogTrigger as-child>
            <Button variant="destructive" :disabled="busy">Batalkan Menu</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Batalkan menu siklus?</DialogTitle>
              <DialogDescription>
                Menu hanya dapat dibatalkan ketika berstatus Draft atau Review.
                Tindakan ini akan divalidasi oleh server.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" :disabled="busy" @click="dialogBatal = false">
                Batal
              </Button>
              <Button variant="destructive" :disabled="busy" @click="batalkan">
                {{ busy ? 'Memproses…' : 'Ya, batalkan menu' }}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Button v-if="canSubmit" as-child>
          <RouterLink :to="pathAjukan">Ajukan</RouterLink>
        </Button>

        <Button v-if="canReview" as-child>
          <RouterLink :to="pathReview">Review Menu</RouterLink>
        </Button>
      </div>
    </template>
  </section>
</template>