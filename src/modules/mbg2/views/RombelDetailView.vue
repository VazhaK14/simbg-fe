<script setup lang="ts">
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table'

import { Button } from '@/components/ui/button'
import { useAkses, ROLE_KELOLA_ROMBEL, ROLE_KELOLA_PENERIMA } from '@/modules/mbg2/utils/akses'

import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { ambilDetailRombel } from '@/modules/mbg2/api/rombel'
import { ApiError, getErrorMessage } from '@/lib/errorHandler'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import StatusBadge from '@/modules/mbg2/components/StatusBadge.vue'
import { formatDate, formatDateTime } from '@/lib/format'
import { labelKondisiKhusus } from '@/modules/mbg2/utils/format'
import type { RombelDetail } from '@/modules/mbg2/types/api'

const { bisa } = useAkses()
const props = defineProps<{ id: string }>()
const router = useRouter()
const id = computed(() => props.id)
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
      galat.value = getErrorMessage(e)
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
      <Button type="button" @click="router.push('/mbg2/rombel')" variant="default">Kembali</Button>
    </KeadaanLayar>
    <KeadaanLayar v-else-if="galat" jenis="galat" judul="Detail rombel gagal dimuat" :pesan="galat">
      <Button type="button" @click="muat" variant="outline">Coba lagi</Button>
    </KeadaanLayar>

    <template v-else-if="data">
      <KepalaHalaman :judul="data.namaRombel" :sub="`${data.id} · ${data.namaSekolah}`">
        <Button as-child variant="outline"><RouterLink to="/mbg2/rombel">Kembali</RouterLink></Button>
        <Button
          as-child
          variant="outline"
          v-if="bisa(ROLE_KELOLA_ROMBEL) && data.status === 'AKTIF'"
          ><RouterLink :to="`/mbg2/rombel/${data.id}/update`">Ubah Rombel</RouterLink></Button
        >
        <Button
          as-child
          v-if="bisa(ROLE_KELOLA_PENERIMA) && data.status === 'AKTIF' && data.sisaKuota > 0"
          ><RouterLink :to="{ path: '/mbg2/penerima/create', query: { rombelId: data.id } }">
            Tambah Penerima
          </RouterLink></Button
        >
      </KepalaHalaman>

      <dl class="pasangan">
        <div class="pasangan__item">
          <dt>Sekolah</dt>
          <dd>
            <RouterLink :to="`/mbg2/sekolah/${data.sekolahId}`">{{ data.namaSekolah }}</RouterLink>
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
          <dd>
            {{ data.jumlahPenerimaTerdaftar }} terisi dari {{ data.kuotaPenerima }} (sisa
            {{ data.sisaKuota }})
          </dd>
        </div>
        <div class="pasangan__item">
          <dt>Diperbarui</dt>
          <dd>{{ formatDateTime(data.updatedAt) }}</dd>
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
        <Table class="tabel" data-uji="tabel-penerima-rombel">
          <TableHeader>
            <TableRow>
              <TableHead scope="col">ID</TableHead>
              <TableHead scope="col">Nama</TableHead>
              <TableHead scope="col">NISN</TableHead>
              <TableHead scope="col">Kondisi Khusus</TableHead>
              <TableHead scope="col">Pengajuan</TableHead>
              <TableHead scope="col">Status</TableHead>
              <TableHead scope="col"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="p in data.penerima" :key="p.id">
              <TableCell class="kode">{{ p.id }}</TableCell>
              <TableCell>{{ p.nama }}</TableCell>
              <TableCell class="kode">{{ p.nisn }}</TableCell>
              <TableCell>{{ labelKondisiKhusus[p.kondisiKhusus] }}</TableCell>
              <TableCell>{{ formatDate(p.tanggalPengajuan) }}</TableCell>
              <TableCell><StatusBadge jenis="penerima" :nilai="p.status" /></TableCell>
              <TableCell>
                <Button as-child variant="outline"
                  ><RouterLink :to="`/mbg2/penerima/${p.id}`">Detail</RouterLink></Button
                >
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </template>
  </section>
</template>
