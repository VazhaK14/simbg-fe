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
import { useAkses, ROLE_KELOLA_SEKOLAH } from '@/modules/mbg2/utils/akses'

import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { ambilDetailSekolah, nonaktifkanSekolah } from '@/modules/mbg2/api/sekolah'
import { ApiError, getErrorMessage } from '@/lib/errorHandler'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import ModalKonfirmasi from '@/components/elements/ModalKonfirmasi.vue'
import StatusBadge from '@/modules/mbg2/components/StatusBadge.vue'
import { toast } from 'vue-sonner'
import { formatDate, formatDateTime } from '@/lib/format'
import { labelJenjang } from '@/modules/mbg2/utils/format'
import type { SekolahDetail } from '@/modules/mbg2/types/api'

const { bisa } = useAkses()
const props = defineProps<{ id: string }>()
const router = useRouter()

const id = computed(() => props.id)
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
      galat.value = getErrorMessage(e)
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
    toast.success('Sekolah berhasil dinonaktifkan sebagai mitra.')
  } catch (e) {
    konfirmasi.value = false
    toast.error(getErrorMessage(e), { duration: 7000 })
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
      <Button type="button" @click="router.push('/mbg2/sekolah')" variant="default">Kembali</Button>
    </KeadaanLayar>
    <KeadaanLayar
      v-else-if="galat"
      jenis="galat"
      judul="Detail sekolah gagal dimuat"
      :pesan="galat"
    >
      <Button type="button" @click="muat" variant="outline">Coba lagi</Button>
    </KeadaanLayar>

    <template v-else-if="data">
      <KepalaHalaman :judul="data.namaSekolah" :sub="`${data.id} · NPSN ${data.npsn}`">
        <Button as-child variant="outline"><RouterLink to="/mbg2/sekolah">Kembali</RouterLink></Button>
        <Button
          as-child
          variant="outline"
          v-if="bisa(ROLE_KELOLA_SEKOLAH) && data.statusMitra === 'AKTIF'"
          ><RouterLink :to="`/mbg2/sekolah/${data.id}/update`">Ubah Sekolah</RouterLink></Button
        >
        <Button
          as-child
          variant="default"
          v-if="bisa(ROLE_KELOLA_SEKOLAH) && data.statusMitra === 'AKTIF'"
          ><RouterLink :to="{ path: '/mbg2/rombel/create', query: { sekolahId: data.id } }">
            Tambah Rombel
          </RouterLink></Button
        >
        <Button
          v-if="bisa(ROLE_KELOLA_SEKOLAH) && data.statusMitra === 'AKTIF'"
          type="button"
          @click="konfirmasi = true"
          variant="destructive"
        >
          Nonaktifkan Mitra
        </Button>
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
          <dd>
            {{ data.jalan }}, {{ data.desa }}, {{ data.kecamatan }}, {{ data.kota }},
            {{ data.provinsi }}
          </dd>
        </div>
        <div class="pasangan__item">
          <dt>Operator Sekolah</dt>
          <dd data-uji="operator-sekolah">{{ data.namaOperator || '-' }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Tanggal Bergabung</dt>
          <dd>{{ formatDate(data.tanggalBergabung) }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Dibuat</dt>
          <dd>{{ formatDateTime(data.createdAt) }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Diperbarui</dt>
          <dd>{{ formatDateTime(data.updatedAt) }}</dd>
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
        <Table class="tabel" data-uji="tabel-rombel-sekolah">
          <TableHeader>
            <TableRow>
              <TableHead scope="col">ID</TableHead>
              <TableHead scope="col">Nama Rombel</TableHead>
              <TableHead scope="col">Tahun Ajaran</TableHead>
              <TableHead scope="col">Terisi</TableHead>
              <TableHead scope="col">Status</TableHead>
              <TableHead scope="col"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="r in data.rombel" :key="r.id">
              <TableCell class="kode">{{ r.id }}</TableCell>
              <TableCell>{{ r.namaRombel }}</TableCell>
              <TableCell>{{ r.tahunAjaran }}</TableCell>
              <TableCell class="angka"
                >{{ r.jumlahPenerimaTerdaftar }} / {{ r.kuotaPenerima }}</TableCell
              >
              <TableCell><StatusBadge jenis="rombel" :nilai="r.status" /></TableCell>
              <TableCell>
                <Button as-child variant="outline"
                  ><RouterLink :to="`/mbg2/rombel/${r.id}`">Detail</RouterLink></Button
                >
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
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
