<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'

import { ambilDetailBahan, simpanBahan } from '../api/api'
import { ambilDapur } from '../api/resepForm'
import { getErrorMessage } from '@/lib/errorHandler'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { sessionUser } from '@/shared/auth/session'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

const props = defineProps<{
  mode: 'tambah' | 'ubah'
  id?: string
}>()

const router = useRouter()
const isAdmin = sessionUser.value?.role === 'ADMIN'

// Pilihan kategori
const kategoriOptions = [
  'Karbohidrat',
  'Protein Hewani',
  'Protein Nabati',
  'Sayur',
  'Buah',
  'Lainnya',
]

const satuanOptions = [
  'GRAM',
  'MILILITER',
  'BUTIR',
  'BUNGKUS',
]

// Form bahan baku
const form = reactive({
  nama: '',
  kategori: '',
  satuan: 'GRAM',
  hargaPerSatuan: '',
  energi: '',
  protein: '',
  lemak: '',
  karbohidrat: '',
  dapurId: '',
})

// Daftar pilihan dapur untuk ADMIN
const opsiDapur = ref<{ id: string; nama: string }[]>([])
const memuatDapur = ref(false)
const errorDapur = ref('')

const nutrientFields = [
  ['energi', 'Kalori per satuan (kkal)'],
  ['protein', 'Protein per satuan (g)'],
  ['lemak', 'Lemak per satuan (g)'],
  ['karbohidrat', 'Karbohidrat per satuan (g)'],
] as const

const pending = ref(props.mode === 'ubah')
const saving = ref(false)
const loadError = ref('')

// Dialog error
const dialogError = ref(false)
const pesanError = ref('')

function tampilkanError(pesan: string) {
  pesanError.value = pesan
  dialogError.value = true
}

// Mengambil pesan asli dari Backend
function ambilPesanBackend(cause: unknown): string {
  if (cause && typeof cause === 'object') {
    const error = cause as {
      payload?: {
        message?: unknown
        data?: { message?: unknown }
      }
      response?: {
        data?: {
          message?: unknown
        }
      }
      message?: unknown
    }

    const kandidat = [
      error.payload?.message,
      error.payload?.data?.message,
      error.response?.data?.message,
    ]

    const pesan = kandidat.find(
      (value) =>
        typeof value === 'string' && value.trim() !== '',
    )

    if (typeof pesan === 'string') return pesan
  }

  return getErrorMessage(cause)
}

// Mengambil daftar dapur dari SIMBG3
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

// Inisialisasi halaman
onMounted(async () => {
  // ADMIN mengambil pilihan dapur ketika menambah bahan
  if (isAdmin && props.mode === 'tambah') {
    await muatDapur()
  }

  // Mode tambah tidak perlu mengambil detail bahan
  if (props.mode !== 'ubah' || !props.id) {
    pending.value = false
    return
  }

  // Mengambil detail bahan untuk mode ubah
  try {
    const bahan = await ambilDetailBahan(props.id)

    Object.assign(form, {
      nama: bahan.nama,
      kategori: bahan.kategori,
      satuan: bahan.satuan,
      hargaPerSatuan: String(bahan.hargaPerSatuan),
      energi: String(bahan.energi ?? ''),
      protein: String(bahan.protein ?? ''),
      lemak: String(bahan.lemak ?? ''),
      karbohidrat: String(bahan.karbohidrat ?? ''),
      dapurId: bahan.dapurId ?? '',
    })
  } catch (cause) {
    loadError.value = ambilPesanBackend(cause)
  } finally {
    pending.value = false
  }
})

