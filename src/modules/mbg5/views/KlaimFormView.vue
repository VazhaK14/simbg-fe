<script setup lang="ts">
import { computed, nextTick, onScopeDispose, ref, watch } from 'vue'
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
import { todayJakarta } from '@/lib/format'
import { fetchDapur } from '@/modules/mbg4/api/api'
import { sessionDapurId, sessionUser } from '@/shared/auth/session'
import { ambilDaftarAnggaran, ambilDaftarKomponen } from '../api/api'
import { ambilDaftarPesanan, tambahKlaim, unggahBukti } from '../api/claimApi'
import type { Pesanan } from '../api/claimSchema'
import { useData } from '../api/useData'
import { formatBukti, validasiBukti } from '../bukti'
import ItemKlaimFields from '../components/ItemKlaimFields.vue'
import KeadaanData from '../components/KeadaanData.vue'
import { rupiah } from '../format'
import { masukanItem, nominalItem, type DrafItemKlaim } from '../itemKlaim'

interface BarisItem {
  key: number
  draf: DrafItemKlaim
  files: File[]
  galatFile: string
}

interface AntrianBukti {
  key: number
  itemId: string
  file: File
  galat: string
}

const router = useRouter()
const admin = computed(() => sessionUser.value?.role === 'ADMIN')
const anggaranId = ref('')
const tanggal = ref(todayJakarta())
const deskripsi = ref('')
const dapurAdmin = ref('')
const dapurId = computed(() => (admin.value ? dapurAdmin.value : sessionDapurId.value))
const items = ref<BarisItem[]>([])
const klaimId = ref('')
const antrianBukti = ref<AntrianBukti[]>([])
const menyimpan = ref(false)
const galatSimpan = ref('')
let keyBerikutnya = 1
let pengiriman: AbortController | undefined
onScopeDispose(() => pengiriman?.abort())

const anggaran = useData(ambilDaftarAnggaran)
const anggaranAktif = computed(
  () => anggaran.data.value?.filter(({ status }) => status === 'AKTIF') ?? [],
)
const daftarDapur = useData((signal) => (admin.value ? fetchDapur(signal) : Promise.resolve([])))
const daftarKomponen = useData(async (signal) => {
  const id = anggaranId.value
  return { id, data: id ? await ambilDaftarKomponen(id, signal) : [] }
})
const komponen = computed(() => {
  const hasil = daftarKomponen.data.value
  return !daftarKomponen.error.value && hasil && hasil.id === anggaranId.value ? hasil.data : []
})
const daftarPesanan = useData(async (signal) => {
  const id = dapurId.value
  return { id, data: id ? await ambilDaftarPesanan(id, signal) : [] }
})
const pesanan = computed(() => {
  const hasil = daftarPesanan.data.value
  return !daftarPesanan.error.value && hasil && hasil.id === dapurId.value ? hasil.data : []
})

watch(
  anggaranId,
  () => {
    for (const item of items.value) item.draf.budgetComponentId = ''
  },
  { flush: 'sync' },
)
watch(
  dapurId,
  () => {
    for (const item of items.value) item.draf.pesananId = ''
  },
  { flush: 'sync' },
)

function tambahBaris() {
  items.value.push({
    key: keyBerikutnya++,
    draf: { budgetComponentId: '', description: '', quantity: '', unitPrice: '', pesananId: '' },
    files: [],
    galatFile: '',
  })
}
tambahBaris()

async function hapusBaris(index: number) {
  items.value.splice(index, 1)
  await nextTick()
  const tujuan = items.value[index] ?? items.value[index - 1]
  document
    .getElementById(tujuan ? 'klaim-item-' + tujuan.key + '-komponen' : 'tambah-item-klaim')
    ?.focus()
}

function sisaAlokasi(baris: BarisItem) {
  const id = baris.draf.budgetComponentId
  const pilihan = komponen.value.find((item) => item.id === id)
  if (!pilihan) return undefined
  const alokasiItemLain = items.value
    .filter((item) => item.key !== baris.key && item.draf.budgetComponentId === id)
    .reduce((total, item) => total + nominalItem(item.draf), 0)
  return pilihan.remainingAmount - alokasiItemLain
}

