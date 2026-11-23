<script setup lang="ts">
import { Spinner } from '@/components/ui/spinner'
import { computed, onMounted, ref } from 'vue'
import { ArrowDown, Check, Plus } from '@lucide/vue'
import { Button, type ButtonVariants } from '@/components/ui/button'
import { Badge, type BadgeVariants } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { NativeSelect } from '@/components/ui/native-select'
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert'
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table'
import { Progress } from '@/components/ui/progress'
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog'
import ModalKonfirmasi from '@/components/elements/ModalKonfirmasi.vue'
import ModalFeedback from '@/components/elements/ModalFeedback.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import StatusBadge from '@/modules/mbg2/components/StatusBadge.vue'
import { toast } from 'vue-sonner'

interface Asset {
  file: string
  url: string
  kind: 'photo' | 'icon'
  source: string
  creator: string
  license: string
  licenseUrl: string
  width: number
  height: number
  bytes: number
  alt: string
  suggestedUse: string
}
const bagian = [
  { id: 'fondasi', label: 'Fondasi' },
  { id: 'komponen', label: 'Komponen' },
  { id: 'pola', label: 'Pola aplikasi' },
  { id: 'aset', label: 'Aset visual' },
]
const colorSwatches = {
  background: 'bg-background',
  foreground: 'bg-foreground',
  primary: 'bg-primary',
  'primary-foreground': 'bg-primary-foreground',
  secondary: 'bg-secondary',
  'secondary-foreground': 'bg-secondary-foreground',
  card: 'bg-card',
  muted: 'bg-muted',
  'muted-foreground': 'bg-muted-foreground',
  accent: 'bg-accent',
  destructive: 'bg-destructive',
  border: 'bg-border',
  input: 'bg-input',
  ring: 'bg-ring',
  'chart-1': 'bg-chart-1',
  'chart-2': 'bg-chart-2',
  'chart-3': 'bg-chart-3',
  'chart-4': 'bg-chart-4',
  'chart-5': 'bg-chart-5',
}
const tokenValues = ref<Record<string, string>>({})
const buttonVariants: NonNullable<ButtonVariants['variant']>[] = [
  'default',
  'secondary',
  'outline',
  'ghost',
  'link',
  'destructive',
]
const badgeVariants: NonNullable<BadgeVariants['variant']>[] = [
  'default',
  'secondary',
  'outline',
  'destructive',
]
const nama = ref('SD Harapan Bangsa')
const jenjang = ref('SD')
const catatan = ref('Menu beragam, bahan segar, dan porsi sesuai kebutuhan.')
const progress = ref(65)
const spacingSamples = [
  { pixels: 4, width: 'w-3' },
  { pixels: 8, width: 'w-6' },
  { pixels: 12, width: 'w-9' },
  { pixels: 16, width: 'w-12' },
  { pixels: 24, width: 'w-18' },
  { pixels: 32, width: 'w-24' },
  { pixels: 48, width: 'w-36' },
]
const radiusSamples = { sm: 'rounded-sm', md: 'rounded-md', lg: 'rounded-lg', xl: 'rounded-xl' }
const shadowSamples = { sm: 'shadow-sm', md: 'shadow-md', lg: 'shadow-lg' }
const konfirmasi = ref(false)
const feedback = ref(false)
const assets = ref<Asset[]>([])
const memuatAset = ref(true)
const galatAset = ref(false)
const photos = computed(() => assets.value.filter((a) => a.kind === 'photo'))
const icons = computed(() => assets.value.filter((a) => a.kind === 'icon'))
const contohSekolah = [
  { nama: 'SD Harapan Bangsa', jenjang: 'SD', rombel: 12, status: 'AKTIF' },
  { nama: 'SMP Tunas Indonesia', jenjang: 'SMP', rombel: 8, status: 'AKTIF' },
  { nama: 'SMA Bina Karya', jenjang: 'SMA', rombel: 6, status: 'NONAKTIF' },
]
function konfirmasiContoh() {
  konfirmasi.value = false
  toast.success('Konfirmasi contoh berhasil.')
}
function menuju(id: string) {
  document.getElementById(id)?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    block: 'start',
  })
}
async function muatAset() {
  memuatAset.value = true
  galatAset.value = false
  try {
    const response = await fetch('/assets/credits.json')
    if (!response.ok) throw new Error('Metadata gagal dimuat')
    const data = (await response.json()) as { assets?: Asset[] }
    if (!Array.isArray(data.assets)) throw new Error('Metadata tidak valid')
    assets.value = data.assets
  } catch {
    galatAset.value = true
  } finally {
    memuatAset.value = false
  }
}
onMounted(() => {
  const style = getComputedStyle(document.documentElement)
  for (const name of [
    ...Object.keys(colorSwatches),
    'radius',
    'shadow-sm',
    'shadow-md',
    'shadow-lg',
    'spacing',
  ]) {
    tokenValues.value[name] = style.getPropertyValue(`--${name}`).trim()
  }
  void muatAset()
})
</script>

