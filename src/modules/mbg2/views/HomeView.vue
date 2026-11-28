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
    <div class="grid grid-cols-12 gap-6">
      <div class="col-span-12 min-[901px]:col-span-8">
        <p class="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
          Modul MBG2
        </p>
        <h1 class="mt-2! text-[clamp(2rem,5vw,3.5rem)]!">Sekolah dan Penerima Manfaat</h1>
      </div>
      <div class="col-span-12 min-[901px]:col-span-4">
        <p class="text-muted-foreground">
          Sistem Informasi Program Makan Bergizi Gratis. Kelola sekolah mitra, rombongan belajar,
          dan penerima manfaat dalam satu tempat.
        </p>
      </div>
    </div>

    <h2 class="mt-8! mb-4!">Ringkasan Program</h2>

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="galat" jenis="galat" judul="Ringkasan gagal dimuat" :pesan="galat">
      <Button type="button" @click="muat" variant="outline">Coba lagi</Button>
    </KeadaanLayar>
    <div
      v-else-if="data"
      class="grid grid-cols-1 gap-4 min-[561px]:grid-cols-2 min-[1001px]:grid-cols-5"
    >
      <Card class="grid content-between gap-2 rounded-xl p-5 no-underline">
        <span class="text-xs font-semibold tracking-wider uppercase text-muted-foreground"
          >Sekolah Mitra Aktif</span
        >
        <span
          class="text-[clamp(1.75rem,3vw,2.75rem)] [overflow-wrap:anywhere] leading-none font-extrabold tracking-tight"
          data-uji="sekolah-aktif"
          >{{ data.jumlahSekolahAktif }}</span
        >
        <span class="text-muted-foreground">Sekolah berstatus aktif</span>
      </Card>
      <Card class="grid content-between gap-2 rounded-xl p-5 no-underline">
        <span class="text-xs font-semibold tracking-wider uppercase text-muted-foreground"
          >Rombel Aktif</span
        >
        <span
          class="text-[clamp(1.75rem,3vw,2.75rem)] [overflow-wrap:anywhere] leading-none font-extrabold tracking-tight"
          data-uji="rombel-aktif"
          >{{ data.jumlahRombelAktif }}</span
        >
        <span class="text-muted-foreground">Rombel berstatus aktif</span>
      </Card>
      <Card class="grid content-between gap-2 rounded-xl p-5 no-underline">
        <span class="text-xs font-semibold tracking-wider uppercase text-muted-foreground"
          >Penerima Aktif</span
        >
        <span
          class="text-[clamp(1.75rem,3vw,2.75rem)] [overflow-wrap:anywhere] leading-none font-extrabold tracking-tight"
          data-uji="penerima-aktif"
          >{{ data.jumlahPenerimaAktif }}</span
        >
        <span class="text-muted-foreground">Penerima berstatus aktif</span>
      </Card>
      <Card class="grid content-between gap-2 rounded-xl p-5 no-underline">
        <span class="text-xs font-semibold tracking-wider uppercase text-muted-foreground"
          >Kuota Terpakai</span
        >
        <span
          class="text-[clamp(1.75rem,3vw,2.75rem)] [overflow-wrap:anywhere] leading-none font-extrabold tracking-tight"
          data-uji="kuota-terpakai"
          >{{ persen(data.persentaseKuotaTerpakai) }}</span
        >
        <Progress
          :model-value="Math.max(0, Math.min(data.persentaseKuotaTerpakai, 100))"
          aria-label="Kuota terpakai"
        />
      </Card>
      <component
        :is="bisa(ROLE_ANTRIAN_PENERIMA) ? RouterLink : 'div'"
        :to="bisa(ROLE_ANTRIAN_PENERIMA) ? '/mbg2/penerima/antrian-verifikasi' : undefined"
        class="grid content-between gap-2 rounded-xl p-5 no-underline border bg-primary text-primary-foreground shadow-sm hover:bg-primary/90"
      >
        <span class="text-xs font-semibold tracking-wider uppercase text-primary-foreground"
          >Menunggu Verifikasi</span
        >
        <span
          class="text-[clamp(1.75rem,3vw,2.75rem)] [overflow-wrap:anywhere] leading-none font-extrabold tracking-tight"
          data-uji="menunggu-verifikasi"
          >{{ data.jumlahMenungguVerifikasi }}</span
        >
        <span v-if="bisa(ROLE_ANTRIAN_PENERIMA)">Buka antrian verifikasi</span>
      </component>
    </div>

    <div class="flex flex-wrap gap-3 mt-8">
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
