<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { sessionUser } from '@/shared/auth/session'
import { pesanGalat } from '@/shared/api/http'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { ambilDetailPengiriman, batalkanAlokasi, ubahAlokasi, type PengirimanDetail } from '../api'
import { unduhSuratJalan } from '../utils/suratJalan'

const route = useRoute()
const id = computed(() => String(route.params.id))
const role = sessionUser.value?.role as string | undefined
const petugas = role === 'PETUGAS_SPPG'
const bisaSurat = ['KEPALA_SPPG', 'PETUGAS_SPPG'].includes(role ?? '')
const data = ref<PengirimanDetail | null>(null)
const memuat = ref(true); const galat = ref(''); const info = ref('')
const mode = ref<'ubah' | 'batal' | null>(null); const jumlahBaru = ref(1); const memproses = ref(false)

const bisaKelola = computed(() => petugas && data.value?.status === 'DIJADWALKAN' && data.value?.jadwalStatus === 'DRAF')
const bisaBerangkat = computed(() => petugas && data.value?.status === 'DIJADWALKAN' && data.value?.jadwalStatus === 'FINAL')
const bisaGagal = computed(() => petugas && data.value?.status === 'DALAM_PERJALANAN')
const tampilSurat = computed(() => bisaSurat && !!data.value && !['DIJADWALKAN', 'DIBATALKAN'].includes(data.value.status))
const riwayat = computed(() => [...(data.value?.riwayat ?? [])].sort((a, b) => a.tanggalPerubahan.localeCompare(b.tanggalPerubahan)))
const waktu = (iso?: string | null) => iso ? new Date(iso).toLocaleString('id-ID') : null

async function muat() {
  memuat.value = true; galat.value = ''
  try { data.value = await ambilDetailPengiriman(id.value) }
  catch (error) { galat.value = pesanGalat(error) }
  finally { memuat.value = false }
}
function bukaAksi(m: 'ubah' | 'batal') { mode.value = m; jumlahBaru.value = data.value?.jumlahPorsiDikirim ?? 1; galat.value = '' }
async function simpanAksi() {
  if (!data.value) return
  memproses.value = true; galat.value = ''
  try {
    if (mode.value === 'ubah') {
      if (!Number.isInteger(jumlahBaru.value) || jumlahBaru.value < 1) { galat.value = 'Jumlah porsi harus bilangan bulat positif.'; return }
      await ubahAlokasi(data.value.id, jumlahBaru.value); info.value = 'Jumlah alokasi diperbarui.'
    } else { await batalkanAlokasi(data.value.id); info.value = 'Alokasi dibatalkan.' }
    mode.value = null
    data.value = await ambilDetailPengiriman(id.value)
  } catch (error) { galat.value = pesanGalat(error) }
  finally { memproses.value = false }
}
async function unduh() {
  if (!data.value) return
  galat.value = ''
  try { await unduhSuratJalan(data.value) } catch (error) { galat.value = pesanGalat(error) }
}
onMounted(muat)
</script>

