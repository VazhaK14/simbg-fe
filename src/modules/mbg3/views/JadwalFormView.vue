<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Spinner } from '@/components/ui/spinner'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import ModalFeedback from '@/components/elements/ModalFeedback.vue'
import { ambilDapur, ambilDetailJadwal, buatJadwal, ubahJadwal, type Dapur, type JadwalDetail } from '../api'
import { getErrorMessage } from '@/lib/errorHandler'

const route = useRoute(); const router = useRouter()
const id = computed(() => String(route.params.id ?? '')); const edit = computed(() => Boolean(id.value))
const dapur = ref<Dapur[]>([]); const jadwal = ref<JadwalDetail | null>(null)
const dapurId = ref(''); const tanggal = ref(''); const total = ref<number | null>(null)
const memuat = ref(true); const mengirim = ref(false); const galat = ref(''); const berhasil = ref(false); const idBaru = ref('')
const hariIni = new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
const dapurAktif = computed(() => dapur.value.filter(d => d.status === 'AKTIF'))
const dapurTerpilih = computed(() => dapur.value.find(d => d.id === (edit.value ? jadwal.value?.dapur.id : dapurId.value)))
const batasAtas = computed(() => dapurTerpilih.value?.kapasitasProduksiHarian)
const batasBawah = computed(() => edit.value ? Math.max(1, jadwal.value?.totalPorsiDialokasikan ?? 1) : 1)
const kembali = computed(() => edit.value ? `/mbg3/jadwal/${id.value}` : '/mbg3/jadwal')
async function muat() {
  try {
    dapur.value = await ambilDapur()
    if (edit.value) { jadwal.value = await ambilDetailJadwal(id.value); total.value = jadwal.value.totalPorsiTersedia }
  } catch (e) { galat.value = getErrorMessage(e) } finally { memuat.value = false }
}
async function simpan() {
  galat.value = ''; mengirim.value = true
  try {
    if (edit.value) await ubahJadwal(id.value, Number(total.value))
    else idBaru.value = (await buatJadwal({ dapurId: dapurId.value, tanggalDistribusi: tanggal.value, totalPorsiTersedia: Number(total.value) })).id
    berhasil.value = true
  } catch (e) { galat.value = getErrorMessage(e) } finally { mengirim.value = false }
}
function lanjut() { void router.replace(edit.value ? `/mbg3/jadwal/${id.value}` : `/mbg3/jadwal/${idBaru.value}`) }
onMounted(muat)
</script>

<template>
  <section>
    <KepalaHalaman :judul="edit ? `Ubah Jadwal ${id}` : 'Tambah Jadwal Distribusi'" :sub="edit ? 'Hanya total porsi tersedia yang dapat diubah, selama jadwal berstatus Draf.' : 'Pilih dapur aktif, tanggal distribusi, dan total porsi tersedia.'">
    </KepalaHalaman>
    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="edit && !jadwal" jenis="galat" judul="Jadwal gagal dimuat" :pesan="galat"><Button as-child variant="outline"><RouterLink to="/mbg3/jadwal">Kembali</RouterLink></Button></KeadaanLayar>
    <form v-else class="grid max-w-3xl grid-cols-12 gap-5" @submit.prevent="simpan">
      <p v-if="galat" class="pesan-galat col-span-12" role="alert">{{ galat }}</p>
      <div v-if="edit && jadwal" class="col-span-12 rounded-xl border bg-muted/30 p-4 text-sm"><strong>{{ jadwal.dapur.namaDapur }}</strong> · {{ jadwal.tanggalDistribusi }} · dialokasikan {{ jadwal.totalPorsiDialokasikan.toLocaleString('id-ID') }} porsi (tidak dapat diturunkan di bawah angka ini)</div>
      <template v-else>
        <div class="col-span-12 grid gap-2"><Label for="dapur-jadwal-form">Dapur</Label><NativeSelect id="dapur-jadwal-form" v-model="dapurId" required><option value="" disabled>Pilih dapur</option><option v-for="d in dapurAktif" :key="d.id" :value="d.id">{{ d.namaDapur }} · kapasitas {{ d.kapasitasProduksiHarian?.toLocaleString('id-ID') }} porsi/hari</option></NativeSelect></div>
        <div class="col-span-12 grid gap-2 min-[701px]:col-span-6"><Label for="tanggal-jadwal-form">Tanggal distribusi</Label><Input id="tanggal-jadwal-form" v-model="tanggal" type="date" :min="hariIni" required /></div>
      </template>
      <div class="col-span-12 grid gap-2 min-[701px]:col-span-6"><Label for="total-jadwal-form">Total porsi tersedia</Label><Input id="total-jadwal-form" v-model.number="total" type="number" :min="batasBawah" :max="batasAtas" :disabled="!edit && !dapurId" required /><p v-if="!edit && !dapurId" class="text-sm text-muted-foreground">Pilih dapur terlebih dahulu.</p><p v-else-if="batasAtas" class="text-sm text-muted-foreground">Maksimum {{ batasAtas.toLocaleString('id-ID') }} porsi (kapasitas dapur).</p></div>
      <div class="col-span-12 flex justify-end gap-3"><Button as-child variant="outline"><RouterLink :to="kembali">Batal</RouterLink></Button><Button type="submit" :disabled="mengirim"><Spinner v-if="mengirim" />{{ mengirim ? 'Menyimpan…' : 'Simpan' }}</Button></div>
    </form>
    <ModalFeedback :tampil="berhasil" judul="Berhasil" :pesan="edit ? 'Total porsi jadwal diperbarui.' : 'Jadwal distribusi berstatus Draf berhasil dibuat.'" label-tombol="Lihat Jadwal" @tutup="lanjut" />
  </section>
</template>
