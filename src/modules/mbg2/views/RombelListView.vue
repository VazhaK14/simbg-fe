<script setup lang="ts">
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Input } from '@/components/ui/input'
import { buttonVariants, Button } from '@/components/ui/button'
import { useAkses, ROLE_KELOLA_ROMBEL } from '@/modules/mbg2/utils/akses'

import { computed, onMounted, reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { ambilDaftarRombel } from '@/modules/mbg2/api/rombel'
import { getErrorMessage } from '@/lib/errorHandler'
import DataTabel, { type KolomTabel } from '@/components/elements/DataTabel.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import { escapeHtml, labelStatusRombel, opsi } from '@/modules/mbg2/utils/format'
import type { RombelRingkasan, StatusRombel } from '@/modules/mbg2/types/api'

const { bisa } = useAkses()
const semua = ref<RombelRingkasan[]>([])
const memuat = ref(true)
const galat = ref('')

const filter = reactive<{ status: StatusRombel | ''; kuotaMin: string; kuotaMaks: string }>({
  status: '',
  kuotaMin: '',
  kuotaMaks: '',
})

const kolom: KolomTabel<RombelRingkasan>[] = [
  {
    judul: 'ID',
    data: (r) => r.id,
    tampil: (r) => `<span class="font-mono text-[0.8125rem]">${escapeHtml(r.id)}</span>`,
  },
  { judul: 'Nama Sekolah', data: (r) => r.namaSekolah, tampil: (r) => escapeHtml(r.namaSekolah) },
  { judul: 'Nama Rombel', data: (r) => r.namaRombel, tampil: (r) => escapeHtml(r.namaRombel) },
  { judul: 'Tahun Ajaran', data: (r) => r.tahunAjaran },
  { judul: 'Kuota', data: (r) => r.kuotaPenerima, kelas: 'angka' },
  { judul: 'Terpakai', data: (r) => r.jumlahPenerimaTerdaftar, kelas: 'angka' },
  { judul: 'Sisa Kuota', data: (r) => r.sisaKuota, kelas: 'angka' },
  {
    judul: 'Status',
    data: (r) => r.status,
    tampil: (r) =>
      `<span class="lencana ${r.status === 'AKTIF' ? 'lencana--penuh' : 'lencana--redup'}">${labelStatusRombel[r.status]}</span>`,
  },
  {
    judul: '',
    data: () => '',
    bisaUrut: false,
    tampil: (r) =>
      `<a class="${buttonVariants({ variant: 'outline', size: 'sm' })}" href="/mbg2/rombel/${r.id}" data-rute="/mbg2/rombel/${r.id}">Detail</a>`,
  },
]

const penyaring = computed(() => {
  const status = filter.status
  const min = filter.kuotaMin === '' ? null : Number(filter.kuotaMin)
  const maks = filter.kuotaMaks === '' ? null : Number(filter.kuotaMaks)
  return (r: RombelRingkasan) => {
    if (status && r.status !== status) return false
    if (min !== null && r.kuotaPenerima < min) return false
    if (maks !== null && r.kuotaPenerima > maks) return false
    return true
  }
})

const diurut = computed(() => [...semua.value].sort((a, b) => a.id.localeCompare(b.id)))

async function muat() {
  memuat.value = true
  galat.value = ''
  try {
    semua.value = await ambilDaftarRombel()
  } catch (e) {
    galat.value = getErrorMessage(e)
  } finally {
    memuat.value = false
  }
}

function reset() {
  filter.status = ''
  filter.kuotaMin = ''
  filter.kuotaMaks = ''
}

onMounted(muat)
</script>

<template>
  <section>
    <KepalaHalaman
      judul="Rombongan Belajar"
      sub="Kelas atau kelompok belajar penerima manfaat di sekolah mitra."
    >
      <Button v-if="bisa(ROLE_KELOLA_ROMBEL)" as-child variant="default"
        ><RouterLink to="/mbg2/rombel/create">Tambah Rombel</RouterLink></Button
      >
    </KepalaHalaman>

    <div class="alat">
      <div class="grid min-w-0 content-start gap-2.5">
        <Label for="filter-status">Status</Label>
        <NativeSelect id="filter-status" v-model="filter.status">
          <option value="">Semua status</option>
          <option v-for="o in opsi(labelStatusRombel)" :key="o.nilai" :value="o.nilai">
            {{ o.label }}
          </option>
        </NativeSelect>
      </div>
      <div class="grid min-w-0 content-start gap-2.5">
        <Label for="kuota-min">Kuota minimum</Label>
        <Input id="kuota-min" v-model="filter.kuotaMin" type="number" min="0" placeholder="0" />
      </div>
      <div class="grid min-w-0 content-start gap-2.5">
        <Label for="kuota-maks">Kuota maksimum</Label>
        <Input
          id="kuota-maks"
          v-model="filter.kuotaMaks"
          type="number"
          min="0"
          placeholder="Tanpa batas"
        />
      </div>
      <Button type="button" @click="reset" variant="outline">Reset</Button>
    </div>

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="galat" jenis="galat" judul="Daftar rombel gagal dimuat" :pesan="galat">
      <Button type="button" @click="muat" variant="outline">Coba lagi</Button>
    </KeadaanLayar>
    <DataTabel
      v-else
      :kolom="kolom"
      :baris="diurut"
      :urut-kolom="0"
      urut-arah="asc"
      :penyaring="penyaring"
      nomor
      teks-kosong="Data tidak ditemukan"
      id-uji="tabel-rombel"
    />
  </section>
</template>
