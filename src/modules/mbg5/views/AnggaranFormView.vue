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
import { Textarea } from '@/components/ui/textarea'
import { getErrorMessage } from '@/lib/errorHandler'
import { ambilSekolah, tambahAnggaran } from '../api/api'
import { type AnggaranBaru, statusAnggaranSchema } from '../api/schema'
import { useData } from '../api/useData'
import KeadaanData from '../components/KeadaanData.vue'

const router = useRouter()
const { data: sekolah, pending, error, retry } = useData(ambilSekolah)
const form = reactive({
  sekolahId: '',
  startPeriod: '',
  endPeriod: '',
  totalAnggaran: '' as string | number,
  status: 'AKTIF',
  description: '',
})
const menyimpan = ref(false)
const galatSimpan = ref('')
let pengiriman: AbortController | undefined
onScopeDispose(() => pengiriman?.abort())

const periodeTerbalik = computed(() =>
  Boolean(form.startPeriod && form.endPeriod && form.endPeriod < form.startPeriod),
)
const total = computed(() => Number(form.totalAnggaran))
const nominalValid = computed(() => Number.isSafeInteger(total.value) && total.value > 0)
const bisaSimpan = computed(
  () =>
    !menyimpan.value &&
    sekolah.value?.some(({ id }) => id === form.sekolahId) &&
    form.startPeriod &&
    form.endPeriod &&
    !periodeTerbalik.value &&
    nominalValid.value &&
    statusAnggaranSchema.safeParse(form.status).success &&
    form.description.length <= 255,
)

async function simpan() {
  if (!bisaSimpan.value) return

  const controller = new AbortController()
  pengiriman = controller
  menyimpan.value = true
  galatSimpan.value = ''

  try {
    const body: AnggaranBaru = {
      sekolahId: form.sekolahId,
      startPeriod: form.startPeriod,
      endPeriod: form.endPeriod,
      totalAnggaran: total.value,
      status: statusAnggaranSchema.parse(form.status),
      description: form.description,
    }
    const anggaran = await tambahAnggaran(body, controller.signal)
    if (controller.signal.aborted) return

    toast.success('Anggaran berhasil ditambahkan.')
    await router.push({ name: 'mbg5-anggaran-detail', params: { anggaranId: anggaran.id } })
  } catch (cause) {
    if (!controller.signal.aborted) galatSimpan.value = getErrorMessage(cause)
  } finally {
    menyimpan.value = false
  }
}
</script>

<template>
  <section>
    <KepalaHalaman judul="Tambah Anggaran">
      <Button as-child variant="outline">
        <RouterLink :to="{ name: 'mbg5-anggaran' }">Kembali ke Daftar Anggaran</RouterLink>
      </Button>
    </KepalaHalaman>
    <KeadaanData
      :pending="pending"
      :error="error"
      judul-galat="Pilihan sekolah gagal dimuat"
      @retry="retry"
    >
      <KeadaanLayar
        v-if="!sekolah?.length"
        jenis="kosong"
        judul="Belum ada sekolah yang dapat dipilih"
        pesan="Daftar sekolah berasal dari SIMBG2."
      >
        <Button type="button" variant="outline" @click="retry">Muat ulang</Button>
      </KeadaanLayar>
      <Card v-else class="max-w-3xl p-5 sm:p-6">
        <form @submit.prevent="simpan">
          <fieldset :disabled="menyimpan" class="grid min-w-0 gap-5 sm:grid-cols-2">
            <div class="grid gap-2 sm:col-span-2">
              <Label for="sekolahId">Sekolah</Label>
              <NativeSelect id="sekolahId" v-model="form.sekolahId" name="sekolahId" required>
                <option value="" disabled>Pilih sekolah</option>
                <option v-for="item in sekolah" :key="item.id" :value="item.id">
                  {{ item.namaSekolah }} ({{ item.id }})
                </option>
              </NativeSelect>
            </div>
            <div class="grid content-start gap-2">
              <Label for="startPeriod">Awal periode</Label>
              <Input
                id="startPeriod"
                v-model="form.startPeriod"
                name="startPeriod"
                type="date"
                required
              />
            </div>
            <div class="grid content-start gap-2">
              <Label for="endPeriod">Akhir periode</Label>
              <Input
                id="endPeriod"
                v-model="form.endPeriod"
                name="endPeriod"
                type="date"
                :min="form.startPeriod || undefined"
                :aria-invalid="periodeTerbalik || undefined"
                aria-describedby="aturan-periode"
                required
              />
              <p
                id="aturan-periode"
                class="text-sm"
                :class="periodeTerbalik ? 'text-destructive' : 'text-muted-foreground'"
              >
                Tanggal akhir harus sama dengan atau setelah tanggal mulai.
              </p>
            </div>
            <div class="grid content-start gap-2">
              <Label for="totalAnggaran">Total anggaran (Rp)</Label>
              <Input
                id="totalAnggaran"
                v-model="form.totalAnggaran"
                name="totalAnggaran"
                type="number"
                min="1"
                step="1"
                aria-describedby="aturan-total"
                :aria-invalid="(form.totalAnggaran !== '' && !nominalValid) || undefined"
                required
              />
              <p id="aturan-total" class="text-sm text-muted-foreground">
                Isi dengan nominal Rupiah bulat lebih dari 0.
              </p>
            </div>
            <div class="grid content-start gap-2">
              <Label for="status">Status</Label>
              <NativeSelect id="status" v-model="form.status" name="status" required>
                <option value="AKTIF">Aktif</option>
                <option value="NONAKTIF">Nonaktif</option>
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
              judul="Anggaran gagal disimpan"
              :pesan="galatSimpan"
            />
            <Button type="submit" :disabled="!bisaSimpan">
              {{ menyimpan ? 'Menyimpan…' : 'Simpan Anggaran' }}
            </Button>
          </div>
        </form>
      </Card>
    </KeadaanData>
  </section>
</template>
