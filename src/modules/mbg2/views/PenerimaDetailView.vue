<script setup lang="ts">
import { Button } from '@/components/ui/button'
import {
  useAkses,
  ROLE_AKTIVASI_PENERIMA,
  ROLE_KELOLA_PENERIMA,
  ROLE_VERIFIKASI_PENERIMA,
} from '@/modules/mbg2/utils/akses'

import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { aktivasiPenerima, ambilDetailPenerima } from '@/modules/mbg2/api/penerima'
import { ApiError, getErrorMessage } from '@/lib/errorHandler'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import ModalKonfirmasi from '@/components/elements/ModalKonfirmasi.vue'
import StatusBadge from '@/modules/mbg2/components/StatusBadge.vue'
import { toast } from 'vue-sonner'
import { unduhKartu } from '@/modules/mbg2/utils/kartu'
import { formatDate, formatDateTime } from '@/lib/format'
import {
  labelJenisKelamin,
  labelKondisiKhusus,
  labelStatusPenerima,
} from '@/modules/mbg2/utils/format'
import type { PenerimaDetail } from '@/modules/mbg2/types/api'

const { bisa } = useAkses()
const props = defineProps<{ id: string }>()
const router = useRouter()

const id = computed(() => props.id)
const data = ref<PenerimaDetail | null>(null)
const riwayatUrut = computed(() =>
  [...(data.value?.riwayat ?? [])].sort((a, b) =>
    a.tanggalPerubahan.localeCompare(b.tanggalPerubahan),
  ),
)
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
      galat.value = getErrorMessage(e)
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
    toast.success('Penerima berhasil diaktivasi.')
  } catch (e) {
    konfirmasiAktivasi.value = false
    toast.error(getErrorMessage(e), { duration: 7000 })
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
      <Button type="button" @click="router.push('/mbg2/penerima')" variant="default"
        >Kembali</Button
      >
    </KeadaanLayar>
    <KeadaanLayar
      v-else-if="galat"
      jenis="galat"
      judul="Detail penerima gagal dimuat"
      :pesan="galat"
    >
      <Button type="button" @click="muat" variant="outline">Coba lagi</Button>
    </KeadaanLayar>

    <template v-else-if="data">
      <KepalaHalaman :judul="data.nama" :sub="`${data.id} · NISN ${data.nisn}`">
        <Button as-child variant="outline"
          ><RouterLink to="/mbg2/penerima">Kembali</RouterLink></Button
        >
        <Button
          as-child
          variant="outline"
          v-if="
            bisa(ROLE_KELOLA_PENERIMA) &&
            (data.status === 'DIAJUKAN' ||
              data.status === 'TERVERIFIKASI' ||
              data.status === 'AKTIF')
          "
          ><RouterLink :to="`/mbg2/penerima/${data.id}/update`"> Ubah Data </RouterLink></Button
        >
        <Button
          as-child
          variant="default"
          v-if="bisa(ROLE_VERIFIKASI_PENERIMA) && data.status === 'DIAJUKAN'"
          ><RouterLink :to="`/mbg2/penerima/${data.id}/verifikasi`">
            Verifikasi
          </RouterLink></Button
        >
        <Button
          v-if="bisa(ROLE_AKTIVASI_PENERIMA) && data.status === 'TERVERIFIKASI'"
          type="button"
          @click="konfirmasiAktivasi = true"
          variant="default"
        >
          Aktivasi
        </Button>
        <Button
          as-child
          variant="outline"
          v-if="bisa(ROLE_KELOLA_PENERIMA) && data.status === 'TERVERIFIKASI'"
          ><RouterLink :to="`/mbg2/penerima/${data.id}/tinjau-ulang`">
            Tinjau Ulang
          </RouterLink></Button
        >
        <Button
          as-child
          variant="outline"
          v-if="
            bisa(ROLE_KELOLA_PENERIMA) &&
            (data.status === 'DIAJUKAN' || data.status === 'TERVERIFIKASI')
          "
          ><RouterLink :to="`/mbg2/penerima/${data.id}/tolak`"> Tolak </RouterLink></Button
        >
        <Button
          as-child
          variant="outline"
          v-if="bisa(ROLE_KELOLA_PENERIMA) && data.status === 'AKTIF'"
          ><RouterLink :to="`/mbg2/penerima/${data.id}/nonaktifkan`">
            Nonaktifkan
          </RouterLink></Button
        >
        <Button v-if="data.status === 'AKTIF'" type="button" @click="cetak" variant="default">
          Unduh Kartu
        </Button>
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
          <dd>{{ formatDate(data.tanggalLahir) }}</dd>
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
            <RouterLink :to="`/mbg2/rombel/${data.rombelId}`">{{ data.namaRombel }}</RouterLink>
          </dd>
        </div>
        <div class="pasangan__item">
          <dt>Sekolah</dt>
          <dd>
            <RouterLink :to="`/mbg2/sekolah/${data.sekolahId}`">{{ data.namaSekolah }}</RouterLink>
          </dd>
        </div>
        <div class="pasangan__item">
          <dt>Tanggal Pengajuan</dt>
          <dd>{{ formatDateTime(data.tanggalPengajuan) }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Tanggal Verifikasi</dt>
          <dd>{{ formatDateTime(data.tanggalVerifikasi) }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Tanggal Aktivasi</dt>
          <dd>{{ formatDateTime(data.tanggalAktivasi) }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Petugas Verifikasi</dt>
          <dd>
            <template v-if="data.petugasVerifikasi">
              {{ data.petugasVerifikasi.nama }}
            </template>
            <template v-else>-</template>
          </dd>
        </div>
        <div class="pasangan__item">
          <dt>Diperbarui</dt>
          <dd>{{ formatDateTime(data.updatedAt) }}</dd>
        </div>
      </dl>

      <h2 class="mt-8! mb-4!">Riwayat Status</h2>
      <KeadaanLayar v-if="data.riwayat.length === 0" jenis="kosong" judul="Belum ada riwayat" />
      <ol v-else class="garis-waktu" data-uji="riwayat">
        <li v-for="r in riwayatUrut" :key="r.id" class="garis-waktu__item">
          <span class="garis-waktu__status">
            {{ r.statusSebelumnya ? `${labelStatusPenerima[r.statusSebelumnya]} → ` : ''
            }}{{ labelStatusPenerima[r.statusBaru] }}
          </span>
          <span class="garis-waktu__waktu">{{ formatDateTime(r.tanggalPerubahan) }}</span>
          <p>{{ r.keterangan }}</p>
          <p v-if="r.namaPelaku" class="garis-waktu__pelaku">Oleh {{ r.namaPelaku }}</p>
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
