<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { ambilDaftarRombel } from '@/modules/mbg2/api/rombel'
import { pesanGalat } from '@/shared/api/http'
import DataTabel, { type KolomTabel } from '@/shared/components/DataTabel.vue'
import KeadaanLayar from '@/shared/components/KeadaanLayar.vue'
import KepalaHalaman from '@/shared/components/KepalaHalaman.vue'
import { escapeHtml, labelStatusRombel, opsi } from '@/modules/mbg2/utils/format'
import type { RombelRingkasan, StatusRombel } from '@/modules/mbg2/types/api'

const semua = ref<RombelRingkasan[]>([])
const memuat = ref(true)
const galat = ref('')

const filter = reactive<{ status: StatusRombel | ''; kuotaMin: string; kuotaMaks: string }>({
  status: '',
  kuotaMin: '',
  kuotaMaks: '',
})

const kolom: KolomTabel<RombelRingkasan>[] = [
  { judul: 'ID', data: (r) => r.id, tampil: (r) => `<span class="kode">${escapeHtml(r.id)}</span>` },
  { judul: 'Rombel', data: (r) => r.namaRombel, tampil: (r) => escapeHtml(r.namaRombel) },
  { judul: 'Sekolah', data: (r) => r.namaSekolah, tampil: (r) => escapeHtml(r.namaSekolah) },
  { judul: 'Tahun Ajaran', data: (r) => r.tahunAjaran },
  { judul: 'Kuota', data: (r) => r.kuotaPenerima, kelas: 'angka' },
  {
    judul: 'Terisi',
    data: (r) => r.jumlahPenerimaTerdaftar,
    tampil: (r) => `${r.jumlahPenerimaTerdaftar} / ${r.kuotaPenerima}`,
    kelas: 'angka',
  },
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
    tampil: (r) => `<a class="tombol tombol--kecil" href="/rombel/${r.id}" data-rute="/rombel/${r.id}">Detail</a>`,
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
    galat.value = pesanGalat(e)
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
    <KepalaHalaman judul="Rombongan Belajar" sub="Kelas atau kelompok belajar penerima manfaat di sekolah mitra.">
      <RouterLink to="/rombel/create" class="tombol tombol--utama">Tambah Rombel</RouterLink>
    </KepalaHalaman>

    <div class="alat">
      <div class="bidang">
        <label for="filter-status">Status</label>
        <select id="filter-status" v-model="filter.status">
          <option value="">Semua status</option>
          <option v-for="o in opsi(labelStatusRombel)" :key="o.nilai" :value="o.nilai">{{ o.label }}</option>
        </select>
      </div>
      <div class="bidang">
        <label for="kuota-min">Kuota minimum</label>
        <input id="kuota-min" v-model="filter.kuotaMin" type="number" min="0" placeholder="0" />
      </div>
      <div class="bidang">
        <label for="kuota-maks">Kuota maksimum</label>
        <input id="kuota-maks" v-model="filter.kuotaMaks" type="number" min="0" placeholder="Tanpa batas" />
      </div>
      <button type="button" class="tombol" @click="reset">Reset</button>
    </div>

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="galat" jenis="galat" judul="Daftar rombel gagal dimuat" :pesan="galat">
      <button type="button" class="tombol" @click="muat">Coba lagi</button>
    </KeadaanLayar>
    <DataTabel
      v-else
      :kolom="kolom"
      :baris="diurut"
      :urut-kolom="0"
      urut-arah="asc"
      :penyaring="penyaring"
      teks-kosong="Data tidak ditemukan"
      id-uji="tabel-rombel"
    />
  </section>
</template>
