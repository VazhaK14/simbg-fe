<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { Plus, X } from '@lucide/vue'
import { ApiError, getErrorMessage } from '@/lib/errorHandler'
import { sessionUser } from '@/shared/auth/session'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import {
  ambilBahanForm, ambilDapur, ambilKelompokForm, ambilResepForm, buatResepForm,
  ubahBahanResepForm, ubahResepForm,
  type BahanForm, type DapurOpsi, type KelompokForm,
} from '../api/resepForm'

const props = defineProps<{ mode: 'tambah' | 'ubah' | 'bahan'; id?: string }>()
const router = useRouter()
const isAdmin = sessionUser.value?.role === 'ADMIN'

interface Baris { k: number; bahanId: string; jumlah: string | number }
interface InfoBahan { nama: string; satuan: string; harga: number }

const form = reactive({
  kelompokSasaranId: '', namaMenu: '', waktuMakan: '', targetPorsi: '', deskripsi: '', dapurId: '',
})
const galatField = reactive<Record<string, string>>({})
const kelompok = ref<KelompokForm[]>([])
const bahan = ref<BahanForm[]>([])
const dapur = ref<DapurOpsi[]>([])
const baris = ref<Baris[]>([])
const extra = ref<Record<string, InfoBahan>>({})
let kunci = 0

const langkah = ref(props.mode === 'bahan' ? 2 : 1)
const memuat = ref(true)
const menyimpan = ref(false)
const galatMuat = ref('')
const galat = ref('')

const kelompokTerpilih = computed(() => kelompok.value.find((k) => k.id === form.kelompokSasaranId) ?? null)
const targetPorsi = computed(() => Number(form.targetPorsi))

const rp = (v: number) => `Rp ${v.toLocaleString('id-ID', { maximumFractionDigits: 0 })}`
const rentang = (min?: number | null, max?: number | null) =>
  min != null && max != null ? `${min}–${max}` : min != null ? `≥ ${min}` : max != null ? `≤ ${max}` : '-'

function info(id: string): InfoBahan | null {
  const b = bahan.value.find((x) => x.id === id)
  return b ? { nama: b.nama, satuan: b.satuan, harga: b.hargaPerSatuan } : (extra.value[id] ?? null)
}
// Dropdown: hanya bahan Tersedia dan yang sudah dipilih di baris lain disembunyikan.
function opsiUntuk(row: Baris) {
  return bahan.value.filter((b) =>
    (b.id === row.bahanId || (
      b.status === 'Tersedia'
      && !baris.value.some((r) => r.bahanId === b.id)
      && (!isAdmin || !form.dapurId.trim() || b.dapurId === form.dapurId.trim())
    )),
  )
}
const subtotal = (r: Baris) => (info(r.bahanId)?.harga ?? 0) * (Number(r.jumlah) || 0)
const totalBiaya = computed(() => baris.value.reduce((s, r) => s + subtotal(r), 0))
const biayaPerPorsi = computed(() => (targetPorsi.value > 0 ? totalBiaya.value / targetPorsi.value : 0))

// Preview kalkulasi gizi per porsi, ikut berubah saat komposisi berubah.
const giziPerPorsi = computed(() => {
  const t = targetPorsi.value
  if (!(t > 0)) return null
  const acc = { kalori: 0, protein: 0, lemak: 0, karbohidrat: 0 }
  for (const r of baris.value) {
    const b = bahan.value.find((x) => x.id === r.bahanId)
    const q = Number(r.jumlah) || 0
    if (!b) continue
    acc.kalori += (b.kaloriPerSatuan ?? 0) * q
    acc.protein += (b.proteinPerSatuan ?? 0) * q
    acc.lemak += (b.lemakPerSatuan ?? 0) * q
    acc.karbohidrat += (b.karbohidratPerSatuan ?? 0) * q
  }
  return { kalori: acc.kalori / t, protein: acc.protein / t, lemak: acc.lemak / t, karbohidrat: acc.karbohidrat / t }
})
const des = (v: number) => v.toLocaleString('id-ID', { maximumFractionDigits: 1 })

