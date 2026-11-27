<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { Plus, Trash2 } from '@lucide/vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import { formatDate, todayJakarta } from '@/lib/format'
import type { DetailPesanan } from '../api/schema'
import {
  bilanganPositif,
  hitungSubtotal,
  pesananFormSchema,
  rupiahPesanan,
  type CreatePesananPayload,
} from '../pesanan'

type Option = { id: string; nama: string }
type BahanOption = Option & { satuan: string }
type Line = {
  key: number
  bahanBakuId: string
  jumlahDipesan: number | string | null
  hargaSatuan: number | string | null
}

const props = defineProps<{
  detail?: DetailPesanan
  dapur: Option[]
  dapurTetap?: Option
  pemasok: Option[]
  bahan: BahanOption[]
  pending: boolean
  serverError: string
}>()
const emit = defineEmits<{ cancel: []; save: [payload: CreatePesananPayload] }>()

let nextKey = 0
const initial = props.detail?.pesanan
const draft = reactive({
  dapurId: initial?.dapur.id ?? props.dapurTetap?.id ?? '',
  pemasokId: initial?.pemasok.id ?? '',
  tanggalPesanan: initial?.tanggalPesan ?? todayJakarta(),
  estimasiTiba: initial?.estimasiTiba ?? '',
  catatan: initial?.catatan ?? '',
})
const rows = ref<Line[]>(
  props.detail?.detailPesanan.map((row) => ({
    key: nextKey++,
    bahanBakuId: row.bahanBaku.id,
    jumlahDipesan: row.jumlahDipesan,
    hargaSatuan: row.hargaSatuan,
  })) ?? [{ key: nextKey++, bahanBakuId: '', jumlahDipesan: '', hargaSatuan: '' }],
)
const errors = ref<string[]>([])
const fixedKitchen = computed(() => initial?.dapur ?? props.dapurTetap)
const subtotals = computed(() =>
  rows.value.map((row) => hitungSubtotal(row.jumlahDipesan, row.hargaSatuan)),
)
const total = computed(() =>
  subtotals.value.reduce<number>((sum, subtotal) => sum + (subtotal ?? 0), 0),
)

function choices(line: Line) {
  return props.bahan.filter(
    (bahan) =>
      !rows.value.some((other) => other.key !== line.key && other.bahanBakuId === bahan.id),
  )
}

function previousBahan(id: string) {
  return props.detail?.detailPesanan.find((row) => row.bahanBaku.id === id)?.bahanBaku
}

function satuan(id: string) {
  return (props.bahan.find((bahan) => bahan.id === id) ?? previousBahan(id))?.satuan.toLowerCase()
}

function addRow() {
  rows.value.push({ key: nextKey++, bahanBakuId: '', jumlahDipesan: '', hargaSatuan: '' })
}

function submit() {
  if (props.pending) return
  errors.value = []
  const result = pesananFormSchema.safeParse({
    ...draft,
    createDetailPesananRequest: rows.value.map((row) => ({
      bahanBakuId: row.bahanBakuId,
      jumlahDipesan: bilanganPositif(row.jumlahDipesan),
      hargaSatuan: bilanganPositif(row.hargaSatuan),
    })),
  })
  if (!result.success) {
    errors.value = [
      ...new Set(
        result.error.issues.map(({ path, message }) =>
          typeof path[1] === 'number' ? `Baris ${path[1] + 1}: ${message}` : message,
        ),
      ),
    ]
    return
  }
  if (!props.pemasok.some(({ id }) => id === result.data.pemasokId)) {
    errors.value.push('Pilih pemasok yang masih aktif.')
  }
  if (
    result.data.createDetailPesananRequest.some(
      (row) => !props.bahan.some(({ id }) => id === row.bahanBakuId),
    )
  ) {
    errors.value.push('Ganti bahan yang sudah nonaktif dengan bahan aktif.')
  }
  if (!fixedKitchen.value && !props.dapur.some(({ id }) => id === result.data.dapurId)) {
    errors.value.push('Pilih dapur yang masih aktif.')
  }
  if (errors.value.length) return
  const { dapurId, catatan, ...payload } = result.data
  emit('save', {
    ...payload,
    ...(fixedKitchen.value ? {} : { dapurId }),
    catatan: catatan.trim() || null,
  })
}
</script>

