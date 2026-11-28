<script setup lang="ts">
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { Button } from '@/components/ui/button'

import { computed, onMounted, reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import {
  ambilDetailSekolah,
  ambilOpsiOperator,
  buatSekolah,
  ubahSekolah,
} from '@/modules/mbg2/api/sekolah'
import { ApiError, getErrorMessage } from '@/lib/errorHandler'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import ModalFeedback from '@/components/elements/ModalFeedback.vue'
import WilayahSelect from '@/modules/mbg2/components/WilayahSelect.vue'
import { todayJakarta } from '@/lib/format'
import { labelJenjang, opsi } from '@/modules/mbg2/utils/format'
import type { OpsiOperator, SekolahForm } from '@/modules/mbg2/types/api'

import type { FormRouteProps } from '../types/routes'

const props = defineProps<FormRouteProps>()
const router = useRouter()

const idUbah = computed(() => props.id ?? '')
const mode = computed(() => props.mode)
const hariIni = todayJakarta()

const form = reactive<SekolahForm>({
  npsn: '',
  namaSekolah: '',
  jenjang: '',
  provinsi: '',
  kota: '',
  kecamatan: '',
  desa: '',
  jalan: '',
  namaKepalaSekolah: '',
  teleponSekolah: '',
  tanggalBergabung: '',
  operatorSekolahId: '',
})

const opsiOperator = ref<OpsiOperator[]>([])
const operatorGagal = ref(false)
const operatorMemuat = ref(true)
const operatorSaatIni = ref<OpsiOperator | null>(null)

const daftarOperator = computed(() => {
  const saatIni = operatorSaatIni.value
  if (saatIni && !opsiOperator.value.some((o) => o.id === saatIni.id)) {
    return [saatIni, ...opsiOperator.value]
  }
  return opsiOperator.value
})

async function muatOperator() {
  try {
    opsiOperator.value = await ambilOpsiOperator()
  } catch {
    operatorGagal.value = true
  } finally {
    operatorMemuat.value = false
  }
}

const memuat = ref(mode.value === 'ubah')
const siap = ref(mode.value === 'tambah')
const tidakAda = ref(false)
const galatMuat = ref('')
const galatKirim = ref('')
const peringatan = ref('')
const kesalahan = reactive<Record<string, string>>({})
const mengirim = ref(false)
const berhasil = ref(false)
const idHasil = ref('')

async function muatAwal() {
  if (mode.value !== 'ubah') {
    return
  }
  try {
    const d = await ambilDetailSekolah(idUbah.value)
    Object.assign(form, {
      npsn: d.npsn,
      namaSekolah: d.namaSekolah,
      jenjang: d.jenjang,
      provinsi: d.provinsi,
      kota: d.kota,
      kecamatan: d.kecamatan,
      desa: d.desa,
      jalan: d.jalan,
      namaKepalaSekolah: d.namaKepalaSekolah,
      teleponSekolah: d.teleponSekolah,
      tanggalBergabung: d.tanggalBergabung,
      operatorSekolahId: d.operatorSekolahId ?? '',
    })
    operatorSaatIni.value =
      d.operatorSekolahId && d.namaOperator && d.namaOperator !== '-'
        ? { id: d.operatorSekolahId, nama: d.namaOperator }
        : null
    siap.value = true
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
  if (mode.value === 'tambah' && !/^\d{8}$/.test(form.npsn)) {
    kesalahan.npsn = 'NPSN harus tepat 8 digit angka.'
  }
  if (!form.namaSekolah.trim()) kesalahan.namaSekolah = 'Nama sekolah wajib diisi.'
  if (!form.jenjang) kesalahan.jenjang = 'Jenjang wajib dipilih.'
  if (!form.provinsi) kesalahan.wilayah = 'Provinsi, kota, kecamatan, dan desa wajib dipilih.'
  else if (!form.kota || !form.kecamatan || !form.desa)
    kesalahan.wilayah = 'Provinsi, kota, kecamatan, dan desa wajib dipilih.'
  if (!form.jalan.trim()) kesalahan.jalan = 'Alamat jalan wajib diisi.'
  if (!form.namaKepalaSekolah.trim())
    kesalahan.namaKepalaSekolah = 'Nama kepala sekolah wajib diisi.'
  if (!form.teleponSekolah.trim()) kesalahan.teleponSekolah = 'Telepon sekolah wajib diisi.'
  if (!form.tanggalBergabung) kesalahan.tanggalBergabung = 'Tanggal bergabung wajib diisi.'
  else if (form.tanggalBergabung > hariIni)
    kesalahan.tanggalBergabung = 'Tanggal bergabung tidak boleh di masa depan.'
  return Object.keys(kesalahan).length === 0
}

async function kirim() {
  galatKirim.value = ''
  if (!validasi()) {
    return
  }
  mengirim.value = true
  try {
    const hasil =
      mode.value === 'tambah'
        ? await buatSekolah({ ...form })
        : await ubahSekolah(idUbah.value, {
            namaSekolah: form.namaSekolah,
            jenjang: form.jenjang,
            provinsi: form.provinsi,
            kota: form.kota,
            kecamatan: form.kecamatan,
            desa: form.desa,
            jalan: form.jalan,
            namaKepalaSekolah: form.namaKepalaSekolah,
            teleponSekolah: form.teleponSekolah,
            tanggalBergabung: form.tanggalBergabung,
            operatorSekolahId: form.operatorSekolahId,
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
  router.push(`/mbg2/sekolah/${idHasil.value}`)
}

onMounted(() => {
  muatAwal()
  muatOperator()
})
</script>

<template>
  <section>
    <KepalaHalaman
      :judul="mode === 'tambah' ? 'Tambah Sekolah' : 'Ubah Sekolah'"
      :sub="
        mode === 'tambah'
          ? 'Daftarkan sekolah baru sebagai mitra.'
          : `Perbarui data sekolah ${idUbah}.`
      "
    />

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="tidakAda" jenis="kosong" judul="Sekolah tidak ditemukan">
      <Button as-child variant="default"
        ><RouterLink to="/mbg2/sekolah">Kembali</RouterLink></Button
      >
    </KeadaanLayar>
    <KeadaanLayar
      v-else-if="galatMuat"
      jenis="galat"
      judul="Data sekolah gagal dimuat"
      :pesan="galatMuat"
    />

    <form v-else-if="siap" class="grid gap-5" novalidate @submit.prevent="kirim">
      <Alert v-if="galatKirim" role="alert" data-uji="galat-form" variant="destructive"
        ><AlertDescription>{{ galatKirim }}</AlertDescription></Alert
      >
      <Alert v-if="peringatan" data-uji="peringatan-wilayah"
        ><AlertDescription>{{ peringatan }}</AlertDescription></Alert
      >

      <div class="grid grid-cols-12 gap-6">
        <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
          <Label for="npsn">NPSN</Label>
          <Input
            id="npsn"
            v-model="form.npsn"
            inputmode="numeric"
            maxlength="8"
            :disabled="mode === 'ubah'"
            :readonly="mode === 'ubah'"
          />
          <span v-if="mode === 'ubah'" class="text-[0.8125rem] text-muted-foreground"
            >NPSN tidak dapat diubah.</span
          >
          <p v-if="kesalahan.npsn" class="text-sm text-destructive">{{ kesalahan.npsn }}</p>
        </div>
        <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
          <Label for="namaSekolah">Nama sekolah</Label>
          <Input id="namaSekolah" v-model="form.namaSekolah" />
          <p v-if="kesalahan.namaSekolah" class="text-sm text-destructive">
            {{ kesalahan.namaSekolah }}
          </p>
        </div>
        <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
          <Label for="jenjang">Jenjang</Label>
          <NativeSelect id="jenjang" v-model="form.jenjang">
            <option value="">Pilih jenjang</option>
            <option v-for="o in opsi(labelJenjang)" :key="o.nilai" :value="o.nilai">
              {{ o.label }}
            </option>
          </NativeSelect>
          <p v-if="kesalahan.jenjang" class="text-sm text-destructive">{{ kesalahan.jenjang }}</p>
        </div>
        <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
          <Label for="tanggalBergabung">Tanggal bergabung</Label>
          <Input id="tanggalBergabung" v-model="form.tanggalBergabung" type="date" :max="hariIni" />
          <p v-if="kesalahan.tanggalBergabung" class="text-sm text-destructive">
            {{ kesalahan.tanggalBergabung }}
          </p>
        </div>

        <WilayahSelect
          v-model:provinsi="form.provinsi"
          v-model:kota="form.kota"
          v-model:kecamatan="form.kecamatan"
          v-model:desa="form.desa"
          :cocokkan-awal="mode === 'ubah'"
          @peringatan="peringatan = $event"
          @galat="galatKirim = $event"
        />
        <div v-if="kesalahan.wilayah" class="col-span-12">
          <p class="text-sm text-destructive">{{ kesalahan.wilayah }}</p>
        </div>

        <div class="grid min-w-0 content-start gap-2.5 col-span-12">
          <Label for="jalan">Alamat jalan</Label>
          <Input id="jalan" v-model="form.jalan" />
          <p v-if="kesalahan.jalan" class="text-sm text-destructive">{{ kesalahan.jalan }}</p>
        </div>
        <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
          <Label for="namaKepalaSekolah">Nama kepala sekolah</Label>
          <Input id="namaKepalaSekolah" v-model="form.namaKepalaSekolah" />
          <p v-if="kesalahan.namaKepalaSekolah" class="text-sm text-destructive">
            {{ kesalahan.namaKepalaSekolah }}
          </p>
        </div>
        <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
          <Label for="teleponSekolah">Telepon sekolah</Label>
          <Input id="teleponSekolah" v-model="form.teleponSekolah" inputmode="tel" />
          <p v-if="kesalahan.teleponSekolah" class="text-sm text-destructive">
            {{ kesalahan.teleponSekolah }}
          </p>
        </div>
        <div class="grid min-w-0 content-start gap-2.5 col-span-12 min-[901px]:col-span-6">
          <Label for="operatorSekolah">Operator Sekolah (opsional)</Label>
          <NativeSelect
            id="operatorSekolah"
            v-model="form.operatorSekolahId"
            :disabled="operatorGagal || operatorMemuat"
          >
            <option value="">
              {{ operatorMemuat ? 'Memuat operator...' : 'Tanpa operator' }}
            </option>
            <option v-for="o in daftarOperator" :key="o.id" :value="o.id">
              {{ o.nama }} ({{ o.id }})
            </option>
          </NativeSelect>
          <span
            v-if="operatorGagal"
            class="text-[0.8125rem] text-muted-foreground"
            data-uji="info-operator"
          >
            Daftar operator sekolah tidak dapat dimuat. Sekolah tetap dapat disimpan tanpa operator.
          </span>
        </div>
      </div>

      <div class="mt-2 flex flex-wrap justify-end gap-3">
        <Button as-child variant="outline"
          ><RouterLink :to="mode === 'ubah' ? `/mbg2/sekolah/${idUbah}` : '/mbg2/sekolah'"
            >Batal</RouterLink
          ></Button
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
      :pesan="
        mode === 'tambah'
          ? 'Sekolah baru berhasil ditambahkan.'
          : 'Data sekolah berhasil diperbarui.'
      "
      label-tombol="Lihat detail"
      @tutup="lanjut"
    />
  </section>
</template>
