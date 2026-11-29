<script setup lang="ts">
import { computed, onScopeDispose, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { getErrorMessage } from '@/lib/errorHandler'
import { sessionDapurId, sessionUser } from '@/shared/auth/session'
import { ambilDaftarKomponen } from '../api/api'
import { ambilDaftarPesanan, ambilKlaim, simpanItemKlaim } from '../api/claimApi'
import { useData } from '../api/useData'
import ItemKlaimFields from '../components/ItemKlaimFields.vue'
import KeadaanData from '../components/KeadaanData.vue'
import { masukanItem, nominalItem, type DrafItemKlaim } from '../itemKlaim'

const props = defineProps<{ claimId: string; itemId?: string }>()
const router = useRouter()
const klaim = useData((signal) => ambilKlaim(props.claimId, signal))
const item = computed(() => klaim.data.value?.claimItems.find(({ id }) => id === props.itemId))
const bisaUbah = computed(() => {
  const data = klaim.data.value
  return (
    data?.status === 'DIAJUKAN' &&
    (sessionUser.value?.role === 'ADMIN' ||
      Boolean(sessionDapurId.value && data.dapurId === sessionDapurId.value))
  )
})
const daftarKomponen = useData((signal) => {
  const id = klaim.data.value?.anggaranId
  return id && bisaUbah.value ? ambilDaftarKomponen(id, signal) : Promise.resolve([])
})
const dapurId = computed(() => klaim.data.value?.dapurId ?? undefined)
const daftarPesanan = useData((signal) =>
  dapurId.value && bisaUbah.value ? ambilDaftarPesanan(dapurId.value, signal) : Promise.resolve([]),
)
const pesanan = computed(() =>
  daftarPesanan.error.value
    ? []
    : (daftarPesanan.data.value ?? []).filter(
        (order) => !order.claimItemId || order.claimItemId === props.itemId,
      ),
)
const draf = ref<DrafItemKlaim>({
  budgetComponentId: '',
  description: '',
  quantity: '',
  unitPrice: '',
  pesananId: '',
})
watch(item, (awal) => {
  if (awal) {
    draf.value = {
      budgetComponentId: awal.budgetComponentId,
      description: awal.description,
      quantity: awal.quantity,
      unitPrice: awal.unitPrice,
      pesananId: awal.pesananId ?? '',
    }
  }
})

const komponenPilihan = computed(() =>
  daftarKomponen.data.value?.find(({ id }) => id === draf.value.budgetComponentId),
)
const pesananPilihan = computed(() => pesanan.value.find(({ id }) => id === draf.value.pesananId))
const sisaAlokasi = computed(() => {
  const pilihan = komponenPilihan.value
  if (!pilihan) return undefined
  return (
    pilihan.remainingAmount + (item.value?.budgetComponentId === pilihan.id ? item.value.amount : 0)
  )
})
const detail = computed(() => ({ name: 'mbg5-klaim-detail', params: { claimId: props.claimId } }))
const menyimpan = ref(false)
const galatSimpan = ref('')
let pengiriman: AbortController | undefined
onScopeDispose(() => pengiriman?.abort())

const bisaSimpan = computed(() => {
  const awal = item.value
  const body = masukanItem(draf.value)
  const nominal = nominalItem(draf.value)
  const berubah =
    !awal ||
    awal.budgetComponentId !== body.budgetComponentId ||
    awal.description !== body.description ||
    awal.quantity !== body.quantity ||
    awal.unitPrice !== body.unitPrice ||
    (awal.pesananId ?? undefined) !== body.pesananId
  return (
    bisaUbah.value &&
    !menyimpan.value &&
    !daftarKomponen.pending.value &&
    !daftarKomponen.error.value &&
    (!props.itemId || Boolean(awal)) &&
    berubah &&
    Boolean(
      body.description && komponenPilihan.value && body.unitPrice <= komponenPilihan.value.maxRate,
    ) &&
    nominal > 0 &&
    (sisaAlokasi.value === undefined || nominal <= sisaAlokasi.value) &&
    (!pesananPilihan.value || nominal <= pesananPilihan.value.totalNilaiDiterima)
  )
})

async function simpan() {
  if (!bisaSimpan.value) return
  const controller = new AbortController()
  pengiriman = controller
  menyimpan.value = true
  galatSimpan.value = ''
  try {
    await simpanItemKlaim(props.claimId, props.itemId, masukanItem(draf.value), controller.signal)
    if (controller.signal.aborted) return
    toast.success(
      props.itemId ? 'Item klaim berhasil diperbarui.' : 'Item klaim berhasil ditambahkan.',
    )
    await router.replace(detail.value)
  } catch (cause) {
    if (!controller.signal.aborted) galatSimpan.value = getErrorMessage(cause)
  } finally {
    menyimpan.value = false
  }
}
</script>

<template>
  <section>
    <KepalaHalaman :judul="itemId ? 'Ubah Item Klaim' : 'Tambah Item Klaim'">
      <Button as-child variant="outline">
        <RouterLink :to="detail">Kembali ke Detail Klaim</RouterLink>
      </Button>
    </KepalaHalaman>
    <KeadaanData
      :pending="klaim.pending.value"
      :error="klaim.error.value"
      judul-galat="Klaim gagal dimuat"
      judul-tidak-ditemukan="Klaim tidak ditemukan"
      @retry="klaim.retry"
    >
      <KeadaanLayar v-if="itemId && !item" jenis="galat" judul="Item klaim tidak ditemukan" />
      <KeadaanLayar
        v-else-if="!bisaUbah"
        jenis="kosong"
        judul="Item klaim hanya dapat diubah saat klaim diajukan"
      />
      <KeadaanData
        v-else
        :pending="daftarKomponen.pending.value"
        :error="daftarKomponen.error.value"
        judul-galat="Komponen anggaran gagal dimuat"
        @retry="daftarKomponen.retry"
      >
        <KeadaanLayar
          v-if="!daftarKomponen.data.value?.length"
          jenis="kosong"
          judul="Anggaran ini belum memiliki komponen"
        />
        <Card v-else class="max-w-3xl p-5 sm:p-6">
          <form class="space-y-4" @submit.prevent="simpan">
            <fieldset :disabled="menyimpan" class="min-w-0">
              <ItemKlaimFields
                v-model="draf"
                prefix="item-klaim"
                :komponen="daftarKomponen.data.value"
                :sisa-alokasi="sisaAlokasi"
                :dapur-id="dapurId"
                :pesanan="pesanan"
                :pesanan-pending="daftarPesanan.pending.value"
                :pesanan-error="daftarPesanan.error.value?.message"
                @retry-pesanan="daftarPesanan.retry"
              />
            </fieldset>
            <KeadaanLayar
              v-if="galatSimpan"
              jenis="galat"
              judul="Item klaim gagal disimpan"
              :pesan="galatSimpan"
            />
            <Button type="submit" :disabled="!bisaSimpan">
              {{ menyimpan ? 'Menyimpan…' : itemId ? 'Simpan Perubahan' : 'Simpan Item' }}
            </Button>
          </form>
        </Card>
      </KeadaanData>
    </KeadaanData>
  </section>
</template>
