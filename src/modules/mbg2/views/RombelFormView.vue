<script setup lang="ts">
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

import { computed, onMounted, reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { ambilDaftarSekolah } from '@/modules/mbg2/api/sekolah'
import { ambilDetailRombel, buatRombel, ubahRombel } from '@/modules/mbg2/api/rombel'
import { ApiError, getErrorMessage } from '@/lib/errorHandler'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import ModalFeedback from '@/components/elements/ModalFeedback.vue'
import ModalKonfirmasi from '@/components/elements/ModalKonfirmasi.vue'
import { labelStatusRombel, opsi } from '@/modules/mbg2/utils/format'
import type {
  RombelDetail,
  RombelForm,
  SekolahRingkasan,
  StatusRombel,
} from '@/modules/mbg2/types/api'

import type { FormRouteProps } from '../types/routes'

const props = defineProps<FormRouteProps & { sekolahIdAwal?: string }>()
const router = useRouter()

const idUbah = computed(() => props.id ?? '')
const mode = computed(() => props.mode)
const sekolahTerkunci = computed(() => mode.value === 'tambah' && props.sekolahIdAwal !== undefined)

const form = reactive<RombelForm>({
  sekolahId: props.sekolahIdAwal ?? '',
  namaRombel: '',
  tingkat: null,
  tahunAjaran: '',
  kuotaPenerima: null,
})
const statusBaru = ref<StatusRombel>('AKTIF')
const rombelLama = ref<RombelDetail | null>(null)
const daftarSekolah = ref<SekolahRingkasan[]>([])

const memuat = ref(true)
const tidakAda = ref(false)
const galatMuat = ref('')
const galatKirim = ref('')
const kesalahan = reactive<Record<string, string>>({})
const mengirim = ref(false)
const konfirmasiTutup = ref(false)
const berhasil = ref(false)
const idHasil = ref('')

async function muatAwal() {
  try {
    if (mode.value === 'tambah') {
      daftarSekolah.value = await ambilDaftarSekolah({ statusMitra: 'AKTIF', jenjang: '', q: '' })
    } else {
      const d = await ambilDetailRombel(idUbah.value)
      rombelLama.value = d
      form.sekolahId = d.sekolahId
      form.namaRombel = d.namaRombel
      form.tingkat = d.tingkat
      form.tahunAjaran = d.tahunAjaran
      form.kuotaPenerima = d.kuotaPenerima
      statusBaru.value = d.status
    }
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) {
      tidakAda.value = true
    } else {
      galatMuat.value = getErrorMessage(e)
    }
  } finally {
    memuat.value = false
  }
}

function validasi(): boolean {
  for (const k of Object.keys(kesalahan)) {
    delete kesalahan[k]
  }
  if (mode.value === 'tambah') {
    if (!form.sekolahId) kesalahan.sekolahId = 'Sekolah wajib dipilih.'
    if (!form.namaRombel.trim()) kesalahan.namaRombel = 'Nama rombel wajib diisi.'
    if (form.tingkat === null || form.tingkat < 1 || form.tingkat > 12)
      kesalahan.tingkat = 'Tingkat harus antara 1 sampai 12.'
    if (!/^\d{4}\/\d{4}$/.test(form.tahunAjaran))
      kesalahan.tahunAjaran = 'Format tahun ajaran 2026/2027.'
    else {
      const [awal, akhir] = form.tahunAjaran.split('/').map(Number)
      if (akhir !== awal! + 1)
        kesalahan.tahunAjaran = 'Tahun akhir harus satu tahun setelah tahun awal.'
    }
  }
  if (form.kuotaPenerima === null || form.kuotaPenerima < 1)
    kesalahan.kuotaPenerima = 'Kuota harus lebih dari 0.'
  else if (
    mode.value === 'ubah' &&
    rombelLama.value &&
    form.kuotaPenerima < rombelLama.value.jumlahPenerimaTerdaftar
  )
    kesalahan.kuotaPenerima = `Kuota tidak boleh kurang dari ${rombelLama.value.jumlahPenerimaTerdaftar} penerima yang sudah terdaftar.`
  return Object.keys(kesalahan).length === 0
}

function ajukan() {
  galatKirim.value = ''
  if (!validasi()) {
    return
  }
  if (
    mode.value === 'ubah' &&
    statusBaru.value === 'DITUTUP' &&
    rombelLama.value?.status === 'AKTIF'
  ) {
    konfirmasiTutup.value = true
    return
  }
  void kirim()
}

async function kirim() {
  konfirmasiTutup.value = false
  mengirim.value = true
  try {
    const hasil =
      mode.value === 'tambah'
        ? await buatRombel({ ...form })
        : await ubahRombel(idUbah.value, form.kuotaPenerima!, statusBaru.value)
    idHasil.value = hasil.id
    berhasil.value = true
  } catch (e) {
    galatKirim.value = getErrorMessage(e)
  } finally {
    mengirim.value = false
  }
}

function lanjut() {
  router.push(`/mbg2/rombel/${idHasil.value}`)
}

