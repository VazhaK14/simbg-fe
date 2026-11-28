<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { ambilJadwal, ambilDetailJadwal, ambilSekolah, buatAlokasi, type Jadwal, type JadwalDetail, type Sekolah } from '../api'
import { getErrorMessage } from '@/lib/errorHandler'

const router = useRouter(); const route = useRoute(); const jadwalTerkunci = computed(() => Boolean(route.query.jadwalId)); const jadwalList = ref<Jadwal[]>([]); const jadwalId = ref(''); const jadwal = ref<JadwalDetail | null>(null)
const sekolah = ref<Sekolah[]>([]); const sekolahId = ref(''); const jumlah = ref(0); const memuat = ref(true); const menyimpan = ref(false); const galat = ref(''); const info = ref('')
const sekolahCocok = computed(() => sekolah.value.filter(s => s.status === 'AKTIF' && s.dapur?.id === jadwal.value?.dapur?.id && s.kebutuhanPorsiHarian && !jadwal.value?.pengiriman.some(p => p.sekolah.id === s.id)))
const sekolahDipilih = computed(() => sekolahCocok.value.find(s => s.id === sekolahId.value))
async function pilihJadwal() { jadwal.value = null; sekolahId.value = ''; jumlah.value = 0; if (!jadwalId.value) return; try { jadwal.value = await ambilDetailJadwal(jadwalId.value) } catch (e) { galat.value = getErrorMessage(e) } }
function pilihSekolah() { jumlah.value = sekolahDipilih.value?.kebutuhanPorsiHarian ?? 0 }
async function muat() { memuat.value = true; try { const [j, s] = await Promise.all([ambilJadwal({ status: 'DRAF' }), ambilSekolah({ status: 'AKTIF', penugasan: 'SUDAH_DITUGASKAN' })]); jadwalList.value = j; sekolah.value = s; const awal = route.query.jadwalId ? String(route.query.jadwalId) : ''; if (awal) { jadwalId.value = awal; await pilihJadwal() } } catch (e) { galat.value = getErrorMessage(e) } finally { memuat.value = false } }
async function simpan() { if (!jadwal.value) return; menyimpan.value = true; galat.value = ''; info.value = ''; try { await buatAlokasi(jadwal.value.id, sekolahId.value, jumlah.value); info.value = 'Alokasi berhasil dibuat.'; await router.replace(`/mbg3/jadwal/${jadwal.value.id}`) } catch (e) { galat.value = getErrorMessage(e) } finally { menyimpan.value = false } }
onMounted(muat)
</script>

<template>
  <section>
    <KepalaHalaman judul="Buat Alokasi Pengiriman" sub="Pilih jadwal DRAF, lalu tambahkan sekolah yang dilayani dapur tersebut.">
      <Button as-child variant="outline"><RouterLink to="/mbg3/pengiriman">Kembali ke Pengiriman</RouterLink></Button>
    </KepalaHalaman>
    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <form v-else class="grid grid-cols-12 gap-5" @submit.prevent="simpan">
      <p v-if="galat" class="pesan-galat col-span-12" role="alert">{{ galat }}</p><p v-if="info" class="pesan-info col-span-12" role="status">{{ info }}</p>
      <div class="col-span-12 grid gap-2"><Label for="jadwal-alokasi">Jadwal DRAF</Label><NativeSelect id="jadwal-alokasi" v-model="jadwalId" required :disabled="jadwalTerkunci" @change="pilihJadwal"><option value="" disabled>Pilih jadwal</option><option v-for="j in jadwalList" :key="j.id" :value="j.id">{{ j.id }}, {{ j.namaDapur }}, {{ j.tanggalDistribusi }} (sisa {{ j.sisaPorsi.toLocaleString('id-ID') }} porsi)</option></NativeSelect></div>
      <template v-if="jadwal">
        <div class="col-span-12 rounded-xl border bg-muted/30 p-4 text-sm"><strong>{{ jadwal.dapur.namaDapur }}</strong> · {{ jadwal.tanggalDistribusi }} · Sisa kapasitas {{ jadwal.sisaPorsi.toLocaleString('id-ID') }} porsi</div>
        <div class="col-span-12 grid gap-2"><Label for="sekolah-alokasi">Sekolah yang dilayani dapur</Label><NativeSelect id="sekolah-alokasi" v-model="sekolahId" required @change="pilihSekolah"><option value="" disabled>Pilih sekolah</option><option v-for="s in sekolahCocok" :key="s.id" :value="s.id">{{ s.namaSekolah }} · kebutuhan {{ s.kebutuhanPorsiHarian?.toLocaleString('id-ID') }} porsi/hari</option></NativeSelect><p v-if="!sekolahCocok.length" class="text-sm text-muted-foreground">Tidak ada sekolah yang memenuhi syarat untuk jadwal ini.</p></div>
        <div class="col-span-12 grid gap-2 min-[701px]:col-span-6"><Label for="jumlah-porsi">Jumlah porsi dialokasikan</Label><Input id="jumlah-porsi" v-model.number="jumlah" type="number" min="1" :max="jadwal.sisaPorsi" required /></div>
        <div class="col-span-12 flex justify-end gap-3"><Button as-child variant="outline"><RouterLink :to="jadwalTerkunci ? `/mbg3/jadwal/${String(route.query.jadwalId)}` : '/mbg3/pengiriman'">Batal</RouterLink></Button><Button type="submit" :disabled="menyimpan || !sekolahId">{{ menyimpan ? 'Menyimpan…' : 'Simpan Alokasi' }}</Button></div>
      </template>
    </form>
  </section>
</template>