<template>
  <form class="space-y-5" novalidate @submit.prevent="submit">
    <Alert v-if="serverError || errors.length" variant="destructive">
      <AlertTitle>Pesanan belum dapat disimpan</AlertTitle>
      <AlertDescription>
        <p v-if="serverError">{{ serverError }}</p>
        <ul v-if="errors.length" class="list-disc pl-4">
          <li v-for="message in errors" :key="message">{{ message }}</li>
        </ul>
      </AlertDescription>
    </Alert>

    <fieldset :disabled="pending" class="min-w-0 space-y-5">
      <Card>
        <CardHeader><CardTitle>Informasi Pesanan</CardTitle></CardHeader>
        <CardContent class="grid gap-4 sm:grid-cols-2">
          <div class="grid gap-2">
            <Label for="order-dapur">Dapur</Label>
            <Input
              v-if="fixedKitchen"
              id="order-dapur"
              :model-value="
                fixedKitchen.nama === fixedKitchen.id
                  ? fixedKitchen.id
                  : `${fixedKitchen.nama} (${fixedKitchen.id})`
              "
              readonly
            />
            <NativeSelect v-else id="order-dapur" v-model="draft.dapurId" required>
              <option value="">Pilih dapur</option>
              <option v-for="option in dapur" :key="option.id" :value="option.id">
                {{ option.nama }}
              </option>
            </NativeSelect>
          </div>
          <div class="grid gap-2">
            <Label for="order-pemasok">Pemasok</Label>
            <NativeSelect id="order-pemasok" v-model="draft.pemasokId" required>
              <option value="">Pilih pemasok</option>
              <option
                v-if="initial && !pemasok.some(({ id }) => id === initial?.pemasok.id)"
                :value="initial.pemasok.id"
                disabled
              >
                {{ initial.pemasok.nama }} (nonaktif)
              </option>
              <option v-for="option in pemasok" :key="option.id" :value="option.id">
                {{ option.nama }}
              </option>
            </NativeSelect>
          </div>
          <div class="grid gap-2">
            <Label for="order-tanggal">Tanggal pesanan</Label>
            <Input
              v-if="detail"
              id="order-tanggal"
              :model-value="formatDate(draft.tanggalPesanan)"
              readonly
            />
            <Input v-else id="order-tanggal" v-model="draft.tanggalPesanan" type="date" required />
          </div>
          <div class="grid gap-2">
            <Label for="order-estimasi">Estimasi tiba</Label>
            <Input
              id="order-estimasi"
              v-model="draft.estimasiTiba"
              type="date"
              :min="draft.tanggalPesanan"
              required
            />
          </div>
          <div class="grid gap-2 sm:col-span-2">
            <Label for="order-catatan">Catatan</Label>
            <Textarea id="order-catatan" v-model="draft.catatan" maxlength="255" rows="3" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Detail Bahan</CardTitle></CardHeader>
        <CardContent class="space-y-4">
          <fieldset
            v-for="(line, index) in rows"
            :key="line.key"
            class="min-w-0 rounded-lg border border-border px-4 pb-4"
          >
            <legend class="px-2 text-sm font-semibold">Bahan {{ index + 1 }}</legend>
            <div
              class="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)_minmax(0,1fr)]"
            >
              <div class="grid gap-2">
                <Label :for="`bahan-${line.key}`">Bahan baku</Label>
                <NativeSelect :id="`bahan-${line.key}`" v-model="line.bahanBakuId" required>
                  <option value="">Pilih bahan baku</option>
                  <option
                    v-if="
                      previousBahan(line.bahanBakuId) &&
                      !bahan.some(({ id }) => id === line.bahanBakuId)
                    "
                    :value="line.bahanBakuId"
                    disabled
                  >
                    {{ previousBahan(line.bahanBakuId)?.nama }} (nonaktif)
                  </option>
                  <option v-for="option in choices(line)" :key="option.id" :value="option.id">
                    {{ option.nama }}
                  </option>
                </NativeSelect>
              </div>
              <div class="grid gap-2">
                <Label :for="`jumlah-${line.key}`">Jumlah dipesan</Label>
                <div class="flex items-center gap-2">
                  <Input
                    :id="`jumlah-${line.key}`"
                    v-model="line.jumlahDipesan"
                    type="number"
                    min="1"
                    step="1"
                    required
                  />
                  <span v-if="satuan(line.bahanBakuId)" class="text-sm text-muted-foreground">{{
                    satuan(line.bahanBakuId)
                  }}</span>
                </div>
              </div>
              <div class="grid gap-2">
                <Label :for="`harga-${line.key}`">Harga satuan (Rp)</Label>
                <Input
                  :id="`harga-${line.key}`"
                  v-model="line.hargaSatuan"
                  type="number"
                  min="1"
                  step="1"
                  required
                />
              </div>
            </div>
            <div class="mt-4 flex flex-wrap items-center justify-between gap-2">
              <p class="text-sm text-muted-foreground">
                Subtotal
                <strong class="ml-1 text-foreground">{{
                  subtotals[index] !== undefined ? rupiahPesanan.format(subtotals[index]) : '—'
                }}</strong>
              </p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                :aria-label="`Hapus bahan ${index + 1}`"
                @click="rows.splice(index, 1)"
              >
                <Trash2 aria-hidden="true" /> Hapus
              </Button>
            </div>
          </fieldset>
          <Button type="button" variant="outline" @click="addRow"
            ><Plus aria-hidden="true" /> Tambah Bahan</Button
          >
          <div
            class="flex flex-wrap justify-between gap-2 border-t border-border pt-4 font-semibold"
          >
            <span>Total pesanan</span>
            <output class="tabular-nums">{{
              Number.isSafeInteger(total) ? rupiahPesanan.format(total) : '—'
            }}</output>
          </div>
        </CardContent>
      </Card>
    </fieldset>

    <div class="flex flex-wrap justify-end gap-2">
      <Button type="button" variant="outline" :disabled="pending" @click="emit('cancel')"
        >Batal</Button
      >
      <Button type="submit" :disabled="pending" :aria-busy="pending">{{
        pending ? 'Menyimpan…' : 'Simpan Pesanan'
      }}</Button>
    </div>
  </form>
</template>
