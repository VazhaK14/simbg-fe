<script setup lang="ts">
import { computed, onScopeDispose, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import { ApiError, getErrorMessage } from '@/lib/errorHandler'
import { sessionDapurId, sessionUser } from '@/shared/auth/session'
import { catatPenyesuaian, fetchDapur, fetchDetailPersediaan, fetchPersediaan } from '../api/api'
import { jenisMutasiSchema } from '../api/schema'
import { useMbg4ScopedResource } from '../api/useMbg4Resource'
import { stockWriteRoles } from '../module'
import { bacaFilterStok, formatJumlahStok as number, validasiPerubahanStok } from '../stok'

const route = useRoute()
const router = useRouter()
const isAdmin = computed(() => sessionUser.value?.role === 'ADMIN')
const pilihanDapur = ref(bacaFilterStok(route.query.dapurId))
const dapurId = computed(() => (isAdmin.value ? pilihanDapur.value : (sessionDapurId.value ?? '')))
const bahanId = ref(bacaFilterStok(route.query.bahanId))
const batchId = ref('')
const jenis = ref('')
const jumlah = ref<number | string | null>('')
const keterangan = ref('')
const saving = ref(false)
const formError = ref('')
let active = true
onScopeDispose(() => {
  active = false
})

watch(
  dapurId,
  () => {
    bahanId.value = ''
  },
  { flush: 'sync' },
)
watch(
  bahanId,
  () => {
    batchId.value = ''
  },
  { flush: 'sync' },
)

const dapur = useMbg4ScopedResource((signal) => fetchDapur(signal))
const namaDapur = computed(
  () => dapur.data.value?.find((dapur) => dapur.id === dapurId.value)?.nama ?? dapurId.value,
)
const bahan = useMbg4ScopedResource(async (signal) => {
  const id = dapurId.value
  if (!id) return
  const rows = await fetchPersediaan(isAdmin.value ? { dapurId: id } : {}, signal)
  return { id, rows: rows.filter((row) => row.dapurId === id) }
})
const pilihanBahan = computed(() => {
  const result = bahan.data.value
  return result?.id === dapurId.value ? result.rows : []
})
const batch = useMbg4ScopedResource(async (signal) => {
  const dapur = dapurId.value
  const bahan = bahanId.value
  if (!dapur || !bahan) return
  return fetchDetailPersediaan(dapur, bahan, signal)
})
const detail = computed(() => {
  const result = batch.data.value
  if (
    result?.persediaan.dapurId === dapurId.value &&
    result.persediaan.bahanBakuId === bahanId.value
  )
    return result
  return undefined
})
const pilihanBatch = computed(() => detail.value?.batch ?? [])
const selected = computed(() =>
  batch.error.value ? undefined : pilihanBatch.value.find((item) => item.id === batchId.value),
)
const errorResource = computed(() => [dapur, bahan, batch].find((resource) => resource.error.value))
const busy = computed(
  () => saving.value || dapur.pending.value || bahan.pending.value || batch.pending.value,
)

async function submit() {
  const actor = sessionUser.value
  if (busy.value || !stockWriteRoles.includes(actor?.role ?? '')) return
  formError.value = ''
  if (
    !dapurId.value ||
    !bahanId.value ||
    !pilihanBahan.value.some(({ bahanBakuId }) => bahanBakuId === bahanId.value) ||
    !selected.value
  ) {
    formError.value = 'Pilih dapur, bahan, dan batch yang tersedia.'
    return
  }
  const type = jenisMutasiSchema.safeParse(jenis.value)
  if (!type.success) {
    formError.value = 'Pilih jenis penyesuaian stok.'
    return
  }
  const result = validasiPerubahanStok(jumlah.value, keterangan.value, {
    maksimum: type.data === 'KELUAR' ? selected.value.stokTersedia : undefined,
    wajibKeterangan: true,
  })
  if (!result.ok) {
    formError.value = result.error
    return
  }

  saving.value = true
  try {
    await catatPenyesuaian({
      dapurId: dapurId.value,
      bahanId: bahanId.value,
      batchId: selected.value.id,
      jenisPenyesuaian: type.data,
      jumlah: result.jumlah,
      keterangan: result.keterangan,
    })
    if (active && sessionUser.value === actor) {
      toast.success('Penyesuaian stok berhasil dicatat.')
      await router.push({ name: 'mbg4-mutasi' })
    }
  } catch (error) {
    if (!active || sessionUser.value !== actor) return
    if (error instanceof ApiError && error.status === 403) {
      await router.replace({ name: 'forbidden' })
    } else {
      formError.value = getErrorMessage(error)
      if (error instanceof ApiError && [400, 409].includes(error.status)) batch.retry()
    }
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="mx-auto max-w-3xl space-y-5">
    <KepalaHalaman judul="Penyesuaian Stok" />
    <Alert v-if="!isAdmin && !dapurId" variant="destructive">
      <AlertDescription
        >Dapur akun belum tersedia. Penyesuaian stok memerlukan dapur yang terhubung dengan
        akunmu.</AlertDescription
      >
    </Alert>
    <Alert v-if="errorResource?.error.value" variant="destructive">
      <AlertDescription>
        {{ errorResource.error.value.message }}
        <Button type="button" variant="outline" size="sm" @click="errorResource.retry"
          >Coba lagi</Button
        >
      </AlertDescription>
    </Alert>
    <form class="space-y-5" novalidate @submit.prevent="submit">
      <Alert v-if="formError" variant="destructive"
        ><AlertDescription>{{ formError }}</AlertDescription></Alert
      >
      <Card>
        <CardHeader><CardTitle>Data Penyesuaian</CardTitle></CardHeader>
        <CardContent>
          <fieldset :disabled="saving" class="grid min-w-0 gap-4 sm:grid-cols-2">
            <div class="grid gap-2">
              <Label for="adjust-dapur">Dapur</Label>
              <NativeSelect
                v-if="isAdmin"
                id="adjust-dapur"
                v-model="pilihanDapur"
                :disabled="dapur.pending.value"
                required
              >
                <option value="">Pilih dapur</option>
                <option v-for="item in dapur.data.value" :key="item.id" :value="item.id">
                  {{ item.nama }}
                </option>
              </NativeSelect>
              <Input v-else id="adjust-dapur" :model-value="namaDapur" readonly />
            </div>
            <div class="grid gap-2">
              <Label for="adjust-bahan">Bahan</Label>
              <NativeSelect
                id="adjust-bahan"
                v-model="bahanId"
                :disabled="!dapurId || bahan.pending.value"
                required
              >
                <option value="">
                  {{ bahan.pending.value ? 'Memuat bahan…' : 'Pilih bahan' }}
                </option>
                <option
                  v-for="item in pilihanBahan"
                  :key="item.bahanBakuId"
                  :value="item.bahanBakuId"
                >
                  {{ item.namaBahan }}
                </option>
              </NativeSelect>
              <p
                v-if="dapurId && !bahan.pending.value && !bahan.error.value && !pilihanBahan.length"
                class="text-sm text-muted-foreground"
              >
                Belum ada persediaan di dapur ini.
              </p>
            </div>
            <div class="grid gap-2">
              <Label for="adjust-batch">Batch</Label>
              <NativeSelect
                id="adjust-batch"
                v-model="batchId"
                :disabled="!bahanId || batch.pending.value || Boolean(batch.error.value)"
                required
              >
                <option value="">
                  {{ batch.pending.value ? 'Memuat batch…' : 'Pilih batch' }}
                </option>
                <option v-for="item in pilihanBatch" :key="item.id" :value="item.id">
                  {{ item.kodeBatch }} ({{ item.id }})
                </option>
              </NativeSelect>
            </div>
            <div class="grid gap-2">
              <Label for="adjust-jenis">Jenis penyesuaian</Label>
              <NativeSelect id="adjust-jenis" v-model="jenis" required>
                <option value="">Pilih jenis</option>
                <option value="MASUK">MASUK</option>
                <option value="KELUAR">KELUAR</option>
              </NativeSelect>
            </div>
            <p
              v-if="selected"
              role="status"
              class="rounded-lg border border-border bg-accent px-4 py-3 text-sm sm:col-span-2"
            >
              Stok tersedia:
              <strong
                >{{ number.format(selected.stokTersedia) }}
                {{ detail?.persediaan.satuan.toLowerCase() }}</strong
              >
            </p>
            <div class="grid gap-2">
              <Label for="adjust-jumlah">Jumlah</Label>
              <Input
                id="adjust-jumlah"
                v-model="jumlah"
                type="number"
                inputmode="decimal"
                min="0"
                step="any"
                :max="jenis === 'KELUAR' ? selected?.stokTersedia : undefined"
                required
              />
            </div>
            <div class="grid gap-2 sm:col-span-2">
              <Label for="adjust-keterangan">Keterangan</Label>
              <Textarea
                id="adjust-keterangan"
                v-model="keterangan"
                rows="3"
                maxlength="255"
                required
              />
            </div>
          </fieldset>
        </CardContent>
      </Card>
      <div class="flex flex-wrap justify-end gap-2">
        <Button variant="outline" as-child
          ><RouterLink :to="{ name: 'mbg4-mutasi' }">Kembali ke Riwayat</RouterLink></Button
        >
        <Button
          type="submit"
          :disabled="busy || Boolean(errorResource) || !dapurId"
          :aria-busy="saving"
          >{{ saving ? 'Menyimpan…' : 'Simpan Penyesuaian' }}</Button
        >
      </div>
    </form>
  </section>
</template>
