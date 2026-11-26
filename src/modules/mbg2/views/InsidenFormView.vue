<script setup lang="ts">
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
    form.jumlahTerdampak === null ||
    !Number.isInteger(form.jumlahTerdampak) ||
    form.jumlahTerdampak < 1
  )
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

    <form v-else class="formulir" novalidate @submit.prevent="kirim">
      <p v-if="galatKirim" class="pesan-galat" role="alert" data-uji="galat-form">
        {{ galatKirim }}
      </p>

      <div class="tata-grid">
        <div class="bidang kolom-6">
          <Label for="sekolahId">Sekolah</Label>
          <NativeSelect id="sekolahId" v-model="form.sekolahId">
            <option value="">Pilih sekolah</option>
            <option v-for="s in daftarSekolah" :key="s.id" :value="s.id">
              {{ s.namaSekolah }} ({{ s.npsn }})
            </option>
          </NativeSelect>
          <span v-if="kesalahan.sekolahId" class="pesan-galat">{{ kesalahan.sekolahId }}</span>
        </div>
        <div class="bidang kolom-6">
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
          <span v-if="infoPengiriman" class="bidang__catatan" data-uji="info-pengiriman">{{
            infoPengiriman
          }}</span>
        </div>
        <div class="bidang kolom-6">
          <Label for="tanggalKejadian">Tanggal kejadian</Label>
          <Input id="tanggalKejadian" v-model="form.tanggalKejadian" type="date" :max="hariIni" />
          <span v-if="kesalahan.tanggalKejadian" class="pesan-galat">{{
            kesalahan.tanggalKejadian
          }}</span>
        </div>
        <div class="bidang kolom-6">
          <Label for="jumlahTerdampak">Jumlah terdampak</Label>
          <Input
            id="jumlahTerdampak"
            v-model.number="form.jumlahTerdampak"
            type="number"
            min="1"
            inputmode="numeric"
          />
          <span v-if="kesalahan.jumlahTerdampak" class="pesan-galat">{{
            kesalahan.jumlahTerdampak
          }}</span>
        </div>
        <div class="bidang kolom-6">
          <Label for="jenis">Jenis insiden</Label>
          <NativeSelect id="jenis" v-model="form.jenis">
            <option value="">Pilih jenis</option>
            <option v-for="o in opsi(labelJenisInsiden)" :key="o.nilai" :value="o.nilai">
              {{ o.label }}
            </option>
          </NativeSelect>
          <span v-if="kesalahan.jenis" class="pesan-galat">{{ kesalahan.jenis }}</span>
        </div>
        <div class="bidang kolom-6">
          <Label for="tingkatKeparahan">Tingkat keparahan</Label>
          <NativeSelect id="tingkatKeparahan" v-model="form.tingkatKeparahan">
            <option value="">Pilih tingkat</option>
            <option v-for="o in opsi(labelTingkatKeparahan)" :key="o.nilai" :value="o.nilai">
              {{ o.label }}
            </option>
          </NativeSelect>
          <span v-if="kesalahan.tingkatKeparahan" class="pesan-galat">{{
            kesalahan.tingkatKeparahan
          }}</span>
        </div>
        <div class="bidang kolom-12">
          <Label for="deskripsi">Deskripsi</Label>
          <Textarea id="deskripsi" v-model="form.deskripsi" rows="4" maxlength="1000"></Textarea>
          <span class="bidang__catatan">{{ form.deskripsi.length }} / 1000</span>
          <span v-if="kesalahan.deskripsi" class="pesan-galat">{{ kesalahan.deskripsi }}</span>
        </div>
      </div>

      <div class="formulir__aksi">
        <Button as-child variant="outline"><RouterLink to="/mbg2/insiden">Cancel</RouterLink></Button>
        <Button type="submit" :disabled="mengirim" :aria-busy="mengirim" variant="default">
          <Spinner v-if="mengirim" />
          {{ mengirim ? 'Menyimpan...' : 'Save' }}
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
