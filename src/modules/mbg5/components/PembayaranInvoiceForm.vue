<script setup lang="ts">
import { computed, onMounted, onScopeDispose, reactive, ref, useTemplateRef } from 'vue'
import { toast } from 'vue-sonner'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import ModalKonfirmasi from '@/components/elements/ModalKonfirmasi.vue'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getErrorMessage } from '@/lib/errorHandler'
import { formatDate, todayJakarta } from '@/lib/format'
import { catatPembayaran } from '../api/invoiceApi'
import type { Invoice, PembayaranBaru } from '../api/invoiceSchema'
import { rupiah } from '../format'

const props = defineProps<{ invoice: Invoice }>()
const emit = defineEmits<{ tersimpan: []; batal: [] }>()

const form = reactive({
  amount: '' as string | number,
  paymentDate: todayJakarta(),
  referenceNumber: '',
})
const judul = useTemplateRef('judul')
const pengajuan = ref<PembayaranBaru>()
const menyimpan = ref(false)
const galatSimpan = ref('')
const nominal = computed(() => Number(form.amount))
const nominalValid = computed(
  () =>
    Number.isSafeInteger(nominal.value) &&
    nominal.value > 0 &&
    nominal.value <= props.invoice.remainingAmount,
)
const referensi = computed(() => form.referenceNumber.trim())
const referensiKosong = computed(() => Boolean(form.referenceNumber) && !referensi.value)
let pengiriman: AbortController | undefined
onScopeDispose(() => pengiriman?.abort())
onMounted(() => judul.value?.focus())

function konfirmasi() {
  if (
    pengajuan.value ||
    menyimpan.value ||
    !nominalValid.value ||
    !form.paymentDate ||
    !referensi.value
  )
    return

  pengajuan.value = {
    amount: nominal.value,
    paymentDate: form.paymentDate,
    referenceNumber: referensi.value,
  }
  galatSimpan.value = ''
}

async function simpan() {
  if (!pengajuan.value || menyimpan.value) return

  const controller = new AbortController()
  pengiriman = controller
  menyimpan.value = true

  try {
    await catatPembayaran(props.invoice.invoiceNumber, pengajuan.value, controller.signal)
    if (controller.signal.aborted) return

    toast.success('Pembayaran berhasil dicatat.')
    emit('tersimpan')
  } catch (cause) {
    if (!controller.signal.aborted) galatSimpan.value = getErrorMessage(cause)
  } finally {
    menyimpan.value = false
    pengajuan.value = undefined
  }
}
</script>

<template>
  <Card role="region" aria-labelledby="judul-catat-pembayaran" class="max-w-3xl gap-4 p-5 sm:p-6">
    <div>
      <h2 id="judul-catat-pembayaran" ref="judul" tabindex="-1" class="text-lg font-semibold">
        Catat Pembayaran
      </h2>
      <p class="text-sm text-muted-foreground">
        Sisa tagihan {{ rupiah.format(invoice.remainingAmount) }}
      </p>
    </div>

    <form @submit.prevent="konfirmasi">
      <fieldset :disabled="menyimpan" class="grid min-w-0 gap-5 sm:grid-cols-2">
        <div class="grid content-start gap-2">
          <Label for="nominal-pembayaran">Nominal pembayaran (Rp)</Label>
          <Input
            id="nominal-pembayaran"
            v-model="form.amount"
            type="number"
            min="1"
            :max="invoice.remainingAmount"
            step="1"
            :aria-invalid="(form.amount !== '' && !nominalValid) || undefined"
            aria-describedby="aturan-nominal-pembayaran"
            required
          />
          <p id="aturan-nominal-pembayaran" class="text-sm text-muted-foreground">
            Masukkan nominal Rupiah bulat dari Rp1 hingga
            {{ rupiah.format(invoice.remainingAmount) }}.
          </p>
        </div>
        <div class="grid content-start gap-2">
          <Label for="tanggal-pembayaran">Tanggal pembayaran</Label>
          <Input id="tanggal-pembayaran" v-model="form.paymentDate" type="date" required />
        </div>
        <div class="grid gap-2 sm:col-span-2">
          <Label for="referensi-pembayaran">Nomor referensi transaksi</Label>
          <Input
            id="referensi-pembayaran"
            v-model="form.referenceNumber"
            maxlength="255"
            :aria-invalid="referensiKosong || undefined"
            :aria-describedby="referensiKosong ? 'galat-referensi-pembayaran' : undefined"
            required
          />
          <p
            v-if="referensiKosong"
            id="galat-referensi-pembayaran"
            class="text-sm text-destructive"
          >
            Nomor referensi wajib diisi.
          </p>
        </div>
      </fieldset>

      <div class="mt-5 space-y-4">
        <KeadaanLayar
          v-if="galatSimpan"
          jenis="galat"
          judul="Pembayaran gagal dicatat"
          :pesan="galatSimpan"
        />
        <div class="flex flex-wrap gap-2">
          <Button type="submit" :disabled="menyimpan || referensiKosong">Periksa Pembayaran</Button>
          <Button type="button" variant="outline" :disabled="menyimpan" @click="emit('batal')">
            Batal
          </Button>
        </div>
      </div>
    </form>

    <ModalKonfirmasi
      :tampil="Boolean(pengajuan)"
      judul="Konfirmasi Pembayaran"
      :pesan="
        pengajuan
          ? `Catat pembayaran ${rupiah.format(pengajuan.amount)} untuk invoice ${invoice.invoiceNumber} pada ${formatDate(pengajuan.paymentDate)} dengan referensi ${pengajuan.referenceNumber}?`
          : ''
      "
      label-ya="Ya, Catat Pembayaran"
      :memproses="menyimpan"
      :fokus-cadangan="judul"
      @konfirmasi="simpan"
      @batal="pengajuan = undefined"
    />
  </Card>
</template>