function pilihanPesanan(baris: BarisItem): Pesanan[] {
  return pesanan.value.filter(
    (item) =>
      !item.claimItemId &&
      !items.value.some((lain) => lain.key !== baris.key && lain.draf.pesananId === item.id),
  )
}

function pilihBukti(event: Event, baris: BarisItem) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  baris.galatFile = files.map(validasiBukti).find(Boolean) ?? ''
  baris.files = baris.galatFile ? [] : files
  if (baris.galatFile) input.value = ''
}

function gantiBukti(event: Event, bukti: AntrianBukti) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const galat = validasiBukti(file)
  if (galat) {
    bukti.galat = galat
  } else {
    bukti.file = file
    bukti.galat = 'File pengganti siap diunggah.'
  }
  input.value = ''
}

const totalKlaim = computed(() =>
  items.value.reduce((total, { draf }) => total + nominalItem(draf), 0),
)
const bisaSimpan = computed(
  () =>
    !klaimId.value &&
    !menyimpan.value &&
    !daftarKomponen.pending.value &&
    Boolean(tanggal.value) &&
    anggaranAktif.value.some(({ id }) => id === anggaranId.value) &&
    (admin.value || Boolean(dapurId.value)) &&
    Number.isSafeInteger(totalKlaim.value) &&
    items.value.length > 0 &&
    items.value.every((baris) => {
      const { draf } = baris
      const pilihan = komponen.value.find(({ id }) => id === draf.budgetComponentId)
      const jumlah = nominalItem(draf)
      const sisa = sisaAlokasi(baris)
      const order = pilihanPesanan(baris).find(({ id }) => id === draf.pesananId)
      return (
        draf.description.trim().length > 0 &&
        !baris.galatFile &&
        Boolean(pilihan && Number(draf.unitPrice) <= pilihan.maxRate) &&
        jumlah > 0 &&
        (sisa === undefined || jumlah <= sisa) &&
        (!draf.pesananId || Boolean(order && jumlah <= order.totalNilaiDiterima))
      )
    }),
)

async function unggahAntrian(controller: AbortController) {
  for (const bukti of antrianBukti.value.slice()) {
    if (controller.signal.aborted) return
    try {
      await unggahBukti(klaimId.value, bukti.itemId, bukti.file, controller.signal)
      antrianBukti.value = antrianBukti.value.filter((item) => item !== bukti)
    } catch (cause) {
      if (controller.signal.aborted) return
      bukti.galat = getErrorMessage(cause)
    }
  }
  if (!antrianBukti.value.length) {
    await router.replace({ name: 'mbg5-klaim-detail', params: { claimId: klaimId.value } })
  }
}

async function simpan() {
  if (!bisaSimpan.value) return

  const controller = new AbortController()
  pengiriman = controller
  menyimpan.value = true
  galatSimpan.value = ''
  const baris = items.value.slice()
  try {
    const klaim = await tambahKlaim(
      {
        anggaranId: anggaranId.value,
        claimDate: tanggal.value,
        description: deskripsi.value.trim(),
        dapurId: admin.value ? dapurId.value || undefined : undefined,
        claimItems: baris.map(({ draf }) => masukanItem(draf)),
      },
      controller.signal,
    )
    if (controller.signal.aborted) return

    klaimId.value = klaim.id
    toast.success('Klaim berhasil diajukan.')
    antrianBukti.value = klaim.claimItems.flatMap((item, index) =>
      (baris[index]?.files ?? []).map((file) => ({
        key: keyBerikutnya++,
        itemId: item.id,
        file,
        galat: '',
      })),
    )
    await unggahAntrian(controller)
  } catch (cause) {
    if (!controller.signal.aborted) galatSimpan.value = getErrorMessage(cause)
  } finally {
    menyimpan.value = false
  }
}

async function ulangiUnggah() {
  if (menyimpan.value || !klaimId.value || !antrianBukti.value.length) return
  const controller = new AbortController()
  pengiriman = controller
  menyimpan.value = true
  try {
    await unggahAntrian(controller)
  } finally {
    menyimpan.value = false
  }
}
</script>

