<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { ambilDetailRombel } from '@/modules/mbg2/api/rombel'
import { ApiError, pesanGalat } from '@/shared/api/http'
import KeadaanLayar from '@/shared/components/KeadaanLayar.vue'
import KepalaHalaman from '@/shared/components/KepalaHalaman.vue'
import StatusBadge from '@/modules/mbg2/components/StatusBadge.vue'
import { formatTanggal, formatWaktu, labelKondisiKhusus } from '@/modules/mbg2/utils/format'
import type { RombelDetail } from '@/modules/mbg2/types/api'

const route = useRoute()
const router = useRouter()
const id = computed(() => String(route.params.id))
const data = ref<RombelDetail | null>(null)
const memuat = ref(true)
const galat = ref('')
const tidakAda = ref(false)

async function muat() {
  memuat.value = true
  galat.value = ''
  tidakAda.value = false
  try {
    data.value = await ambilDetailRombel(id.value)
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) {
      tidakAda.value = true
    } else {
      galat.value = pesanGalat(e)
    }
  } finally {
    memuat.value = false
  }
}

onMounted(muat)
</script>

<template>
  <section>
    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar
      v-else-if="tidakAda"
      jenis="kosong"
      judul="Rombel tidak ditemukan"
      :pesan="`Rombel dengan ID ${id} tidak ada di sistem.`"
    >
      <button type="button" class="tombol tombol--utama" @click="router.push('/rombel')">Kembali</button>
    </KeadaanLayar>
    <KeadaanLayar v-else-if="galat" jenis="galat" judul="Detail rombel gagal dimuat" :pesan="galat">
      <button type="button" class="tombol" @click="muat">Coba lagi</button>
    </KeadaanLayar>

    <template v-else-if="data">
      <KepalaHalaman :judul="data.namaRombel" :sub="`${data.id} · ${data.namaSekolah}`">
        <RouterLink to="/rombel" class="tombol">Kembali</RouterLink>
        <RouterLink :to="`/rombel/${data.id}/update`" class="tombol">Ubah Rombel</RouterLink>
        <RouterLink
          v-if="data.status === 'AKTIF' && data.sisaKuota > 0"
          :to="{ path: '/penerima/create', query: { rombelId: data.id } }"
          class="tombol tombol--utama"
        >
          Tambah Penerima
        </RouterLink>
      </KepalaHalaman>

      <dl class="pasangan">
        <div class="pasangan__item">
          <dt>Sekolah</dt>
          <dd>
            <RouterLink :to="`/sekolah/${data.sekolahId}`">{{ data.namaSekolah }}</RouterLink>
          </dd>
        </div>
        <div class="pasangan__item">
          <dt>Status</dt>
          <dd><StatusBadge jenis="rombel" :nilai="data.status" /></dd>
        </div>
        <div class="pasangan__item">
          <dt>Tingkat</dt>
          <dd>{{ data.tingkat }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Tahun Ajaran</dt>
          <dd>{{ data.tahunAjaran }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Kuota</dt>
          <dd>{{ data.jumlahPenerimaTerdaftar }} terisi dari {{ data.kuotaPenerima }} (sisa {{ data.sisaKuota }})</dd>
        </div>
        <div class="pasangan__item">
          <dt>Diperbarui</dt>
          <dd>{{ formatWaktu(data.updatedAt) }}</dd>
        </div>
      </dl>

      <h2 class="jarak-atas kartu__judul">Penerima Manfaat Berjalan</h2>
      <KeadaanLayar
        v-if="data.penerima.length === 0"
        jenis="kosong"
        judul="Belum ada penerima manfaat"
        pesan="Belum ada penerima yang sedang berjalan di rombel ini."
      />
      <div v-else class="tabel-bungkus">
        <table class="tabel" data-uji="tabel-penerima-rombel">
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">Nama</th>
              <th scope="col">NISN</th>
              <th scope="col">Kondisi Khusus</th>
              <th scope="col">Pengajuan</th>
              <th scope="col">Status</th>
              <th scope="col"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in data.penerima" :key="p.id">
              <td class="kode">{{ p.id }}</td>
              <td>{{ p.nama }}</td>
              <td class="kode">{{ p.nisn }}</td>
              <td>{{ labelKondisiKhusus[p.kondisiKhusus] }}</td>
              <td>{{ formatTanggal(p.tanggalPengajuan) }}</td>
              <td><StatusBadge jenis="penerima" :nilai="p.status" /></td>
              <td>
                <RouterLink :to="`/penerima/${p.id}`" class="tombol tombol--kecil">Detail</RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </section>
</template>
