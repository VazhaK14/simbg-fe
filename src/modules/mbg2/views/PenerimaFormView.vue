<script setup lang="ts">
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'

import { computed, onMounted, reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { ambilDetailPenerima, buatPenerima, ubahPenerima } from '@/modules/mbg2/api/penerima'
import { ambilRombelTersedia } from '@/modules/mbg2/api/rombel'
import { ApiError, getErrorMessage } from '@/lib/errorHandler'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import ModalFeedback from '@/components/elements/ModalFeedback.vue'
import ModalKonfirmasi from '@/components/elements/ModalKonfirmasi.vue'
import { todayJakarta } from '@/lib/format'
import { labelJenisKelamin, labelKondisiKhusus, opsi } from '@/modules/mbg2/utils/format'
import type { PenerimaDetail, PenerimaForm, RombelRingkasan } from '@/modules/mbg2/types/api'

import type { FormRouteProps } from '../types/routes'

const props = defineProps<FormRouteProps & { rombelIdAwal?: string }>()
const router = useRouter()

const idUbah = computed(() => props.id ?? '')
const mode = computed(() => props.mode)
const rombelTerkunci = computed(() => mode.value === 'tambah' && props.rombelIdAwal !== undefined)
const hariIni = todayJakarta()

const form = reactive<PenerimaForm>({
  rombelId: props.rombelIdAwal ?? '',
  nama: '',
  nisn: '',
  jenisKelamin: '',
  tanggalLahir: '',
  kondisiKhusus: 'TIDAK_ADA',
  keterangan: '',
})
const lama = ref<PenerimaDetail | null>(null)
const daftarRombel = ref<RombelRingkasan[]>([])

const memuat = ref(true)
const tidakAda = ref(false)
const galatMuat = ref('')
const galatKirim = ref('')
const kesalahan = reactive<Record<string, string>>({})
const mengirim = ref(false)
const tanpaRombel = computed(() => {
  if (mode.value !== 'tambah' || memuat.value || galatMuat.value) {
    return false
  }
  if (rombelTerkunci.value) {
    return !daftarRombel.value.some((r) => r.id === form.rombelId)
  }
  return daftarRombel.value.length === 0
})
const konfirmasiUbahAktif = ref(false)
const berhasil = ref(false)
const idHasil = ref('')

async function muatAwal() {
  try {
    if (mode.value === 'tambah') {
      daftarRombel.value = await ambilRombelTersedia()
    } else {
      const d = await ambilDetailPenerima(idUbah.value)
      lama.value = d
      Object.assign(form, {
        rombelId: d.rombelId,
        nama: d.nama,
        nisn: d.nisn,
        jenisKelamin: d.jenisKelamin,
        tanggalLahir: d.tanggalLahir,
        kondisiKhusus: d.kondisiKhusus,
        keterangan: d.keterangan ?? '',
      })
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
    if (!form.rombelId) kesalahan.rombelId = 'Rombel wajib dipilih.'
    if (!/^\d{10}$/.test(form.nisn)) kesalahan.nisn = 'NISN harus tepat 10 digit angka.'
  }
  if (!form.nama.trim()) kesalahan.nama = 'Nama wajib diisi.'
  if (!form.jenisKelamin) kesalahan.jenisKelamin = 'Jenis kelamin wajib dipilih.'
  if (!form.tanggalLahir) kesalahan.tanggalLahir = 'Tanggal lahir wajib diisi.'
  else if (form.tanggalLahir > hariIni)
    kesalahan.tanggalLahir = 'Tanggal lahir tidak boleh di masa depan.'
  if (form.kondisiKhusus !== 'TIDAK_ADA' && !form.keterangan.trim())
    kesalahan.keterangan = 'Keterangan wajib diisi jika ada kondisi khusus.'
  if (form.keterangan.length > 500) kesalahan.keterangan = 'Keterangan maksimal 500 karakter.'
  return Object.keys(kesalahan).length === 0
}

function ajukan() {
  galatKirim.value = ''
  if (!validasi()) {
    return
  }
  if (mode.value === 'ubah' && lama.value?.status === 'AKTIF') {
    konfirmasiUbahAktif.value = true
    return
  }
  void kirim()
}

async function kirim() {
  konfirmasiUbahAktif.value = false
  mengirim.value = true
  try {
    const hasil =
      mode.value === 'tambah'
        ? await buatPenerima({ ...form })
        : await ubahPenerima(idUbah.value, {
            nama: form.nama,
            jenisKelamin: form.jenisKelamin,
            tanggalLahir: form.tanggalLahir,
            kondisiKhusus: form.kondisiKhusus,
            keterangan: form.keterangan,
          })
    idHasil.value = hasil.id
    berhasil.value = true
  } catch (e) {
    galatKirim.value = getErrorMessage(e)
  } finally {
    mengirim.value = false
  }
}

function lanjut() {
  router.push(`/mbg2/penerima/${idHasil.value}`)
}

onMounted(muatAwal)
</script>

<template>
  <section>
    <KepalaHalaman
      :judul="mode === 'tambah' ? 'Tambah Penerima' : 'Ubah Penerima'"
      :sub="
        mode === 'tambah' ? 'Ajukan penerima manfaat baru.' : `Perbarui data penerima ${idUbah}.`
      "
    />

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="tidakAda" jenis="kosong" judul="Penerima tidak ditemukan">
      <Button as-child variant="default"
        ><RouterLink to="/mbg2/penerima">Kembali</RouterLink></Button
      >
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
      <Alert v-if="tanpaRombel" data-uji="tanpa-rombel"
        ><AlertDescription
          >Belum ada rombel aktif dengan sisa kuota. Tambahkan rombel atau tambah kuota terlebih
          dahulu sebelum mendaftarkan penerima.</AlertDescription
        ></Alert
      >
      <Alert v-if="mode === 'ubah' && lama?.status === 'AKTIF'"
        ><AlertDescription
          >Penerima ini sedang aktif. Menyimpan perubahan akan mengembalikan statusnya ke Diajukan
          untuk diverifikasi ulang.</AlertDescription
        ></Alert
      >

      <div class="grid grid-cols-12 gap-6">
        <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
          <Label for="rombelId">Rombel</Label>
          <NativeSelect
            v-if="mode === 'tambah'"
            id="rombelId"
            v-model="form.rombelId"
            :disabled="rombelTerkunci"
          >
            <option value="">Pilih rombel</option>
            <option v-for="r in daftarRombel" :key="r.id" :value="r.id">
              {{ r.namaRombel }} · {{ r.namaSekolah }} (sisa {{ r.sisaKuota }})
            </option>
          </NativeSelect>
          <Input
            v-else
            id="rombelId"
            :model-value="`${lama?.namaRombel} · ${lama?.namaSekolah}`"
            disabled
          />
          <p v-if="kesalahan.rombelId" class="text-sm text-destructive">{{ kesalahan.rombelId }}</p>
        </div>
        <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
          <Label for="nisn">NISN</Label>
          <Input
            id="nisn"
            v-model="form.nisn"
            inputmode="numeric"
            maxlength="10"
            :disabled="mode === 'ubah'"
          />
          <span v-if="mode === 'ubah'" class="text-[0.8125rem] text-muted-foreground"
            >NISN tidak dapat diubah.</span
          >
          <p v-if="kesalahan.nisn" class="text-sm text-destructive">{{ kesalahan.nisn }}</p>
        </div>
        <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
          <Label for="nama">Nama lengkap</Label>
          <Input id="nama" v-model="form.nama" />
          <p v-if="kesalahan.nama" class="text-sm text-destructive">{{ kesalahan.nama }}</p>
        </div>
        <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
          <Label for="jenisKelamin">Jenis kelamin</Label>
          <NativeSelect id="jenisKelamin" v-model="form.jenisKelamin">
            <option value="">Pilih jenis kelamin</option>
            <option v-for="o in opsi(labelJenisKelamin)" :key="o.nilai" :value="o.nilai">
              {{ o.label }}
            </option>
          </NativeSelect>
          <p v-if="kesalahan.jenisKelamin" class="text-sm text-destructive">
            {{ kesalahan.jenisKelamin }}
          </p>
        </div>
        <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
          <Label for="tanggalLahir">Tanggal lahir</Label>
          <Input id="tanggalLahir" v-model="form.tanggalLahir" type="date" :max="hariIni" />
          <p v-if="kesalahan.tanggalLahir" class="text-sm text-destructive">
            {{ kesalahan.tanggalLahir }}
          </p>
        </div>
        <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
          <Label for="kondisiKhusus">Kondisi khusus</Label>
          <NativeSelect id="kondisiKhusus" v-model="form.kondisiKhusus">
            <option v-for="o in opsi(labelKondisiKhusus)" :key="o.nilai" :value="o.nilai">
              {{ o.label }}
            </option>
          </NativeSelect>
        </div>
        <div class="grid min-w-0 content-start gap-2.5 col-span-12">
          <Label for="keterangan">
            Keterangan{{ form.kondisiKhusus !== 'TIDAK_ADA' ? ' (wajib)' : ' (opsional)' }}
          </Label>
          <Textarea id="keterangan" v-model="form.keterangan" rows="3" maxlength="500"></Textarea>
          <span class="text-[0.8125rem] text-muted-foreground"
            >{{ form.keterangan.length }} / 500</span
          >
          <p v-if="kesalahan.keterangan" class="text-sm text-destructive">
            {{ kesalahan.keterangan }}
          </p>
        </div>
      </div>

      <div class="mt-2 flex flex-wrap justify-end gap-3">
        <Button as-child variant="outline"
          ><RouterLink :to="mode === 'ubah' ? `/mbg2/penerima/${idUbah}` : '/mbg2/penerima'"
            >Batal</RouterLink
          ></Button
        >
        <Button
          type="submit"
          :disabled="mengirim || tanpaRombel"
          :aria-busy="mengirim"
          variant="default"
        >
          <Spinner v-if="mengirim" />
          {{ mengirim ? 'Menyimpan...' : 'Simpan' }}
        </Button>
      </div>
    </form>

    <ModalKonfirmasi
      :tampil="konfirmasiUbahAktif"
      judul="Simpan perubahan?"
      pesan="Status penerima akan kembali ke Diajukan dan harus diverifikasi ulang sebelum aktif lagi."
      label-ya="Ya, simpan"
      bahaya
      :memproses="mengirim"
      @konfirmasi="kirim"
      @batal="konfirmasiUbahAktif = false"
    />
    <ModalFeedback
      :tampil="berhasil"
      judul="Berhasil"
      :pesan="
        mode === 'tambah'
          ? 'Pengajuan penerima berhasil dibuat.'
          : 'Data penerima berhasil diperbarui.'
      "
      label-tombol="Lihat detail"
      @tutup="lanjut"
    />
  </section>
</template>
