<script setup lang="ts">
import { computed, onScopeDispose, reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { getErrorMessage } from '@/lib/errorHandler'
import { ambilLaporanInsiden, tetapkanDenda } from '../api/fineApi'
import { useData } from '../api/useData'
import KeadaanData from '../components/KeadaanData.vue'
import LaporanInsidenDetail from '../components/LaporanInsidenDetail.vue'
import { rupiah } from '../format'

const props = defineProps<{ laporanId: string }>()
const router = useRouter()
const {
  data: laporan,
  pending,
  error,
  retry,
} = useData((signal) => ambilLaporanInsiden(props.laporanId, signal))

const form = reactive({ jenis: '', nominal: '' as string | number, alasan: '' })
const konfirmasi = ref(false)
const menyimpan = ref(false)
const galat = ref('')
let pemicu: HTMLElement | undefined
let pengiriman: AbortController | undefined
onScopeDispose(() => pengiriman?.abort())

const bisaDidenda = computed(() => laporan.value?.dapatDidenda && !laporan.value.dendaId)
const nominal = computed(() => Number(form.nominal))
const nominalValid = computed(() => Number.isSafeInteger(nominal.value) && nominal.value > 0)
const bisaSimpan = computed(
  () =>
    bisaDidenda.value &&
    !menyimpan.value &&
    nominalValid.value &&
    Boolean(form.jenis.trim() && form.alasan.trim()) &&
    form.jenis.length <= 255 &&
    form.alasan.length <= 255,
)

function bukaKonfirmasi(event: SubmitEvent) {
  if (!bisaSimpan.value) return
  pemicu = event.submitter instanceof HTMLElement ? event.submitter : undefined
  galat.value = ''
  konfirmasi.value = true
}

function tutupKonfirmasi(terbuka = false) {
  if (!terbuka && !menyimpan.value) konfirmasi.value = false
}

function pulihkanFokus(event: Event) {
  if (!pemicu?.isConnected) return
  event.preventDefault()
  pemicu.focus()
}

async function simpan() {
  if (!bisaSimpan.value || !laporan.value) return

  const controller = new AbortController()
  pengiriman = controller
  menyimpan.value = true
  galat.value = ''
  try {
    await tetapkanDenda(
      {
        laporanInsidenId: laporan.value.id,
        jenisDenda: form.jenis.trim(),
        nominal: nominal.value,
        alasanPenetapan: form.alasan.trim(),
      },
      controller.signal,
    )
    if (controller.signal.aborted) return

    toast.success('Denda berhasil ditetapkan.')
    await router.replace({ name: 'mbg5-laporan-insiden' })
  } catch (cause) {
    if (!controller.signal.aborted) galat.value = getErrorMessage(cause)
  } finally {
    menyimpan.value = false
  }
}
</script>

<template>
  <section>
    <KepalaHalaman judul="Tetapkan Denda Insiden">
      <Button as-child variant="outline">
        <RouterLink :to="{ name: 'mbg5-laporan-insiden' }">Kembali ke Daftar Laporan</RouterLink>
      </Button>
    </KepalaHalaman>
    <KeadaanData
      :pending="pending"
      :error="error"
      judul-galat="Laporan insiden gagal dimuat"
      judul-tidak-ditemukan="Laporan insiden tidak ditemukan"
      @retry="retry"
    >
      <div v-if="laporan" class="max-w-3xl space-y-5">
        <LaporanInsidenDetail :laporan="laporan" />
        <KeadaanLayar
          v-if="!bisaDidenda"
          jenis="galat"
          :judul="laporan.dendaId ? 'Laporan sudah didenda' : 'Laporan belum memenuhi syarat'"
        >
          <Button v-if="laporan.dendaId" as-child variant="outline">
            <RouterLink :to="{ name: 'mbg5-denda-detail', params: { dendaId: laporan.dendaId } }">
              Lihat Denda
            </RouterLink>
          </Button>
        </KeadaanLayar>
        <Card v-else class="p-5 sm:p-6">
          <form class="space-y-5" @submit.prevent="bukaKonfirmasi">
            <fieldset :disabled="menyimpan" class="grid min-w-0 gap-5 sm:grid-cols-2">
              <div class="grid content-start gap-2">
                <Label for="jenis-denda">Jenis denda</Label>
                <Input id="jenis-denda" v-model="form.jenis" maxlength="255" required />
              </div>
              <div class="grid content-start gap-2">
                <Label for="nominal-denda">Nominal denda (Rp)</Label>
                <Input
                  id="nominal-denda"
                  v-model="form.nominal"
                  type="number"
                  min="1"
                  step="1"
                  aria-describedby="aturan-nominal-denda"
                  :aria-invalid="(form.nominal !== '' && !nominalValid) || undefined"
                  required
                />
                <p id="aturan-nominal-denda" class="text-sm text-muted-foreground">
                  Isi dengan nominal Rupiah bulat lebih dari 0.
                </p>
              </div>
              <div class="grid gap-2 sm:col-span-2">
                <Label for="alasan-penetapan">Alasan penetapan</Label>
                <Textarea id="alasan-penetapan" v-model="form.alasan" maxlength="255" required />
              </div>
            </fieldset>
            <Button type="submit" :disabled="!bisaSimpan">Tinjau Penetapan</Button>
          </form>
        </Card>

        <Dialog :open="konfirmasi" @update:open="tutupKonfirmasi">
          <DialogContent :show-close-button="false" @close-auto-focus="pulihkanFokus">
            <DialogHeader>
              <DialogTitle>Konfirmasi penetapan denda</DialogTitle>
              <DialogDescription>
                Tetapkan denda sebesar <strong>{{ rupiah.format(nominal) }}</strong> untuk laporan
                <strong>{{ laporan.id }}</strong> dari
                {{ laporan.namaSekolah || laporan.sekolahId }}?
              </DialogDescription>
            </DialogHeader>
            <p v-if="galat" class="pesan-galat wrap-anywhere" role="alert">{{ galat }}</p>
            <DialogFooter class="flex-col">
              <Button
                type="button"
                variant="outline"
                :disabled="menyimpan"
                @click="tutupKonfirmasi()"
              >
                Kembali ke Form
              </Button>
              <Button type="button" :disabled="!bisaSimpan" :aria-busy="menyimpan" @click="simpan">
                {{ menyimpan ? 'Menyimpan…' : 'Tetapkan Denda' }}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </KeadaanData>
  </section>
</template>
