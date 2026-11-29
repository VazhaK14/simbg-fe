<script setup lang="ts">
import { sessionUser } from '@/shared/auth/session'
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { ambilDetailSekolah, type SekolahDetail } from '../api'
import { getErrorMessage } from '@/lib/errorHandler'

const route = useRoute(); const id = computed(() => String(route.params.id))
const data = ref<SekolahDetail | null>(null); const memuat = ref(true); const galat = ref('')
const role = sessionUser.value?.role as string | undefined
const bisaUbah = ['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG'].includes(role ?? '')
const riwayatTerbaru = computed(() => [...(data.value?.riwayatPengiriman ?? [])].sort((a, b) => b.tanggalDistribusi.localeCompare(a.tanggalDistribusi)))
async function muat() { memuat.value = true; galat.value = ''; try { data.value = await ambilDetailSekolah(id.value) } catch (error) { galat.value = getErrorMessage(error) } finally { memuat.value = false } }
onMounted(muat)
</script>

<template>
  <section>
    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="galat" jenis="galat" judul="Detail sekolah gagal dimuat" :pesan="galat"><Button variant="outline" @click="muat">Coba lagi</Button><Button as-child><RouterLink to="/mbg3/sekolah">Kembali</RouterLink></Button></KeadaanLayar>
    <template v-else-if="data">
      <KepalaHalaman :judul="data.namaSekolah" :sub="`${data.id} · NPSN ${data.npsn}`">
        <Button as-child variant="outline"><RouterLink to="/mbg3/sekolah">Kembali</RouterLink></Button>
        <Button v-if="bisaUbah && data.status === 'AKTIF'" as-child><RouterLink :to="`/mbg3/sekolah/${data.id}/update`">Ubah Sekolah</RouterLink></Button>
      </KepalaHalaman>
      <h2 class="mb-4!">Informasi Sekolah</h2>
      <dl class="pasangan">
        <div class="pasangan__item"><dt>ID Sekolah</dt><dd>{{ data.id }}</dd></div><div class="pasangan__item"><dt>NPSN</dt><dd>{{ data.npsn }}</dd></div>
        <div class="pasangan__item"><dt>Nama Sekolah</dt><dd>{{ data.namaSekolah }}</dd></div><div class="pasangan__item"><dt>Jenjang</dt><dd>{{ data.jenjang === 'SMA_SMK' ? 'SMA/SMK' : data.jenjang }}</dd></div>
        <div class="pasangan__item"><dt>Status</dt><dd><span class="lencana" :class="data.status === 'AKTIF' ? 'lencana--penuh' : 'lencana--redup'">{{ data.status }}</span></dd></div><div class="pasangan__item"><dt>Alamat</dt><dd>{{ data.alamat }}</dd></div>
        <div class="pasangan__item"><dt>Dapur yang Melayani</dt><dd>{{ data.dapur?.namaDapur ?? 'Belum ditugaskan' }}<span v-if="data.dapur" class="text-sm text-muted-foreground"> · {{ data.dapur.id }}</span></dd></div>
        <div class="pasangan__item"><dt>Kebutuhan Porsi Harian</dt><dd>{{ data.kebutuhanPorsiHarian?.toLocaleString('id-ID') ?? 'Belum diatur' }}</dd></div>
        <div class="pasangan__item"><dt>Nama Kontak</dt><dd>{{ data.namaKontak ?? '—' }}</dd></div><div class="pasangan__item"><dt>Telepon Kontak</dt><dd>{{ data.teleponKontak ?? '—' }}</dd></div>
        <div class="pasangan__item"><dt>Dibuat</dt><dd>{{ data.createdAt ? new Date(data.createdAt).toLocaleString('id-ID') : '—' }}</dd></div><div class="pasangan__item"><dt>Diperbarui</dt><dd>{{ data.updatedAt ? new Date(data.updatedAt).toLocaleString('id-ID') : '—' }}</dd></div>
      </dl>
      <section class="mt-10">
        <h2 class="mb-4!">Penerima Aktif MBG2</h2>
        <div v-if="data.penerimaAktifTersedia" class="grid grid-cols-1 gap-4 min-[701px]:grid-cols-3">
          <div class="rounded-xl border bg-card p-5"><div class="text-sm text-muted-foreground">Penerima aktif</div><strong class="text-3xl">{{ data.penerimaAktifMbg2?.toLocaleString('id-ID') ?? 0 }}</strong></div>
          <div class="rounded-xl border bg-card p-5"><div class="text-sm text-muted-foreground">Kebutuhan porsi sekolah</div><strong class="text-3xl">{{ data.kebutuhanPorsiHarian?.toLocaleString('id-ID') ?? '—' }}</strong></div>
          <div class="rounded-xl border bg-card p-5"><div class="text-sm text-muted-foreground">Sisa kebutuhan</div><strong class="text-3xl" :class="data.peringatan ? 'text-destructive' : ''">{{ data.selisihKebutuhan?.toLocaleString('id-ID') ?? '—' }}</strong></div>
        </div>
        <p v-else class="pesan-info" role="status">Data penerima MBG2 tidak tersedia saat ini. Informasi sekolah dan riwayat pengiriman tetap dapat digunakan.</p>
        <p v-if="data.peringatan" class="pesan-galat mt-4" role="alert">Jumlah penerima aktif MBG2 melebihi kebutuhan porsi harian sekolah.</p>
      </section>
      <section class="mt-10">
        <h2 class="mb-4!">Riwayat Pengiriman</h2>
        <KeadaanLayar v-if="!riwayatTerbaru.length" jenis="kosong" judul="Belum ada pengiriman" pesan="Riwayat pengiriman sekolah ini akan muncul di sini." />
        <Table v-else data-uji="riwayat-pengiriman-sekolah"><TableHeader><TableRow><TableHead>Tanggal Distribusi</TableHead><TableHead>ID Pengiriman</TableHead><TableHead>Status</TableHead><TableHead class="text-right">Porsi Dikirim</TableHead><TableHead class="text-right">Porsi Diterima</TableHead></TableRow></TableHeader><TableBody><TableRow v-for="row in riwayatTerbaru" :key="row.pengirimanId"><TableCell>{{ new Date(`${row.tanggalDistribusi}T00:00:00`).toLocaleDateString('id-ID') }}</TableCell><TableCell class="font-mono">{{ row.pengirimanId }}</TableCell><TableCell>{{ row.status }}</TableCell><TableCell class="text-right">{{ row.jumlahPorsiDikirim?.toLocaleString('id-ID') }}</TableCell><TableCell class="text-right">{{ row.jumlahPorsiDiterima?.toLocaleString('id-ID') ?? '—' }}</TableCell></TableRow></TableBody></Table>
      </section>
<<<<<<< HEAD
      <!-- <div class="mt-8 flex justify-end"><Button as-child variant="outline"><RouterLink to="/mbg3/sekolah">Kembali ke Daftar Sekolah</RouterLink></Button></div> -->
=======
      <div class="mt-8 flex justify-end"><Button as-child variant="outline"><RouterLink to="/mbg3/sekolah">Kembali ke Daftar Sekolah</RouterLink></Button></div>
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
    </template>
  </section>
</template>