onMounted(async () => {
  try {
    if (props.mode === 'tambah') {
      ;[kelompok.value, bahan.value] = await Promise.all([ambilKelompokForm(), ambilBahanForm()])
      if (isAdmin) {
        try {
          dapur.value = await ambilDapur()
        } catch (e) {
          toast.error(e instanceof Error ? e.message : 'Daftar dapur tidak dapat dimuat.')
        }
      }
    } else {
      const resep = await ambilResepForm(props.id ?? '')
      Object.assign(form, {
        kelompokSasaranId: resep.kelompokSasaranId ?? '',
        namaMenu: resep.namaMenu,
        waktuMakan: resep.waktuMakan,
        targetPorsi: String(resep.targetPorsi),
        deskripsi: resep.deskripsi ?? '',
      })
      if (props.mode === 'ubah') {
        kelompok.value = await ambilKelompokForm()
      } else {
        bahan.value = await ambilBahanForm()
        for (const i of resep.listOfResepBahan ?? []) {
          extra.value[i.bahanId] = { nama: i.bahanNama, satuan: i.satuan, harga: i.hargaPerSatuan }
        }
        baris.value = (resep.listOfResepBahan ?? []).map((i) => ({ k: ++kunci, bahanId: i.bahanId, jumlah: String(i.jumlah) }))
      }
    }
  } catch (e) {
    galatMuat.value = getErrorMessage(e)
  } finally {
    memuat.value = false
  }
})

function validasiLangkah1(): boolean {
  for (const k of Object.keys(galatField)) delete galatField[k]
  if (props.mode === 'tambah' && !form.kelompokSasaranId) galatField.kelompokSasaranId = 'Kelompok sasaran wajib dipilih.'
  if (!form.namaMenu.trim()) galatField.namaMenu = 'Nama menu wajib diisi.'
  if (!['Sarapan', 'Makan Siang'].includes(form.waktuMakan)) galatField.waktuMakan = 'Waktu makan wajib dipilih.'
  const p = Number(form.targetPorsi)
  if (String(form.targetPorsi ?? '').trim() === '' || !Number.isInteger(p) || p < 1 || p > 1000)
    galatField.targetPorsi = 'Target porsi harus bilangan bulat 1 sampai 1000.'
  if (!form.deskripsi.trim()) galatField.deskripsi = 'Deskripsi wajib diisi.'
  if (isAdmin && props.mode === 'tambah' && !form.dapurId.trim()) galatField.dapurId = 'Dapur wajib dipilih.'
  return Object.keys(galatField).length === 0
}

function next() {
  galat.value = ''
  if (validasiLangkah1()) langkah.value = 2
}
function previous() {
  galat.value = ''
  langkah.value = 1 // input pada form tidak dihapus
}

function tambahBaris() {
  galat.value = ''
  baris.value.push({ k: ++kunci, bahanId: '', jumlah: '' })
}
function hapus(k: number) {
  baris.value = baris.value.filter((r) => r.k !== k)
}

function validasiBaris(): string | null {
  if (baris.value.length === 0) return 'Daftar bahan resep tidak boleh kosong.'
  if (baris.value.some((r) => !r.bahanId)) return 'Pilih bahan pada setiap baris.'
  if (baris.value.some((r) => !(Number(r.jumlah) > 0))) return 'Jumlah bahan harus lebih dari 0.'
  return null
}

