<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Spinner } from '@/components/ui/spinner'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import ModalFeedback from '@/components/elements/ModalFeedback.vue'
import { ambilDapur, ambilDetailSekolah, ubahSekolah, type Dapur, type SekolahDetail } from '../api'
import { getErrorMessage } from '@/lib/errorHandler'

const route = useRoute(); const router = useRouter(); const id = computed(() => String(route.params.id))
const sekolah = ref<SekolahDetail | null>(null); const dapur = ref<Dapur[]>([]); const dapurId = ref('')
const form = reactive({ kebutuhanPorsiHarian: 1, namaKontak: '', teleponKontak: '' })
const memuat = ref(true); const mengirim = ref(false); const galat = ref(''); const berhasil = ref(false)
const dapurTerpilih = computed(() => dapur.value.find(d => d.id === dapurId.value))
async function muat() {
  memuat.value = true; galat.value = ''
  try {
    const [s, ds] = await Promise.all([ambilDetailSekolah(id.value), ambilDapur()])
    sekolah.value = s; dapur.value = ds.filter(d => d.status === 'AKTIF')
    dapurId.value = s.dapur?.id ?? ''
    form.kebutuhanPorsiHarian = s.kebutuhanPorsiHarian ?? 1
    form.namaKontak = s.namaKontak ?? ''; form.teleponKontak = s.teleponKontak ?? ''
  } catch (error) { galat.value = getErrorMessage(error) }
  finally { memuat.value = false }
}
async function simpan() {
  if (!sekolah.value) return
  galat.value = ''; mengirim.value = true
  try {
    await ubahSekolah({ id: sekolah.value.id, dapurId: dapurId.value, ...form })
    berhasil.value = true
  } catch (error) { galat.value = getErrorMessage(error) }
  finally { mengirim.value = false }
}
function lanjut() { void router.replace(`/mbg3/sekolah/${id.value}`) }
onMounted(muat)
</script>

<template>
  <section>
    <KepalaHalaman judul="Ubah Penugasan Sekolah" sub="Identitas sekolah berasal dari MBG2 dan hanya ditampilkan untuk referensi.">
      <Button as-child variant="outline"><RouterLink :to="`/mbg3/sekolah/${id}`">Batal</RouterLink></Button>
    </KepalaHalaman>
    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <template v-else-if="sekolah">
      <p v-if="galat" class="pesan-galat mb-5" role="alert">{{ galat }}</p>
      <div class="mb-6 rounded-xl border bg-muted/30 p-5">
        <h2 class="mb-4! text-lg!">Identitas Sekolah</h2>
        <dl class="grid grid-cols-1 gap-4 min-[701px]:grid-cols-2">
          <div><dt class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">ID Sekolah</dt><dd>{{ sekolah.id }}</dd></div><div><dt class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">NPSN</dt><dd>{{ sekolah.npsn }}</dd></div>
          <div><dt class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Nama</dt><dd>{{ sekolah.namaSekolah }}</dd></div><div><dt class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Jenjang</dt><dd>{{ sekolah.jenjang }}</dd></div>
          <div class="min-[701px]:col-span-2"><dt class="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Alamat</dt><dd>{{ sekolah.alamat }}</dd></div>
        </dl>
      </div>
      <form class="grid grid-cols-12 gap-5" @submit.prevent="simpan">
        <div class="col-span-12 grid gap-2"><Label for="dapur-sekolah-form">Dapur yang melayani</Label><NativeSelect id="dapur-sekolah-form" v-model="dapurId" required><option value="" disabled>Pilih dapur aktif</option><option v-for="d in dapur" :key="d.id" :value="d.id">{{ d.namaDapur }} · Kapasitas {{ d.kapasitasProduksiHarian?.toLocaleString('id-ID') }} porsi/hari</option></NativeSelect><p v-if="dapurTerpilih" class="text-sm text-muted-foreground">Kapasitas produksi dapur: {{ dapurTerpilih.kapasitasProduksiHarian?.toLocaleString('id-ID') }} porsi per hari.</p></div>
        <div class="col-span-12 min-[701px]:col-span-6 grid gap-2"><Label for="kebutuhan-porsi">Kebutuhan porsi harian</Label><Input id="kebutuhan-porsi" v-model.number="form.kebutuhanPorsiHarian" type="number" min="1" :max="dapurTerpilih?.kapasitasProduksiHarian" required /></div>
        <div class="col-span-12 min-[701px]:col-span-6 grid gap-2"><Label for="nama-kontak">Nama kontak</Label><Input id="nama-kontak" v-model="form.namaKontak" required /></div>
        <div class="col-span-12 min-[701px]:col-span-6 grid gap-2"><Label for="telepon-kontak">Telepon kontak</Label><Input id="telepon-kontak" v-model="form.teleponKontak" type="tel" required /></div>
<<<<<<< HEAD
        <p v-if="galat" class="pesan-galat col-span-12" role="alert">{{ galat }}</p>
=======
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
        <div class="col-span-12 mt-2 flex justify-end gap-3"><Button as-child variant="outline"><RouterLink :to="`/mbg3/sekolah/${id}`">Cancel</RouterLink></Button><Button type="submit" :disabled="mengirim || !dapurId"><Spinner v-if="mengirim" />{{ mengirim ? 'Menyimpan…' : 'Save' }}</Button></div>
      </form>
    </template>
    <ModalFeedback :tampil="berhasil" judul="Berhasil" pesan="Penugasan dan konfigurasi sekolah berhasil diperbarui." label-tombol="Lihat detail sekolah" @tutup="lanjut" />
  </section>
</template>
