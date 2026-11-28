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
} from '@/components/ui/dialog'
import StatusBadge from '../components/StatusBadge.vue'
import { boleh, ROLE_REVIEW_MENU } from '../utils/akses'
import { sessionUser } from '@/shared/auth/session'
import { rupiah } from '../utils/format'
import {
  angka,
  bacaGizi,
  bacaRingkas,
  resepLengkap,
  subjudulMenu,
  type Raw,
} from '../utils/menuSiklusView'

const props = defineProps<{ id: string }>()
const router = useRouter()

const data = ref<MenuSiklus>()
const pending = ref(true)
const error = ref('')
const errorSimpan = ref('')
const busy = ref(false)
const dialogSukses = ref(false)
const hasil = ref<'disetujui' | 'ditolak'>('disetujui')

// Kosong = belum ada keputusan. Isi dengan 'setujui' bila dropdown harus terpilih sejak awal.
const KEPUTUSAN_AWAL: '' | 'setujui' | 'tolak' = ''
const keputusan = ref<'' | 'setujui' | 'tolak'>(KEPUTUSAN_AWAL)

const detailPath = computed(() => `/mbg1/menu-siklus/${encodeURIComponent(props.id)}`)

const raw = computed<Raw>(() => (data.value ?? {}) as unknown as Raw)
const ringkas = computed(() => bacaRingkas(raw.value))
const gizi = computed(() => bacaGizi(raw.value))
const subjudul = computed(() => subjudulMenu(ringkas.value, true))

/* ------------------------------ Hak akses ------------------------------ */
const role = computed(() => sessionUser.value?.role)
const status = computed(() => String(data.value?.status ?? '').toUpperCase())

const roleBoleh = computed(() => boleh(role.value, ROLE_REVIEW_MENU))
const bolehTinjau = computed(() => roleBoleh.value && status.value === 'REVIEW')

// Pesan mengikuti aturan BE: role tidak berhak = 403, status selain Review = 400
const alasanTertolak = computed(() =>
  !roleBoleh.value
    ? 'Akses ditolak untuk peran Anda'
    : 'Hanya menu berstatus Review yang dapat ditinjau'
)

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

async function simpan() {
  if (!keputusan.value) return
  busy.value = true
  errorSimpan.value = ''
  try {
    await aksiMenu(props.id, keputusan.value)
    hasil.value = keputusan.value === 'setujui' ? 'disetujui' : 'ditolak'
    dialogSukses.value = true
  } catch (e) {
    // Pesan dari backend ditampilkan di halaman ini, pengguna tetap bisa mencoba lagi
    errorSimpan.value = getErrorMessage(e)
  } finally {
    busy.value = false
  }
}

function kembaliKeDetail() {
  dialogSukses.value = false
  router.replace(detailPath.value)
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

    <KeadaanLayar
      v-else-if="data && !bolehTinjau && !dialogSukses"
      jenis="galat"
      judul="Menu tidak dapat ditinjau"
      :pesan="alasanTertolak"
    >
      <Button as-child variant="outline">
        <RouterLink :to="detailPath">Kembali ke detail menu</RouterLink>
      </Button>
    </KeadaanLayar>

    <template v-else-if="data">
      <!-- Header -->
      <header class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex min-w-0 items-center gap-3">
          <Button as-child size="icon" class="size-9 shrink-0 rounded-full">
            <RouterLink :to="detailPath" aria-label="Kembali ke detail menu">
              <ArrowLeft class="size-4" />
            </RouterLink>
          </Button>

          <div class="min-w-0">
            <h1 class="m-0! text-lg! font-semibold! leading-snug!">Tinjau Menu Siklus</h1>
            <p class="mt-1 text-xs text-muted-foreground">{{ subjudul }}</p>
          </div>
        </div>

        <StatusBadge :status="data.status" />
      </header>

      <!-- Detail menu, kalkulasi resep, dan keputusan -->
      <div class="rounded-xl border border-border bg-card p-4">
        <dl class="divide-y divide-border text-sm">
          <div class="flex justify-between gap-4 py-3">
            <dt class="text-muted-foreground">ID menu</dt>
            <dd class="font-medium">{{ data.id }}</dd>
          </div>

          <div class="flex justify-between gap-4 py-3">
            <dt class="text-muted-foreground">Kelompok sasaran</dt>
            <dd class="text-right font-medium">{{ ringkas.kelompok || '-' }}</dd>
          </div>

          <div class="flex justify-between gap-4 py-3">
            <dt class="text-muted-foreground">Resep</dt>
            <dd class="text-right font-medium">{{ resepLengkap(ringkas) }}</dd>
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
        </dl>

        <div class="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
          <div class="rounded-lg bg-muted/60 p-3">
            <p class="text-xs text-muted-foreground">Kalori</p>
            <p class="mt-1 text-sm font-semibold">{{ angka(gizi.kalori) }} kkal</p>
          </div>

          <div class="rounded-lg bg-muted/60 p-3">
            <p class="text-xs text-muted-foreground">Protein</p>
            <p class="mt-1 text-sm font-semibold">{{ angka(gizi.protein) }} g</p>
          </div>

          <div class="rounded-lg bg-muted/60 p-3">
            <p class="text-xs text-muted-foreground">Lemak</p>
            <p class="mt-1 text-sm font-semibold">{{ angka(gizi.lemak) }} g</p>
          </div>

          <div class="rounded-lg bg-muted/60 p-3">
            <p class="text-xs text-muted-foreground">Karbohidrat</p>
            <p class="mt-1 text-sm font-semibold">{{ angka(gizi.karbohidrat) }} g</p>
          </div>
        </div>

        <div class="mt-4 space-y-1.5">
          <label for="keputusan-review" class="text-xs text-muted-foreground">Keputusan</label>
          <select
            id="keputusan-review"
            v-model="keputusan"
            :disabled="busy"
            class="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="" disabled>Pilih keputusan</option>
            <option value="setujui">Setujui</option>
            <option value="tolak">Tolak</option>
          </select>
        </div>

        <p v-if="errorSimpan" class="mt-3 text-sm text-destructive" role="alert">
          {{ errorSimpan }}
        </p>

        <div class="mt-4 flex justify-end gap-2">
          <Button variant="outline" as-child :disabled="busy">
            <RouterLink :to="detailPath">Batal</RouterLink>
          </Button>
          <Button :disabled="busy || !keputusan" @click="simpan">
            {{ busy ? 'Memproses…' : 'Simpan Keputusan' }}
          </Button>
        </div>
      </div>
    </template>

    <!-- Pop-up feedback setelah keputusan tersimpan -->
    <Dialog :open="dialogSukses" @update:open="(terbuka: boolean) => { if (!terbuka) kembaliKeDetail() }">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Keputusan tersimpan</DialogTitle>
          <DialogDescription>
            Menu siklus {{ data?.id }} berhasil {{ hasil }}.
            Status ini bersifat final dan tidak dapat diubah lagi.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button @click="kembaliKeDetail">Kembali ke detail menu</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </section>
</template>