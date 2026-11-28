<script setup lang="ts">
import { sessionUser } from '@/shared/auth/session'
import { onMounted, reactive, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { ambilDapur, ambilSekolah, sinkronSekolah, type Dapur, type Sekolah } from '../api'
import { getErrorMessage } from '@/lib/errorHandler'

const daftar = ref<Sekolah[]>([]); const dapur = ref<Dapur[]>([])
const filter = reactive({ q: '', status: '', jenjang: '', dapurId: '', penugasan: '' })
const role = sessionUser.value?.role as string | undefined
const admin = role === 'ADMIN'
const operator = role === 'OPERATOR_SEKOLAH'
const memuat = ref(true); const galat = ref(''); const info = ref(''); const sinkronMemuat = ref(false); const terakhirSinkron = ref('')
let jedaCari: ReturnType<typeof setTimeout> | undefined

async function muat() {
  memuat.value = true; galat.value = ''
  try {
    const [schools, kitchens] = await Promise.all([
      ambilSekolah({ q: filter.q || undefined, status: filter.status || undefined, jenjang: filter.jenjang || undefined, dapurId: filter.dapurId || undefined, penugasan: filter.penugasan || undefined }),
      operator ? Promise.resolve([] as Dapur[]) : ambilDapur(),
    ])
    daftar.value = schools; dapur.value = kitchens
    const sync = schools.map(s => s.terakhirSinkronAt).filter((v): v is string => Boolean(v)).sort().at(-1)
    if (sync) terakhirSinkron.value = sync
  } catch (error) { galat.value = getErrorMessage(error) }
  finally { memuat.value = false }
}
async function sinkron() {
  sinkronMemuat.value = true; galat.value = ''; info.value = ''
  try { const hasil = await sinkronSekolah(); terakhirSinkron.value = hasil.waktuSinkron ?? new Date().toISOString(); info.value = `Sinkronisasi selesai: ${hasil.jumlahDitambahkan} sekolah baru dan ${hasil.jumlahDiperbarui} diperbarui.`; await muat() }
  catch (error) { galat.value = getErrorMessage(error) }
  finally { sinkronMemuat.value = false }
}
function reset() { filter.q = ''; filter.status = ''; filter.jenjang = ''; filter.dapurId = ''; filter.penugasan = '' }
onMounted(muat)
watch(() => [filter.status, filter.jenjang, filter.dapurId, filter.penugasan], () => void muat())
watch(() => filter.q, () => { clearTimeout(jedaCari); jedaCari = setTimeout(() => void muat(), 350) })
</script>

<template>
  <section>
    <KepalaHalaman judul="Sekolah" sub="Sekolah tersinkron dari MBG2; penugasan dapur dan kebutuhan porsi dikelola di SIMBG3.">
      <Button v-if="admin" variant="outline" :disabled="sinkronMemuat" @click="sinkron">{{ sinkronMemuat ? 'Menyinkronkan…' : 'Sinkronkan MBG2' }}</Button>
    </KepalaHalaman>
    <p v-if="info" class="pesan-info mb-5" role="status">{{ info }}</p>
    <p v-if="galat" class="pesan-galat mb-5" role="alert">{{ galat }}</p>
    <div v-if="terakhirSinkron" class="mb-5 text-sm text-muted-foreground">Sinkronisasi terakhir: {{ new Date(terakhirSinkron).toLocaleString('id-ID') }}</div>
    <div class="alat">
      <div class="grid min-w-52 content-start gap-2.5"><Label for="cari-sekolah">Cari nama sekolah atau NPSN</Label><Input id="cari-sekolah" v-model="filter.q" type="search" placeholder="Ketik nama atau NPSN" /></div>
      <div class="grid min-w-36 content-start gap-2.5"><Label for="status-sekolah">Status</Label><NativeSelect id="status-sekolah" v-model="filter.status"><option value="">Semua status</option><option value="AKTIF">Aktif</option><option value="NONAKTIF">Nonaktif</option></NativeSelect></div>
      <div class="grid min-w-36 content-start gap-2.5"><Label for="jenjang-sekolah">Jenjang</Label><NativeSelect id="jenjang-sekolah" v-model="filter.jenjang"><option value="">Semua jenjang</option><option value="SD">SD</option><option value="SMP">SMP</option><option value="SMA_SMK">SMA/SMK</option></NativeSelect></div>
      <div v-if="!operator" class="grid min-w-44 content-start gap-2.5"><Label for="dapur-sekolah">Dapur</Label><NativeSelect id="dapur-sekolah" v-model="filter.dapurId"><option value="">Semua dapur</option><option v-for="d in dapur" :key="d.id" :value="d.id">{{ d.namaDapur }}</option></NativeSelect></div>
      <div class="grid min-w-44 content-start gap-2.5"><Label for="penugasan-sekolah">Penugasan</Label><NativeSelect id="penugasan-sekolah" v-model="filter.penugasan"><option value="">Semua sekolah</option><option value="SUDAH_DITUGASKAN">Sudah ditugaskan</option><option value="BELUM_DITUGASKAN">Belum ditugaskan</option></NativeSelect></div>
      <Button variant="outline" @click="reset">Reset filter</Button>
    </div>
    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="galat && !daftar.length" jenis="galat" judul="Daftar sekolah gagal dimuat" :pesan="galat"><Button variant="outline" @click="muat">Coba lagi</Button></KeadaanLayar>
    <KeadaanLayar v-else-if="!daftar.length" jenis="kosong" judul="Data tidak ditemukan" pesan="Tidak ada sekolah yang cocok dengan filter saat ini." />
    <Table v-else data-uji="tabel-sekolah">
      <TableHeader><TableRow><TableHead>ID / NPSN</TableHead><TableHead>Nama Sekolah</TableHead><TableHead>Jenjang</TableHead><TableHead>Dapur</TableHead><TableHead class="text-right">Kebutuhan/hari</TableHead><TableHead>Status</TableHead><TableHead>Aksi</TableHead></TableRow></TableHeader>
      <TableBody><TableRow v-for="s in daftar" :key="s.id">
        <TableCell class="font-mono text-sm">{{ s.id }}<div class="text-muted-foreground">{{ s.npsn }}</div></TableCell><TableCell class="font-medium">{{ s.namaSekolah }}<div class="text-sm text-muted-foreground">{{ s.alamat }}</div></TableCell><TableCell>{{ s.jenjang === 'SMA_SMK' ? 'SMA/SMK' : s.jenjang }}</TableCell>
        <TableCell><span v-if="s.dapur">{{ s.dapur.namaDapur }}</span><span v-else class="lencana lencana--aksen">Belum ditugaskan</span></TableCell><TableCell class="text-right tabular-nums">{{ s.kebutuhanPorsiHarian?.toLocaleString('id-ID') ?? '—' }}</TableCell><TableCell><span class="lencana" :class="s.status === 'AKTIF' ? 'lencana--penuh' : 'lencana--redup'">{{ s.status }}</span></TableCell><TableCell><Button as-child size="sm" variant="outline"><RouterLink :to="`/mbg3/sekolah/${s.id}`">Detail</RouterLink></Button></TableCell>
      </TableRow></TableBody>
    </Table>
  </section>
</template>
