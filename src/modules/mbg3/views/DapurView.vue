<script setup lang="ts">
import { sessionUser } from '@/shared/auth/session'
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { ambilDapur, type Dapur } from '../api'
import { getErrorMessage } from '@/lib/errorHandler'

const daftar = ref<Dapur[]>([])
const memuat = ref(true)
const galat = ref('')
const role = sessionUser.value?.role as string | undefined
const admin = role === 'ADMIN'

async function muat() {
  memuat.value = true
  galat.value = ''
  try { daftar.value = await ambilDapur() }
  catch (error) { galat.value = getErrorMessage(error) }
  finally { memuat.value = false }
}
onMounted(muat)
</script>

<template>
  <section>
    <KepalaHalaman judul="Dapur" sub="Daftar dapur, status operasional, dan kapasitas produksi harian.">
      <Button v-if="admin" as-child><RouterLink to="/mbg3/dapur/create">Tambah Dapur</RouterLink></Button>
      <Button variant="outline" @click="muat">Muat ulang</Button>
    </KepalaHalaman>
    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="galat" jenis="galat" judul="Daftar dapur gagal dimuat" :pesan="galat"><Button variant="outline" @click="muat">Coba lagi</Button></KeadaanLayar>
    <KeadaanLayar v-else-if="!daftar.length" jenis="kosong" judul="Belum ada data dapur" pesan="Dapur yang tersedia akan muncul di sini." />
    <Table v-else data-uji="tabel-dapur">
      <TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Nama Dapur</TableHead><TableHead>Wilayah dan Alamat</TableHead><TableHead class="text-right">Kapasitas/hari</TableHead><TableHead>Penanggung Jawab</TableHead><TableHead>Status</TableHead><TableHead>Aksi</TableHead></TableRow></TableHeader>
      <TableBody>
        <TableRow v-for="item in daftar" :key="item.id">
          <TableCell class="font-mono">{{ item.id }}</TableCell><TableCell class="font-medium">{{ item.namaDapur }}</TableCell>
          <TableCell>{{ item.wilayah }}<div class="text-sm text-muted-foreground">{{ item.alamat }}</div></TableCell>
          <TableCell class="text-right tabular-nums">{{ item.kapasitasProduksiHarian?.toLocaleString('id-ID') }} porsi</TableCell>
          <TableCell>{{ item.namaPenanggungJawab }}<div class="text-sm text-muted-foreground">{{ item.telepon }}</div></TableCell>
          <TableCell><span class="lencana" :class="item.status === 'AKTIF' ? 'lencana--penuh' : 'lencana--redup'">{{ item.status }}</span></TableCell>
          <TableCell><Button as-child size="sm" variant="outline"><RouterLink :to="`/mbg3/dapur/${item.id}`">Detail</RouterLink></Button></TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </section>
</template>