async function simpan() {
  galat.value = ''
  if (props.mode !== 'bahan' && !validasiLangkah1()) { langkah.value = 1; return }
  if (props.mode !== 'ubah') {
    const msg = validasiBaris()
    if (msg) { galat.value = msg; return }
  }
  const items = baris.value.map((r) => ({ bahanId: r.bahanId, jumlah: Number(r.jumlah) }))
  menyimpan.value = true
  try {
    let id = props.id ?? ''
    if (props.mode === 'tambah') {
      const hasil = await buatResepForm({
        kelompokSasaranId: form.kelompokSasaranId,
        namaMenu: String(form.namaMenu).trim(),
        waktuMakan: form.waktuMakan,
        deskripsi: form.deskripsi.trim(),
        targetPorsi: Number(form.targetPorsi),
        items,
        ...(isAdmin ? { dapurId: form.dapurId.trim() } : {}),
      })
      id = hasil.id
    } else if (props.mode === 'ubah') {
      await ubahResepForm({
        id, namaMenu: String(form.namaMenu).trim(), waktuMakan: form.waktuMakan,
        deskripsi: form.deskripsi.trim(), targetPorsi: Number(form.targetPorsi),
      })
    } else {
      await ubahBahanResepForm({ id, items })
    }
    toast.success('Resep berhasil disimpan.')
    await router.push(`/mbg1/resep/${id}`)
  } catch (e) {
    if (e instanceof ApiError && e.status === 403) {
      await router.replace({ name: 'forbidden' })
      return
    }
    galat.value = getErrorMessage(e) // pesan 400 dari backend ditampilkan apa adanya
    toast.error(galat.value, { duration: 7000 })
  } finally {
    menyimpan.value = false
  }
}

const judul = computed(() =>
  props.mode === 'tambah' ? 'Tambah Resep' : props.mode === 'ubah' ? 'Ubah Resep' : 'Ubah Bahan Resep')
</script>

