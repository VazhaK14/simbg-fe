<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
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
import { useSesi } from '../session'
import type { Akun, AkunDiubah } from '../types'
import { akunDapatDiubah } from '../utils'

const props = defineProps<{ id: string }>()

const akun = ref<Akun | null>(null)
const memuat = ref(true)
const tidakAda = ref(false)
const galat = ref('')
const halaman = ref<HTMLElement | null>(null)
const { pengguna } = useSesi()
let batalMuat: AbortController | undefined

const modalUbah = ref(false)
const konfirmasiNonaktif = ref(false)
const memproses = ref(false)

async function muat() {
  batalMuat?.abort()
  batalMuat = new AbortController()
  const { signal } = batalMuat
  akun.value = null
  memuat.value = true
  tidakAda.value = false
  galat.value = ''
  try {
    const hasil = await ambilDetailAkun(props.id, signal)
    if (!signal.aborted) akun.value = hasil
  } catch (e) {
    if (signal.aborted) return
    if (e instanceof ApiError && e.status === 404) tidakAda.value = true
    else galat.value = getErrorMessage(e)
  } finally {
    if (!signal.aborted) memuat.value = false
  }
}

async function setelahDiubah(hasil: AkunDiubah) {
  modalUbah.value = false
  toast.success(`Akun ${hasil.username} berhasil diperbarui.`)
  await muat()
}

async function nonaktifkan() {
  const sasaran = akun.value
  if (!sasaran || memproses.value) return
  memproses.value = true
  try {
    await nonaktifkanAkun(sasaran.id)
    toast.success(`Akun ${sasaran.username} berhasil dinonaktifkan.`)
    konfirmasiNonaktif.value = false
    if (halaman.value) await muat()
  } catch (e) {
    toast.error(getErrorMessage(e), { duration: 7000 })
  } finally {
    konfirmasiNonaktif.value = false
    memproses.value = false
  }
}

onMounted(muat)
onBeforeUnmount(() => batalMuat?.abort())

const tampilNilai = (nilai: string | null | undefined) => nilai || '-'

const barisDetail = computed(() => {
  const a = akun.value
  if (!a) return []
  return [
    { label: 'Username', nilai: a.username },
    { label: 'Nama', nilai: a.nama },
    { label: 'Role', nilai: a.roleLabel },
    { label: 'Status', status: a.status },
    ...(a.dapurId ? [{ label: 'ID Dapur', nilai: a.dapurId }] : []),
    ...(a.sekolahId ? [{ label: 'ID Sekolah', nilai: a.sekolahId }] : []),
    { label: 'Email', nilai: tampilNilai(a.email) },
    { label: 'Telepon', nilai: tampilNilai(a.telepon) },
    { label: 'Dibuat', nilai: formatDateTime(a.createdAt) },
    { label: 'Terakhir diubah', nilai: formatDateTime(a.updatedAt) },
  ] as { label: string; nilai?: string; status?: Akun['status'] }[]
})
</script>

<template>
  <section ref="halaman" tabindex="-1">
    <KepalaHalaman judul="Detail Akun" :sub="akun ? akun.username : undefined">
      <Button as-child variant="outline"><RouterLink to="/akun">Kembali</RouterLink></Button>
      <template v-if="akun && akunDapatDiubah(akun, pengguna?.id)">
        <Button type="button" variant="outline" data-uji="ubah-akun" @click="modalUbah = true"
          >Ubah</Button
        >
        <Button
          v-if="akun.role !== 'ADMIN'"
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
      :fokus-cadangan="halaman"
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
      :fokus-cadangan="halaman"
      @konfirmasi="nonaktifkan"
      @batal="konfirmasiNonaktif = false"
    />
  </section>
</template>