onMounted(muatAwal)
</script>

<template>
  <section>
    <KepalaHalaman
      :judul="mode === 'tambah' ? 'Tambah Rombel' : 'Ubah Rombel'"
      :sub="
        mode === 'tambah'
          ? 'Buat rombongan belajar baru.'
          : `Perbarui kuota dan status rombel ${idUbah}.`
      "
    />

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="tidakAda" jenis="kosong" judul="Rombel tidak ditemukan">
      <Button as-child variant="default"><RouterLink to="/mbg2/rombel">Kembali</RouterLink></Button>
    </KeadaanLayar>
    <KeadaanLayar
      v-else-if="galatMuat"
      jenis="galat"
      judul="Data gagal dimuat"
      :pesan="galatMuat"
    />

    <form v-else class="grid gap-5" novalidate @submit.prevent="ajukan">
      <Alert v-if="galatKirim" role="alert" data-uji="galat-form" variant="destructive"
        ><AlertDescription>{{ galatKirim }}</AlertDescription></Alert
      >

      <div class="grid grid-cols-12 gap-6">
        <template v-if="mode === 'tambah'">
          <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
            <Label for="sekolahId">Sekolah</Label>
            <NativeSelect id="sekolahId" v-model="form.sekolahId" :disabled="sekolahTerkunci">
              <option value="">Pilih sekolah</option>
              <option v-for="s in daftarSekolah" :key="s.id" :value="s.id">
                {{ s.namaSekolah }} ({{ s.id }})
              </option>
            </NativeSelect>
            <p v-if="kesalahan.sekolahId" class="text-sm text-destructive">
              {{ kesalahan.sekolahId }}
            </p>
          </div>
          <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
            <Label for="namaRombel">Nama rombel</Label>
            <Input id="namaRombel" v-model="form.namaRombel" />
            <p v-if="kesalahan.namaRombel" class="text-sm text-destructive">
              {{ kesalahan.namaRombel }}
            </p>
          </div>
          <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
            <Label for="tingkat">Tingkat (1-12)</Label>
            <Input id="tingkat" v-model.number="form.tingkat" type="number" min="1" max="12" />
            <p v-if="kesalahan.tingkat" class="text-sm text-destructive">{{ kesalahan.tingkat }}</p>
          </div>
          <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
            <Label for="tahunAjaran">Tahun ajaran</Label>
            <Input id="tahunAjaran" v-model="form.tahunAjaran" placeholder="2026/2027" />
            <p v-if="kesalahan.tahunAjaran" class="text-sm text-destructive">
              {{ kesalahan.tahunAjaran }}
            </p>
          </div>
        </template>
        <template v-else>
          <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
            <Label for="nama-tetap">Nama rombel</Label>
            <Input id="nama-tetap" :model-value="form.namaRombel" disabled />
          </div>
          <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
            <Label for="tahun-tetap">Tahun ajaran</Label>
            <Input id="tahun-tetap" :model-value="form.tahunAjaran" disabled />
          </div>
        </template>

        <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
          <Label for="kuotaPenerima">Kuota penerima</Label>
          <Input id="kuotaPenerima" v-model.number="form.kuotaPenerima" type="number" min="1" />
          <p v-if="kesalahan.kuotaPenerima" class="text-sm text-destructive">
            {{ kesalahan.kuotaPenerima }}
          </p>
        </div>
        <div
          v-if="mode === 'ubah'"
          class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6"
        >
          <Label for="status">Status</Label>
          <NativeSelect id="status" v-model="statusBaru">
            <option v-for="o in opsi(labelStatusRombel)" :key="o.nilai" :value="o.nilai">
              {{ o.label }}
            </option>
          </NativeSelect>
        </div>
      </div>

      <div class="mt-2 flex flex-wrap justify-end gap-3">
        <Button as-child variant="outline"
          ><RouterLink :to="mode === 'ubah' ? `/mbg2/rombel/${idUbah}` : '/mbg2/rombel'"
            >Batal</RouterLink
          ></Button
        >
        <Button type="submit" :disabled="mengirim" :aria-busy="mengirim" variant="default">
          <Spinner v-if="mengirim" />
          {{ mengirim ? 'Menyimpan...' : 'Simpan' }}
        </Button>
      </div>
    </form>

    <ModalKonfirmasi
      :tampil="konfirmasiTutup"
      judul="Tutup rombel?"
      pesan="Menutup rombel akan menonaktifkan semua penerima yang masih berjalan di rombel ini. Tindakan ini tidak bisa dibatalkan otomatis."
      label-ya="Ya, tutup rombel"
      bahaya
      :memproses="mengirim"
      @konfirmasi="kirim"
      @batal="konfirmasiTutup = false"
    />
    <ModalFeedback
      :tampil="berhasil"
      judul="Berhasil"
      :pesan="
        mode === 'tambah' ? 'Rombel baru berhasil ditambahkan.' : 'Rombel berhasil diperbarui.'
      "
      label-tombol="Lihat detail"
      @tutup="lanjut"
    />
  </section>
</template>