<template>
  <section>
    <KeadaanLayar v-if="memuat" jenis="memuat" judul="Memuat detail pengiriman…" />
    <KeadaanLayar v-else-if="galat && !data" jenis="galat" judul="Detail pengiriman gagal dimuat" :pesan="galat">
      <Button variant="outline" @click="muat">Coba lagi</Button>
      <Button as-child variant="outline"><RouterLink to="/mbg3/pengiriman">Kembali</RouterLink></Button>
    </KeadaanLayar>
    <template v-else-if="data">
      <KepalaHalaman :judul="`Pengiriman ${data.id}`" :sub="`${data.sekolah.namaSekolah} · ${data.dapur.namaDapur} · ${data.status}`">
        <Button v-if="bisaKelola" variant="outline" @click="bukaAksi('ubah')">Ubah Alokasi</Button>
        <Button v-if="bisaKelola" variant="destructive" @click="bukaAksi('batal')">Batalkan Alokasi</Button>
        <Button v-if="bisaBerangkat" as-child><RouterLink :to="`/mbg3/pengiriman/${data.id}/berangkat`">Berangkatkan</RouterLink></Button>
        <Button v-if="bisaGagal" variant="destructive" as-child><RouterLink :to="`/mbg3/pengiriman/${data.id}/gagal`">Tandai Gagal</RouterLink></Button>
        <Button v-if="tampilSurat" variant="outline" @click="unduh">Unduh Surat Jalan</Button>
      </KepalaHalaman>
      <p v-if="info" class="pesan-info mb-4" role="status">{{ info }}</p>
      <p v-if="galat && !mode" class="pesan-galat mb-4" role="alert">{{ galat }}</p>

      <div class="grid grid-cols-1 gap-4 min-[701px]:grid-cols-2">
        <Card class="p-5">
          <h2 class="mb-3! text-lg!">Alokasi</h2>
          <dl class="grid gap-2 text-sm">
            <div><dt class="text-muted-foreground">Jadwal</dt><dd>{{ data.jadwalId }}<span v-if="data.tanggalDistribusi"> · {{ data.tanggalDistribusi }}</span></dd></div>
            <div><dt class="text-muted-foreground">Dapur</dt><dd>{{ data.dapur.namaDapur }}</dd></div>
            <div><dt class="text-muted-foreground">Sekolah</dt><dd>{{ data.sekolah.namaSekolah }}</dd></div>
            <div><dt class="text-muted-foreground">Porsi dikirim</dt><dd>{{ data.jumlahPorsiDikirim.toLocaleString('id-ID') }} porsi</dd></div>
            <div><dt class="text-muted-foreground">Menu</dt><dd>{{ data.menuSiklusId ?? '—' }}</dd></div>
          </dl>
        </Card>
        <Card class="p-5">
          <h2 class="mb-3! text-lg!">Keberangkatan</h2>
          <dl class="grid gap-2 text-sm">
            <div><dt class="text-muted-foreground">Kurir</dt><dd>{{ data.kurir ? `${data.kurir.nama} · ${data.kurir.platNomor}` : '—' }}</dd></div>
            <div><dt class="text-muted-foreground">Waktu berangkat</dt><dd>{{ waktu(data.waktuBerangkat) ?? 'Belum berangkat' }}</dd></div>
            <div><dt class="text-muted-foreground">Batas waktu tiba</dt><dd>{{ waktu(data.batasWaktuTiba) ?? '—' }}</dd></div>
            <div v-if="tampilSurat && data.kodeKonfirmasi"><dt class="text-muted-foreground">Kode konfirmasi</dt><dd class="font-mono">{{ data.kodeKonfirmasi }}</dd></div>
          </dl>
        </Card>
        <Card class="p-5 min-[701px]:col-span-2">
          <h2 class="mb-3! text-lg!">Penerimaan</h2>
          <dl class="grid grid-cols-1 gap-3 text-sm min-[701px]:grid-cols-3">
            <div><dt class="text-muted-foreground">Waktu diterima</dt><dd>{{ waktu(data.waktuDiterima) ?? 'Belum diterima' }}</dd></div>
            <div><dt class="text-muted-foreground">Porsi diterima</dt><dd>{{ data.jumlahPorsiDiterima?.toLocaleString('id-ID') ?? '—' }}</dd></div>
            <div><dt class="text-muted-foreground">Porsi terbuang</dt><dd>{{ data.porsiTerbuang?.toLocaleString('id-ID') ?? '—' }}</dd></div>
            <div><dt class="text-muted-foreground">Lama perjalanan</dt><dd>{{ data.lamaPerjalananMenit != null ? `${data.lamaPerjalananMenit} menit` : '—' }}</dd></div>
            <div><dt class="text-muted-foreground">Kondisi</dt><dd>{{ data.kondisiPenerimaan ?? '—' }}</dd></div>
            <div><dt class="text-muted-foreground">Penerima</dt><dd>{{ data.namaPenerimaSekolah ?? '—' }}</dd></div>
            <div class="min-[701px]:col-span-3"><dt class="text-muted-foreground">Catatan</dt><dd>{{ data.catatanPenerimaan ?? '—' }}</dd></div>
          </dl>
        </Card>
      </div>

      <section class="mt-8">
        <h2 class="mb-4!">Riwayat Status</h2>
        <ol class="grid gap-2">
          <li v-for="row in riwayat" :key="row.id" class="rounded-lg border p-3 text-sm">
            <p class="font-medium">{{ row.statusSebelumnya ?? 'Awal' }} <span class="text-muted-foreground">→</span> {{ row.statusBaru }}</p>
            <p class="text-muted-foreground">{{ new Date(row.tanggalPerubahan).toLocaleString('id-ID') }} · {{ row.namaPelaku }} ({{ row.rolePengubah }})</p>
            <p v-if="row.keterangan" class="mt-1">{{ row.keterangan }}</p>
          </li>
        </ol>
      </section>

      <div class="mt-8 flex justify-end"><Button as-child variant="outline"><RouterLink to="/mbg3/pengiriman">Kembali ke Daftar Pengiriman</RouterLink></Button></div>

      <Dialog :open="!!mode" @update:open="open => { if (!open) mode = null }">
        <DialogContent>
          <form class="space-y-5" @submit.prevent="simpanAksi">
            <DialogHeader>
              <DialogTitle>{{ mode === 'ubah' ? 'Ubah Alokasi' : 'Batalkan Alokasi?' }}</DialogTitle>
              <DialogDescription>{{ data.id }} · {{ data.sekolah.namaSekolah }}</DialogDescription>
            </DialogHeader>
            <div v-if="galat" class="pesan-galat" role="alert">{{ galat }}</div>
            <div v-if="mode === 'ubah'" class="grid gap-2"><Label for="jumlah-ubah">Jumlah porsi dikirim</Label><Input id="jumlah-ubah" v-model.number="jumlahBaru" type="number" min="1" required /></div>
            <p v-else class="text-sm">Alokasi akan dibatalkan dan porsi dikembalikan ke sisa jadwal.</p>
            <DialogFooter>
              <Button type="button" variant="outline" @click="mode = null">Batal</Button>
              <Button type="submit" :variant="mode === 'batal' ? 'destructive' : 'default'" :disabled="memproses">{{ mode === 'ubah' ? 'Simpan' : 'Ya, batalkan' }}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </template>
  </section>
</template>
