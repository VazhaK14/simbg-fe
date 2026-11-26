<script setup lang="ts">
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { buttonVariants, Button } from '@/components/ui/button'
import { useAkses, ROLE_ANTRIAN_PENERIMA, ROLE_KELOLA_PENERIMA } from '@/modules/mbg2/utils/akses'

import { computed, onMounted, reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { ambilDaftarPenerima } from '@/modules/mbg2/api/penerima'
import { getErrorMessage } from '@/lib/errorHandler'
import DataTabel, { type KolomTabel } from '@/components/elements/DataTabel.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import { formatDate } from '@/lib/format'
import {
  escapeHtml,
  labelKondisiKhusus,
  labelStatusPenerima,
  opsi,
} from '@/modules/mbg2/utils/format'
import type { KondisiKhusus, PenerimaRingkasan, StatusPenerima } from '@/modules/mbg2/types/api'

const { bisa } = useAkses()
const filter = reactive<{ status: StatusPenerima | ''; kondisiKhusus: KondisiKhusus | '' }>({
  status: '',
  kondisiKhusus: '',
})
const daftar = ref<PenerimaRingkasan[]>([])
const memuat = ref(true)
const galat = ref('')

const kelasStatus: Record<StatusPenerima, string> = {
  DIAJUKAN: 'lencana--garis',
  TERVERIFIKASI: 'lencana--abu',
  AKTIF: 'lencana--penuh',
  NONAKTIF: 'lencana--redup',
  DITOLAK: 'lencana--aksen',
}

const kolom: KolomTabel<PenerimaRingkasan>[] = [
  {
    judul: 'ID',
    data: (p) => p.id,
    tampil: (p) => `<span class="font-mono text-[0.8125rem]">${escapeHtml(p.id)}</span>`,
  },
  { judul: 'Nama', data: (p) => p.nama, tampil: (p) => escapeHtml(p.nama) },
  {
    judul: 'NISN',
    data: (p) => p.nisn,
    tampil: (p) => `<span class="font-mono text-[0.8125rem]">${escapeHtml(p.nisn)}</span>`,
  },
  {
    judul: 'Rombel/Sekolah',
    data: (p) => `${p.namaRombel} ${p.namaSekolah}`,
    tampil: (p) => `${escapeHtml(p.namaRombel)}<br /><small>${escapeHtml(p.namaSekolah)}</small>`,
  },
  {
    judul: 'Kondisi Khusus',
    data: (p) => labelKondisiKhusus[p.kondisiKhusus],
  },
  {
    judul: 'Pengajuan',
    tersembunyi: true,
    data: (p) => `${p.tanggalPengajuan}${p.id}`,
    tampil: (p) => formatDate(p.tanggalPengajuan),
  },
  {
    judul: 'Status',
    data: (p) => p.status,
    tampil: (p) =>
      `<span class="lencana ${kelasStatus[p.status]}">${labelStatusPenerima[p.status]}</span>`,
  },
  {
    judul: '',
    data: () => '',
    bisaUrut: false,
    tampil: (p) =>
      `<a class="${buttonVariants({ variant: 'outline', size: 'sm' })}" href="/mbg2/penerima/${p.id}" data-rute="/mbg2/penerima/${p.id}">Detail</a>`,
  },
]

const penyaring = computed(() => {
  const { status, kondisiKhusus } = filter
  return (p: PenerimaRingkasan) =>
    (!status || p.status === status) && (!kondisiKhusus || p.kondisiKhusus === kondisiKhusus)
})

const diurut = computed(() =>
  [...daftar.value].sort((a, b) => b.tanggalPengajuan.localeCompare(a.tanggalPengajuan)),
)

async function muat() {
  memuat.value = true
  galat.value = ''
  try {
    daftar.value = await ambilDaftarPenerima({ status: '', kondisiKhusus: '', q: '' })
  } catch (e) {
    galat.value = getErrorMessage(e)
  } finally {
    memuat.value = false
  }
}

function reset() {
  filter.status = ''
  filter.kondisiKhusus = ''
}

onMounted(muat)
</script>

<template>
  <section>
    <KepalaHalaman judul="Penerima Manfaat" sub="Pengajuan dan data penerima program MBG.">
      <Button v-if="bisa(ROLE_ANTRIAN_PENERIMA)" as-child variant="outline"
        ><RouterLink to="/mbg2/penerima/statistik">Statistik</RouterLink></Button
      >
      <Button v-if="bisa(ROLE_KELOLA_PENERIMA)" as-child variant="outline"
        ><RouterLink to="/mbg2/penerima/create">Tambah Penerima Baru</RouterLink></Button
      >
      <Button v-if="bisa(ROLE_ANTRIAN_PENERIMA)" as-child variant="default"
        ><RouterLink to="/mbg2/penerima/antrian-verifikasi">Antrian Verifikasi</RouterLink></Button
      >
    </KepalaHalaman>

    <div class="alat">
      <div class="grid min-w-0 content-start gap-2.5">
        <Label for="filter-status">Status</Label>
        <NativeSelect id="filter-status" v-model="filter.status">
          <option value="">Semua status</option>
          <option v-for="o in opsi(labelStatusPenerima)" :key="o.nilai" :value="o.nilai">
            {{ o.label }}
          </option>
        </NativeSelect>
      </div>
      <div class="grid min-w-0 content-start gap-2.5">
        <Label for="filter-kondisi">Kondisi khusus</Label>
        <NativeSelect id="filter-kondisi" v-model="filter.kondisiKhusus">
          <option value="">Semua kondisi</option>
          <option v-for="o in opsi(labelKondisiKhusus)" :key="o.nilai" :value="o.nilai">
            {{ o.label }}
          </option>
        </NativeSelect>
      </div>
      <Button type="button" @click="reset" variant="outline">Reset</Button>
    </div>

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar
      v-else-if="galat"
      jenis="galat"
      judul="Daftar penerima gagal dimuat"
      :pesan="galat"
    >
      <Button type="button" @click="muat" variant="outline">Coba lagi</Button>
    </KeadaanLayar>
    <DataTabel
      v-else
      :kolom="kolom"
      :baris="diurut"
      :urut-kolom="5"
      :penyaring="penyaring"
      nomor
      urut-arah="desc"
      teks-kosong="Data tidak ditemukan"
      id-uji="tabel-penerima"
    />
  </section>
</template>
