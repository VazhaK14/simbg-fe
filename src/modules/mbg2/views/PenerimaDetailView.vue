<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { aktivasiPenerima, ambilDetailPenerima } from '@/modules/mbg2/api/penerima'
import { ApiError, pesanGalat } from '@/shared/api/http'
import KeadaanLayar from '@/shared/components/KeadaanLayar.vue'
import KepalaHalaman from '@/shared/components/KepalaHalaman.vue'
import ModalKonfirmasi from '@/shared/components/ModalKonfirmasi.vue'
import StatusBadge from '@/modules/mbg2/components/StatusBadge.vue'
import { useNotifikasiStore } from '@/shared/stores/notifikasi'
import { unduhKartu } from '@/modules/mbg2/utils/kartu'
import {
  formatTanggal,
  formatWaktu,
  labelJenisKelamin,
  labelKondisiKhusus,
  labelStatusPenerima,
} from '@/modules/mbg2/utils/format'
import type { PenerimaDetail } from '@/modules/mbg2/types/api'

const route = useRoute()
const router = useRouter()
const notifikasi = useNotifikasiStore()

const id = computed(() => String(route.params.id))
const data = ref<PenerimaDetail | null>(null)
const memuat = ref(true)
const galat = ref('')
const tidakAda = ref(false)
const konfirmasiAktivasi = ref(false)
const memproses = ref(false)

async function muat() {
  memuat.value = true
  galat.value = ''
  tidakAda.value = false
  try {
    data.value = await ambilDetailPenerima(id.value)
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

async function aktifkan() {
  memproses.value = true
  try {
    data.value = await aktivasiPenerima(id.value)
    konfirmasiAktivasi.value = false
    notifikasi.sukses('Penerima berhasil diaktivasi.')
  } catch (e) {
    konfirmasiAktivasi.value = false
    notifikasi.galat(pesanGalat(e))
  } finally {
    memproses.value = false
  }
}

function cetak() {
  if (data.value) {
    unduhKartu(data.value)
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
      judul="Penerima tidak ditemukan"
      :pesan="`Penerima dengan ID ${id} tidak ada di sistem.`"
    >
      <button type="button" class="tombol tombol--utama" @click="router.push('/penerima')">Kembali</button>
    </KeadaanLayar>
    <KeadaanLayar v-else-if="galat" jenis="galat" judul="Detail penerima gagal dimuat" :pesan="galat">
      <button type="button" class="tombol" @click="muat">Coba lagi</button>
    </KeadaanLayar>

    <template v-else-if="data">
      <KepalaHalaman :judul="data.nama" :sub="`${data.id} · NISN ${data.nisn}`">
        <RouterLink to="/penerima" class="tombol">Kembali</RouterLink>
        <RouterLink
          v-if="data.status === 'DIAJUKAN' || data.status === 'TERVERIFIKASI' || data.status === 'AKTIF'"
          :to="`/penerima/${data.id}/update`"
          class="tombol"
        >
          Ubah
        </RouterLink>
        <RouterLink v-if="data.status === 'DIAJUKAN'" :to="`/penerima/${data.id}/verifikasi`" class="tombol tombol--utama">
          Verifikasi
        </RouterLink>
        <button
          v-if="data.status === 'TERVERIFIKASI'"
          type="button"
          class="tombol tombol--utama"
          @click="konfirmasiAktivasi = true"
        >
          Aktivasi
        </button>
        <RouterLink v-if="data.status === 'TERVERIFIKASI'" :to="`/penerima/${data.id}/tinjau-ulang`" class="tombol">
          Tinjau Ulang
        </RouterLink>
        <RouterLink
          v-if="data.status === 'DIAJUKAN' || data.status === 'TERVERIFIKASI'"
          :to="`/penerima/${data.id}/tolak`"
          class="tombol tombol--aksen"
        >
          Tolak
        </RouterLink>
        <RouterLink v-if="data.status === 'AKTIF'" :to="`/penerima/${data.id}/nonaktifkan`" class="tombol tombol--aksen">
          Nonaktifkan
        </RouterLink>
        <button v-if="data.status === 'AKTIF'" type="button" class="tombol tombol--utama" @click="cetak">
          Cetak Kartu
        </button>
      </KepalaHalaman>

      <dl class="pasangan">
        <div class="pasangan__item">
          <dt>Status</dt>
          <dd><StatusBadge jenis="penerima" :nilai="data.status" /></dd>
        </div>
        <div class="pasangan__item">
          <dt>Jenis Kelamin</dt>
          <dd>{{ labelJenisKelamin[data.jenisKelamin] }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Tanggal Lahir</dt>
          <dd>{{ formatTanggal(data.tanggalLahir) }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Kondisi Khusus</dt>
          <dd>{{ labelKondisiKhusus[data.kondisiKhusus] }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Keterangan</dt>
          <dd>{{ data.keterangan || '-' }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Rombel</dt>
          <dd>
            <RouterLink :to="`/rombel/${data.rombelId}`">{{ data.namaRombel }}</RouterLink>
          </dd>
        </div>
        <div class="pasangan__item">
          <dt>Sekolah</dt>
          <dd>
            <RouterLink :to="`/sekolah/${data.sekolahId}`">{{ data.namaSekolah }}</RouterLink>
          </dd>
        </div>
        <div class="pasangan__item">
          <dt>Tanggal Pengajuan</dt>
          <dd>{{ formatWaktu(data.tanggalPengajuan) }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Tanggal Verifikasi</dt>
          <dd>{{ formatWaktu(data.tanggalVerifikasi) }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Tanggal Aktivasi</dt>
          <dd>{{ formatWaktu(data.tanggalAktivasi) }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Petugas Verifikasi</dt>
          <dd>
            <template v-if="data.petugasVerifikasi">
              {{ data.petugasVerifikasi.nama }} ({{ data.petugasVerifikasi.nip }})
            </template>
            <template v-else>-</template>
          </dd>
        </div>
        <div class="pasangan__item">
          <dt>Diperbarui</dt>
          <dd>{{ formatWaktu(data.updatedAt) }}</dd>
        </div>
      </dl>

      <h2 class="jarak-atas kartu__judul">Riwayat Status</h2>
      <KeadaanLayar v-if="data.riwayat.length === 0" jenis="kosong" judul="Belum ada riwayat" />
      <ol v-else class="garis-waktu" data-uji="riwayat">
        <li v-for="r in data.riwayat" :key="r.id" class="garis-waktu__item">
          <span class="garis-waktu__status">
            {{ r.statusSebelumnya ? `${labelStatusPenerima[r.statusSebelumnya]} → ` : '' }}{{ labelStatusPenerima[r.statusBaru] }}
          </span>
          <span class="garis-waktu__waktu">{{ formatWaktu(r.tanggalPerubahan) }}</span>
          <p>{{ r.keterangan }}</p>
        </li>
      </ol>

      <ModalKonfirmasi
        :tampil="konfirmasiAktivasi"
        judul="Aktivasi penerima?"
        :pesan="`${data.nama} akan menjadi penerima aktif dan menggunakan satu kuota rombel.`"
        label-ya="Ya, aktivasi"
        :memproses="memproses"
        @konfirmasi="aktifkan"
        @batal="konfirmasiAktivasi = false"
      />
    </template>
  </section>
</template>