// Simpan atau ubah bahan baku
async function simpan() {
  if (saving.value) return

  // Pastikan ADMIN sudah memilih dapur
  if (
    isAdmin &&
    props.mode === 'tambah' &&
    !form.dapurId
  ) {
    tampilkanError('Silakan pilih dapur terlebih dahulu.')
    return
  }

  saving.value = true

  try {
    const body = {
      ...form,

      hargaPerSatuan:
        form.hargaPerSatuan === ''
          ? null
          : Number(form.hargaPerSatuan),

      energi:
        form.energi === ''
          ? null
          : Number(form.energi),

      protein:
        form.protein === ''
          ? null
          : Number(form.protein),

      lemak:
        form.lemak === ''
          ? null
          : Number(form.lemak),

      karbohidrat:
        form.karbohidrat === ''
          ? null
          : Number(form.karbohidrat),
    }

    // Validasi bisnis dilakukan oleh Backend
    const result = await simpanBahan(body, props.id)

    // Jika berhasil, menuju detail bahan
    await router.push(`/mbg1/bahan-baku/${result.id}`)

  } catch (cause) {
    // Menampilkan pesan asli dari Backend
    tampilkanError(ambilPesanBackend(cause))

  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="space-y-4">
    <header class="mb-4">
      <h1
        style="font-size:22px!important; line-height:1.3!important; margin:0!important; font-weight:650!important"
      >
        {{ mode === 'tambah' ? 'Tambah Bahan Baku' : 'Ubah Bahan Baku' }}
      </h1>

      <p class="mt-1! text-sm text-muted-foreground">
        Lengkapi identitas, harga, dan kandungan gizi bahan sesuai satuan
        yang digunakan.
      </p>
    </header>

    <KeadaanLayar
      v-if="pending"
      jenis="memuat"
    />

    <KeadaanLayar
      v-else-if="loadError"
      jenis="galat"
      judul="Data bahan tidak dapat dimuat"
      :pesan="loadError"
    >
      <Button variant="outline" size="sm" @click="router.back()">
        Kembali
      </Button>
    </KeadaanLayar>

    <form
      v-else
      novalidate
      class="max-w-4xl space-y-4"
      @submit.prevent="simpan"
    >
      <!-- IDENTITAS BAHAN DAN HARGA -->
      <div class="rounded-xl border border-border bg-card p-4">
        <h2
          class="mb-3 font-semibold text-primary"
          style="font-size:14px!important; line-height:1.5!important; margin-top:0!important"
        >
          Identitas Bahan dan Harga
        </h2>

        <div class="space-y-3">

          <!-- Dapur ADMIN -->
          <div
            v-if="isAdmin && mode === 'tambah'"
            class="grid gap-1.5"
          >
            <Label for="dapurId" class="text-[13px]">
              Dapur
            </Label>

            <NativeSelect
              id="dapurId"
              v-model="form.dapurId"
              class="text-sm"
              :disabled="memuatDapur || opsiDapur.length === 0"
              required
            >
              <option value="">
                {{ memuatDapur ? 'Memuat daftar dapur...' : 'Pilih dapur' }}
              </option>

              <option
                v-for="dapur in opsiDapur"
                :key="dapur.id"
                :value="dapur.id"
              >
                {{ dapur.nama }} ({{ dapur.id }})
              </option>
            </NativeSelect>

            <p
              v-if="errorDapur"
              class="text-xs text-destructive"
              role="alert"
            >
              {{ errorDapur }}
            </p>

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

          <div class="grid gap-3 sm:grid-cols-2">

            <div class="grid gap-1.5">
              <Label for="nama" class="text-[13px]">
                Nama bahan
              </Label>
              <Input
                id="nama"
                v-model="form.nama"
                class="text-sm"
              />
            </div>

            <div class="grid gap-1.5">
              <Label for="kategori" class="text-[13px]">
                Kategori
              </Label>
              <NativeSelect
                id="kategori"
                v-model="form.kategori"
                class="text-sm"
              >
                <option value="">Pilih kategori</option>
                <option
                  v-for="kategori in kategoriOptions"
                  :key="kategori"
                  :value="kategori"
                >
                  {{ kategori }}
                </option>
              </NativeSelect>
            </div>

            <div class="grid gap-1.5">
              <Label for="satuan" class="text-[13px]">
                Satuan
              </Label>
              <NativeSelect
                id="satuan"
                v-model="form.satuan"
                class="text-sm"
              >
                <option
                  v-for="satuan in satuanOptions"
                  :key="satuan"
                  :value="satuan"
                >
                  {{ satuan }}
                </option>
              </NativeSelect>
            </div>

            <div class="grid gap-1.5">
              <Label for="harga" class="text-[13px]">
                Harga per satuan (Rp)
              </Label>
              <Input
                id="harga"
                v-model="form.hargaPerSatuan"
                type="number"
                step="any"
                class="text-sm"
              />
            </div>

          </div>
        </div>
      </div>

      <!-- KANDUNGAN GIZI -->
      <div class="rounded-xl border border-border bg-card p-4">
        <h2
          class="mb-3 font-semibold text-primary"
          style="font-size:14px!important; line-height:1.5!important; margin-top:0!important"
        >
          Kandungan Gizi per Satuan
        </h2>

        <div class="grid gap-3 sm:grid-cols-2">
          <div
            v-for="field in nutrientFields"
            :key="field[0]"
            class="grid gap-1.5"
          >
            <Label :for="field[0]" class="text-[13px]">
              {{ field[1] }}
            </Label>

            <Input
              :id="field[0]"
              v-model="form[field[0]]"
              type="number"
              step="any"
              class="text-sm"
            />
          </div>
        </div>
      </div>

      <!-- TOMBOL -->
      <div class="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          @click="router.back()"
        >
          Batal
        </Button>

        <Button
          type="submit"
          size="sm"
          :disabled="
            saving ||
            memuatDapur ||
            (isAdmin && mode === 'tambah' && opsiDapur.length === 0)
          "
        >
          {{ saving ? 'Menyimpan…' : (mode === 'tambah' ? 'Tambah Bahan' : 'Simpan Perubahan') }}
        </Button>
      </div>
    </form>

    <!-- DIALOG ERROR -->
    <Dialog v-model:open="dialogError">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle class="text-base">
            {{ mode === 'ubah'
              ? 'Tidak Dapat Mengubah Bahan'
              : 'Gagal Menyimpan Bahan'
            }}
          </DialogTitle>

          <DialogDescription class="text-sm text-foreground">
            {{ pesanError }}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button size="sm" @click="dialogError = false">
            Mengerti
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </section>
</template>