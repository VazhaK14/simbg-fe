<script setup lang="ts">
import { computed, onScopeDispose, reactive, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import { getErrorMessage } from '@/lib/errorHandler'
import { fetchBahanBaku } from '@/modules/mbg4/api/api'
import { ambilAnggaran, ambilKomponen, simpanKomponen } from '../api/api'
import { basisTarifSchema, type KomponenMasukan } from '../api/schema'
import { useData } from '../api/useData'
import KeadaanData from '../components/KeadaanData.vue'
import { labelBasisTarif } from '../format'

const props = defineProps<{ anggaranId: string; komponenId?: string }>()
const router = useRouter()
const { data, pending, error, retry } = useData(async (signal) => {
  const id = props.komponenId
  const [bahan, komponen] = await Promise.all([
    fetchBahanBaku(id ? {} : { status: 'AKTIF' }, signal),
    id
      ? ambilKomponen(props.anggaranId, id, signal)
      : ambilAnggaran(props.anggaranId, signal).then(() => undefined),
  ])
  return { bahan, komponen }
})

const form = reactive({
  bahanBakuId: '',
  allocatedAmount: '' as string | number,
  rateBasis: 'PER_PORSI',
  maxRate: '' as string | number,
  description: '',
})
const menyimpan = ref(false)
const galatSimpan = ref('')
let pengiriman: AbortController | undefined
onScopeDispose(() => pengiriman?.abort())

watch(data, (hasil) => {
  const komponen = hasil?.komponen
  if (!komponen) return
  form.bahanBakuId = komponen.bahanBakuId ?? ''
  form.allocatedAmount = komponen.allocatedAmount
  form.rateBasis = komponen.rateBasis
  form.maxRate = komponen.maxRate
  form.description = komponen.description ?? ''
})

const pilihanBahan = computed(() => {
  if (!data.value) return []
  const bahanLama = data.value.komponen?.bahanBakuId
  return data.value.bahan.filter((bahan) => bahan.status === 'AKTIF' || bahan.id === bahanLama)
})
const alokasi = computed(() => Number(form.allocatedAmount))
const tarif = computed(() => Number(form.maxRate))
const alokasiValid = computed(() => Number.isSafeInteger(alokasi.value) && alokasi.value > 0)
const tarifValid = computed(() => Number.isSafeInteger(tarif.value) && tarif.value > 0)
const berubah = computed(() => {
  const awal = data.value?.komponen
  return (
    !awal ||
    form.bahanBakuId !== (awal.bahanBakuId ?? '') ||
    alokasi.value !== awal.allocatedAmount ||
    form.rateBasis !== awal.rateBasis ||
    tarif.value !== awal.maxRate ||
    form.description !== (awal.description ?? '')
  )
})
const bisaSimpan = computed(
  () =>
    !menyimpan.value &&
    pilihanBahan.value.some(({ id }) => id === form.bahanBakuId) &&
    alokasiValid.value &&
    tarifValid.value &&
    basisTarifSchema.safeParse(form.rateBasis).success &&
    form.description.length <= 255 &&
    berubah.value,
)

async function simpan() {
  if (!bisaSimpan.value) return

  const controller = new AbortController()
  pengiriman = controller
  menyimpan.value = true
  galatSimpan.value = ''

  try {
    const body: KomponenMasukan = {
      bahanBakuId: form.bahanBakuId,
      allocatedAmount: alokasi.value,
      rateBasis: basisTarifSchema.parse(form.rateBasis),
      maxRate: tarif.value,
      description: form.description,
    }
    const komponen = await simpanKomponen(
      props.anggaranId,
      props.komponenId,
      body,
      controller.signal,
    )
    if (controller.signal.aborted) return

    toast.success(
      props.komponenId ? 'Komponen berhasil diperbarui.' : 'Komponen berhasil ditambahkan.',
    )
    await router.push({
      name: 'mbg5-komponen-detail',
      params: { anggaranId: props.anggaranId, komponenId: komponen.id },
    })
  } catch (cause) {
    if (!controller.signal.aborted) galatSimpan.value = getErrorMessage(cause)
  } finally {
    menyimpan.value = false
  }
}
</script>

<template>
  <section>
    <KepalaHalaman :judul="komponenId ? 'Ubah Komponen' : 'Tambah Komponen'">
      <Button as-child variant="outline">
        <RouterLink :to="{ name: 'mbg5-komponen', params: { anggaranId } }"
          >Kembali ke Daftar Komponen</RouterLink
        >
      </Button>
    </KepalaHalaman>

    <KeadaanData
      :pending="pending"
      :error="error"
      judul-galat="Form komponen gagal dimuat"
      judul-tidak-ditemukan="Data anggaran atau komponen tidak ditemukan"
      @retry="retry"
    >
      <KeadaanLayar
        v-if="!pilihanBahan.length"
        jenis="kosong"
        judul="Belum ada bahan baku yang dapat dipilih"
        pesan="Pilihan bahan berasal dari katalog SIMBG4."
      >
        <Button type="button" variant="outline" @click="retry">Muat ulang</Button>
      </KeadaanLayar>
      <Card v-else class="max-w-3xl p-5 sm:p-6">
        <form @submit.prevent="simpan">
          <fieldset :disabled="menyimpan" class="grid min-w-0 gap-5 sm:grid-cols-2">
            <div class="grid gap-2 sm:col-span-2">
              <Label for="bahanBakuId">Bahan baku</Label>
              <NativeSelect id="bahanBakuId" v-model="form.bahanBakuId" name="bahanBakuId" required>
                <option value="" disabled>Pilih bahan baku</option>
                <option
                  v-if="
                    data?.komponen?.bahanBakuId &&
                    !pilihanBahan.some(({ id }) => id === data?.komponen?.bahanBakuId)
                  "
                  :value="data.komponen.bahanBakuId"
                  disabled
                >
                  {{ data.komponen.componentName }} (tidak tersedia di katalog)
                </option>
                <option v-for="bahan in pilihanBahan" :key="bahan.id" :value="bahan.id">
                  {{ bahan.nama }} ({{ bahan.satuan }}){{
                    bahan.status === 'NONAKTIF' ? ' · Nonaktif' : ''
                  }}
                </option>
              </NativeSelect>
            </div>
            <div class="grid content-start gap-2">
              <Label for="allocatedAmount">Alokasi (Rp)</Label>
              <Input
                id="allocatedAmount"
                v-model="form.allocatedAmount"
                name="allocatedAmount"
                type="number"
                min="1"
                step="1"
                aria-describedby="aturan-alokasi"
                :aria-invalid="(form.allocatedAmount !== '' && !alokasiValid) || undefined"
                required
              />
              <p id="aturan-alokasi" class="text-sm text-muted-foreground">
                Isi dengan nominal Rupiah bulat lebih dari 0.
              </p>
            </div>
            <div class="grid content-start gap-2">
              <Label for="maxRate">Tarif maksimum (Rp)</Label>
              <Input
                id="maxRate"
                v-model="form.maxRate"
                name="maxRate"
                type="number"
                min="1"
                step="1"
                aria-describedby="aturan-tarif"
                :aria-invalid="(form.maxRate !== '' && !tarifValid) || undefined"
                required
              />
              <p id="aturan-tarif" class="text-sm text-muted-foreground">
                Isi dengan nominal Rupiah bulat lebih dari 0.
              </p>
            </div>
            <div class="grid content-start gap-2">
              <Label for="rateBasis">Basis tarif</Label>
              <NativeSelect id="rateBasis" v-model="form.rateBasis" name="rateBasis" required>
                <option v-for="basis in basisTarifSchema.options" :key="basis" :value="basis">
                  {{ labelBasisTarif[basis] }}
                </option>
              </NativeSelect>
            </div>
            <div class="grid gap-2 sm:col-span-2">
              <Label for="description">Deskripsi (opsional)</Label>
              <Textarea
                id="description"
                v-model="form.description"
                name="description"
                maxlength="255"
              />
            </div>
          </fieldset>
          <div class="mt-5 space-y-4">
            <KeadaanLayar
              v-if="galatSimpan"
              jenis="galat"
              judul="Komponen gagal disimpan"
              :pesan="galatSimpan"
            />
            <Button type="submit" :disabled="!bisaSimpan">
              {{ menyimpan ? 'Menyimpan…' : komponenId ? 'Simpan Perubahan' : 'Simpan Komponen' }}
            </Button>
          </div>
        </form>
      </Card>
    </KeadaanData>
  </section>
</template>
