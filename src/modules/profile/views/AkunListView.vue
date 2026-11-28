<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { toast } from 'vue-sonner'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import ModalKonfirmasi from '@/components/elements/ModalKonfirmasi.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { getErrorMessage } from '@/lib/errorHandler'
import { ambilDaftarAkun, nonaktifkanAkun, type FilterAkun } from '../api/akun'
import AkunFormModal from '../components/AkunFormModal.vue'
import BidangForm from '../components/BidangForm.vue'
import StatusAkunBadge from '../components/StatusAkunBadge.vue'
import type { Akun, Role } from '../types'
import { akunDapatDiubah, labelRole } from '../utils'

const filter = reactive<FilterAkun>({ role: '', q: '' })
const semua = ref<Akun[]>([])
const memuat = ref(true)
const galat = ref('')
let tunda: ReturnType<typeof setTimeout> | undefined
let permintaanTerakhir = 0

// Akun yang dinonaktifkan tidak lagi ditampilkan pada tabel.
const daftar = computed(() => semua.value.filter((a) => a.status === 'ACTIVE'))
const opsiFilterRole = Object.entries(labelRole) as [Role, string][]

async function muat() {
  const nomor = ++permintaanTerakhir
  memuat.value = true
  galat.value = ''
  try {
    const hasil = await ambilDaftarAkun(filter)
    if (nomor === permintaanTerakhir) semua.value = hasil
  } catch (e) {
    if (nomor === permintaanTerakhir) galat.value = getErrorMessage(e)
  } finally {
    if (nomor === permintaanTerakhir) memuat.value = false
  }
}

function reset() {
  filter.role = ''
  filter.q = ''
}

onMounted(muat)
onBeforeUnmount(() => clearTimeout(tunda))

watch(
  () => filter.role,
  () => muat(),
)
watch(
  () => filter.q,
  () => {
    clearTimeout(tunda)
    tunda = setTimeout(muat, 350)
  },
)

const modalForm = reactive<{ tampil: boolean; mode: 'tambah' | 'ubah'; akun: Akun | null }>({
  tampil: false,
  mode: 'tambah',
  akun: null,
})

function bukaTambah() {
  Object.assign(modalForm, { tampil: true, mode: 'tambah', akun: null })
}

function bukaUbah(akun: Akun) {
  Object.assign(modalForm, { tampil: true, mode: 'ubah', akun })
}

async function setelahTersimpan(akun: { username: string }) {
  modalForm.tampil = false
  toast.success(
    modalForm.mode === 'tambah'
      ? `Akun ${akun.username} berhasil dibuat.`
      : `Akun ${akun.username} berhasil diperbarui.`,
  )
  await muat()
}

const sasaranNonaktif = ref<Akun | null>(null)
const memprosesNonaktif = ref(false)

async function konfirmasiNonaktif() {
  const akun = sasaranNonaktif.value
  if (!akun) return
  memprosesNonaktif.value = true
  try {
    await nonaktifkanAkun(akun.id)
    sasaranNonaktif.value = null
    toast.success(`Akun ${akun.username} berhasil dinonaktifkan.`)
    await muat()
  } catch (e) {
    sasaranNonaktif.value = null
    toast.error(getErrorMessage(e), { duration: 7000 })
  } finally {
    memprosesNonaktif.value = false
  }
}
</script>

<template>
  <section>
    <KepalaHalaman judul="Akun Pengguna" sub="Kelola akun pengguna SIMBG.">
      <Button type="button" data-uji="tambah-akun" @click="bukaTambah">Tambah Akun</Button>
    </KepalaHalaman>

    <div class="mb-6 flex flex-wrap items-end gap-4">
      <BidangForm id="filter-q" label="Cari username atau nama" class="min-w-45 flex-1">
        <template #default="{ atribut }">
          <Input
            v-bind="atribut"
            v-model="filter.q"
            type="search"
            placeholder="Ketik untuk mencari"
          />
        </template>
      </BidangForm>
      <BidangForm id="filter-role" label="Role" class="min-w-45 flex-1">
        <template #default="{ atribut }">
          <NativeSelect v-bind="atribut" v-model="filter.role">
            <option value="">Semua role</option>
            <option v-for="[nilai, label] in opsiFilterRole" :key="nilai" :value="nilai">
              {{ label }}
            </option>
          </NativeSelect>
        </template>
      </BidangForm>
      <Button type="button" variant="outline" @click="reset">Reset</Button>
    </div>

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="galat" jenis="galat" judul="Daftar akun gagal dimuat" :pesan="galat">
      <Button type="button" variant="outline" @click="muat">Coba lagi</Button>
    </KeadaanLayar>
    <KeadaanLayar
      v-else-if="daftar.length === 0"
      jenis="kosong"
      judul="Data tidak ditemukan"
      pesan="Tidak ada akun yang cocok dengan filter saat ini."
    />
    <Table v-else data-uji="tabel-akun">
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Username</TableHead>
          <TableHead scope="col">Nama</TableHead>
          <TableHead scope="col">Role</TableHead>
          <TableHead scope="col">Status</TableHead>
          <TableHead scope="col">Aksi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="a in daftar" :key="a.id">
          <TableCell class="font-mono text-sm">{{ a.username }}</TableCell>
          <TableCell>{{ a.nama }}</TableCell>
          <TableCell>{{ a.roleLabel }}</TableCell>
          <TableCell><StatusAkunBadge :nilai="a.status" /></TableCell>
          <TableCell>
            <div class="flex flex-wrap gap-2">
              <Button as-child variant="outline"
                ><RouterLink :to="`/akun/${a.id}`">Detail</RouterLink></Button
              >
              <template v-if="akunDapatDiubah(a)">
                <Button type="button" variant="outline" data-uji="ubah-akun" @click="bukaUbah(a)"
                  >Ubah</Button
                >
                <Button
                  type="button"
                  variant="destructive"
                  data-uji="nonaktifkan-akun"
                  @click="sasaranNonaktif = a"
                  >Nonaktifkan</Button
                >
              </template>
            </div>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>

    <AkunFormModal
      :tampil="modalForm.tampil"
      :mode="modalForm.mode"
      :akun="modalForm.akun"
      @tutup="modalForm.tampil = false"
      @tersimpan="setelahTersimpan"
    />

    <ModalKonfirmasi
      :tampil="sasaranNonaktif !== null"
      judul="Nonaktifkan akun?"
      :pesan="`Akun ${sasaranNonaktif?.username ?? ''} tidak akan bisa login lagi setelah dinonaktifkan.`"
      label-ya="Nonaktifkan"
      bahaya
      :memproses="memprosesNonaktif"
      @konfirmasi="konfirmasiNonaktif"
      @batal="sasaranNonaktif = null"
    />
  </section>
</template>
