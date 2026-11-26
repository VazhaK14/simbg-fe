<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { todayJakarta } from '@/lib/format'
import type { PesananUntukPenerimaan } from '../api/schema'
import {
  validasiPenerimaan,
  type CatatPenerimaanPayload,
  type IsianPenerimaan,
} from '../penerimaanForm'

const props = defineProps<{
  detail: PesananUntukPenerimaan
  saving: boolean
  serverError: string
}>()
const emit = defineEmits<{ save: [payload: CatatPenerimaanPayload]; cancel: [] }>()
const isian = reactive<IsianPenerimaan>({
  tanggalPenerimaan: todayJakarta(),
  nomorDokumen: '',
  catatan: '',
  detail: props.detail.detailPesanan.map(() => ({
    jumlahDiterima: '',
    jumlahDitolak: '',
    alasanPenolakan: '',
    kodeBatch: '',
    tanggalKadaluarsa: '',
  })),
})
const attempted = ref(false)
const number = new Intl.NumberFormat('id-ID', { maximumSignificantDigits: 17 })
const validation = computed(() => validasiPenerimaan(isian, props.detail))

function submit() {
  if (props.saving) return
  attempted.value = true
  const { payload } = validation.value
  if (payload) emit('save', payload)
}
</script>

<template>
  <form class="space-y-5" novalidate @submit.prevent="submit">
    <Alert v-if="serverError" variant="destructive" role="alert">
      <AlertTitle>Penerimaan belum dapat disimpan</AlertTitle>
      <AlertDescription>{{ serverError }}</AlertDescription>
    </Alert>
    <fieldset :disabled="saving" class="min-w-0 space-y-5">
      <Card>
        <CardHeader><CardTitle>Informasi Penerimaan</CardTitle></CardHeader>
        <CardContent class="grid gap-4 sm:grid-cols-2">
          <div class="grid gap-2">
            <Label for="tanggal-penerimaan">Tanggal penerimaan</Label>
            <Input
              id="tanggal-penerimaan"
              v-model="isian.tanggalPenerimaan"
              type="date"
              required
              :min="detail.pesanan.tanggalPesan"
              :max="todayJakarta()"
              :aria-invalid="attempted && Boolean(validation.header.tanggalPenerimaan)"
              :aria-describedby="
                attempted && validation.header.tanggalPenerimaan
                  ? 'tanggal-penerimaan-error'
                  : undefined
              "
            />
            <p
              v-if="attempted && validation.header.tanggalPenerimaan"
              id="tanggal-penerimaan-error"
              class="text-sm text-destructive"
              role="alert"
            >
              {{ validation.header.tanggalPenerimaan }}
            </p>
          </div>
          <div class="grid gap-2">
            <Label for="nomor-dokumen">Nomor dokumen</Label>
            <Input id="nomor-dokumen" v-model="isian.nomorDokumen" maxlength="255" />
          </div>
          <div class="grid gap-2 sm:col-span-2">
            <Label for="catatan-penerimaan">Catatan</Label>
            <Textarea id="catatan-penerimaan" v-model="isian.catatan" maxlength="255" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Bahan yang Diterima</CardTitle></CardHeader>
        <CardContent class="space-y-4">
          <p
            v-if="attempted && validation.detailError"
            class="text-sm text-destructive"
            role="alert"
          >
            {{ validation.detailError }}
          </p>
          <template v-for="(nilai, index) in isian.detail" :key="detail.detailPesanan[index]?.id">
            <fieldset
              v-if="detail.detailPesanan[index]"
              class="min-w-0 space-y-4 rounded-lg border p-4"
            >
              <legend class="px-1 font-semibold">
                {{ detail.detailPesanan[index].bahanBaku.nama }}
              </legend>
              <dl class="grid grid-cols-3 gap-2 rounded-md bg-muted p-3 text-sm">
                <div
                  v-for="[label, quantity] in [
                    ['Dipesan', detail.detailPesanan[index].jumlahDipesan],
                    ['Sudah diterima', detail.detailPesanan[index].jumlahDiterima],
                    ['Sisa', detail.detailPesanan[index].sisaJumlah],
                  ] as const"
                  :key="label"
                >
                  <dt class="text-muted-foreground">{{ label }}</dt>
                  <dd class="font-medium">
                    {{ number.format(quantity) }}
                    {{ detail.detailPesanan[index].bahanBaku.satuan.toLowerCase() }}
                  </dd>
                </div>
              </dl>
              <div class="grid gap-4 sm:grid-cols-2">
                <div
                  v-for="[key, label] in [
                    ['jumlahDiterima', 'Jumlah diterima'],
                    ['jumlahDitolak', 'Jumlah ditolak'],
                  ] as const"
                  :key="key"
                  class="grid gap-2"
                >
                  <Label :for="`${key}-${index}`">{{ label }}</Label>
                  <Input
                    :id="`${key}-${index}`"
                    v-model="nilai[key]"
                    type="number"
                    min="0"
                    step="any"
                    inputmode="decimal"
                    :max="
                      key === 'jumlahDiterima' ? detail.detailPesanan[index].sisaJumlah : undefined
                    "
                    :aria-invalid="attempted && Boolean(validation.baris[index]?.[key])"
                    :aria-describedby="
                      attempted && validation.baris[index]?.[key]
                        ? `${key}-${index}-error`
                        : undefined
                    "
                  />
                  <p
                    v-if="attempted && validation.baris[index]?.[key]"
                    :id="`${key}-${index}-error`"
                    class="text-sm text-destructive"
                    role="alert"
                  >
                    {{ validation.baris[index]?.[key] }}
                  </p>
                </div>
                <template v-if="Number(nilai.jumlahDiterima) > 0">
                  <div class="grid gap-2">
                    <Label :for="`kode-batch-${index}`">Kode batch</Label>
                    <Input
                      :id="`kode-batch-${index}`"
                      v-model="nilai.kodeBatch"
                      maxlength="255"
                      required
                      :aria-invalid="attempted && Boolean(validation.baris[index]?.kodeBatch)"
                      :aria-describedby="
                        attempted && validation.baris[index]?.kodeBatch
                          ? `kode-batch-${index}-error`
                          : undefined
                      "
                    />
                    <p
                      v-if="attempted && validation.baris[index]?.kodeBatch"
                      :id="`kode-batch-${index}-error`"
                      class="text-sm text-destructive"
                      role="alert"
                    >
                      {{ validation.baris[index]?.kodeBatch }}
                    </p>
                  </div>
                  <div class="grid gap-2">
                    <Label :for="`kedaluwarsa-${index}`">Tanggal kedaluwarsa</Label>
                    <Input
                      :id="`kedaluwarsa-${index}`"
                      v-model="nilai.tanggalKadaluarsa"
                      type="date"
                      :min="isian.tanggalPenerimaan"
                      required
                      :aria-invalid="
                        attempted && Boolean(validation.baris[index]?.tanggalKadaluarsa)
                      "
                      :aria-describedby="
                        attempted && validation.baris[index]?.tanggalKadaluarsa
                          ? `kedaluwarsa-${index}-error`
                          : undefined
                      "
                    />
                    <p
                      v-if="attempted && validation.baris[index]?.tanggalKadaluarsa"
                      :id="`kedaluwarsa-${index}-error`"
                      class="text-sm text-destructive"
                      role="alert"
                    >
                      {{ validation.baris[index]?.tanggalKadaluarsa }}
                    </p>
                  </div>
                </template>
                <div v-if="Number(nilai.jumlahDitolak) > 0" class="grid gap-2 sm:col-span-2">
                  <Label :for="`alasan-${index}`">Alasan penolakan</Label>
                  <Input
                    :id="`alasan-${index}`"
                    v-model="nilai.alasanPenolakan"
                    maxlength="255"
                    required
                    :aria-invalid="attempted && Boolean(validation.baris[index]?.alasanPenolakan)"
                    :aria-describedby="
                      attempted && validation.baris[index]?.alasanPenolakan
                        ? `alasan-${index}-error`
                        : undefined
                    "
                  />
                  <p
                    v-if="attempted && validation.baris[index]?.alasanPenolakan"
                    :id="`alasan-${index}-error`"
                    class="text-sm text-destructive"
                    role="alert"
                  >
                    {{ validation.baris[index]?.alasanPenolakan }}
                  </p>
                </div>
              </div>
            </fieldset>
          </template>
        </CardContent>
      </Card>
    </fieldset>
    <div class="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
      <Button type="button" variant="outline" :disabled="saving" @click="emit('cancel')"
        >Batal</Button
      >
      <Button type="submit" :disabled="saving">{{
        saving ? 'Menyimpan…' : 'Simpan Penerimaan'
      }}</Button>
    </div>
  </form>
</template>