<template>
  <div
    class="[&_a]:underline [&_a]:underline-offset-[3px] [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-[3px] [&_a:focus-visible]:outline-ring"
  >
    <header
      class="grid items-center gap-8 pb-8 min-[701px]:grid-cols-[1.1fr_1fr] min-[701px]:pb-16 min-[1001px]:gap-14"
    >
      <div class="[&>p]:max-w-[52ch]">
        <p class="text-[0.8125rem] leading-[1.6] text-muted-foreground">Panduan visual SIMBG</p>
        <h1 class="mt-4! mb-6! text-[clamp(2.5rem,5vw,4rem)]! leading-[1.04]! tracking-[-0.045em]!">
          Design system<br />SIMBG
        </h1>
        <p class="mb-4! text-xl leading-[1.6]">
          Bahasa visual untuk sekolah, makanan bergizi, dan layanan yang mudah digunakan.
        </p>
        <p class="text-muted-foreground">
          Jelajahi fondasi tampilan, coba komponen, dan temukan aset untuk halaman berikutnya. Semua
          contoh di sini memakai data demonstrasi.
        </p>
        <Button class="mt-6" @click="menuju('komponen')"
          >Jelajahi komponen <ArrowDown aria-hidden="true"
        /></Button>
      </div>
      <figure class="m-0 max-[700px]:max-w-[440px]">
        <img
          class="block aspect-4/3 w-full rounded-[40%_40%_var(--radius)_var(--radius)] object-cover"
          src="/assets/bekal-bergizi.webp"
          alt="Bekal nasi, ayam suwir, dan sayuran segar."
          width="1600"
          height="1200"
          fetchpriority="high"
        />
        <figcaption class="mt-3 text-right text-[0.8125rem] text-muted-foreground">
          Makanan bergizi sebagai pusat layanan.
        </figcaption>
      </figure>
    </header>

    <div
      class="grid grid-cols-1 border-t border-border min-[701px]:grid-cols-[140px_minmax(0,1fr)] min-[701px]:gap-6 min-[1001px]:grid-cols-[176px_minmax(0,1fr)] min-[1001px]:gap-12"
    >
      <aside
        class="self-start py-4 min-[701px]:sticky min-[701px]:top-25 min-[701px]:pt-8 min-[701px]:pb-0"
      >
        <nav
          class="flex flex-wrap items-stretch gap-1 min-[701px]:flex-col min-[701px]:gap-1.5"
          aria-label="Bagian design system"
        >
          <p
            class="text-[0.8125rem] leading-[1.6] text-muted-foreground mb-2! hidden pl-3 min-[701px]:block"
          >
            Jelajahi halaman
          </p>
          <Button
            v-for="item in bagian"
            :key="item.id"
            variant="ghost"
            class="justify-start"
            @click="menuju(item.id)"
            >{{ item.label }}</Button
          >
        </nav>
        <p
          class="hidden text-xs leading-[1.8] text-muted-foreground min-[701px]:mx-3! min-[701px]:my-8! min-[701px]:block"
        >
          Tema SIMBG<br />Plus Jakarta Sans<br />Light mode
        </p>
      </aside>

      <div class="min-w-0">
        <section
          id="fondasi"
          class="scroll-mt-[130px] border-b border-border pt-7 pb-14 min-[701px]:scroll-mt-25 min-[701px]:pt-10"
          aria-labelledby="judul-fondasi"
        >
          <div class="mb-8">
            <h2 id="judul-fondasi" class="mb-3! text-[2rem]!">Fondasi</h2>
            <p class="max-w-[65ch] text-muted-foreground">
              Hijau yang tenang, kontras yang jelas, dan ruang untuk bernapas.
            </p>
          </div>
          <h3>Palet warna</h3>
          <div class="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 min-[701px]:grid-cols-3">
            <div v-for="(background, name) in colorSwatches" :key="name" class="min-w-0">
              <div class="h-[70px] rounded-md border border-border" :class="background" />
              <div class="grid gap-0.75 pt-2">
                <code class="text-xs wrap-anywhere">--{{ name }}</code
                ><span class="text-[0.6875rem] wrap-anywhere text-muted-foreground">{{
                  tokenValues[name]
                }}</span>
              </div>
            </div>
          </div>
          <div class="mt-12 grid gap-8 min-[1001px]:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            <div>
              <h3>Tipografi</h3>
              <p class="text-[0.8125rem] leading-[1.6] text-muted-foreground mt-2!">
                Plus Jakarta Sans
              </p>
              <div class="border-b border-border py-4.5">
                <span class="mb-2 block text-xs text-muted-foreground">Display · 40–64 px</span>
                <p class="text-[clamp(2.5rem,4vw,4rem)] leading-[1.1] font-bold tracking-[-0.04em]">
                  Tumbuh sehat.
                </p>
              </div>
              <div class="border-b border-border py-4.5">
                <span class="mb-2 block text-xs text-muted-foreground">Heading · 32 px</span>
                <p class="text-[2rem] leading-[1.2] font-semibold">Gizi untuk masa depan</p>
              </div>
              <div class="border-b border-border py-4.5">
                <span class="mb-2 block text-xs text-muted-foreground">Subheading · 24 px</span>
                <p class="text-2xl leading-[1.3] font-semibold">Sekolah dan penerima manfaat</p>
              </div>
              <div class="border-b border-border py-4.5">
                <span class="mb-2 block text-xs text-muted-foreground">Body · 16 px</span>
                <p>Informasi yang ringkas membantu sekolah mengambil langkah berikutnya.</p>
              </div>
              <div class="border-b border-border py-4.5">
                <span class="mb-2 block text-xs text-muted-foreground">Caption · 12 px</span>
                <p class="text-xs">Catatan menu dan bahan pangan.</p>
              </div>
            </div>
            <div>
              <h3>Ruang dan bentuk</h3>
              <p class="text-[0.8125rem] leading-[1.6] text-muted-foreground mt-2!">
                Satuan jarak dasar: {{ tokenValues.spacing }}
              </p>
              <div
                v-for="space in spacingSamples"
                :key="space.pixels"
                class="mt-3 flex items-center gap-4"
              >
                <span class="w-[42px] shrink-0 text-xs text-muted-foreground"
                  >{{ space.pixels }} px</span
                >
                <div
                  class="h-3 max-w-[calc(100%-58px)] border-l-2 border-primary bg-secondary"
                  :class="space.width"
                />
              </div>
              <div class="mt-6 flex flex-wrap gap-3">
                <div
                  v-for="(rounding, radius) in radiusSamples"
                  :key="radius"
                  class="grid size-14 place-items-center border border-border bg-accent text-xs"
                  :class="rounding"
                >
                  {{ radius }}
                </div>
              </div>
              <p class="text-[0.8125rem] leading-[1.6] text-muted-foreground mt-3!">
                Radius dasar: {{ tokenValues.radius }}
              </p>
              <div class="mt-7 flex flex-wrap gap-4">
                <div
                  v-for="(shadowClass, shadow) in shadowSamples"
                  :key="shadow"
                  class="rounded-lg bg-card px-3.5 py-4.5 text-xs"
                  :class="shadowClass"
                >
                  Shadow {{ shadow }}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="komponen"
          class="scroll-mt-[130px] border-b border-border pt-7 pb-14 min-[701px]:scroll-mt-25 min-[701px]:pt-10"
          aria-labelledby="judul-komponen"
        >
          <div class="mb-8">
            <h2 id="judul-komponen" class="mb-3! text-[2rem]!">Komponen</h2>
            <p class="max-w-[65ch] text-muted-foreground">
              Komponen yang sama dengan aplikasi, siap dicoba di sini.
            </p>
          </div>
          <div class="mb-9">
            <h3>Loading</h3>
            <p class="text-[0.8125rem] leading-[1.6] text-muted-foreground mt-2!">
              Spinner menandai proses yang sedang berjalan. Tetap sertakan label yang menjelaskan
              prosesnya.
            </p>
            <div
              class="my-4.5 flex flex-wrap items-center gap-3"
              role="status"
              aria-label="Contoh ukuran spinner"
            >
              <Spinner class="size-4 text-primary" /><Spinner class="size-6 text-primary" /><Spinner
                class="size-8 text-primary"
              />
            </div>
            <Button disabled aria-busy="true"><Spinner />Menyimpan...</Button>
          </div>
          <div class="mb-9">
            <h3>Tombol</h3>
            <div class="my-4.5 flex flex-wrap items-center gap-3">
              <Button
                v-for="variant in buttonVariants"
                :key="variant"
                :variant="variant"
                @click="toast.success(`Contoh tombol ${variant} dipilih.`)"
                >{{ variant }}</Button
              >
            </div>
            <div class="my-4.5 flex flex-wrap items-center gap-3">
              <Button size="xs">Extra small</Button><Button size="sm">Small</Button
              ><Button>Default</Button><Button size="lg">Large</Button
              ><Button
                size="icon"
                aria-label="Contoh tambah"
                @click="toast.success('Tombol ikon dipilih.')"
                ><Plus aria-hidden="true" /></Button
              ><Button disabled>Tidak tersedia</Button>
            </div>
            <p class="text-[0.8125rem] leading-[1.6] text-muted-foreground">
              Arahkan kursor atau gunakan Tab untuk melihat hover dan fokus.
            </p>
          </div>
          <div class="mb-9">
            <h3>Badge</h3>
            <div class="my-4.5 flex flex-wrap items-center gap-3">
              <Badge v-for="variant in badgeVariants" :key="variant" :variant="variant">{{
                variant
              }}</Badge>
            </div>
          </div>
          <div class="mb-9">
            <h3>Formulir</h3>
            <form
              class="mt-6 grid gap-6 min-[701px]:grid-cols-2"
              @submit.prevent="
                toast.success('Contoh formulir berhasil dicoba. Data tidak disimpan.')
              "
            >
              <div class="grid min-w-0 content-start gap-2.5">
                <Label for="ds-nama">Nama sekolah</Label
                ><Input id="ds-nama" v-model="nama" placeholder="Masukkan nama sekolah" />
              </div>
              <div class="grid min-w-0 content-start gap-2.5">
                <Label for="ds-jenjang">Jenjang</Label
                ><NativeSelect id="ds-jenjang" v-model="jenjang"
                  ><option value="SD">SD</option>
                  <option value="SMP">SMP</option>
                  <option value="SMA">SMA</option></NativeSelect
                >
              </div>
              <div class="grid min-w-0 content-start gap-2.5">
                <Label for="ds-npsn">NPSN tersimpan</Label
                ><Input id="ds-npsn" model-value="12345678" disabled />
                <p class="text-[0.8125rem] leading-[1.6] text-muted-foreground">
                  Contoh field yang tidak dapat diubah.
                </p>
              </div>
              <div class="grid min-w-0 content-start gap-2.5">
                <Label for="ds-email">Email sekolah</Label
                ><Input
                  id="ds-email"
                  type="email"
                  placeholder="nama@sekolah.id"
                  aria-invalid="true"
                  aria-describedby="ds-email-error"
                />
                <p id="ds-email-error" class="text-sm text-destructive">
                  Contoh galat: gunakan format email yang valid.
                </p>
              </div>
              <div class="grid min-w-0 content-start gap-2.5 col-span-full">
                <Label for="ds-catatan">Catatan menu</Label
                ><Textarea id="ds-catatan" v-model="catatan" />
              </div>
              <div class="col-span-full">
                <Button type="submit">Coba formulir</Button>
                <p class="text-[0.8125rem] leading-[1.6] text-muted-foreground mt-2!">
                  Simulasi lokal, tanpa menyimpan ke server.
                </p>
              </div>
            </form>
          </div>
          <div class="mb-9">
            <h3>Kartu</h3>
            <Card class="mt-4"
              ><CardHeader
                ><CardTitle>Menu bergizi, layanan terencana</CardTitle
                ><CardDescription
                  >Contoh kartu informasi program sekolah.</CardDescription
                ></CardHeader
              ><CardContent
                ><p>
                  Gabungkan makanan pokok, lauk, sayur, dan buah dalam penyajian yang beragam.
                </p></CardContent
              ><CardFooter
                ><Button variant="outline" @click="feedback = true"
                  >Lihat informasi</Button
                ></CardFooter
              ></Card
            >
          </div>
          <div class="mb-9">
            <h3>Pesan dan progres</h3>
            <div class="grid gap-4 mt-4">
              <Alert
                ><Check aria-hidden="true" /><AlertTitle>Data siap ditinjau</AlertTitle
                ><AlertDescription
                  >Informasi sekolah telah dilengkapi untuk demonstrasi.</AlertDescription
                ></Alert
              >
              <Alert variant="destructive"
                ><AlertTitle>Contoh pesan galat</AlertTitle
                ><AlertDescription
                  >Periksa kembali field yang ditandai sebelum melanjutkan.</AlertDescription
                ></Alert
              >
              <div class="grid min-w-0 content-start gap-2.5">
                <Label for="ds-progress">Kuota terpakai: {{ progress }}%</Label
                ><Progress :model-value="progress" aria-label="Contoh kuota terpakai" /><input
                  id="ds-progress"
                  v-model.number="progress"
                  type="range"
                  min="0"
                  max="100"
                  class="w-full cursor-pointer accent-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                />
              </div>
            </div>
          </div>
          <div class="mb-9">
            <h3>Tabel</h3>
            <p class="text-[0.8125rem] leading-[1.6] text-muted-foreground mt-2!">
              Data contoh sekolah mitra.
            </p>
            <Table class="mt-4"
              ><TableHeader
                ><TableRow
                  ><TableHead>Sekolah</TableHead><TableHead>Jenjang</TableHead
                  ><TableHead class="text-right">Rombel</TableHead
                  ><TableHead>Status</TableHead></TableRow
                ></TableHeader
              ><TableBody
                ><TableRow v-for="row in contohSekolah" :key="row.nama"
                  ><TableCell class="font-medium">{{ row.nama }}</TableCell
                  ><TableCell>{{ row.jenjang }}</TableCell
                  ><TableCell class="text-right">{{ row.rombel }}</TableCell
                  ><TableCell
                    ><StatusBadge
                      jenis="mitra"
                      :nilai="row.status" /></TableCell></TableRow></TableBody
            ></Table>
          </div>
          <div class="mb-9">
            <h3>Dialog</h3>
            <p class="text-[0.8125rem] leading-[1.6] text-muted-foreground mt-2!">
              Coba buka, pindah fokus dengan Tab, lalu tutup dengan Escape.
            </p>
            <Dialog
              ><DialogTrigger as-child
                ><Button class="mt-4" variant="outline">Buka dialog</Button></DialogTrigger
              ><DialogContent
                ><DialogHeader
                  ><DialogTitle>Informasi menu</DialogTitle
                  ><DialogDescription
                    >Contoh dialog untuk informasi singkat di dalam aplikasi.</DialogDescription
                  ></DialogHeader
                >
                <p>Menu dan informasi pada halaman ini hanya untuk demonstrasi design system.</p>
                <DialogFooter
                  ><DialogClose as-child><Button>Tutup dialog</Button></DialogClose></DialogFooter
                ></DialogContent
              ></Dialog
            >
          </div>
        </section>

        <section
          id="pola"
          class="scroll-mt-[130px] border-b border-border pt-7 pb-14 min-[701px]:scroll-mt-25 min-[701px]:pt-10"
          aria-labelledby="judul-pola"
        >
          <div class="mb-8">
            <h2 id="judul-pola" class="mb-3! text-[2rem]!">Pola aplikasi</h2>
            <p class="max-w-[65ch] text-muted-foreground">
              Elemen bersama untuk memberi konteks, status, dan arah berikutnya.
            </p>
          </div>
          <div class="mb-9">
            <h3>Status</h3>
            <div class="mt-5 flex flex-wrap items-center gap-2.5">
              <span>Sekolah</span
              ><StatusBadge
                v-for="status in ['AKTIF', 'NONAKTIF']"
                :key="status"
                jenis="mitra"
                :nilai="status"
              />
            </div>
            <div class="mt-5 flex flex-wrap items-center gap-2.5">
              <span>Rombel</span
              ><StatusBadge
                v-for="status in ['AKTIF', 'DITUTUP']"
                :key="status"
                jenis="rombel"
                :nilai="status"
              />
            </div>
            <div class="mt-5 flex flex-wrap items-center gap-2.5">
              <span>Penerima</span
              ><StatusBadge
                v-for="status in ['DIAJUKAN', 'TERVERIFIKASI', 'AKTIF', 'NONAKTIF', 'DITOLAK']"
                :key="status"
                jenis="penerima"
                :nilai="status"
              />
            </div>
          </div>
          <div class="mb-9">
            <h3>Konfirmasi dan notifikasi</h3>
            <div class="my-4.5 flex flex-wrap items-center gap-3">
              <Button variant="destructive" @click="konfirmasi = true">Coba konfirmasi</Button
              ><Button variant="outline" @click="feedback = true">Coba feedback</Button
              ><Button
                variant="outline"
                @click="toast.success('Contoh notifikasi: data berhasil disimpan.')"
                >Toast sukses</Button
              ><Button
                variant="outline"
                @click="
                  toast.error('Contoh notifikasi: data gagal disimpan. Coba lagi.', {
                    duration: 7000,
                  })
                "
                >Toast galat</Button
              >
            </div>
          </div>
          <div class="grid gap-4">
            <KeadaanLayar jenis="memuat" /><KeadaanLayar
              jenis="kosong"
              pesan="Belum ada sekolah yang ditambahkan dalam contoh ini."
            /><KeadaanLayar
              jenis="galat"
              judul="Contoh keadaan gagal"
              pesan="Data contoh belum tersedia. Silakan coba kembali."
              ><Button variant="outline" @click="toast.success('Contoh aksi coba lagi berhasil.')"
                >Coba lagi</Button
              ></KeadaanLayar
            >
          </div>
          <ModalKonfirmasi
            :tampil="konfirmasi"
            judul="Jalankan aksi contoh?"
            pesan="Ini hanya demonstrasi konfirmasi. Data sekolah dan penerima tidak akan berubah."
            label-ya="Ya, coba"
            bahaya
            @batal="konfirmasi = false"
            @konfirmasi="konfirmasiContoh"
          />
          <ModalFeedback
            :tampil="feedback"
            judul="Contoh feedback"
            pesan="Informasi ditampilkan menggunakan komponen feedback aplikasi. Tidak ada data yang disimpan."
            label-tombol="Mengerti"
            @tutup="feedback = false"
          />
        </section>

        <section
          id="aset"
          class="scroll-mt-[130px] border-b border-border pt-7 pb-14 min-[701px]:scroll-mt-25 min-[701px]:pt-10"
          aria-labelledby="judul-aset"
        >
          <div class="mb-8">
            <h2 id="judul-aset" class="mb-3! text-[2rem]!">Aset visual</h2>
            <p class="max-w-[65ch] text-muted-foreground">
              Bekal, bahan segar, dan ikon yang membawa konteks makanan bergizi ke dalam aplikasi.
            </p>
          </div>
          <KeadaanLayar v-if="memuatAset" jenis="memuat" />
          <KeadaanLayar
            v-else-if="galatAset"
            jenis="galat"
            judul="Galeri belum dapat dimuat"
            pesan="Metadata aset tidak tersedia. Coba muat kembali."
            ><Button variant="outline" @click="muatAset">Muat ulang aset</Button></KeadaanLayar
          >
          <template v-else>
            <h3>Fotografi</h3>
            <p class="text-[0.8125rem] leading-[1.6] text-muted-foreground mt-2!">
              Foto stok sebagai ilustrasi makanan sehat, bukan dokumentasi resmi MBG.
            </p>
            <div class="mt-6 grid gap-x-6 gap-y-8 min-[701px]:grid-cols-2">
              <figure v-for="asset in photos" :key="asset.file" class="m-0 min-w-0">
                <div class="h-[280px] rounded-lg bg-muted p-3 min-[701px]:h-[260px]">
                  <img
                    class="size-full object-contain"
                    :src="asset.url"
                    :alt="asset.alt"
                    :width="asset.width"
                    :height="asset.height"
                    loading="lazy"
                  />
                </div>
                <figcaption class="grid gap-2 pt-4">
                  <h4 class="text-sm font-semibold wrap-anywhere">{{ asset.file }}</h4>
                  <code class="text-xs wrap-anywhere text-muted-foreground">{{ asset.url }}</code>
                  <p class="text-sm">{{ asset.suggestedUse }}</p>
                  <span class="text-[0.8125rem] leading-[1.6] text-muted-foreground"
                    >{{ asset.width }} × {{ asset.height }} px ·
                    {{ Math.round(asset.bytes / 1024) }} KB</span
                  >
                  <p class="flex flex-wrap justify-between gap-2 text-sm">
                    <a :href="asset.source" target="_blank" rel="noopener noreferrer">{{
                      asset.creator
                    }}</a
                    ><a :href="asset.licenseUrl" target="_blank" rel="noopener noreferrer">{{
                      asset.license
                    }}</a>
                  </p>
                </figcaption>
              </figure>
            </div>
            <h3 class="mt-10!">Ikon</h3>
            <p class="text-[0.8125rem] leading-[1.6] text-muted-foreground mt-2!">
              Garis hijau primary, latar transparan, dan ukuran dasar 24 × 24 px.
            </p>
            <div class="mt-6 grid grid-cols-2 gap-4 min-[701px]:grid-cols-3">
              <figure
                v-for="asset in icons"
                :key="asset.file"
                class="m-0 min-w-0 rounded-lg border border-border bg-card px-4 py-6"
              >
                <img
                  class="mb-5"
                  :src="asset.url"
                  :alt="asset.alt"
                  width="64"
                  height="64"
                  loading="lazy"
                />
                <figcaption class="grid gap-2 text-xs">
                  <h4 class="text-sm font-semibold wrap-anywhere">{{ asset.file }}</h4>
                  <code class="text-xs wrap-anywhere text-muted-foreground">{{ asset.url }}</code>
                  <p class="text-muted-foreground">{{ asset.width }} × {{ asset.height }} px</p>
                  <a :href="asset.source" target="_blank" rel="noopener noreferrer">Lucide Icons</a
                  ><a :href="asset.licenseUrl" target="_blank" rel="noopener noreferrer"
                    >Lisensi {{ asset.license }}</a
                  >
                </figcaption>
              </figure>
            </div>
            <p class="text-[0.8125rem] leading-[1.6] text-muted-foreground mt-5!">
              Sumber, deskripsi, dan lisensi lengkap tersedia di
              <a href="/assets/credits.json" target="_blank" rel="noopener noreferrer"
                >metadata aset</a
              >
              dan
              <a href="/assets/README.md" target="_blank" rel="noopener noreferrer"
                >panduan penggunaan</a
              >.
            </p>
          </template>
        </section>
        <footer class="pt-6 text-[0.8125rem] text-muted-foreground">
          SIMBG · Referensi visual untuk antarmuka yang konsisten.
        </footer>
      </div>
    </div>
  </div>
</template>
