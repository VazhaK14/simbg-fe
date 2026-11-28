<script setup lang="ts">
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { buttonVariants, Button } from '@/components/ui/button'

import { computed, onMounted, reactive, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { ambilDaftarInsiden } from '@/modules/mbg2/api/insiden'
import { getErrorMessage } from '@/lib/errorHandler'
import DataTabel, { type KolomTabel } from '@/components/elements/DataTabel.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import { useSesi } from '@/modules/profile/session'
import { formatDate } from '@/lib/format'
import {
  escapeHtml,
  kelasKeparahan,
  kelasStatusInsiden,
  labelJenisInsiden,
  labelStatusInsiden,
  labelTingkatKeparahan,
  opsi,
} from '@/modules/mbg2/utils/format'
import { boleh, ROLE_LAPOR_INSIDEN, ROLE_STATISTIK_INSIDEN } from '@/modules/mbg2/utils/akses'
import type {
  InsidenRingkasan,
  JenisInsiden,
  StatusInsiden,
  TingkatKeparahan,
} from '@/modules/mbg2/types/api'

const { pengguna } = useSesi()
const bisaLapor = computed(() => boleh(pengguna.value?.role, ROLE_LAPOR_INSIDEN))
const bisaStatistik = computed(() => boleh(pengguna.value?.role, ROLE_STATISTIK_INSIDEN))

const filter = reactive<{
  status: StatusInsiden | ''
  jenis: JenisInsiden | ''
  tingkatKeparahan: TingkatKeparahan | ''
}>({ status: '', jenis: '', tingkatKeparahan: '' })
const daftar = ref<InsidenRingkasan[]>([])
const memuat = ref(true)
const galat = ref('')

const kolom: KolomTabel<InsidenRingkasan>[] = [
  {
    judul: 'ID',
    data: (i) => i.id,
    tampil: (i) => `<span class="font-mono text-[0.8125rem]">${escapeHtml(i.id)}</span>`,
  },
  { judul: 'Sekolah', data: (i) => i.namaSekolah, tampil: (i) => escapeHtml(i.namaSekolah) },
  {
    judul: 'Tanggal Kejadian',
    data: (i) => `${i.tanggalKejadian}${i.id}`,
    tampil: (i) => formatDate(i.tanggalKejadian),
  },
  { judul: 'Jenis', data: (i) => labelJenisInsiden[i.jenis] },
  {
    judul: 'Tingkat Keparahan',
    data: (i) => labelTingkatKeparahan[i.tingkatKeparahan],
    tampil: (i) =>
      `<span class="lencana ${kelasKeparahan[i.tingkatKeparahan]}">${labelTingkatKeparahan[i.tingkatKeparahan]}</span>`,
  },
  { judul: 'Terdampak', data: (i) => i.jumlahTerdampak, kelas: 'angka' },
  {
    judul: 'Status',
    data: (i) => labelStatusInsiden[i.status],
    tampil: (i) =>
      `<span class="lencana ${kelasStatusInsiden[i.status]}">${labelStatusInsiden[i.status]}</span>`,
  },
  {
    judul: '',
    data: () => '',
    bisaUrut: false,
    tampil: (i) =>
      `<a class="${buttonVariants({ variant: 'outline', size: 'sm' })}" href="/mbg2/insiden/${i.id}" data-rute="/mbg2/insiden/${i.id}">Detail</a>`,
  },
]

const diurut = computed(() =>
  [...daftar.value].sort((a, b) =>
    `${b.tanggalKejadian}${b.id}`.localeCompare(`${a.tanggalKejadian}${a.id}`),
  ),
)

async function muat() {
  memuat.value = true
  galat.value = ''
  try {
    daftar.value = await ambilDaftarInsiden({ ...filter })
  } catch (e) {
    galat.value = getErrorMessage(e)
  } finally {
    memuat.value = false
  }
}

function reset() {
  const sudahKosong = !filter.status && !filter.jenis && !filter.tingkatKeparahan
  filter.status = ''
  filter.jenis = ''
  filter.tingkatKeparahan = ''
  if (sudahKosong) void muat()
}

watch(
  () => [filter.status, filter.jenis, filter.tingkatKeparahan],
  () => void muat(),
)

onMounted(muat)
</script>

<template>
  <section>
    <KepalaHalaman judul="Laporan Insiden" sub="Insiden keamanan pangan di sekolah mitra.">
      <Button v-if="bisaStatistik" as-child variant="outline"
        ><RouterLink to="/mbg2/insiden/statistik">Statistik</RouterLink></Button
      >
      <Button v-if="bisaLapor" as-child variant="default"
        ><RouterLink to="/mbg2/insiden/create">Lapor Insiden</RouterLink></Button
      >
    </KepalaHalaman>

    <form class="alat" novalidate @submit.prevent="muat">
      <div class="grid min-w-0 content-start gap-2.5">
        <Label for="filter-status">Status</Label>
        <NativeSelect id="filter-status" v-model="filter.status">
          <option value="">Semua status</option>
          <option v-for="o in opsi(labelStatusInsiden)" :key="o.nilai" :value="o.nilai">
            {{ o.label }}
          </option>
        </NativeSelect>
      </div>
      <div class="grid min-w-0 content-start gap-2.5">
        <Label for="filter-jenis">Jenis</Label>
        <NativeSelect id="filter-jenis" v-model="filter.jenis">
          <option value="">Semua jenis</option>
          <option v-for="o in opsi(labelJenisInsiden)" :key="o.nilai" :value="o.nilai">
            {{ o.label }}
          </option>
        </NativeSelect>
      </div>
      <div class="grid min-w-0 content-start gap-2.5">
        <Label for="filter-keparahan">Tingkat keparahan</Label>
        <NativeSelect id="filter-keparahan" v-model="filter.tingkatKeparahan">
          <option value="">Semua tingkat</option>
          <option v-for="o in opsi(labelTingkatKeparahan)" :key="o.nilai" :value="o.nilai">
            {{ o.label }}
          </option>
        </NativeSelect>
      </div>
      <Button type="button" @click="reset" variant="outline">Reset</Button>
    </form>

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar
      v-else-if="galat"
      jenis="galat"
      judul="Daftar insiden gagal dimuat"
      :pesan="galat"
    >
      <Button type="button" @click="muat" variant="outline">Coba lagi</Button>
    </KeadaanLayar>
    <DataTabel
      v-else
      :kolom="kolom"
      :baris="diurut"
      :urut-kolom="2"
      urut-arah="desc"
      teks-kosong="Belum ada laporan insiden"
      id-uji="tabel-insiden"
    />
  </section>
</template>
