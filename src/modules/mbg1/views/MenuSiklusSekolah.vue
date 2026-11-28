<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { ArrowLeft } from '@lucide/vue'
import { ambilDetailMenu, ambilSekolah, aturSekolahTujuan } from '../api/api'
import type { MenuSiklus, Sekolah } from '../api/schema'
import { ApiError } from '@/lib/errorHandler'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import StatusBadge from '../components/StatusBadge.vue'
import { sessionUser } from '@/shared/auth/session'
import { tanggal } from '../utils/format'
import { ambilPesanBackend } from '../utils/pesanBackend'

const props = defineProps<{ id: string }>()
const router = useRouter()
const isAdmin = sessionUser.value?.role === 'ADMIN'
const detailPath = computed(() => `/mbg1/menu-siklus/${encodeURIComponent(props.id)}`)

const menu = ref<MenuSiklus>()
const schools = ref<Sekolah[]>([])
const sekolahId = ref('')

const loading = ref(true)
const loadError = ref('')
const notice = ref('') // daftar sekolah gagal dimuat
const busy = ref(false)
const error = ref('') // pesan backend saat PUT gagal

// Nama sekolah dari SIMBG1 (SIMBG2); kosong atau "-" ditampilkan sebagai "-"
const sekolahSaatIni = computed(() => {
  const nama = menu.value?.namaSekolah?.trim()
  return nama && nama !== '-' ? nama : '-'
})

// Sekolah saat ini yang sudah tidak Aktif tidak ada di dropdown; tetap ditampilkan sebagai teks di atas
const tidakBerubah = computed(() => !!menu.value?.sekolahId && sekolahId.value === menu.value.sekolahId)

// Dropdown hanya sekolah Aktif dari GET /api/menu/sekolah
async function muatSekolah() {
  notice.value = ''
  try {
    // ADMIN memilih dapur dari data menu; role lain memakai dapur dari token di BE
    const daftar = await ambilSekolah(isAdmin && menu.value?.dapurId ? { dapurId: menu.value.dapurId } : undefined)
    schools.value = daftar.filter((s) => s.status === 'AKTIF')
  } catch (cause) {
    schools.value = []
    notice.value = `Daftar sekolah belum dapat dimuat. ${ambilPesanBackend(cause)}`
  }
  if (sekolahId.value && !schools.value.some((s) => s.id === sekolahId.value)) sekolahId.value = ''
}

async function muat() {
  loading.value = true
  loadError.value = ''
  try {
    menu.value = await ambilDetailMenu(props.id)
    sekolahId.value = menu.value.sekolahId ?? ''
    await muatSekolah()
  } catch (cause) {
    loadError.value = ambilPesanBackend(cause)
  } finally {
    loading.value = false
  }
}

onMounted(muat)

async function simpan() {
  if (busy.value) return
  error.value = ''
  if (!sekolahId.value) {
    error.value = 'Pilih sekolah tujuan terlebih dahulu.'
    return
  }
  if (tidakBerubah.value) {
    error.value = 'Sekolah tujuan tidak berubah. Pilih sekolah lain.'
    return
  }

  busy.value = true // tombol simpan nonaktif selama PUT berjalan
  try {
    await aturSekolahTujuan(props.id, sekolahId.value)
  } catch (cause) {
    // 400, 401, 403, 404, 409, 503: tampilkan pesan backend, perubahan TIDAK dianggap berhasil
    error.value = ambilPesanBackend(cause)
    toast.error(error.value, { duration: 7000 })
    // Sekolah mungkin berubah Nonaktif / tidak dipetakan: segarkan pilihan
    if (cause instanceof ApiError && (cause.status === 409 || cause.status === 400)) await muatSekolah()
    busy.value = false
    return
  }

  // PUT sukses: muat ulang data menu agar sekolah tujuan terbaru tampil
  try {
    menu.value = await ambilDetailMenu(props.id)
    sekolahId.value = menu.value.sekolahId ?? ''
    toast.success('Sekolah tujuan berhasil diperbarui.')
  } catch (cause) {
    toast.error(`Sekolah tujuan tersimpan, tetapi data menu gagal dimuat ulang. ${ambilPesanBackend(cause)}`)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="space-y-4">
    <KeadaanLayar v-if="loading" jenis="memuat" />

    <KeadaanLayar v-else-if="loadError || !menu" jenis="galat" judul="Data menu gagal dimuat" :pesan="loadError">
      <Button variant="outline" @click="muat">Coba lagi</Button>
    </KeadaanLayar>

    <template v-else>
      <header class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex min-w-0 items-center gap-3">
          <Button as-child size="icon" class="size-9 shrink-0 rounded-full">
            <RouterLink :to="detailPath" aria-label="Kembali ke detail menu"><ArrowLeft class="size-4" /></RouterLink>
          </Button>
          <div class="min-w-0">
            <h1 class="m-0! text-lg! font-semibold! leading-snug!">Atur Sekolah Tujuan</h1>
            <p class="mt-1 text-xs text-muted-foreground">
              Sekolah tujuan hanya dapat diubah selama menu berstatus Draft atau Review.
            </p>
          </div>
        </div>
        <StatusBadge :status="menu.status" />
      </header>

      <div class="max-w-3xl space-y-5 rounded-xl border border-border bg-card p-5">
        <dl class="divide-y divide-border text-sm">
          <div class="flex justify-between gap-4 py-3">
            <dt class="text-muted-foreground">ID menu</dt>
            <dd class="font-medium">{{ menu.id }}</dd>
          </div>
          <div class="flex justify-between gap-4 py-3">
            <dt class="text-muted-foreground">Menu</dt>
            <dd class="text-right font-medium">{{ menu.namaMenu ?? '-' }} · {{ tanggal(menu.tanggal) }}</dd>
          </div>
          <div class="flex justify-between gap-4 py-3">
            <dt class="text-muted-foreground">Sekolah tujuan saat ini</dt>
            <dd class="text-right font-medium" data-uji="sekolah-saat-ini">{{ sekolahSaatIni }}</dd>
          </div>
        </dl>

        <form class="space-y-4" novalidate @submit.prevent="simpan">
          <div class="grid gap-2">
            <Label for="sekolah">Sekolah tujuan baru</Label>
            <NativeSelect id="sekolah" v-model="sekolahId" :disabled="busy || schools.length === 0">
              <option value="">Pilih sekolah aktif</option>
              <option v-for="s in schools" :key="s.id" :value="s.id">{{ s.namaSekolah }}</option>
            </NativeSelect>
            <p v-if="!notice && !schools.length" class="text-xs text-muted-foreground">
              Belum ada sekolah aktif yang dapat dipilih.
            </p>
          </div>

          <p v-if="notice" class="text-sm text-amber-700" role="status">{{ notice }}</p>
          <p v-if="error" class="text-sm text-destructive" role="alert">{{ error }}</p>

          <div class="flex flex-wrap gap-2">
            <Button type="submit" :disabled="busy || !sekolahId || tidakBerubah">
              {{ busy ? 'Menyimpan…' : 'Simpan' }}
            </Button>
            <Button type="button" variant="outline" :disabled="busy" @click="router.push(detailPath)">
              Kembali ke detail
            </Button>
          </div>
        </form>
      </div>
    </template>
  </section>
</template>