<template>
  <section>
    <KepalaHalaman
      :judul="judul"
      :sub="mode === 'bahan' ? 'Ubah komposisi bahan penyusun resep.' : mode === 'tambah' ? 'Susun informasi dasar dan komposisi bahan resep.' : `Perbarui data resep ${props.id ?? ''}.`"
    />

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="galatMuat" jenis="galat" judul="Data gagal dimuat" :pesan="galatMuat">
      <Button type="button" variant="outline" @click="router.back()">Kembali</Button>
    </KeadaanLayar>

    <template v-else>
      <ol v-if="mode !== 'ubah'" class="mb-5 flex flex-wrap gap-2" aria-label="Langkah">
        <li
          v-for="(nama, i) in ['Informasi Dasar', 'Komposisi Bahan']" :key="nama"
          class="flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"
          :class="langkah === i + 1 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'"
          :aria-current="langkah === i + 1 ? 'step' : undefined"
        >
          <span class="grid size-5 place-items-center rounded-full text-[0.6875rem]"
            :class="langkah === i + 1 ? 'bg-primary-foreground/25' : 'bg-background'">{{ i + 1 }}</span>
          {{ nama }}
        </li>
      </ol>

      <form class="grid max-w-4xl gap-5 rounded-xl border border-border bg-card p-6" novalidate @submit.prevent="simpan">
        <Alert v-if="galat" variant="destructive" role="alert"><AlertDescription>{{ galat }}</AlertDescription></Alert>

        <!-- Langkah 1 (tambah) / form ubah -->
        <template v-if="mode !== 'bahan' && langkah === 1">
          <div v-if="isAdmin && mode === 'tambah'" class="grid gap-2">
            <Label for="dapurId">Dapur</Label>
            <NativeSelect id="dapurId" v-model="form.dapurId">
              <option value="">Pilih dapur</option>
              <option v-for="d in dapur" :key="d.id" :value="d.id">{{ d.namaDapur }} ({{ d.id }})</option>
            </NativeSelect>
            <p v-if="galatField.dapurId" class="text-sm text-destructive">{{ galatField.dapurId }}</p>
          </div>

          <div class="grid gap-2">
            <Label for="kelompok">Kelompok sasaran</Label>
            <NativeSelect id="kelompok" v-model="form.kelompokSasaranId" :disabled="mode === 'ubah'">
              <option v-if="mode === 'tambah'" value="">Pilih kelompok sasaran</option>
              <option v-for="k in kelompok" :key="k.id" :value="k.id">{{ k.nama }}</option>
            </NativeSelect>
            <p v-if="mode === 'ubah'" class="text-sm text-muted-foreground">
              Kelompok sasaran tidak dapat diubah melalui fitur ubah resep.
            </p>
            <p v-if="galatField.kelompokSasaranId" class="text-sm text-destructive">{{ galatField.kelompokSasaranId }}</p>
          </div>
          <dl v-if="kelompokTerpilih" class="grid grid-cols-2 gap-3 rounded-lg border border-border bg-muted/50 p-4 text-sm sm:grid-cols-4">
            <div><dt class="text-xs text-muted-foreground">Kalori (kkal)</dt><dd class="font-semibold">{{ rentang(kelompokTerpilih.targetKaloriMin, kelompokTerpilih.targetKaloriMax) }}</dd></div>
            <div><dt class="text-xs text-muted-foreground">Protein (g)</dt><dd class="font-semibold">{{ rentang(kelompokTerpilih.targetProteinMin, null) }}</dd></div>
            <div><dt class="text-xs text-muted-foreground">Lemak (g)</dt><dd class="font-semibold">{{ rentang(null, kelompokTerpilih.targetLemakMax) }}</dd></div>
            <div><dt class="text-xs text-muted-foreground">Karbohidrat (g)</dt><dd class="font-semibold">{{ rentang(kelompokTerpilih.targetKarbohidratMin, kelompokTerpilih.targetKarbohidratMax) }}</dd></div>
          </dl>

          <div class="grid gap-2">
            <Label for="namaMenu">Nama menu</Label>
            <Input id="namaMenu" v-model="form.namaMenu" />
            <p v-if="galatField.namaMenu" class="text-sm text-destructive">{{ galatField.namaMenu }}</p>
          </div>

          <fieldset class="grid gap-2">
            <legend class="text-sm font-medium">Waktu makan</legend>
            <div class="flex flex-wrap gap-6">
              <label class="flex items-center gap-2"><input v-model="form.waktuMakan" type="radio" value="Sarapan" class="accent-primary" /> Sarapan</label>
              <label class="flex items-center gap-2"><input v-model="form.waktuMakan" type="radio" value="Makan Siang" class="accent-primary" /> Makan Siang</label>
            </div>
            <p v-if="galatField.waktuMakan" class="text-sm text-destructive">{{ galatField.waktuMakan }}</p>
          </fieldset>

          <div class="grid gap-2">
            <Label for="targetPorsi">Target porsi (1–1000)</Label>
            <Input id="targetPorsi" v-model="form.targetPorsi" type="number" min="1" max="1000" />
            <p v-if="galatField.targetPorsi" class="text-sm text-destructive">{{ galatField.targetPorsi }}</p>
          </div>

          <div class="grid gap-2">
            <Label for="deskripsi">Deskripsi</Label>
            <textarea id="deskripsi" v-model="form.deskripsi" rows="3"
              class="rounded-md border border-input bg-background p-3 text-sm" />
            <p v-if="galatField.deskripsi" class="text-sm text-destructive">{{ galatField.deskripsi }}</p>
          </div>

          <div class="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="secondary" @click="router.back()">Batal</Button>
            <Button v-if="mode === 'tambah'" type="button" @click="next">Next</Button>
            <Button v-else type="submit" :disabled="menyimpan">{{ menyimpan ? 'Menyimpan…' : 'Simpan' }}</Button>
          </div>
        </template>

        <!-- Langkah 2 (tambah) / ubah bahan -->
        <template v-else-if="mode !== 'ubah'">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="text-base!">Komposisi Bahan</h2>
              <p class="text-sm text-muted-foreground">Tambahkan bahan penyusun resep ini.</p>
            </div>
            <Button type="button" @click="tambahBaris"><Plus aria-hidden="true" /> Tambah Bahan</Button>
          </div>

          <KeadaanLayar v-if="baris.length === 0" jenis="kosong" judul="Belum ada bahan" pesan="Klik “Tambah Bahan” untuk menambahkan bahan." />

          <ul v-else class="grid gap-4">
            <li
              v-for="(r, i) in baris" :key="r.k"
              class="grid items-end gap-3 border-b border-border pb-4 sm:grid-cols-[28px_minmax(0,1.4fr)_minmax(0,1fr)_110px_130px_36px]"
            >
              <span class="grid size-6 place-items-center rounded-full bg-primary/15 text-xs font-bold text-primary">{{ i + 1 }}</span>
              <div class="grid gap-1.5">
                <Label :for="`bahan-${r.k}`" class="text-xs text-muted-foreground">Bahan</Label>
                <NativeSelect :id="`bahan-${r.k}`" v-model="r.bahanId">
                  <option value="">Pilih bahan</option>
                  <option v-for="b in opsiUntuk(r)" :key="b.id" :value="b.id">{{ b.nama }} ({{ b.satuan }})</option>
                </NativeSelect>
              </div>
              <div class="grid gap-1.5">
                <Label :for="`jumlah-${r.k}`" class="text-xs text-muted-foreground">
                  Jumlah{{ info(r.bahanId) ? ` (${info(r.bahanId)?.satuan})` : '' }}
                </Label>
                <Input :id="`jumlah-${r.k}`" v-model="r.jumlah" type="number" min="0" step="any" />
              </div>
              <div class="grid gap-1.5">
                <span class="text-xs text-muted-foreground">Harga per Satuan</span>
                <span class="h-9 content-center text-sm font-semibold">{{ info(r.bahanId) ? rp(info(r.bahanId)!.harga) : '-' }}</span>
              </div>
              <div class="grid gap-1.5">
                <span class="text-xs text-muted-foreground">Subtotal</span>
                <span class="h-9 content-center text-sm font-semibold">{{ rp(subtotal(r)) }}</span>
              </div>
              <Button type="button" variant="secondary" size="icon" :aria-label="`Hapus bahan ${i + 1}`" @click="hapus(r.k)">
                <X aria-hidden="true" />
              </Button>
            </li>
          </ul>

          <div v-if="baris.length" class="flex flex-wrap items-center justify-between gap-2 text-sm">
            <strong>Total Biaya Bahan</strong>
            <strong>{{ rp(totalBiaya) }}</strong>
          </div>
          <dl v-if="baris.length && giziPerPorsi" class="grid grid-cols-2 gap-3 rounded-lg border border-border bg-muted/50 p-4 text-sm sm:grid-cols-5" data-uji="preview-kalkulasi">
            <div><dt class="text-xs text-muted-foreground">Biaya per porsi</dt><dd class="font-semibold">{{ rp(biayaPerPorsi) }}</dd></div>
            <div><dt class="text-xs text-muted-foreground">Kalori (kkal)</dt><dd class="font-semibold">{{ des(giziPerPorsi.kalori) }}</dd></div>
            <div><dt class="text-xs text-muted-foreground">Protein (g)</dt><dd class="font-semibold">{{ des(giziPerPorsi.protein) }}</dd></div>
            <div><dt class="text-xs text-muted-foreground">Lemak (g)</dt><dd class="font-semibold">{{ des(giziPerPorsi.lemak) }}</dd></div>
            <div><dt class="text-xs text-muted-foreground">Karbohidrat (g)</dt><dd class="font-semibold">{{ des(giziPerPorsi.karbohidrat) }}</dd></div>
          </dl>

          <div class="flex flex-wrap justify-end gap-2">
            <Button v-if="mode === 'tambah'" type="button" variant="secondary" @click="previous">Previous</Button>
            <Button v-else type="button" variant="secondary" @click="router.back()">Batal</Button>
            <Button type="submit" :disabled="menyimpan">
              {{ menyimpan ? 'Menyimpan…' : mode === 'bahan' ? 'Simpan Bahan' : 'Simpan Resep' }}
            </Button>
          </div>
        </template>
      </form>
    </template>
  </section>
</template>