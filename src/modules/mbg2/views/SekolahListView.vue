<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { ambilDaftarSekolah, type FilterSekolah } from '@/modules/mbg2/api/sekolah'
import { pesanGalat } from '@/shared/api/http'
import KeadaanLayar from '@/shared/components/KeadaanLayar.vue'
import KepalaHalaman from '@/shared/components/KepalaHalaman.vue'
import StatusBadge from '@/modules/mbg2/components/StatusBadge.vue'
import { labelJenjang, labelStatusMitra, opsi } from '@/modules/mbg2/utils/format'
import type { SekolahRingkasan } from '@/modules/mbg2/types/api'

const filter = reactive<FilterSekolah>({ statusMitra: '', jenjang: '', q: '' })
const daftar = ref<SekolahRingkasan[]>([])
const memuat = ref(true)
const galat = ref('')
let tunda: ReturnType<typeof setTimeout> | undefined

async function muat() {
  memuat.value = true
  galat.value = ''
  try {
    daftar.value = await ambilDaftarSekolah(filter)
  } catch (e) {
    galat.value = pesanGalat(e)
  } finally {
    memuat.value = false
  }
}

function reset() {
  filter.statusMitra = ''
  filter.jenjang = ''
  filter.q = ''
}

onMounted(muat)

watch(
  () => [filter.statusMitra, filter.jenjang],
  () => muat(),
)

watch(
  () => filter.q,
  () => {
    clearTimeout(tunda)
    tunda = setTimeout(muat, 350)
  },
)
</script>

<template>
  <section>
    <KepalaHalaman judul="Sekolah Mitra" sub="Daftar sekolah yang menjadi mitra program MBG.">
      <RouterLink to="/sekolah/create" class="tombol tombol--utama">Tambah Sekolah</RouterLink>
    </KepalaHalaman>

    <div class="alat">
      <div class="bidang">
        <label for="filter-q">Cari nama atau NPSN</label>
        <input id="filter-q" v-model="filter.q" type="search" placeholder="Ketik untuk mencari" />
      </div>
      <div class="bidang">
        <label for="filter-status">Status mitra</label>
        <select id="filter-status" v-model="filter.statusMitra">
          <option value="">Semua status</option>
          <option v-for="o in opsi(labelStatusMitra)" :key="o.nilai" :value="o.nilai">{{ o.label }}</option>
        </select>
      </div>
      <div class="bidang">
        <label for="filter-jenjang">Jenjang</label>
        <select id="filter-jenjang" v-model="filter.jenjang">
          <option value="">Semua jenjang</option>
          <option v-for="o in opsi(labelJenjang)" :key="o.nilai" :value="o.nilai">{{ o.label }}</option>
        </select>
      </div>
      <button type="button" class="tombol" @click="reset">Reset</button>
    </div>

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="galat" jenis="galat" judul="Daftar sekolah gagal dimuat" :pesan="galat">
      <button type="button" class="tombol" @click="muat">Coba lagi</button>
    </KeadaanLayar>
    <KeadaanLayar
      v-else-if="daftar.length === 0"
      jenis="kosong"
      judul="Data tidak ditemukan"
      pesan="Tidak ada sekolah yang cocok dengan filter saat ini."
    />
    <div v-else class="tabel-bungkus">
      <table class="tabel" data-uji="tabel-sekolah">
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">NPSN</th>
            <th scope="col">Nama Sekolah</th>
            <th scope="col">Jenjang</th>
            <th scope="col">Status Mitra</th>
            <th scope="col"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="s in daftar" :key="s.id">
            <td class="kode">{{ s.id }}</td>
            <td class="kode">{{ s.npsn }}</td>
            <td>{{ s.namaSekolah }}</td>
            <td>{{ labelJenjang[s.jenjang] }}</td>
            <td><StatusBadge jenis="mitra" :nilai="s.statusMitra" /></td>
            <td>
              <RouterLink :to="`/sekolah/${s.id}`" class="tombol tombol--kecil">Detail</RouterLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
