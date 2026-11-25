<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { toast } from 'vue-sonner'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import ModalKonfirmasi from '@/components/elements/ModalKonfirmasi.vue'
import { Button } from '@/components/ui/button'
import { ApiError, getErrorMessage } from '@/lib/errorHandler'
import { formatDateTime } from '@/lib/format'
import { ambilDetailAkun, nonaktifkanAkun } from '../api/akun'
import AkunFormModal from '../components/AkunFormModal.vue'
import StatusAkunBadge from '../components/StatusAkunBadge.vue'
import type { Akun } from '../types'
import { akunDapatDiubah } from '../utils'

const props = defineProps<{ id: string }>()

const akun = ref<Akun | null>(null)
const memuat = ref(true)
const tidakAda = ref(false)
const galat = ref('')

const modalUbah = ref(false)
const konfirmasiNonaktif = ref(false)
const memproses = ref(false)

async function muat() {
  memuat.value = true
  tidakAda.value = false
  galat.value = ''
  try {
    akun.value = await ambilDetailAkun(props.id)
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) tidakAda.value = true
    else galat.value = getErrorMessage(e)
  } finally {
    memuat.value = false
  }
}

function setelahDiubah(hasil: Akun) {
  akun.value = hasil
  modalUbah.value = false
  toast.success(`Akun ${hasil.username} berhasil diperbarui.`)
}

async function nonaktifkan() {
  memproses.value = true
  try {
    akun.value = await nonaktifkanAkun(props.id)
    toast.success(`Akun ${akun.value.username} berhasil dinonaktifkan.`)
  } catch (e) {
    toast.error(getErrorMessage(e), { duration: 7000 })
  } finally {
    konfirmasiNonaktif.value = false
    memproses.value = false
  }
}

onMounted(muat)

const tampilNilai = (nilai: string | null | undefined) => nilai || '-'
</script>

<template>
  <section>
    <KepalaHalaman judul="Detail Akun" :sub="akun ? akun.username : undefined">
      <Button as-child variant="outline"><RouterLink to="/akun">Kembali</RouterLink></Button>
      <template v-if="akun && akunDapatDiubah(akun)">
        <Button type="button" variant="outline" data-uji="ubah-akun" @click="modalUbah = true"
          >Ubah</Button
        >
        <Button
          type="button"
          variant="destructive"
          data-uji="nonaktifkan-akun"
          @click="konfirmasiNonaktif = true"
          >Nonaktifkan</Button
        >
      </template>
    </KepalaHalaman>

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="tidakAda" jenis="kosong" judul="Akun tidak ditemukan" />
    <KeadaanLayar v-else-if="galat" jenis="galat" judul="Detail akun gagal dimuat" :pesan="galat">
      <Button type="button" variant="outline" @click="muat">Coba lagi</Button>
    </KeadaanLayar>
    <dl v-else-if="akun" class="tata-grid" data-uji="detail-akun">
      <div class="bidang kolom-6">
        <dt class="label">Username</dt>
        <dd>{{ akun.username }}</dd>
      </div>
      <div class="bidang kolom-6">
        <dt class="label">Nama</dt>
        <dd>{{ akun.nama }}</dd>
      </div>
      <div class="bidang kolom-6">
        <dt class="label">Role</dt>
        <dd>{{ akun.roleLabel }}</dd>
      </div>
      <div class="bidang kolom-6">
        <dt class="label">Status</dt>
        <dd><StatusAkunBadge :nilai="akun.status" /></dd>
      </div>
      <div class="bidang kolom-6">
        <dt class="label">Email</dt>
        <dd>{{ tampilNilai(akun.email) }}</dd>
      </div>
      <div class="bidang kolom-6">
        <dt class="label">Telepon</dt>
        <dd>{{ tampilNilai(akun.telepon) }}</dd>
      </div>
      <div class="bidang kolom-6">
        <dt class="label">Dibuat</dt>
        <dd>{{ formatDateTime(akun.createdAt) }}</dd>
      </div>
      <div class="bidang kolom-6">
        <dt class="label">Terakhir diubah</dt>
        <dd>{{ formatDateTime(akun.updatedAt) }}</dd>
      </div>
    </dl>

    <AkunFormModal
      :tampil="modalUbah"
      mode="ubah"
      :akun="akun"
      @tutup="modalUbah = false"
      @tersimpan="setelahDiubah"
    />

    <ModalKonfirmasi
      :tampil="konfirmasiNonaktif"
      judul="Nonaktifkan akun?"
      :pesan="`Akun ${akun?.username ?? ''} tidak akan bisa login lagi setelah dinonaktifkan.`"
      label-ya="Nonaktifkan"
      bahaya
      :memproses="memproses"
      @konfirmasi="nonaktifkan"
      @batal="konfirmasiNonaktif = false"
    />
  </section>
</template>
