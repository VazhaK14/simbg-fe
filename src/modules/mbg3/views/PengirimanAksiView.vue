<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import { Spinner } from '@/components/ui/spinner'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import ModalFeedback from '@/components/elements/ModalFeedback.vue'
import ModalKonfirmasi from '@/components/elements/ModalKonfirmasi.vue'
import { ambilDetailPengiriman, ambilKurir, berangkatkan, tandaiGagal, type PengirimanDetail } from '../api'
import { getErrorMessage } from '@/lib/errorHandler'

const route = useRoute(); const router = useRouter(); const id = computed(() => String(route.params.id)); const jenis = computed(() => route.meta.aksiPengiriman as 'BERANGKAT' | 'GAGAL')
const data = ref<PengirimanDetail | null>(null); const kurir = ref<{ id: string; nama: string }[]>([]); const kurirId = ref(''); const waktu = ref(new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 16)); const alasan = ref('')
const konfirmasiGagal = ref(false); const batasTiba = computed(() => { const d = new Date(waktu.value); return Number.isNaN(d.getTime()) ? '' : new Date(d.getTime() + 240 * 60_000).toLocaleString('id-ID') })
const memuat = ref(true); const menyimpan = ref(false); const galat = ref(''); const berhasil = ref(false)
const tanggalDistribusi = computed(() => data.value?.tanggalDistribusi ?? '')
function waktuAwal(tanggal: string) { const sekarang = new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString(); return tanggal && sekarang.slice(0, 10) !== tanggal ? `${tanggal}T08:00` : sekarang.slice(0, 16) }
async function muat() { memuat.value = true; galat.value = ''; try { data.value = await ambilDetailPengiriman(id.value); if (jenis.value === 'BERANGKAT') { kurir.value = await ambilKurir(); waktu.value = waktuAwal(data.value.tanggalDistribusi ?? '') } } catch (e) { galat.value = getErrorMessage(e) } finally { memuat.value = false } }
async function simpan() { if (!data.value) return; galat.value = ''; if (jenis.value === 'BERANGKAT' && tanggalDistribusi.value && waktu.value.slice(0, 10) !== tanggalDistribusi.value) { galat.value = `Waktu berangkat harus berada pada tanggal distribusi (${tanggalDistribusi.value}).`; return } menyimpan.value = true; try { if (jenis.value === 'BERANGKAT') await berangkatkan(id.value, kurirId.value, new Date(waktu.value).toISOString()); else await tandaiGagal(id.value, alasan.value.trim()); berhasil.value = true } catch (e) { galat.value = getErrorMessage(e) } finally { menyimpan.value = false } }
<<<<<<< HEAD
function lanjut() { void router.replace(`/mbg3/pengiriman?detail=${encodeURIComponent(id.value)}`) }
=======
function lanjut() { void router.replace(`/mbg3/pengiriman/${encodeURIComponent(id.value)}`) }
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
onMounted(muat)
</script>

<template>
  <section>
    <KepalaHalaman :judul="jenis === 'BERANGKAT' ? 'Catat Keberangkatan' : 'Catat Pengiriman Gagal'" sub="Periksa ringkasan pengiriman sebelum menyimpan perubahan.">
<<<<<<< HEAD
      <Button as-child variant="outline"><RouterLink :to="`/mbg3/pengiriman?detail=${id}`">Batal</RouterLink></Button>
=======
      <Button as-child variant="outline"><RouterLink :to="`/mbg3/pengiriman/${id}`">Batal</RouterLink></Button>
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
    </KepalaHalaman>
    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="galat && !data" jenis="galat" judul="Pengiriman gagal dimuat" :pesan="galat"><Button variant="outline" @click="muat">Coba lagi</Button></KeadaanLayar>
    <template v-else-if="data">
<<<<<<< HEAD
      <div class="mb-6 rounded-xl border bg-muted/30 p-5"><h2 class="mb-4! text-lg!">Ringkasan Pengiriman</h2><dl class="grid grid-cols-1 gap-4 min-[701px]:grid-cols-2"><div><dt class="text-xs font-semibold uppercase text-muted-foreground">ID / Jadwal</dt><dd>{{ data.id }} · {{ data.jadwalId }}</dd></div><div><dt class="text-xs font-semibold uppercase text-muted-foreground">Tanggal Distribusi</dt><dd>{{ data.tanggalDistribusi }}</dd></div><div><dt class="text-xs font-semibold uppercase text-muted-foreground">Dapur</dt><dd>{{ data.dapur.namaDapur }}</dd></div><div><dt class="text-xs font-semibold uppercase text-muted-foreground">Sekolah</dt><dd>{{ data.sekolah.namaSekolah }}</dd></div><div><dt class="text-xs font-semibold uppercase text-muted-foreground">Jumlah Porsi</dt><dd>{{ data.jumlahPorsiDikirim.toLocaleString('id-ID') }}</dd></div><div><dt class="text-xs font-semibold uppercase text-muted-foreground">Status Saat Ini</dt><dd>{{ data.status }}</dd></div></dl></div>
