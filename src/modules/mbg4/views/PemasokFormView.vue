<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getErrorMessage } from '@/lib/errorHandler'
import { sessionUser } from '@/shared/auth/session'
import { fetchDetailPemasok, tambahPemasok, ubahPemasok } from '../api/api'
import type { PemasokPayload } from '../api/schema'
import { useMbg4Resource } from '../api/useMbg4Resource'
import PemasokForm from '../components/PemasokForm.vue'
import { pemasokWriteRoles } from '../module'

const props = defineProps<{ id?: string }>()
const route = useRoute()
const router = useRouter()
const saving = ref(false)
const serverError = ref('')
const { data, pending, error, retry } = useMbg4Resource(async (signal) => {
  if (props.id) return fetchDetailPemasok(props.id, signal)
})
const supplier = computed(() => {
  const pemasok = data.value?.pemasok
  return pemasok?.id === props.id ? pemasok : undefined
})
const initialValues = computed(() => {
  if (!supplier.value) return undefined
  const { nama, alamat, telepon, email } = supplier.value
  return { nama, alamat, telepon, email: email ?? '' }
})
const cancelRoute = computed(() =>
  props.id ? { name: 'mbg4-pemasok-detail', params: { id: props.id } } : { name: 'mbg4-pemasok' },
)

watch(
  () => props.id,
  () => (serverError.value = ''),
)

async function save(payload: PemasokPayload) {
  if (saving.value || !pemasokWriteRoles.includes(sessionUser.value?.role ?? '')) return

  const editingId = props.id
  if (editingId && supplier.value?.status !== 'AKTIF') return

  const path = route.fullPath
  serverError.value = ''
  saving.value = true
  try {
    let id: string
    if (editingId) {
      await ubahPemasok(editingId, payload)
      id = editingId
    } else {
      id = (await tambahPemasok(payload)).id
    }
    toast.success(editingId ? 'Pemasok berhasil diperbarui.' : 'Pemasok berhasil ditambahkan.')
    if (route.fullPath === path) await router.push({ name: 'mbg4-pemasok-detail', params: { id } })
  } catch (cause) {
    if (route.fullPath === path) serverError.value = getErrorMessage(cause)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="mx-auto max-w-3xl space-y-5">
    <KepalaHalaman :judul="id ? 'Ubah Pemasok' : 'Tambah Pemasok'" />
    <KeadaanLayar v-if="id && pending" jenis="memuat" />
    <KeadaanLayar v-else-if="id && error" jenis="galat" :judul="error.title" :pesan="error.message">
      <Button variant="outline" @click="retry">Coba lagi</Button>
      <Button as-child variant="ghost"><RouterLink :to="cancelRoute">Kembali</RouterLink></Button>
    </KeadaanLayar>
    <KeadaanLayar
      v-else-if="id && supplier?.status !== 'AKTIF'"
      jenis="galat"
      judul="Pemasok tidak aktif"
      pesan="Buka halaman detail untuk melihat informasi dan histori pemasok."
    >
      <Button as-child variant="outline">
        <RouterLink :to="cancelRoute">Kembali ke Detail</RouterLink>
      </Button>
    </KeadaanLayar>
    <Card v-else>
      <CardHeader><CardTitle>Informasi Pemasok</CardTitle></CardHeader>
      <CardContent>
        <PemasokForm
          :key="id ?? 'tambah'"
          :initial-values="initialValues"
          :pending="saving"
          :server-error="serverError"
          @cancel="router.push(cancelRoute)"
          @save="save"
        />
      </CardContent>
    </Card>
  </section>
</template>
