<script setup lang="ts">
import { Spinner } from '@/components/ui/spinner'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'

import { onMounted, reactive } from 'vue'
import { ambilDesa, ambilKecamatan, ambilKota, ambilProvinsi } from '@/modules/mbg2/api/wilayah'
import { getErrorMessage } from '@/lib/errorHandler'
import type { Wilayah } from '@/modules/mbg2/types/api'

type Tingkat = 'provinsi' | 'kota' | 'kecamatan' | 'desa'

const props = defineProps<{
  cocokkanAwal?: boolean
}>()

const emit = defineEmits<{
  peringatan: [pesan: string]
  galat: [pesan: string]
}>()

const provinsi = defineModel<string>('provinsi', { default: '' })
const kota = defineModel<string>('kota', { default: '' })
const kecamatan = defineModel<string>('kecamatan', { default: '' })
const desa = defineModel<string>('desa', { default: '' })

const tingkat: { kunci: Tingkat; label: string }[] = [
  { kunci: 'provinsi', label: 'Provinsi' },
  { kunci: 'kota', label: 'Kabupaten/Kota' },
  { kunci: 'kecamatan', label: 'Kecamatan' },
  { kunci: 'desa', label: 'Kelurahan/Desa' },
]

const nilai = { provinsi, kota, kecamatan, desa }

const daftar = reactive<Record<Tingkat, Wilayah[]>>({
  provinsi: [],
  kota: [],
  kecamatan: [],
  desa: [],
})
const kode = reactive<Record<Tingkat, string>>({ provinsi: '', kota: '', kecamatan: '', desa: '' })
const memuat = reactive<Record<Tingkat, boolean>>({
  provinsi: false,
  kota: false,
  kecamatan: false,
  desa: false,
})

function muatTingkat(indeks: number, kodeInduk: string): Promise<Wilayah[]> {
  switch (indeks) {
    case 0:
      return ambilProvinsi()
    case 1:
      return ambilKota(kodeInduk)
    case 2:
      return ambilKecamatan(kodeInduk)
    default:
      return ambilDesa(kodeInduk)
  }
}

async function isiDaftar(indeks: number, kodeInduk: string): Promise<Wilayah[]> {
  const kunci = tingkat[indeks]!.kunci
  memuat[kunci] = true
  try {
    const hasil = await muatTingkat(indeks, kodeInduk)
    daftar[kunci] = hasil
    return hasil
  } catch (e) {
    daftar[kunci] = []
    emit('galat', getErrorMessage(e))
    return []
  } finally {
    memuat[kunci] = false
  }
}

function kosongkanMulaiDari(indeks: number) {
  for (let i = indeks; i < tingkat.length; i += 1) {
    const kunci = tingkat[i]!.kunci
    kode[kunci] = ''
    nilai[kunci].value = ''
    if (i > indeks) {
      daftar[kunci] = []
    }
  }
}

async function pilih(indeks: number, kodeBaru: string) {
  const kunci = tingkat[indeks]!.kunci
  kosongkanMulaiDari(indeks)
  if (!kodeBaru) {
    return
  }
  const dipilih = daftar[kunci].find((item) => item.code === kodeBaru)
  if (!dipilih) {
    return
  }
  kode[kunci] = dipilih.code
  nilai[kunci].value = dipilih.name
  if (indeks + 1 < tingkat.length) {
    await isiDaftar(indeks + 1, dipilih.code)
  }
}

function normal(teks: string): string {
  return teks.trim().toLowerCase()
}

async function cocokkan() {
  for (let i = 0; i < tingkat.length; i += 1) {
    const kunci = tingkat[i]!.kunci
    const tersimpan = nilai[kunci].value
    if (!tersimpan) {
      return
    }
    const daftarTingkat =
      i === 0 ? daftar.provinsi : await isiDaftar(i, kode[tingkat[i - 1]!.kunci])
    const ketemu = daftarTingkat.find((item) => normal(item.name) === normal(tersimpan))
    if (!ketemu) {
      emit(
        'peringatan',
        `${tingkat[i]!.label} "${tersimpan}" tidak ditemukan di data wilayah.id. Nilai lama tetap dipakai kecuali kamu memilih ulang.`,
      )
      return
    }
    kode[kunci] = ketemu.code
  }
}

onMounted(async () => {
  await isiDaftar(0, '')
  if (props.cocokkanAwal) {
    await cocokkan()
    let terakhir = -1
    for (let i = tingkat.length - 1; i >= 0; i--) {
      if (kode[tingkat[i]!.kunci] !== '') {
        terakhir = i
        break
      }
    }
    if (terakhir >= 0 && terakhir + 1 < tingkat.length) {
      await isiDaftar(terakhir + 1, kode[tingkat[terakhir]!.kunci])
    }
  }
})

function labelKosong(indeks: number): string {
  const kunci = tingkat[indeks]!.kunci
  if (nilai[kunci].value && !kode[kunci]) {
    return `${nilai[kunci].value} (tersimpan)`
  }
  return memuat[kunci] ? 'Memuat...' : `Pilih ${tingkat[indeks]!.label.toLowerCase()}`
}

function nonaktif(indeks: number): boolean {
  return indeks > 0 && !kode[tingkat[indeks - 1]!.kunci]
}
</script>

<template>
  <div
    v-for="(item, indeks) in tingkat"
    :key="item.kunci"
    class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6"
  >
    <Label :for="`wilayah-${item.kunci}`"
      >{{ item.label }}<Spinner v-if="memuat[item.kunci]" class="text-primary"
    /></Label>
    <NativeSelect
      :id="`wilayah-${item.kunci}`"
      :model-value="kode[item.kunci]"
      :disabled="nonaktif(indeks) || memuat[item.kunci]"
      :aria-busy="memuat[item.kunci]"
      @change="pilih(indeks, ($event.target as HTMLSelectElement).value)"
    >
      <option value="">{{ labelKosong(indeks) }}</option>
      <option v-for="wilayah in daftar[item.kunci]" :key="wilayah.code" :value="wilayah.code">
        {{ wilayah.name }}
      </option>
    </NativeSelect>
  </div>
</template>
