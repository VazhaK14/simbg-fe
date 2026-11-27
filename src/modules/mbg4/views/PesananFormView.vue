<script setup lang="ts">
import { computed, onScopeDispose, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import { ApiError, getErrorMessage } from '@/lib/errorHandler'
import { sessionDapurId, sessionUser } from '@/shared/auth/session'
import { fetchBahanBaku, fetchDapur, fetchPemasok, tambahPesanan, ubahPesanan } from '../api/api'
import { useMbg4Resource } from '../api/useMbg4Resource'
import { usePesananDetail } from '../api/usePesananDetail'
import PesananForm from '../components/PesananForm.vue'
import { pesananWriteRoles } from '../module'
import { dapatDiubah, type CreatePesananPayload } from '../pesanan'

const props = defineProps<{ id?: string }>()
const route = useRoute()
const router = useRouter()
const saving = ref(false)
const serverError = ref('')
let active = true
onScopeDispose(() => {
  active = false
})

const isAdmin = computed(() => sessionUser.value?.role === 'ADMIN')
const { data: detail, pending, error, retry } = usePesananDetail(() => props.id)
const options = useMbg4Resource(async (signal) => {
  const [dapur, pemasok, bahan] = await Promise.all([
    props.id ? [] : fetchDapur(signal, isAdmin.value ? 'AKTIF' : undefined),
    fetchPemasok({ status: 'AKTIF' }, signal),
    fetchBahanBaku({ status: 'AKTIF' }, signal),
  ])
  return {
    dapur,
    pemasok: pemasok.filter(({ status }) => status === 'AKTIF'),
    bahan: bahan.filter(({ status }) => status === 'AKTIF'),
  }
})
const fixedKitchen = computed(() => {
  const id = sessionDapurId.value
  if (props.id || isAdmin.value || !id) return undefined
  return options.data.value?.dapur.find((item) => item.id === id) ?? { id, nama: id }
})
const cancelRoute = computed(() =>
  props.id ? { name: 'mbg4-pesanan-detail', params: { id: props.id } } : { name: 'mbg4-pesanan' },
)
const loadError = computed(() => error.value ?? options.error.value)

function reload() {
  if (error.value) retry()
  if (options.error.value) options.retry()
}

async function save(payload: CreatePesananPayload) {
  const actor = sessionUser.value
  const id = props.id
  if (saving.value || !pesananWriteRoles.includes(actor?.role ?? '')) return
  if (id && (!detail.value || !dapatDiubah(detail.value))) return

  const path = route.fullPath
  const canLeaveForm = () => active && sessionUser.value === actor && route.fullPath === path
  saving.value = true
  serverError.value = ''
  try {
    const { pemasokId, estimasiTiba, catatan, createDetailPesananRequest } = payload
    const editable = { pemasokId, estimasiTiba, catatan, createDetailPesananRequest }
    if (id) await ubahPesanan(id, editable)
    const savedId = id ?? (await tambahPesanan(payload)).id
    if (canLeaveForm()) {
      toast.success(id ? 'Pesanan berhasil diperbarui.' : 'Pesanan berhasil dibuat.')
      await router.push({ name: 'mbg4-pesanan-detail', params: { id: savedId } })
    }
  } catch (cause) {
    if (!canLeaveForm()) return
    if (cause instanceof ApiError && cause.status === 403)
      await router.replace({ name: 'forbidden' })
    else serverError.value = getErrorMessage(cause)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="mx-auto max-w-5xl space-y-5">
    <KepalaHalaman :judul="id ? 'Ubah Pesanan Pembelian' : 'Tambah Pesanan Pembelian'" :sub="id" />
    <KeadaanLayar
      v-if="loadError"
      jenis="galat"
      :judul="loadError.title"
      :pesan="loadError.message"
    >
      <Button variant="outline" @click="reload">Coba lagi</Button>
      <Button as-child variant="ghost"><RouterLink :to="cancelRoute">Kembali</RouterLink></Button>
    </KeadaanLayar>
    <KeadaanLayar v-else-if="(id && pending) || options.pending.value" jenis="memuat" />
    <KeadaanLayar
      v-else-if="id && (!detail || !dapatDiubah(detail))"
      jenis="galat"
      judul="Pesanan sudah tidak dapat diubah"
      pesan="Pesanan hanya dapat diubah saat berstatus Dipesan dan belum memiliki penerimaan."
    >
      <Button as-child variant="outline"
        ><RouterLink :to="cancelRoute">Kembali ke Detail</RouterLink></Button
      >
    </KeadaanLayar>
    <KeadaanLayar
      v-else-if="!id && !isAdmin && !fixedKitchen"
      jenis="galat"
      judul="Dapur akun belum tersedia"
      pesan="Pesanan memerlukan dapur yang terhubung dengan akunmu."
    >
      <Button as-child variant="outline"
        ><RouterLink :to="cancelRoute">Kembali ke Daftar</RouterLink></Button
      >
    </KeadaanLayar>
    <PesananForm
      v-else-if="options.data.value"
      :detail="detail"
      :dapur="options.data.value.dapur.filter(({ status }) => status === 'AKTIF')"
      :dapur-tetap="fixedKitchen"
      :pemasok="options.data.value.pemasok"
      :bahan="options.data.value.bahan"
      :pending="saving"
      :server-error="serverError"
      @save="save"
      @cancel="router.push(cancelRoute)"
    />
  </section>
</template>
