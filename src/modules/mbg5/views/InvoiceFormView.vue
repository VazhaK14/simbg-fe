<script setup lang="ts">
import { computed, onScopeDispose, reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { getErrorMessage } from '@/lib/errorHandler'
import { formatDate, todayJakarta } from '@/lib/format'
import { ambilDaftarKlaim } from '../api/claimApi'
import { ambilDaftarInvoice, terbitkanInvoice } from '../api/invoiceApi'
import { useData } from '../api/useData'
import KeadaanData from '../components/KeadaanData.vue'
import { rupiah } from '../format'

const router = useRouter()
const {
  data: pilihanKlaim,
  pending,
  error,
  retry,
} = useData(async (signal) => {
  const [klaim, invoice] = await Promise.all([ambilDaftarKlaim(signal), ambilDaftarInvoice(signal)])
  const sudahDitagih = new Set(invoice.map(({ claimId }) => claimId))
  return klaim.filter(({ id, status }) => status === 'DISETUJUI' && !sudahDitagih.has(id))
})
const form = reactive({ claimId: '', invoiceDate: todayJakarta(), dueDate: '' })
const klaimDipilih = computed(() => pilihanKlaim.value?.find(({ id }) => id === form.claimId))
const tanggalTerbalik = computed(
  () => Boolean(form.invoiceDate && form.dueDate) && form.dueDate <= form.invoiceDate,
)
const menyimpan = ref(false)
const galatSimpan = ref('')
let pengiriman: AbortController | undefined
onScopeDispose(() => pengiriman?.abort())

async function simpan() {
  if (
    menyimpan.value ||
    !klaimDipilih.value ||
    !form.invoiceDate ||
    !form.dueDate ||
    tanggalTerbalik.value
  )
    return

  const controller = new AbortController()
  pengiriman = controller
  menyimpan.value = true
  galatSimpan.value = ''

  try {
    const invoice = await terbitkanInvoice({ ...form }, controller.signal)
    if (controller.signal.aborted) return

    toast.success('Invoice berhasil diterbitkan.')
    await router.push({
      name: 'mbg5-invoice-detail',
      params: { invoiceNumber: invoice.invoiceNumber },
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
    <KepalaHalaman judul="Terbitkan Invoice">
      <Button as-child variant="outline">
        <RouterLink :to="{ name: 'mbg5-invoice' }">Kembali ke Daftar Invoice</RouterLink>
      </Button>
    </KepalaHalaman>

    <KeadaanData
      :pending="pending"
      :error="error"
      judul-galat="Pilihan klaim gagal dimuat"
      @retry="retry"
    >
      <KeadaanLayar
        v-if="!pilihanKlaim?.length"
        jenis="kosong"
        judul="Belum ada klaim yang dapat ditagih"
        pesan="Invoice dapat diterbitkan untuk klaim disetujui yang belum memiliki invoice."
      >
        <Button type="button" variant="outline" @click="retry">Muat ulang</Button>
      </KeadaanLayar>
      <Card v-else class="max-w-3xl p-5 sm:p-6">
        <form @submit.prevent="simpan">
          <fieldset :disabled="menyimpan" class="grid min-w-0 gap-5 sm:grid-cols-2">
            <div class="grid gap-2 sm:col-span-2">
              <Label for="invoice-klaim">Klaim yang ditagih</Label>
              <NativeSelect id="invoice-klaim" v-model="form.claimId" required>
                <option value="" disabled>Pilih klaim</option>
                <option v-for="klaim in pilihanKlaim" :key="klaim.id" :value="klaim.id">
                  {{ klaim.id }} · {{ formatDate(klaim.claimDate) }} ·
                  {{ rupiah.format(klaim.totalClaim) }}
                </option>
              </NativeSelect>
            </div>
            <dl
              v-if="klaimDipilih"
              class="grid gap-3 rounded-lg border p-4 sm:col-span-2 sm:grid-cols-2 [&_dt]:text-sm [&_dt]:text-muted-foreground [&_dd]:mt-1"
            >
              <div>
                <dt>Tanggal klaim</dt>
                <dd>{{ formatDate(klaimDipilih.claimDate) }}</dd>
              </div>
              <div>
                <dt>ID anggaran</dt>
                <dd class="font-mono text-sm wrap-anywhere">{{ klaimDipilih.anggaranId }}</dd>
              </div>
              <div>
                <dt>Jumlah item klaim</dt>
                <dd>{{ klaimDipilih.claimItems.length }}</dd>
              </div>
              <div>
                <dt>Total klaim</dt>
                <dd class="font-semibold tabular-nums">
                  {{ rupiah.format(klaimDipilih.totalClaim) }}
                </dd>
              </div>
              <div v-if="klaimDipilih.description" class="sm:col-span-2">
                <dt>Deskripsi</dt>
                <dd class="wrap-anywhere whitespace-pre-line">{{ klaimDipilih.description }}</dd>
              </div>
            </dl>
            <div class="grid content-start gap-2">
              <Label for="tanggal-terbit-invoice">Tanggal terbit</Label>
              <Input id="tanggal-terbit-invoice" v-model="form.invoiceDate" type="date" required />
            </div>
            <div class="grid content-start gap-2">
              <Label for="jatuh-tempo-invoice">Jatuh tempo</Label>
              <Input
                id="jatuh-tempo-invoice"
                v-model="form.dueDate"
                type="date"
                :aria-invalid="tanggalTerbalik || undefined"
                aria-describedby="aturan-jatuh-tempo"
                required
              />
              <p
                id="aturan-jatuh-tempo"
                class="text-sm"
                :class="tanggalTerbalik ? 'text-destructive' : 'text-muted-foreground'"
              >
                Jatuh tempo harus setelah tanggal terbit.
              </p>
            </div>
          </fieldset>

          <div class="mt-5 space-y-4">
            <KeadaanLayar
              v-if="galatSimpan"
              jenis="galat"
              judul="Invoice gagal diterbitkan"
              :pesan="galatSimpan"
            />
            <Button type="submit" :disabled="menyimpan || tanggalTerbalik">
              {{ menyimpan ? 'Menerbitkan…' : 'Terbitkan Invoice' }}
            </Button>
          </div>
        </form>
      </Card>
    </KeadaanData>
  </section>
</template>
