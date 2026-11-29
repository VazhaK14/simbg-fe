<script setup lang="ts">
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'

import { onMounted, reactive, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { ambilPengirimanTersedia, buatInsiden } from '@/modules/mbg2/api/insiden'
import { ambilDaftarSekolah } from '@/modules/mbg2/api/sekolah'
import { getErrorMessage } from '@/lib/errorHandler'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import ModalFeedback from '@/components/elements/ModalFeedback.vue'
import { formatDate, todayJakarta } from '@/lib/format'
import { labelJenisInsiden, labelTingkatKeparahan, opsi } from '@/modules/mbg2/utils/format'
import type { InsidenForm, PengirimanTersedia, SekolahRingkasan } from '@/modules/mbg2/types/api'

const router = useRouter()
const hariIni = todayJakarta()

const form = reactive<InsidenForm>({
  sekolahId: '',
  tanggalKejadian: '',
  jenis: '',
  tingkatKeparahan: '',
  jumlahTerdampak: null,
  deskripsi: '',
  pengirimanId: '',
})
const daftarSekolah = ref<SekolahRingkasan[]>([])
const daftarPengiriman = ref<PengirimanTersedia[]>([])
const memuat = ref(true)
const galatMuat = ref('')
const galatKirim = ref('')
const infoPengiriman = ref('')
const memuatPengiriman = ref(false)
const kesalahan = reactive<Record<string, string>>({})
const mengirim = ref(false)
const berhasil = ref(false)
const idHasil = ref('')

async function muatAwal() {
  try {
    const semua = await ambilDaftarSekolah({ statusMitra: 'AKTIF', jenjang: '', q: '' })
    daftarSekolah.value = semua
    if (semua.length === 1) form.sekolahId = semua[0]!.id
  } catch (e) {
    galatMuat.value = getErrorMessage(e)
  } finally {
    memuat.value = false
  }
}

async function muatPengiriman(sekolahId: string) {
  daftarPengiriman.value = []
  form.pengirimanId = ''
  infoPengiriman.value = ''
  if (!sekolahId) return
  memuatPengiriman.value = true
  try {
    daftarPengiriman.value = await ambilPengirimanTersedia(sekolahId)
    if (daftarPengiriman.value.length === 0) {
      infoPengiriman.value =
        'Tidak ada pengiriman dalam 30 hari terakhir. Laporan tetap dapat dikirim tanpa pengiriman.'
    }
  } catch {
    infoPengiriman.value =
      'Data pengiriman tidak tersedia saat ini. Laporan tetap dapat dikirim tanpa pengiriman.'
  } finally {
    memuatPengiriman.value = false
  }
}

watch(
  () => form.sekolahId,
  (id) => {
    void muatPengiriman(id)
  },
)

function validasi(): boolean {
  for (const k of Object.keys(kesalahan)) delete kesalahan[k]
  if (!form.sekolahId) kesalahan.sekolahId = 'Sekolah wajib dipilih.'
  if (!form.tanggalKejadian) kesalahan.tanggalKejadian = 'Tanggal kejadian wajib diisi.'
  else if (form.tanggalKejadian > hariIni)
    kesalahan.tanggalKejadian = 'Tanggal kejadian tidak boleh di masa depan.'
  if (!form.jenis) kesalahan.jenis = 'Jenis insiden wajib dipilih.'
  if (!form.tingkatKeparahan) kesalahan.tingkatKeparahan = 'Tingkat keparahan wajib dipilih.'
  if (
    form.jumlahTerdampak !== null &&
    typeof form.jumlahTerdampak === 'number' &&
    !Number.isInteger(form.jumlahTerdampak)
  )
    kesalahan.jumlahTerdampak = 'Jumlah terdampak harus berupa bilangan bulat.'
  else if (form.jumlahTerdampak === null || form.jumlahTerdampak < 1)
    kesalahan.jumlahTerdampak = 'Jumlah terdampak harus lebih dari 0.'
  if (!form.deskripsi.trim()) kesalahan.deskripsi = 'Deskripsi wajib diisi.'
  else if (form.deskripsi.length > 1000) kesalahan.deskripsi = 'Deskripsi maksimal 1000 karakter.'
  return Object.keys(kesalahan).length === 0
}

async function kirim() {
  galatKirim.value = ''
  if (!validasi()) return
  mengirim.value = true
  try {
    const hasil = await buatInsiden({ ...form })
    idHasil.value = hasil.id
    berhasil.value = true
  } catch (e) {
    galatKirim.value = getErrorMessage(e)
  } finally {
    mengirim.value = false
  }
}

function lanjut() {
  void router.push(`/mbg2/insiden/${idHasil.value}`)
}

onMounted(muatAwal)
</script>

<template>
  <section>
    <KepalaHalaman judul="Lapor Insiden" sub="Laporkan insiden keamanan pangan di sekolah." />

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar
      v-else-if="galatMuat"
      jenis="galat"
      judul="Data sekolah gagal dimuat"
      :pesan="galatMuat"
    />

    <form v-else class="grid gap-5" novalidate @submit.prevent="kirim">
      <Alert v-if="galatKirim" role="alert" data-uji="galat-form" variant="destructive"
        ><AlertDescription>{{ galatKirim }}</AlertDescription></Alert
      >

      <div class="grid grid-cols-12 gap-6">
        <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
          <Label for="sekolahId">Sekolah</Label>
          <NativeSelect id="sekolahId" v-model="form.sekolahId">
            <option value="">Pilih sekolah</option>
            <option v-for="s in daftarSekolah" :key="s.id" :value="s.id">
              {{ s.namaSekolah }} ({{ s.npsn }})
            </option>
          </NativeSelect>
          <p v-if="kesalahan.sekolahId" class="text-sm text-destructive">
            {{ kesalahan.sekolahId }}
          </p>
        </div>
        <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
          <Label for="pengirimanId">Pengiriman (opsional)</Label>
          <NativeSelect
            id="pengirimanId"
            v-model="form.pengirimanId"
            :disabled="memuatPengiriman || daftarPengiriman.length === 0"
          >
            <option value="">Tanpa pengiriman</option>
            <option v-for="p in daftarPengiriman" :key="p.id" :value="p.id">
              {{ formatDate(p.tanggalDistribusi) }} · {{ p.namaDapur ?? '-' }} · {{ p.status }}
            </option>
          </NativeSelect>
          <span
            v-if="infoPengiriman"
            class="text-[0.8125rem] text-muted-foreground"
            data-uji="info-pengiriman"
            >{{ infoPengiriman }}</span
          >
        </div>
        <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
          <Label for="tanggalKejadian">Tanggal kejadian</Label>
          <Input id="tanggalKejadian" v-model="form.tanggalKejadian" type="date" :max="hariIni" />
          <p v-if="kesalahan.tanggalKejadian" class="text-sm text-destructive">
            {{ kesalahan.tanggalKejadian }}
          </p>
        </div>
        <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
          <Label for="jumlahTerdampak">Jumlah terdampak</Label>
          <Input
            id="jumlahTerdampak"
            v-model.number="form.jumlahTerdampak"
            type="number"
            min="1"
            inputmode="numeric"
          />
          <p v-if="kesalahan.jumlahTerdampak" class="text-sm text-destructive">
            {{ kesalahan.jumlahTerdampak }}
          </p>
        </div>
        <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
          <Label for="jenis">Jenis insiden</Label>
          <NativeSelect id="jenis" v-model="form.jenis">
            <option value="">Pilih jenis</option>
            <option v-for="o in opsi(labelJenisInsiden)" :key="o.nilai" :value="o.nilai">
              {{ o.label }}
            </option>
          </NativeSelect>
          <p v-if="kesalahan.jenis" class="text-sm text-destructive">{{ kesalahan.jenis }}</p>
        </div>
        <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
          <Label for="tingkatKeparahan">Tingkat keparahan</Label>
          <NativeSelect id="tingkatKeparahan" v-model="form.tingkatKeparahan">
            <option value="">Pilih tingkat</option>
            <option v-for="o in opsi(labelTingkatKeparahan)" :key="o.nilai" :value="o.nilai">
              {{ o.label }}
            </option>
          </NativeSelect>
          <p v-if="kesalahan.tingkatKeparahan" class="text-sm text-destructive">
            {{ kesalahan.tingkatKeparahan }}
          </p>
        </div>
        <div class="grid min-w-0 content-start gap-2.5 col-span-12">
          <Label for="deskripsi">Deskripsi</Label>
          <Textarea id="deskripsi" v-model="form.deskripsi" rows="4" maxlength="1000"></Textarea>
          <span class="text-[0.8125rem] text-muted-foreground"
            >{{ form.deskripsi.length }} / 1000</span
          >
          <p v-if="kesalahan.deskripsi" class="text-sm text-destructive">
            {{ kesalahan.deskripsi }}
          </p>
        </div>
      </div>

      <div class="mt-2 flex flex-wrap justify-end gap-3">
        <Button as-child variant="outline"
          ><RouterLink to="/mbg2/insiden">Batal</RouterLink></Button
        >
        <Button type="submit" :disabled="mengirim" :aria-busy="mengirim" variant="default">
          <Spinner v-if="mengirim" />
          {{ mengirim ? 'Menyimpan...' : 'Simpan' }}
        </Button>
      </div>
    </form>

    <ModalFeedback
      :tampil="berhasil"
      judul="Berhasil"
      pesan="Laporan insiden berhasil dibuat."
      label-tombol="Lihat detail"
      @tutup="lanjut"
    />
  </section>
</template>
