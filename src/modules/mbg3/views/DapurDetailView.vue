<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { Button } from '@/components/ui/button'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import ModalKonfirmasi from '@/components/elements/ModalKonfirmasi.vue'
import { ambilDetailDapur, nonaktifkanDapur, type Dapur } from '../api'
import { getErrorMessage } from '@/lib/errorHandler'

const route = useRoute()
const data = ref<Dapur | null>(null)
const galat = ref('')
const memuat = ref(true)
const konfirmasi = ref(false)
const memproses = ref(false)
const info = ref('')
const admin = JSON.parse(sessionStorage.getItem('simbg_user') ?? '{}').role === 'ADMIN'

async function muat() {
  memuat.value = true; galat.value = ''
  try { data.value = await ambilDetailDapur(String(route.params.id)) }
  catch (error) { galat.value = getErrorMessage(error) }
  finally { memuat.value = false }
}
async function nonaktifkan() {
  if (!data.value) return
  memproses.value = true; galat.value = ''
  try { data.value = await nonaktifkanDapur(data.value.id); konfirmasi.value = false; info.value = 'Dapur berhasil dinonaktifkan.' }
  catch (error) { konfirmasi.value = false; galat.value = getErrorMessage(error) }
  finally { memproses.value = false }
}
onMounted(muat)
</script>

<template>
  <section>
    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="galat && !data" jenis="galat" judul="Detail dapur gagal dimuat" :pesan="galat"><Button as-child variant="outline"><RouterLink to="/mbg3/dapur">Kembali ke daftar</RouterLink></Button></KeadaanLayar>
    <template v-else-if="data">
      <KepalaHalaman :judul="data.namaDapur" :sub="`${data.id} · ${data.wilayah}`">
        <Button as-child variant="outline"><RouterLink to="/mbg3/dapur">Kembali</RouterLink></Button>
        <Button v-if="admin" as-child variant="outline"><RouterLink :to="`/mbg3/dapur/${data.id}/update`">Ubah Dapur</RouterLink></Button>
        <Button v-if="admin && data.status === 'AKTIF'" variant="destructive" @click="konfirmasi = true">Nonaktifkan</Button>
      </KepalaHalaman>
      <p v-if="info" class="pesan-info mb-5" role="status">{{ info }}</p>
      <p v-if="galat" class="pesan-galat mb-5" role="alert">{{ galat }}</p>
      <dl class="pasangan">
        <div class="pasangan__item"><dt>ID Dapur</dt><dd>{{ data.id }}</dd></div>
        <div class="pasangan__item"><dt>Status</dt><dd><span class="lencana" :class="data.status === 'AKTIF' ? 'lencana--penuh' : 'lencana--redup'">{{ data.status }}</span></dd></div>
        <div class="pasangan__item"><dt>Nama Dapur</dt><dd>{{ data.namaDapur }}</dd></div>
        <div class="pasangan__item"><dt>Wilayah</dt><dd>{{ data.wilayah }}</dd></div>
        <div class="pasangan__item"><dt>Alamat</dt><dd>{{ data.alamat }}</dd></div>
        <div class="pasangan__item"><dt>Kapasitas Produksi Harian</dt><dd>{{ data.kapasitasProduksiHarian?.toLocaleString('id-ID') }} porsi</dd></div>
        <div class="pasangan__item"><dt>Penanggung Jawab</dt><dd>{{ data.namaPenanggungJawab }}</dd></div>
        <div class="pasangan__item"><dt>Telepon</dt><dd>{{ data.telepon }}</dd></div>
        <div class="pasangan__item"><dt>Terakhir Diperbarui</dt><dd>{{ data.updatedAt ? new Date(data.updatedAt).toLocaleString('id-ID') : '—' }}</dd></div>
      </dl>
      <div class="mt-8 flex justify-end"><Button as-child variant="outline"><RouterLink to="/mbg3/dapur">Kembali ke Daftar Dapur</RouterLink></Button></div>
      <ModalKonfirmasi :tampil="konfirmasi" judul="Nonaktifkan dapur?" :pesan="`Dapur ${data.namaDapur} hanya dapat dinonaktifkan jika tidak memiliki jadwal atau pengiriman aktif.`" label-ya="Ya, nonaktifkan" bahaya :memproses="memproses" @konfirmasi="nonaktifkan" @batal="konfirmasi = false" />
    </template>
  </section>
</template>
