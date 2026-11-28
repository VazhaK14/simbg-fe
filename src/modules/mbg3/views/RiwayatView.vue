<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ambilRiwayat, type HalamanRiwayat } from '../api'
import { pesanGalat } from '@/shared/api/http'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

const hasil = ref<HalamanRiwayat | null>(null); const galat = ref(''); const memuat = ref(true); const pengirimanId = ref(''); const statusBaru = ref(''); const diubahOleh = ref(''); const sumber = ref(''); const dari = ref(''); const sampai = ref('')
async function muat() { memuat.value = true; galat.value = ''; try { hasil.value = await ambilRiwayat({ pengirimanId: pengirimanId.value, statusBaru: statusBaru.value, diubahOleh: diubahOleh.value, sumber: sumber.value, dari: dari.value, sampai: sampai.value, page: 0, size: 50 }) } catch (e) { galat.value = pesanGalat(e) } finally { memuat.value = false } }
onMounted(muat)
</script>

<template>
  <section class="space-y-6">
    <KepalaHalaman judul="Audit Trail" sub="Riwayat perubahan status pengiriman beserta waktu, pelaku, dan sumbernya."><Button variant="outline" :disabled="memuat" @click="muat">Muat ulang</Button></KepalaHalaman>
    <div v-if="galat" class="pesan-galat" role="alert">{{ galat }}</div>
    <Card><CardHeader><CardTitle>Filter Riwayat</CardTitle><CardDescription>Filter bersifat opsional. Hasil terbaru ditampilkan terlebih dahulu.</CardDescription></CardHeader><CardContent><form class="alat" @submit.prevent="muat">
      <div class="grid min-w-40 content-start gap-2.5"><Label for="id-pengiriman">ID Pengiriman</Label><Input id="id-pengiriman" v-model="pengirimanId" placeholder="Contoh PGR0001" /></div>
      <div class="grid min-w-44 content-start gap-2.5"><Label for="status-baru">Status Baru</Label><NativeSelect id="status-baru" v-model="statusBaru"><option value="">Semua status</option><option v-for="s in ['DIJADWALKAN','DALAM_PERJALANAN','DITERIMA','DITERIMA_SEBAGIAN','DITOLAK','GAGAL','KEDALUWARSA','DIBATALKAN']" :key="s">{{ s }}</option></NativeSelect></div>
      <div class="grid min-w-36 content-start gap-2.5"><Label for="aktor">ID Pelaku</Label><Input id="aktor" v-model="diubahOleh" placeholder="USR0001" /></div>
      <div class="grid min-w-36 content-start gap-2.5"><Label for="sumber">Sumber</Label><NativeSelect id="sumber" v-model="sumber"><option value="">Semua</option><option>MANUAL</option><option>SISTEM</option></NativeSelect></div>
      <div class="grid min-w-36 content-start gap-2.5"><Label for="dari">Dari</Label><Input id="dari" v-model="dari" type="date" /></div>
      <div class="grid min-w-36 content-start gap-2.5"><Label for="sampai">Sampai</Label><Input id="sampai" v-model="sampai" type="date" /></div>
      <Button type="submit">Terapkan filter</Button>
    </form></CardContent></Card>
    <Card><CardHeader><CardTitle>Perubahan Status</CardTitle><CardDescription>{{ hasil?.totalElements.toLocaleString('id-ID') ?? '—' }} catatan audit</CardDescription></CardHeader><CardContent>
      <KeadaanLayar v-if="memuat" jenis="memuat" judul="Memuat audit trail…" />
      <KeadaanLayar v-else-if="galat && !hasil" jenis="galat" judul="Audit trail gagal dimuat" :pesan="galat"><Button variant="outline" @click="muat">Coba lagi</Button></KeadaanLayar>
      <KeadaanLayar v-else-if="hasil && !hasil.items.length" jenis="kosong" judul="Tidak ada riwayat yang cocok" pesan="Ubah filter atau periksa kembali rentang tanggal." />
      <div v-else-if="hasil" class="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Waktu</TableHead><TableHead>Pengiriman</TableHead><TableHead>Sekolah / Dapur</TableHead><TableHead>Perubahan Status</TableHead><TableHead>Pelaku</TableHead><TableHead>Sumber</TableHead><TableHead>Keterangan</TableHead></TableRow></TableHeader><TableBody><TableRow v-for="item in hasil.items" :key="item.id"><TableCell class="whitespace-nowrap">{{ new Date(item.tanggalPerubahan).toLocaleString('id-ID') }}</TableCell><TableCell class="font-mono text-sm">{{ item.pengirimanId }}</TableCell><TableCell class="font-medium">{{ item.namaSekolah }}<div class="text-sm text-muted-foreground">{{ item.namaDapur }}</div></TableCell><TableCell class="whitespace-nowrap">{{ item.statusSebelumnya ?? '—' }} <span class="text-muted-foreground">→</span> {{ item.statusBaru }}</TableCell><TableCell>{{ item.namaPelaku || item.dilakukanOleh }}<div class="text-sm text-muted-foreground">{{ item.rolePengubah }}</div></TableCell><TableCell><span class="lencana" :class="item.sumber === 'SISTEM' ? 'lencana--redup' : 'lencana--garis'">{{ item.sumber }}</span></TableCell><TableCell class="min-w-52">{{ item.keterangan || '—' }}</TableCell></TableRow></TableBody></Table></div>
    </CardContent></Card>
  </section>
</template>
