<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { ambilDetailSekolah, nonaktifkanSekolah } from '@/modules/mbg2/api/sekolah'
import { ApiError, pesanGalat } from '@/shared/api/http'
import KeadaanLayar from '@/shared/components/KeadaanLayar.vue'
import KepalaHalaman from '@/shared/components/KepalaHalaman.vue'
import ModalKonfirmasi from '@/shared/components/ModalKonfirmasi.vue'
import StatusBadge from '@/modules/mbg2/components/StatusBadge.vue'
import { useNotifikasiStore } from '@/shared/stores/notifikasi'
import { formatTanggal, formatWaktu, labelJenjang } from '@/modules/mbg2/utils/format'
import type { SekolahDetail } from '@/modules/mbg2/types/api'

const route = useRoute()
const router = useRouter()
const notifikasi = useNotifikasiStore()

const id = computed(() => String(route.params.id))
const data = ref<SekolahDetail | null>(null)
const memuat = ref(true)
const galat = ref('')
const tidakAda = ref(false)
const konfirmasi = ref(false)
const memproses = ref(false)

async function muat() {
  memuat.value = true
  galat.value = ''
  tidakAda.value = false
  try {
    data.value = await ambilDetailSekolah(id.value)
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

async function nonaktifkan() {
  memproses.value = true
  try {
    data.value = await nonaktifkanSekolah(id.value)
    konfirmasi.value = false
    notifikasi.sukses('Sekolah berhasil dinonaktifkan sebagai mitra.')
  } catch (e) {
    konfirmasi.value = false
    notifikasi.galat(pesanGalat(e))
  } finally {
    memproses.value = false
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
      judul="Sekolah tidak ditemukan"
      :pesan="`Sekolah dengan ID ${id} tidak ada di sistem.`"
    >
      <button type="button" class="tombol tombol--utama" @click="router.push('/sekolah')">Kembali</button>
    </KeadaanLayar>
    <KeadaanLayar v-else-if="galat" jenis="galat" judul="Detail sekolah gagal dimuat" :pesan="galat">
      <button type="button" class="tombol" @click="muat">Coba lagi</button>
    </KeadaanLayar>

    <template v-else-if="data">
      <KepalaHalaman :judul="data.namaSekolah" :sub="`${data.id} · NPSN ${data.npsn}`">
        <RouterLink to="/sekolah" class="tombol">Kembali</RouterLink>
        <RouterLink :to="`/sekolah/${data.id}/update`" class="tombol">Ubah Sekolah</RouterLink>
        <RouterLink
          v-if="data.statusMitra === 'AKTIF'"
          :to="{ path: '/rombel/create', query: { sekolahId: data.id } }"
          class="tombol tombol--utama"
        >
          Tambah Rombel
        </RouterLink>
        <button
          v-if="data.statusMitra === 'AKTIF'"
          type="button"
          class="tombol tombol--aksen"
          @click="konfirmasi = true"
        >
          Nonaktifkan Mitra
        </button>
      </KepalaHalaman>

      <dl class="pasangan">
        <div class="pasangan__item">
          <dt>Jenjang</dt>
          <dd>{{ labelJenjang[data.jenjang] }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Status Mitra</dt>
          <dd><StatusBadge jenis="mitra" :nilai="data.statusMitra" /></dd>
        </div>
        <div class="pasangan__item">
          <dt>Kepala Sekolah</dt>
          <dd>{{ data.namaKepalaSekolah }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Telepon</dt>
          <dd>{{ data.teleponSekolah }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Alamat</dt>
          <dd>{{ data.jalan }}, {{ data.desa }}, {{ data.kecamatan }}, {{ data.kota }}, {{ data.provinsi }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Tanggal Bergabung</dt>
          <dd>{{ formatTanggal(data.tanggalBergabung) }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Dibuat</dt>
          <dd>{{ formatWaktu(data.createdAt) }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Diperbarui</dt>
          <dd>{{ formatWaktu(data.updatedAt) }}</dd>
        </div>
      </dl>

      <h2 class="jarak-atas kartu__judul">Rombongan Belajar</h2>
      <KeadaanLayar
        v-if="data.rombel.length === 0"
        jenis="kosong"
        judul="Belum ada rombongan belajar"
        pesan="Tambahkan rombel agar sekolah ini bisa menerima pengajuan penerima manfaat."
      />
      <div v-else class="tabel-bungkus">
        <table class="tabel" data-uji="tabel-rombel-sekolah">
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">Nama Rombel</th>
              <th scope="col">Tahun Ajaran</th>
              <th scope="col">Terisi</th>
              <th scope="col">Status</th>
              <th scope="col"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in data.rombel" :key="r.id">
              <td class="kode">{{ r.id }}</td>
              <td>{{ r.namaRombel }}</td>
              <td>{{ r.tahunAjaran }}</td>
              <td class="angka">{{ r.jumlahPenerimaTerdaftar }} / {{ r.kuotaPenerima }}</td>
              <td><StatusBadge jenis="rombel" :nilai="r.status" /></td>
              <td>
                <RouterLink :to="`/rombel/${r.id}`" class="tombol tombol--kecil">Detail</RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <ModalKonfirmasi
        :tampil="konfirmasi"
        judul="Nonaktifkan mitra?"
        :pesan="`${data.namaSekolah} tidak lagi menjadi sekolah mitra. Rombel dan penerima yang sudah ada tetap tersimpan.`"
        label-ya="Ya, nonaktifkan"
        bahaya
        :memproses="memproses"
        @konfirmasi="nonaktifkan"
        @batal="konfirmasi = false"
      />
    </template>
  </section>
</template>