<template>
  <section>
    <KepalaHalaman judul="Buat Klaim">
      <Button v-if="!klaimId" as-child variant="outline">
        <RouterLink :to="{ name: 'mbg5-klaim' }">Kembali ke Daftar Klaim</RouterLink>
      </Button>
    </KepalaHalaman>

    <Card v-if="klaimId" class="max-w-3xl gap-3 p-5 sm:p-6">
      <h2 class="font-semibold" role="status">Klaim {{ klaimId }} sudah diajukan</h2>
      <p v-if="menyimpan" role="status" class="text-sm">Mengunggah bukti pengeluaran…</p>
      <template v-else-if="antrianBukti.length">
        <p class="text-sm text-destructive" role="alert">Beberapa bukti gagal diunggah.</p>
        <ul class="space-y-3 text-sm">
          <li
            v-for="bukti in antrianBukti"
            :key="bukti.key"
            class="grid gap-2 rounded-md border p-3"
          >
            <p aria-live="polite">{{ bukti.file.name }} ({{ bukti.itemId }}) · {{ bukti.galat }}</p>
            <Label :for="'ganti-bukti-' + bukti.key">Ganti file {{ bukti.file.name }}</Label>
            <input
              :id="'ganti-bukti-' + bukti.key"
              type="file"
              :accept="formatBukti"
              class="file:border-input file:bg-muted file:mr-3 file:rounded-md file:border file:px-3 file:py-2"
              @change="gantiBukti($event, bukti)"
            />
          </li>
        </ul>
      </template>
      <div v-if="!menyimpan" class="flex flex-wrap gap-2">
        <Button v-if="antrianBukti.length" type="button" @click="ulangiUnggah">
          Ulangi unggah bukti yang gagal
        </Button>
        <Button as-child variant="outline">
          <RouterLink :to="{ name: 'mbg5-klaim-detail', params: { claimId: klaimId } }">
            Buka Detail Klaim
          </RouterLink>
        </Button>
      </div>
    </Card>

    <KeadaanData
      v-else
      :pending="anggaran.pending.value"
      :error="anggaran.error.value"
      judul-galat="Pilihan anggaran gagal dimuat"
      @retry="anggaran.retry"
    >
      <KeadaanLayar v-if="!anggaranAktif.length" jenis="kosong" judul="Belum ada anggaran aktif" />
      <form v-else class="max-w-3xl space-y-4" @submit.prevent="simpan">
        <Card class="p-5 sm:p-6">
          <fieldset :disabled="menyimpan" class="grid min-w-0 gap-4 sm:grid-cols-2">
            <div class="grid gap-2">
              <Label for="klaim-tanggal">Tanggal klaim</Label>
              <Input id="klaim-tanggal" v-model="tanggal" type="date" required />
            </div>
            <div class="grid gap-2">
              <Label for="klaim-anggaran">Anggaran</Label>
              <NativeSelect id="klaim-anggaran" v-model="anggaranId" required>
                <option value="" disabled>Pilih anggaran</option>
                <option v-for="opsi in anggaranAktif" :key="opsi.id" :value="opsi.id">
                  {{ opsi.id }} · {{ opsi.namaSekolah || opsi.sekolahId }}
                </option>
              </NativeSelect>
            </div>
            <div v-if="admin" class="grid gap-2 sm:col-span-2">
              <Label for="klaim-dapur">Dapur (opsional)</Label>
              <NativeSelect
                id="klaim-dapur"
                v-model="dapurAdmin"
                :disabled="daftarDapur.pending.value"
                aria-describedby="klaim-info-dapur"
              >
                <option value="">Tanpa dapur</option>
                <option v-for="dapur in daftarDapur.data.value" :key="dapur.id" :value="dapur.id">
                  {{ dapur.nama }} ({{ dapur.id }})
                </option>
              </NativeSelect>
              <div id="klaim-info-dapur" class="text-sm text-muted-foreground" aria-live="polite">
                <p v-if="daftarDapur.pending.value">Memuat dapur…</p>
                <template v-else-if="daftarDapur.error.value">
                  <p role="alert">{{ daftarDapur.error.value.message }}</p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    class="mt-2"
                    @click="daftarDapur.retry"
                  >
                    Muat ulang dapur
                  </Button>
                </template>
                <p v-else>Pilih dapur untuk menggunakan pesanan pengadaan.</p>
              </div>
            </div>
            <p v-else-if="dapurId" class="text-sm sm:col-span-2">Dapur {{ dapurId }}</p>
            <p v-else class="text-sm text-destructive sm:col-span-2" role="alert">
              Sesi pengguna belum memiliki dapur.
            </p>
            <div class="grid gap-2 sm:col-span-2">
              <Label for="klaim-deskripsi">Deskripsi klaim (opsional)</Label>
              <Textarea id="klaim-deskripsi" v-model="deskripsi" maxlength="255" />
            </div>
          </fieldset>
        </Card>

        <KeadaanData
          v-if="anggaranId"
          :pending="daftarKomponen.pending.value"
          :error="daftarKomponen.error.value"
          judul-galat="Komponen anggaran gagal dimuat"
          @retry="daftarKomponen.retry"
        >
          <KeadaanLayar
            v-if="!komponen.length"
            jenis="kosong"
            judul="Anggaran ini belum memiliki komponen"
          />
          <div v-else class="space-y-4">
            <Card v-for="(baris, index) in items" :key="baris.key" class="p-5 sm:p-6">
              <fieldset :disabled="menyimpan" class="grid min-w-0 gap-4">
                <legend class="mb-4 font-semibold">Item {{ index + 1 }}</legend>
                <ItemKlaimFields
                  v-model="baris.draf"
                  :prefix="'klaim-item-' + baris.key"
                  :komponen="komponen"
                  :sisa-alokasi="sisaAlokasi(baris)"
                  :dapur-id="dapurId"
                  :pesanan="pilihanPesanan(baris)"
                  :pesanan-pending="daftarPesanan.pending.value"
                  :pesanan-error="daftarPesanan.error.value?.message"
                  @retry-pesanan="daftarPesanan.retry"
                />
                <div class="grid gap-2">
                  <Label :for="'klaim-bukti-' + baris.key">Bukti pengeluaran (opsional)</Label>
                  <input
                    :id="'klaim-bukti-' + baris.key"
                    type="file"
                    :accept="formatBukti"
                    :aria-describedby="'klaim-info-bukti-' + baris.key"
                    class="file:border-input file:bg-muted file:mr-3 file:rounded-md file:border file:px-3 file:py-2 text-sm"
                    multiple
                    @change="pilihBukti($event, baris)"
                  />
                  <p :id="'klaim-info-bukti-' + baris.key" class="text-sm text-muted-foreground">
                    PDF, JPG, atau PNG. Maksimal 5 MB per file.
                  </p>
                  <template v-if="baris.galatFile">
                    <p class="text-sm text-destructive" role="alert">{{ baris.galatFile }}</p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      class="justify-self-start"
                      @click="baris.galatFile = ''"
                    >
                      Lanjutkan tanpa bukti
                    </Button>
                  </template>
                  <ul v-else-if="baris.files.length" class="list-disc pl-5 text-sm">
                    <li v-for="(file, fileIndex) in baris.files" :key="fileIndex">
                      {{ file.name }}
                    </li>
                  </ul>
                </div>
                <Button
                  v-if="items.length > 1"
                  type="button"
                  variant="outline"
                  size="sm"
                  class="justify-self-start"
                  @click="hapusBaris(index)"
                >
                  Hapus item {{ index + 1 }}
                </Button>
              </fieldset>
            </Card>
            <Button
              id="tambah-item-klaim"
              type="button"
              variant="outline"
              :disabled="menyimpan"
              @click="tambahBaris"
            >
              Tambah Item
            </Button>
          </div>
        </KeadaanData>

        <KeadaanLayar
          v-if="galatSimpan"
          jenis="galat"
          judul="Klaim gagal diajukan"
          :pesan="galatSimpan"
        />
        <div class="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <p class="font-semibold tabular-nums">Total klaim {{ rupiah.format(totalKlaim) }}</p>
          <Button type="submit" :disabled="!bisaSimpan">{{
            menyimpan ? 'Mengajukan…' : 'Ajukan Klaim'
          }}</Button>
        </div>
      </form>
    </KeadaanData>
  </section>
</template>
