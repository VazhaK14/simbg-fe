<script setup lang="ts">
import { sessionUser } from '@/shared/auth/session'
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { ambilDapur, ambilJadwal, type Dapur, type Jadwal } from '../api'
import { pesanGalat } from '@/shared/api/http'
import DataTabel, { type KolomTabel } from '@/components/elements/DataTabel.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'

const daftar = ref<Jadwal[]>([]); const dapur = ref<Dapur[]>([]); const galat = ref(''); const info = ref(''); const memuat = ref(false)
const isPetugas = sessionUser.value?.role === 'PETUGAS_SPPG'
const filterStatus = ref(''); const filterDapur = ref(''); const filterCari = ref(''); const filterDari = ref(''); const filterSampai = ref('')
const kolom: KolomTabel<Jadwal>[] = [
  { judul: 'ID Jadwal', data: x => x.id, tampil: x => `<a data-rute="/mbg3/jadwal/${encodeURIComponent(x.id)}" href="/mbg3/jadwal/${encodeURIComponent(x.id)}" class="${buttonVariants({ variant: 'link', size: 'sm' })} font-mono">${x.id}</a>` },
  { judul: 'Tanggal Distribusi', data: x => x.tanggalDistribusi },
  { judul: 'Dapur', data: x => x.namaDapur },
  { judul: 'Porsi Tersedia', data: x => x.totalPorsiTersedia },
  { judul: 'Dialokasikan', data: x => x.totalPorsiDialokasikan },
  { judul: 'Sisa Porsi', data: x => x.sisaPorsi },
  { judul: 'Sekolah', data: x => x.jumlahSekolahTeralokasi },
  { judul: 'Status', data: x => x.status },
  { judul: 'Detail', data: x => x.id, tampil: x => `<a data-rute="/mbg3/jadwal/${encodeURIComponent(x.id)}" href="/mbg3/jadwal/${encodeURIComponent(x.id)}" class="${buttonVariants({ variant: 'outline', size: 'sm' })}">Detail</a>`, bisaUrut: false },
]
async function muat() { memuat.value = true; galat.value = ''; try { [daftar.value, dapur.value] = await Promise.all([ambilJadwal(), ambilDapur()]) } catch (e) { galat.value = pesanGalat(e) } finally { memuat.value = false } }
const tersaring = computed(() => daftar.value.filter(j => {
  const q = filterCari.value.trim().toLowerCase()
  return (!filterStatus.value || j.status === filterStatus.value) && (!filterDapur.value || j.dapurId === filterDapur.value)
    && (!q || j.id.toLowerCase().includes(q) || j.namaDapur.toLowerCase().includes(q))
    && (!filterDari.value || j.tanggalDistribusi >= filterDari.value) && (!filterSampai.value || j.tanggalDistribusi <= filterSampai.value)
}))
onMounted(muat)
</script>

<template>
  <section class="space-y-6">
    <KepalaHalaman judul="Jadwal Distribusi" sub="Atur kapasitas harian dan alokasi distribusi untuk setiap dapur.">
      <Button v-if="isPetugas" as-child><RouterLink to="/mbg3/jadwal/create">Tambah Jadwal</RouterLink></Button>
      <Button variant="outline" :disabled="memuat" @click="muat">Muat ulang</Button>
    </KepalaHalaman>
    <div v-if="galat" class="pesan-galat" role="alert">{{ galat }}</div>
    <div v-if="info" class="pesan-info" role="status">{{ info }}</div>

    <Card>
      <CardHeader><CardTitle>Daftar Jadwal</CardTitle><CardDescription>Gunakan filter untuk menemukan jadwal berdasarkan dapur, status, atau tanggal.</CardDescription></CardHeader>
      <CardContent class="space-y-5">
        <form class="alat" @submit.prevent>
          <div class="grid min-w-52 content-start gap-2.5"><Label for="cari-jadwal">Cari jadwal</Label><Input id="cari-jadwal" v-model="filterCari" placeholder="ID atau nama dapur" /></div>
          <div class="grid min-w-36 content-start gap-2.5"><Label for="status-jadwal">Status</Label><NativeSelect id="status-jadwal" v-model="filterStatus"><option value="">Semua status</option><option>DRAF</option><option>FINAL</option><option>SELESAI</option><option>DIBATALKAN</option></NativeSelect></div>
          <div class="grid min-w-44 content-start gap-2.5"><Label for="dapur-jadwal">Dapur</Label><NativeSelect id="dapur-jadwal" v-model="filterDapur"><option value="">Semua dapur</option><option v-for="d in dapur" :key="d.id" :value="d.id">{{ d.namaDapur }}</option></NativeSelect></div>
          <div class="grid min-w-36 content-start gap-2.5"><Label for="dari-jadwal">Dari</Label><Input id="dari-jadwal" v-model="filterDari" type="date" /></div>
          <div class="grid min-w-36 content-start gap-2.5"><Label for="sampai-jadwal">Sampai</Label><Input id="sampai-jadwal" v-model="filterSampai" type="date" /></div>
        </form>
        <KeadaanLayar v-if="memuat" jenis="memuat" judul="Memuat jadwal…" />
        <KeadaanLayar v-else-if="galat && !daftar.length" jenis="galat" judul="Jadwal gagal dimuat" :pesan="galat"><Button variant="outline" @click="muat">Coba lagi</Button></KeadaanLayar>
<<<<<<< HEAD
        <DataTabel v-else :kolom="kolom" :baris="tersaring" :urut-kolom="1" urut-arah="desc" teks-kosong="Belum ada jadwal yang cocok dengan filter." nomor />
=======
        <DataTabel v-else :kolom="kolom" :baris="tersaring" tanpa-cari :urut-kolom="1" urut-arah="desc" teks-kosong="Belum ada jadwal yang cocok dengan filter." nomor />
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
      </CardContent>
    </Card>
  </section>
</template>
