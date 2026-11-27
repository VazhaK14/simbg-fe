<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { toast } from 'vue-sonner'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import ModalKonfirmasi from '@/components/elements/ModalKonfirmasi.vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ApiError, getErrorMessage } from '@/lib/errorHandler'
import { formatDateTime } from '@/lib/format'
import { ambilDetailAkun, nonaktifkanAkun } from '../api/akun'
import AkunFormModal from '../components/AkunFormModal.vue'
import StatusAkunBadge from '../components/StatusAkunBadge.vue'
import type { Akun, AkunDiubah } from '../types'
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

function setelahDiubah(hasil: AkunDiubah) {
  // Respons PUT tidak memuat status, email, dan telepon, jadi digabung dengan data yang sudah ada.
  if (akun.value) akun.value = { ...akun.value, ...hasil }
  modalUbah.value = false
  toast.success(`Akun ${hasil.username} berhasil diperbarui.`)
}

async function nonaktifkan() {
  memproses.value = true
  try {
    await nonaktifkanAkun(props.id)
    toast.success(`Akun ${akun.value?.username ?? ''} berhasil dinonaktifkan.`)
    // Respons DELETE kosong, jadi status pada tampilan diubah sendiri.
    if (akun.value) akun.value = { ...akun.value, status: 'INACTIVE' }
  } catch (e) {
    toast.error(getErrorMessage(e), { duration: 7000 })
  } finally {
    konfirmasiNonaktif.value = false
    memproses.value = false
  }
}

onMounted(muat)

const tampilNilai = (nilai: string | null | undefined) => nilai || '-'

const barisDetail = computed(() => {
  const a = akun.value
  if (!a) return []
  return [
    { label: 'Username', nilai: a.username },
    { label: 'Nama', nilai: a.nama },
    { label: 'Role', nilai: a.roleLabel },
    { label: 'Status', status: a.status },
    { label: 'Email', nilai: tampilNilai(a.email) },
    { label: 'Telepon', nilai: tampilNilai(a.telepon) },
    { label: 'Dibuat', nilai: formatDateTime(a.createdAt) },
    { label: 'Terakhir diubah', nilai: formatDateTime(a.updatedAt) },
  ] as { label: string; nilai?: string; status?: Akun['status'] }[]
})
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
    <Card v-else-if="akun">
      <CardContent>
        <dl class="grid gap-6 min-[701px]:grid-cols-2" data-uji="detail-akun">
          <div v-for="baris in barisDetail" :key="baris.label" class="grid content-start gap-1.5">
            <dt
              class="text-[0.8125rem] font-semibold tracking-wide text-muted-foreground uppercase"
            >
              {{ baris.label }}
            </dt>
            <dd>
              <StatusAkunBadge v-if="baris.status" :nilai="baris.status" />
              <template v-else>{{ baris.nilai }}</template>
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>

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