=======
      <div class="mb-6 rounded-xl border bg-muted/30 p-5"><h2 class="mb-4! text-lg!">Ringkasan Pengiriman</h2><dl class="grid grid-cols-1 gap-4 min-[701px]:grid-cols-2"><div><dt class="text-xs font-semibold uppercase text-muted-foreground">ID / Jadwal</dt><dd>{{ data.id }} · {{ data.jadwalId }}</dd></div><div><dt class="text-xs font-semibold uppercase text-muted-foreground">Tanggal Distribusi</dt><dd>{{ data.tanggalDistribusi }}</dd></div><div><dt class="text-xs font-semibold uppercase text-muted-foreground">Dapur</dt><dd>{{ data.dapur.namaDapur }}</dd></div><div><dt class="text-xs font-semibold uppercase text-muted-foreground">Sekolah</dt><dd>{{ data.sekolah.namaSekolah }}</dd></div><div><dt class="text-xs font-semibold uppercase text-muted-foreground">Alamat Sekolah</dt><dd>{{ data.sekolah.alamat || '—' }}</dd></div><div><dt class="text-xs font-semibold uppercase text-muted-foreground">Kontak Sekolah</dt><dd>{{ data.sekolah.namaKontak || '—' }}<span v-if="data.sekolah.teleponKontak"> · {{ data.sekolah.teleponKontak }}</span></dd></div><div><dt class="text-xs font-semibold uppercase text-muted-foreground">Jumlah Porsi</dt><dd>{{ data.jumlahPorsiDikirim.toLocaleString('id-ID') }}</dd></div><div><dt class="text-xs font-semibold uppercase text-muted-foreground">Status Saat Ini</dt><dd>{{ data.status }}</dd></div></dl></div>
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
      <form class="grid max-w-2xl grid-cols-12 gap-5" @submit.prevent="jenis === 'GAGAL' ? (konfirmasiGagal = true) : simpan()">
        <p v-if="galat" class="pesan-galat col-span-12" role="alert">{{ galat }}</p>
        <template v-if="jenis === 'BERANGKAT'"><div class="col-span-12 grid gap-2"><Label for="kurir-pengiriman">Kurir</Label><NativeSelect id="kurir-pengiriman" v-model="kurirId" required><option value="" disabled>Pilih kurir</option><option v-for="k in kurir" :key="k.id" :value="k.id">{{ k.nama }}</option></NativeSelect></div><div class="col-span-12 grid gap-2"><Label for="waktu-berangkat">Tanggal dan waktu berangkat</Label><Input id="waktu-berangkat" v-model="waktu" type="datetime-local" :min="tanggalDistribusi ? `${tanggalDistribusi}T00:00` : undefined" :max="tanggalDistribusi ? `${tanggalDistribusi}T23:59` : undefined" required /><p v-if="tanggalDistribusi" class="text-xs text-muted-foreground">Harus berada pada tanggal distribusi ({{ tanggalDistribusi }}).</p></div><p class="col-span-12 text-sm text-muted-foreground">Batas waktu tiba (pratinjau, berangkat + 240 menit): <strong>{{ batasTiba || '—' }}</strong>. Kode konfirmasi dibuat setelah disimpan.</p></template>
        <div v-else class="col-span-12 grid gap-2"><Label for="alasan-gagal-page">Alasan kegagalan</Label><Textarea id="alasan-gagal-page" v-model="alasan" rows="4" maxlength="500" required /></div>
<<<<<<< HEAD
        <div class="col-span-12 flex justify-end gap-3"><Button as-child variant="outline"><RouterLink :to="`/mbg3/pengiriman?detail=${id}`">Batal</RouterLink></Button><Button type="submit" :disabled="menyimpan"><Spinner v-if="menyimpan" />{{ menyimpan ? 'Menyimpan…' : 'Simpan' }}</Button></div>
=======
        <div class="col-span-12 flex justify-end gap-3"><Button as-child variant="outline"><RouterLink :to="`/mbg3/pengiriman/${id}`">Batal</RouterLink></Button><Button type="submit" :disabled="menyimpan"><Spinner v-if="menyimpan" />{{ menyimpan ? 'Menyimpan…' : 'Simpan' }}</Button></div>
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
      </form>
    </template>
    <ModalKonfirmasi :tampil="konfirmasiGagal" judul="Tandai pengiriman gagal?" pesan="Status akan menjadi Gagal dan jumlah porsi diterima dicatat 0. Tindakan ini tidak dapat dibatalkan." label-ya="Ya, tandai gagal" bahaya :memproses="menyimpan" @konfirmasi="konfirmasiGagal = false; simpan()" @batal="konfirmasiGagal = false" />
    <ModalFeedback :tampil="berhasil" judul="Berhasil" :pesan="jenis === 'BERANGKAT' ? 'Pengiriman ditandai berangkat dan batas tiba dihitung.' : 'Kegagalan pengiriman telah dicatat.'" label-tombol="Lihat Pengiriman" @tutup="lanjut" />
  </section>
</template>
