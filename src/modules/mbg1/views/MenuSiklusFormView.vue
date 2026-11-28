<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { ArrowLeft, X } from '@lucide/vue'
import {
  ambilKelompokSasaran,
  ambilResep,
  ambilSekolah,
  ambilRekapPenerima,
  simpanMenu,
} from '../api/api'
import { ambilDapur } from '../api/resepForm'
import type { Resep, Sekolah } from '../api/schema'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { sessionUser } from '@/shared/auth/session'
import { rupiah } from '../utils/format'
import { angka } from '../utils/menuSiklusView'
import { ambilPesanBackend } from '../utils/pesanBackend'

const router = useRouter()
const isAdmin = sessionUser.value?.role === 'ADMIN'
const daftarPath = '/mbg1/menu-siklus'

const kelompokList = ref<{ id: string; nama: string }[]>([])
const resepList = ref<Resep[]>([])
const saving = ref(false)
const gagalMuat = ref(false)

const form = reactive({
  kelompokSasaranId: '',
  resepId: '',
  tanggal: '',
  targetPenerima: null as number | null,
  sekolahId: '',
  dapurId: '', // hanya dipakai akun ADMIN (diwajibkan BE)
})

// Pilihan dapur untuk ADMIN, diambil dari SIMBG lain
const opsiDapur = ref<{ id: string; nama: string }[]>([])
const memuatDapur = ref(false)
const errorDapur = ref('')

// Pilihan sekolah tujuan (hanya sekolah Aktif dari SIMBG1)
const sekolahList = ref<Sekolah[]>([])
const memuatSekolah = ref(false)
const gagalSekolah = ref(false)

/* ------------------------------ Toast ------------------------------ */
// Toast ringan tanpa dependensi. Kalau project sudah punya toast global
// (mis. vue-sonner), cukup ganti isi tampilToast() dengan toast.error(pesan).
type ToastItem = { id: number; judul: string; pesan: string }
const toasts = ref<ToastItem[]>([])
let urutToast = 0

function tutupToast(id: number) {
  toasts.value = toasts.value.filter((t) => t.id !== id)
}

function tampilToast(pesan: string, judul = 'Error') {
  const id = ++urutToast
  toasts.value.push({ id, judul, pesan })
  setTimeout(() => tutupToast(id), 6000)
}

/* ------------------------------ Popup pesan ------------------------------ */
const showAlert = ref(false)
const alertTitle = ref('Peringatan')
const alertMessage = ref('')
const redirectTo = ref<string | null>(null)

const triggerAlert = (msg: string, title = 'Peringatan', redirect: string | null = null) => {
  alertTitle.value = title
  alertMessage.value = msg
  redirectTo.value = redirect
  showAlert.value = true
}

const closeAlert = () => {
  const tujuan = redirectTo.value
  redirectTo.value = null
  showAlert.value = false
  if (tujuan) router.push(tujuan)
}

