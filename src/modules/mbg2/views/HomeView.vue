<script setup lang="ts">
import { Progress } from '@/components/ui/progress'
import { Card } from '@/components/ui/card'

import { Button } from '@/components/ui/button'
import {
  useAkses,
  ROLE_ANTRIAN_PENERIMA,
  ROLE_LIHAT_PENERIMA,
  ROLE_LIHAT_ROMBEL,
  ROLE_LIHAT_SEKOLAH,
} from '@/modules/mbg2/utils/akses'

import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { ambilRingkasanHome } from '@/modules/mbg2/api/home'
import { getErrorMessage } from '@/lib/errorHandler'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import type { Home } from '@/modules/mbg2/types/api'

const { bisa } = useAkses()
const data = ref<Home | null>(null)
const galat = ref('')
const memuat = ref(true)

async function muat() {
  memuat.value = true
  galat.value = ''
  try {
    data.value = await ambilRingkasanHome()
  } catch (e) {
    galat.value = getErrorMessage(e)
  } finally {
    memuat.value = false
  }
}

onMounted(muat)

function persen(nilai: number): string {
  return `${nilai.toLocaleString('id-ID', { maximumFractionDigits: 2 })}%`
}
</script>

<template>
  <section>
    <div class="tata-grid">
      <div class="kolom-8">
        <p class="label">Modul MBG2</p>
        <h1 class="jarak-judul">Sekolah dan Penerima Manfaat</h1>
      </div>
      <div class="kolom-4">
        <p class="teks-redup">
          Sistem Informasi Program Makan Bergizi Gratis. Kelola sekolah mitra, rombongan belajar,
          dan penerima manfaat dalam satu tempat.
        </p>
      </div>
    </div>

    <h2 class="jarak-atas kartu__judul">Ringkasan Program</h2>

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="galat" jenis="galat" judul="Ringkasan gagal dimuat" :pesan="galat">
      <Button type="button" @click="muat" variant="outline">Coba lagi</Button>
    </KeadaanLayar>
    <div v-else-if="data" class="ringkasan">
      <Card class="kartu-angka">
        <span class="kartu-angka__label">Sekolah Mitra Aktif</span>
        <span class="kartu-angka__nilai" data-uji="sekolah-aktif">{{
          data.jumlahSekolahAktif
        }}</span>
        <span class="teks-redup">Sekolah berstatus aktif</span>
      </Card>
      <Card class="kartu-angka">
        <span class="kartu-angka__label">Rombel Aktif</span>
        <span class="kartu-angka__nilai" data-uji="rombel-aktif">{{ data.jumlahRombelAktif }}</span>
        <span class="teks-redup">Rombel berstatus aktif</span>
      </Card>
      <Card class="kartu-angka">
        <span class="kartu-angka__label">Penerima Aktif</span>
        <span class="kartu-angka__nilai" data-uji="penerima-aktif">{{
          data.jumlahPenerimaAktif
        }}</span>
        <span class="teks-redup">Penerima berstatus aktif</span>
      </Card>
      <Card class="kartu-angka">
        <span class="kartu-angka__label">Kuota Terpakai</span>
        <span class="kartu-angka__nilai" data-uji="kuota-terpakai">{{
          persen(data.persentaseKuotaTerpakai)
        }}</span>
        <Progress
          :model-value="Math.max(0, Math.min(data.persentaseKuotaTerpakai, 100))"
          aria-label="Kuota terpakai"
        />
      </Card>
      <component
        :is="bisa(ROLE_ANTRIAN_PENERIMA) ? RouterLink : 'div'"
        :to="bisa(ROLE_ANTRIAN_PENERIMA) ? '/mbg2/penerima/antrian-verifikasi' : undefined"
        class="kartu-angka kartu-angka--sorot"
      >
        <span class="kartu-angka__label">Menunggu Verifikasi</span>
        <span class="kartu-angka__nilai" data-uji="menunggu-verifikasi">{{
          data.jumlahMenungguVerifikasi
        }}</span>
        <span v-if="bisa(ROLE_ANTRIAN_PENERIMA)">Buka antrian verifikasi</span>
      </component>
    </div>

    <div class="baris jarak-atas">
      <Button v-if="bisa(ROLE_LIHAT_SEKOLAH)" as-child variant="default"
        ><RouterLink to="/mbg2/sekolah">Lihat Sekolah</RouterLink></Button
      >
      <Button v-if="bisa(ROLE_LIHAT_ROMBEL)" as-child variant="outline"
        ><RouterLink to="/mbg2/rombel">Lihat Rombel</RouterLink></Button
      >
      <Button v-if="bisa(ROLE_LIHAT_PENERIMA)" as-child variant="outline"
        ><RouterLink to="/mbg2/penerima">Lihat Penerima</RouterLink></Button
      >
    </div>
  </section>
</template>

<style scoped>
.jarak-judul {
  margin-top: 8px;
  font-size: clamp(2rem, 5vw, 3.5rem);
}
</style>
