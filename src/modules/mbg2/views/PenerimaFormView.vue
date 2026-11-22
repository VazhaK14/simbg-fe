<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { ambilDetailPenerima, buatPenerima, ubahPenerima } from '@/modules/mbg2/api/penerima'
import { ambilRombelTersedia } from '@/modules/mbg2/api/rombel'
import { ApiError, pesanGalat } from '@/shared/api/http'
import KeadaanLayar from '@/shared/components/KeadaanLayar.vue'
import KepalaHalaman from '@/shared/components/KepalaHalaman.vue'
import ModalFeedback from '@/shared/components/ModalFeedback.vue'
import ModalKonfirmasi from '@/shared/components/ModalKonfirmasi.vue'
import { hariIniJakarta, labelJenisKelamin, labelKondisiKhusus, opsi } from '@/modules/mbg2/utils/format'
import type { PenerimaDetail, PenerimaForm, RombelRingkasan } from '@/modules/mbg2/types/api'

const route = useRoute()
const router = useRouter()

const idUbah = computed(() => (route.params.id ? String(route.params.id) : ''))
const mode = computed(() => (idUbah.value ? 'ubah' : 'tambah'))
const rombelTerkunci = computed(() => mode.value === 'tambah' && typeof route.query.rombelId === 'string')
const hariIni = hariIniJakarta()

const form = reactive<PenerimaForm>({
  rombelId: typeof route.query.rombelId === 'string' ? route.query.rombelId : '',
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
      galatMuat.value = pesanGalat(e)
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
  else if (form.tanggalLahir > hariIni) kesalahan.tanggalLahir = 'Tanggal lahir tidak boleh di masa depan.'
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
    galatKirim.value = pesanGalat(e)
  } finally {
    mengirim.value = false
  }
}

function lanjut() {
  router.push(`/penerima/${idHasil.value}`)
}

onMounted(muatAwal)
</script>

<template>
  <section>
    <KepalaHalaman
      :judul="mode === 'tambah' ? 'Tambah Penerima' : 'Ubah Penerima'"
      :sub="mode === 'tambah' ? 'Ajukan penerima manfaat baru.' : `Perbarui data penerima ${idUbah}.`"
    />

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="tidakAda" jenis="kosong" judul="Penerima tidak ditemukan">
      <RouterLink to="/penerima" class="tombol tombol--utama">Kembali</RouterLink>
    </KeadaanLayar>
    <KeadaanLayar v-else-if="galatMuat" jenis="galat" judul="Data gagal dimuat" :pesan="galatMuat" />

    <form v-else class="formulir" novalidate @submit.prevent="ajukan">
      <p v-if="galatKirim" class="pesan-galat" role="alert" data-uji="galat-form">{{ galatKirim }}</p>
      <p v-if="mode === 'ubah' && lama?.status === 'AKTIF'" class="pesan-info">
        Penerima ini sedang aktif. Menyimpan perubahan akan mengembalikan statusnya ke Diajukan untuk diverifikasi ulang.
      </p>

      <div class="grid">
        <div class="bidang kolom-6">
          <label for="rombelId">Rombel</label>
          <select v-if="mode === 'tambah'" id="rombelId" v-model="form.rombelId" :disabled="rombelTerkunci">
            <option value="">Pilih rombel</option>
            <option v-for="r in daftarRombel" :key="r.id" :value="r.id">
              {{ r.namaRombel }} · {{ r.namaSekolah }} (sisa {{ r.sisaKuota }})
            </option>
          </select>
          <input v-else id="rombelId" :value="`${lama?.namaRombel} · ${lama?.namaSekolah}`" disabled />
          <span v-if="kesalahan.rombelId" class="pesan-galat">{{ kesalahan.rombelId }}</span>
        </div>
        <div class="bidang kolom-6">
          <label for="nisn">NISN</label>
          <input id="nisn" v-model="form.nisn" inputmode="numeric" maxlength="10" :disabled="mode === 'ubah'" />
          <span v-if="mode === 'ubah'" class="bidang__catatan">NISN tidak dapat diubah.</span>
          <span v-if="kesalahan.nisn" class="pesan-galat">{{ kesalahan.nisn }}</span>
        </div>
        <div class="bidang kolom-6">
          <label for="nama">Nama lengkap</label>
          <input id="nama" v-model="form.nama" />
          <span v-if="kesalahan.nama" class="pesan-galat">{{ kesalahan.nama }}</span>
        </div>
        <div class="bidang kolom-6">
          <label for="jenisKelamin">Jenis kelamin</label>
          <select id="jenisKelamin" v-model="form.jenisKelamin">
            <option value="">Pilih jenis kelamin</option>
            <option v-for="o in opsi(labelJenisKelamin)" :key="o.nilai" :value="o.nilai">{{ o.label }}</option>
          </select>
          <span v-if="kesalahan.jenisKelamin" class="pesan-galat">{{ kesalahan.jenisKelamin }}</span>
        </div>
        <div class="bidang kolom-6">
          <label for="tanggalLahir">Tanggal lahir</label>
          <input id="tanggalLahir" v-model="form.tanggalLahir" type="date" :max="hariIni" />
          <span v-if="kesalahan.tanggalLahir" class="pesan-galat">{{ kesalahan.tanggalLahir }}</span>
        </div>
        <div class="bidang kolom-6">
          <label for="kondisiKhusus">Kondisi khusus</label>
          <select id="kondisiKhusus" v-model="form.kondisiKhusus">
            <option v-for="o in opsi(labelKondisiKhusus)" :key="o.nilai" :value="o.nilai">{{ o.label }}</option>
          </select>
        </div>
        <div class="bidang kolom-12">
          <label for="keterangan">
            Keterangan{{ form.kondisiKhusus !== 'TIDAK_ADA' ? ' (wajib)' : ' (opsional)' }}
          </label>
          <textarea id="keterangan" v-model="form.keterangan" rows="3" maxlength="500"></textarea>
          <span class="bidang__catatan">{{ form.keterangan.length }} / 500</span>
          <span v-if="kesalahan.keterangan" class="pesan-galat">{{ kesalahan.keterangan }}</span>
        </div>
      </div>

      <div class="formulir__aksi">
        <RouterLink :to="mode === 'ubah' ? `/penerima/${idUbah}` : '/penerima'" class="tombol">Batal</RouterLink>
        <button type="submit" class="tombol tombol--utama" :disabled="mengirim">
          {{ mengirim ? 'Menyimpan...' : 'Simpan' }}
        </button>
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
      :pesan="mode === 'tambah' ? 'Pengajuan penerima berhasil dibuat.' : 'Data penerima berhasil diperbarui.'"
      label-tombol="Lihat detail"
      @tutup="lanjut"
    />
  </section>
</template>