/* ------------------------------ Tanggal ------------------------------ */
// Tanggal lokal (bukan UTC) supaya di WIB pagi hari tidak terbaca "kemarin"
function hariIni() {
  const d = new Date()
  const bulan = String(d.getMonth() + 1).padStart(2, '0')
  const tgl = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${bulan}-${tgl}`
}

/* ------------------------------ Resep ------------------------------ */
// Hanya resep Layak milik kelompok yang dipilih (dan dapur yang dipilih ADMIN).
// Status dibandingkan tanpa peduli huruf besar/kecil karena BE bisa mengirim "Layak" atau "LAYAK".
const resepOptions = computed(() =>
  resepList.value.filter((r) =>
    r.kelompokSasaranId === form.kelompokSasaranId
    && String(r.status ?? '').toUpperCase() === 'LAYAK'
    && (!isAdmin || !form.dapurId || r.dapurId === form.dapurId),
  ),
)

const selectedResep = computed(() => resepList.value.find((r) => r.id === form.resepId))

// ADMIN harus memilih dapur dulu supaya daftar resepnya sesuai
const resepDisabled = computed(() =>
  !form.kelompokSasaranId || (isAdmin && !form.dapurId),
)

function waktuMakan(r: Resep) {
  const nilai = String((r as unknown as Record<string, unknown>).waktuMakan ?? '')
  const kunci = nilai.toUpperCase().replace(/_/g, ' ')
  if (kunci === 'MAKAN SIANG') return 'Makan Siang'
  if (kunci === 'SARAPAN') return 'Sarapan'
  return nilai || '-'
}

// Gizi resep: BE memakai kaloriPerPorsi dkk., nama lama (energi, protein) tetap didukung
const gizi = computed(() => {
  const r = (selectedResep.value ?? {}) as Record<string, unknown>
  return {
    kalori: r.kaloriPerPorsi ?? r.energi ?? r.kalori,
    protein: r.proteinPerPorsi ?? r.protein,
    lemak: r.lemakPerPorsi ?? r.lemak,
    karbohidrat: r.karbohidratPerPorsi ?? r.karbohidrat,
  }
})

const biayaPerPorsi = computed(() => {
  const nilai = selectedResep.value?.biayaPerPorsi
  return nilai == null ? null : Number(nilai)
})

const totalBiayaHari = computed(
  () => (biayaPerPorsi.value ?? 0) * (Number(form.targetPenerima) || 0),
)

// Resep terpilih dikosongkan hanya bila sudah tidak ada di pilihan
// (kelompok atau dapur diganti), bukan setiap ada perubahan lain.
watch(resepOptions, (daftar) => {
  if (form.resepId && !daftar.some((r) => r.id === form.resepId)) form.resepId = ''
})

/* ------------------------------ Sekolah tujuan ------------------------------ */
// Hanya sekolah Aktif. Status dibandingkan tanpa peduli huruf besar/kecil.
const sekolahAktif = (s: Sekolah) => String(s.status ?? '').toUpperCase() === 'AKTIF'

const sekolahDisabled = computed(() =>
  memuatSekolah.value || gagalSekolah.value || sekolahList.value.length === 0,
)

// Mengambil daftar sekolah dari SIMBG1. ADMIN memakai dapur yang dipilih bila ada.
// `senyap` = tidak menampilkan toast (dipakai untuk penyegaran setelah gagal simpan).
let urutMuatSekolah = 0
async function muatSekolah(senyap = false) {
  const nomor = ++urutMuatSekolah
  memuatSekolah.value = true
  gagalSekolah.value = false

  try {
    const daftar = await ambilSekolah(isAdmin && form.dapurId ? { dapurId: form.dapurId } : undefined)
    if (nomor !== urutMuatSekolah) return
    sekolahList.value = daftar.filter(sekolahAktif)
  } catch (cause) {
    if (nomor !== urutMuatSekolah) return
    // Daftar gagal dimuat: tidak ada pilihan sekolah, pesan BE tampil di toast
    sekolahList.value = []
    gagalSekolah.value = true
    if (!senyap) tampilToast(ambilPesanBackend(cause))
  } finally {
    if (nomor === urutMuatSekolah) memuatSekolah.value = false
  }

  // Sekolah terpilih yang sudah tidak ada di daftar aktif (mis. berubah Nonaktif,
  // atau dapur diganti) dilepas supaya pilihan tidak menggantung.
  if (form.sekolahId && !sekolahList.value.some((s) => s.id === form.sekolahId)) {
    form.sekolahId = ''
  }
}

// ADMIN mengganti dapur: daftar sekolah ikut mengikuti dapur itu
watch(() => form.dapurId, () => {
  if (isAdmin) muatSekolah()
})

// Sekolah dipilih: target penerima terisi dari rekap penerima aktif, tetap bisa diubah.
// Permintaan yang sudah usang (sekolah diganti lagi) diabaikan.
let urutRekap = 0
watch(() => form.sekolahId, async (id) => {
  const nomor = ++urutRekap
  if (!id) return

  try {
    const rekap = await ambilRekapPenerima(id)
    if (nomor !== urutRekap) return
    if (rekap?.jumlahPenerimaAktif != null) {
      form.targetPenerima = Number(rekap.jumlahPenerimaAktif)
    }
  } catch (cause) {
    if (nomor !== urutRekap) return
    // Rekap gagal: pesan BE di toast, target penerima tetap bisa diisi manual
    tampilToast(ambilPesanBackend(cause))
  }
})

/* ------------------------------ Muat data ------------------------------ */
// Mengambil daftar dapur dari SIMBG lain (hanya ADMIN)
async function muatDapur() {
  memuatDapur.value = true
  errorDapur.value = ''

  try {
    opsiDapur.value = (await ambilDapur()).map((d) => ({ id: d.id, nama: d.namaDapur }))
  } catch (cause) {
    errorDapur.value = cause instanceof Error && cause.message ? cause.message : getErrorMessage(cause)
  } finally {
    memuatDapur.value = false
  }
}

async function muatPilihan() {
  gagalMuat.value = false
  const [resKs, resResep] = await Promise.allSettled([
    ambilKelompokSasaran(),
    ambilResep(),
  ])
  if (resKs.status === 'fulfilled') kelompokList.value = resKs.value
  if (resResep.status === 'fulfilled') resepList.value = resResep.value

  if (kelompokList.value.length === 0) {
    gagalMuat.value = true
    triggerAlert('Data kelompok sasaran gagal dimuat', 'Error')
  }
}

onMounted(async () => {
  await Promise.all([
    muatPilihan(),
    muatSekolah(),
    isAdmin ? muatDapur() : Promise.resolve(),
  ])
})

/* ------------------------------ Simpan ------------------------------ */
const submit = async () => {
  if (saving.value) return

  if (isAdmin && !form.dapurId) return triggerAlert('Silakan pilih dapur terlebih dahulu')
  if (!form.kelompokSasaranId) return triggerAlert('Kelompok sasaran wajib dipilih')
  if (!form.resepId) return triggerAlert('Resep wajib dipilih')
  if (!form.tanggal) return triggerAlert('Tanggal wajib diisi')
  if (form.tanggal < hariIni()) return triggerAlert('Tanggal tidak boleh berada di masa lalu')
  if (
    !form.targetPenerima
    || !Number.isInteger(form.targetPenerima)
    || form.targetPenerima < 1
    || form.targetPenerima > 1000
  ) {
    return triggerAlert('Target penerima harus antara 1 sampai 1000')
  }

  saving.value = true
  try {
    const result = await simpanMenu({
      kelompokSasaranId: form.kelompokSasaranId,
      resepId: form.resepId,
      tanggal: form.tanggal,
      targetPenerima: form.targetPenerima,
      ...(form.sekolahId ? { sekolahId: form.sekolahId } : {}),
      ...(isAdmin ? { dapurId: form.dapurId } : {}),
    } as Parameters<typeof simpanMenu>[0])

    // Menu baru berstatus Draft: setelah popup ditutup, buka halaman detailnya
    triggerAlert(
      'Menu siklus berhasil ditambahkan',
      'Berhasil',
      result?.id ? `${daftarPath}/${encodeURIComponent(result.id)}` : daftarPath,
    )
  } catch (cause) {
    // Termasuk 400 dari BE: tanggal lampau, tanggal duplikat, resep dipakai dalam
    // rentang 5 hari, target penerima tidak valid, atau sekolah yang sudah Nonaktif.
    // Pesan BE ditampilkan dan penyimpanan TIDAK dianggap berhasil.
    triggerAlert(ambilPesanBackend(cause) || 'Gagal menyimpan menu siklus', 'Error')

    // Segarkan daftar sekolah (diam-diam) supaya sekolah yang sudah Nonaktif
    // tidak tetap terpilih. Isian lain tetap utuh untuk dicoba lagi.
    if (form.sekolahId) muatSekolah(true)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="space-y-4">
    <!-- Toast -->
    <div
      class="pointer-events-none fixed right-4 top-4 z-[100] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2"
      aria-live="polite"
    >
      <div
        v-for="t in toasts"
        :key="t.id"
        class="pointer-events-auto flex items-start gap-3 rounded-lg border border-destructive/40 bg-card p-3 text-sm shadow-lg"
        role="alert"
      >
        <div class="min-w-0 flex-1">
          <p class="m-0! font-semibold text-destructive">{{ t.judul }}</p>
          <p class="mt-1 mb-0! break-words text-foreground">{{ t.pesan }}</p>
        </div>
        <button
          type="button"
          class="shrink-0 rounded p-1 text-muted-foreground hover:bg-muted"
          aria-label="Tutup pesan"
          @click="tutupToast(t.id)"
        >
          <X class="size-4" />
        </button>
      </div>
    </div>

    <!-- Header -->
    <header class="flex items-center gap-3">
      <Button as-child size="icon" class="size-9 shrink-0 rounded-full">
        <RouterLink :to="daftarPath" aria-label="Kembali ke daftar menu siklus">
          <ArrowLeft class="size-4" />
        </RouterLink>
      </Button>

      <div class="min-w-0">
        <h1 class="m-0! text-lg! font-semibold! leading-snug!">Tambah Menu Siklus</h1>
        <p class="mt-1 text-xs text-muted-foreground">
          Jadwalkan resep layak untuk kelompok sasaran pada tanggal tertentu
        </p>
      </div>
    </header>

    <form
      novalidate
      class="max-w-3xl space-y-5 rounded-xl border border-border bg-card p-5"
      @submit.prevent="submit"
    >
      <div class="grid gap-4 sm:grid-cols-2">
        <!-- Dapur (khusus ADMIN, daftar diambil dari SIMBG lain) -->
        <div v-if="isAdmin" class="grid gap-2 sm:col-span-2">
          <Label for="dapurId">Dapur</Label>
          <NativeSelect
            id="dapurId"
            v-model="form.dapurId"
            :disabled="memuatDapur || opsiDapur.length === 0"
          >
            <option value="">
              {{ memuatDapur ? 'Memuat daftar dapur...' : 'Pilih dapur' }}
            </option>
            <option v-for="dapur in opsiDapur" :key="dapur.id" :value="dapur.id">
              {{ dapur.nama }} ({{ dapur.id }})
            </option>
          </NativeSelect>

          <p v-if="errorDapur" class="text-xs text-destructive" role="alert">{{ errorDapur }}</p>

          <Button
            v-if="errorDapur"
            type="button"
            variant="outline"
            size="sm"
            class="w-fit"
            :disabled="memuatDapur"
            @click="muatDapur"
          >
            Coba muat ulang dapur
          </Button>
        </div>

        <div class="grid gap-2">
          <Label for="kelompok">Kelompok Sasaran</Label>
          <NativeSelect id="kelompok" v-model="form.kelompokSasaranId">
            <option value="">Pilih kelompok</option>
            <option v-for="k in kelompokList" :key="k.id" :value="k.id">{{ k.nama }}</option>
          </NativeSelect>
        </div>

        <div class="grid gap-2">
          <Label for="resep">Resep (status Layak)</Label>
          <NativeSelect id="resep" v-model="form.resepId" :disabled="resepDisabled">
            <option value="">Pilih resep</option>
            <option v-for="r in resepOptions" :key="r.id" :value="r.id">
              {{ r.namaMenu }} – {{ waktuMakan(r) }}
            </option>
          </NativeSelect>
        </div>

        <div class="grid gap-2">
          <Label for="tanggal">Tanggal</Label>
          <Input id="tanggal" v-model="form.tanggal" type="date" :min="hariIni()" />
        </div>

        <!-- Sekolah tujuan (opsional, hanya sekolah Aktif dari SIMBG1) -->
        <div class="grid gap-2">
          <Label for="sekolah">Sekolah Tujuan (opsional)</Label>
          <NativeSelect id="sekolah" v-model="form.sekolahId" :disabled="sekolahDisabled">
            <option value="">
              {{ memuatSekolah ? 'Memuat daftar sekolah...' : 'Tanpa sekolah tujuan' }}
            </option>
            <option v-for="s in sekolahList" :key="s.id" :value="s.id">
              {{ s.namaSekolah }}
            </option>
          </NativeSelect>

          <div v-if="gagalSekolah" class="flex flex-wrap items-center gap-2">
            <span class="text-xs text-muted-foreground">Daftar sekolah belum termuat.</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              :disabled="memuatSekolah"
              @click="muatSekolah()"
            >
              Coba muat ulang sekolah
            </Button>
          </div>
          <p
            v-else-if="!memuatSekolah && sekolahList.length === 0"
            class="text-xs text-muted-foreground"
          >
            Belum ada sekolah aktif. Sekolah tujuan dapat dikosongkan saat membuat menu.
          </p>
        </div>

        <div class="grid gap-2 sm:col-span-2">
          <Label for="target">Target Penerima</Label>
          <Input
            id="target"
            v-model.number="form.targetPenerima"
            type="number"
            inputmode="numeric"
            step="1"
            min="1"
            max="1000"
            placeholder="mis. 240"
          />
          <p class="text-xs text-muted-foreground">
            Terisi otomatis dari rekap penerima aktif setelah sekolah dipilih, dan tetap dapat diubah.
          </p>
        </div>
      </div>

      <div v-if="gagalMuat" class="flex items-center justify-between gap-3 rounded-lg bg-muted/50 p-3 text-sm">
        <span class="text-muted-foreground">Pilihan kelompok sasaran belum termuat.</span>
        <Button type="button" variant="outline" size="sm" @click="muatPilihan">Coba lagi</Button>
      </div>

      <!-- Ringkasan resep -->
      <div v-if="selectedResep" class="space-y-3 rounded-lg bg-muted/50 p-4">
        <h2 class="m-0! text-sm! font-semibold! leading-snug!">Ringkasan Resep (read-only)</h2>

        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div class="rounded-lg bg-background p-3">
            <p class="text-xs text-muted-foreground">Kalori</p>
            <p class="mt-1 text-base font-semibold">
              {{ angka(gizi.kalori) }}
              <span class="text-xs font-normal text-muted-foreground">kkal</span>
            </p>
          </div>

          <div class="rounded-lg bg-background p-3">
            <p class="text-xs text-muted-foreground">Protein</p>
            <p class="mt-1 text-base font-semibold">
              {{ angka(gizi.protein) }}
              <span class="text-xs font-normal text-muted-foreground">g</span>
            </p>
          </div>

          <div class="rounded-lg bg-background p-3">
            <p class="text-xs text-muted-foreground">Lemak</p>
            <p class="mt-1 text-base font-semibold">
              {{ angka(gizi.lemak) }}
              <span class="text-xs font-normal text-muted-foreground">g</span>
            </p>
          </div>

          <div class="rounded-lg bg-background p-3">
            <p class="text-xs text-muted-foreground">Karbohidrat</p>
            <p class="mt-1 text-base font-semibold">
              {{ angka(gizi.karbohidrat) }}
              <span class="text-xs font-normal text-muted-foreground">g</span>
            </p>
          </div>
        </div>

        <dl class="divide-y divide-border text-sm">
          <div class="flex justify-between gap-4 py-2">
            <dt class="text-muted-foreground">Biaya per porsi</dt>
            <dd class="font-medium">{{ biayaPerPorsi == null ? '-' : rupiah.format(biayaPerPorsi) }}</dd>
          </div>

          <div class="flex justify-between gap-4 py-2">
            <dt class="text-muted-foreground">Total biaya hari tersebut</dt>
            <dd class="font-medium">{{ rupiah.format(totalBiayaHari) }}</dd>
          </div>
        </dl>
      </div>

      <div class="flex justify-end gap-2">
        <Button type="button" variant="outline" :disabled="saving" @click="router.push(daftarPath)">
          Batal
        </Button>
        <Button type="submit" :disabled="saving">
          {{ saving ? 'Menyimpan…' : 'Simpan Menu Siklus' }}
        </Button>
      </div>
    </form>

    <!-- Popup pesan: peringatan, error dari backend, dan sukses -->
    <Dialog :open="showAlert" @update:open="(terbuka: boolean) => { if (!terbuka) closeAlert() }">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{{ alertTitle }}</DialogTitle>
          <DialogDescription>{{ alertMessage }}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" @click="closeAlert">Tutup</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </section>
</template>