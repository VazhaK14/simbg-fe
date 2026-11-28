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
import { boleh, ROLE_KELOLA_MENU } from '../utils/akses'
import { sessionUser } from '@/shared/auth/session'
import { rupiah } from '../utils/format'
import {
  angka,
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

const detailPath = computed(() => `/mbg1/menu-siklus/${encodeURIComponent(props.id)}`)

const ringkas = computed(() => bacaRingkas((data.value ?? {}) as unknown as Raw))
const subjudul = computed(() => subjudulMenu(ringkas.value, true))

/* ------------------------------ Hak akses ------------------------------ */
const role = computed(() => sessionUser.value?.role)
const status = computed(() => String(data.value?.status ?? '').toUpperCase())

const roleBoleh = computed(() => boleh(role.value, ROLE_KELOLA_MENU))
const bolehAjukan = computed(() => roleBoleh.value && status.value === 'DRAFT')

// Pesan mengikuti aturan BE: role tidak berhak = 403, status selain Draft = 400
const alasanTertolak = computed(() =>
  !roleBoleh.value
    ? 'Akses ditolak untuk peran Anda'
    : 'Hanya menu berstatus Draft yang dapat diajukan'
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
  busy.value = true
  errorSimpan.value = ''
  try {
    await aksiMenu(props.id, 'ajukan')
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
      v-else-if="data && !bolehAjukan && !dialogSukses"
      jenis="galat"
      judul="Menu tidak dapat diajukan"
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
            <h1 class="m-0! text-lg! font-semibold! leading-snug!">Ajukan Menu Siklus</h1>
            <p class="mt-1 text-xs text-muted-foreground">{{ subjudul }}</p>
          </div>
        </div>

        <StatusBadge :status="data.status" />
      </header>

      <!-- Konfirmasi sebelum menu diajukan -->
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
        </dl>

        <p class="mt-4 rounded-lg bg-muted/60 p-3 text-sm">
          Dengan melanjutkan, status menu akan diajukan dari Draft ke Review dan menunggu
          peninjauan Kepala SPPG. Pastikan data menu dan sekolah tujuan sudah benar.
        </p>

        <p v-if="errorSimpan" class="mt-3 text-sm text-destructive" role="alert">
          {{ errorSimpan }}
        </p>

        <div class="mt-4 flex justify-end gap-2">
          <Button variant="outline" as-child :disabled="busy">
            <RouterLink :to="detailPath">Batal</RouterLink>
          </Button>
          <Button :disabled="busy" @click="simpan">
            {{ busy ? 'Memproses…' : 'Ajukan Menu' }}
          </Button>
        </div>
      </div>
    </template>

    <!-- Pop-up feedback setelah menu diajukan -->
    <Dialog :open="dialogSukses" @update:open="(terbuka: boolean) => { if (!terbuka) kembaliKeDetail() }">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Menu berhasil diajukan</DialogTitle>
          <DialogDescription>
            Menu siklus {{ data?.id }} kini berstatus Review dan menunggu peninjauan Kepala SPPG.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button @click="kembaliKeDetail">Kembali ke detail menu</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </section>
</template>