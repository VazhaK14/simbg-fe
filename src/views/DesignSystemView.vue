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
import ModalKonfirmasi from '@/shared/components/ModalKonfirmasi.vue'
import ModalFeedback from '@/shared/components/ModalFeedback.vue'
import KeadaanLayar from '@/shared/components/KeadaanLayar.vue'
import StatusBadge from '@/modules/mbg2/components/StatusBadge.vue'
import { useNotifikasiStore } from '@/shared/stores/notifikasi'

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
const tokenNames = [
  'background',
  'foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'card',
  'muted',
  'muted-foreground',
  'accent',
  'destructive',
  'border',
  'input',
  'ring',
  'chart-1',
  'chart-2',
  'chart-3',
  'chart-4',
  'chart-5',
]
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
const radiusValues: Record<string, string> = {
  sm: 'calc(var(--radius) - 4px)',
  md: 'calc(var(--radius) - 2px)',
  lg: 'var(--radius)',
  xl: 'calc(var(--radius) + 4px)',
}
const konfirmasi = ref(false)
const feedback = ref(false)
const notifikasi = useNotifikasiStore()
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
  notifikasi.sukses('Konfirmasi contoh berhasil.')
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
  for (const name of [...tokenNames, 'radius', 'shadow-sm', 'shadow-md', 'shadow-lg', 'spacing']) {
    tokenValues.value[name] = style.getPropertyValue(`--${name}`).trim()
  }
  void muatAset()
})
</script>

<template>
  <div class="ds">
    <header class="ds-intro">
      <div class="ds-intro__text">
        <p class="ds-caption">Panduan visual SIMBG</p>
        <h1>Design system<br />SIMBG</h1>
        <p class="ds-lead">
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
      <figure class="ds-intro__photo">
        <img
          src="/assets/bekal-bergizi.webp"
          alt="Bekal nasi, ayam suwir, dan sayuran segar."
          width="1600"
          height="1200"
          fetchpriority="high"
        />
        <figcaption>Makanan bergizi sebagai pusat layanan.</figcaption>
      </figure>
    </header>

    <div class="ds-layout">
      <aside class="ds-index">
        <nav aria-label="Bagian design system">
          <p class="ds-caption">Jelajahi halaman</p>
          <Button
            v-for="item in bagian"
            :key="item.id"
            variant="ghost"
            class="justify-start"
            @click="menuju(item.id)"
            >{{ item.label }}</Button
          >
        </nav>
        <p class="ds-index__note">Tema SIMBG<br />Plus Jakarta Sans<br />Light mode</p>
      </aside>

      <div class="ds-content">
        <section id="fondasi" class="ds-section" aria-labelledby="judul-fondasi">
          <div class="ds-section__heading">
            <h2 id="judul-fondasi">Fondasi</h2>
            <p>Hijau yang tenang, kontras yang jelas, dan ruang untuk bernapas.</p>
          </div>
          <h3>Palet warna</h3>
          <div class="ds-swatches">
            <div v-for="name in tokenNames" :key="name" class="ds-swatch">
              <div class="ds-swatch__color" :style="{ backgroundColor: `var(--${name})` }" />
              <div class="ds-swatch__label">
                <code>--{{ name }}</code
                ><span>{{ tokenValues[name] }}</span>
              </div>
            </div>
          </div>
          <div class="ds-foundation-grid">
            <div>
              <h3>Tipografi</h3>
              <p class="ds-caption mt-2">Plus Jakarta Sans</p>
              <div class="ds-type">
                <span>Display · 40–64 px</span>
                <p class="ds-type__display">Tumbuh sehat.</p>
              </div>
              <div class="ds-type">
                <span>Heading · 32 px</span>
                <p class="ds-type__heading">Gizi untuk masa depan</p>
              </div>
              <div class="ds-type">
                <span>Subheading · 24 px</span>
                <p class="ds-type__sub">Sekolah dan penerima manfaat</p>
              </div>
              <div class="ds-type">
                <span>Body · 16 px</span>
                <p>Informasi yang ringkas membantu sekolah mengambil langkah berikutnya.</p>
              </div>
              <div class="ds-type">
                <span>Caption · 12 px</span>
                <p class="text-xs">Catatan menu dan bahan pangan.</p>
              </div>
            </div>
            <div>
              <h3>Ruang dan bentuk</h3>
              <p class="ds-caption mt-2">Satuan jarak dasar: {{ tokenValues.spacing }}</p>
              <div v-for="space in [4, 8, 12, 16, 24, 32, 48]" :key="space" class="ds-space">
                <span>{{ space }} px</span>
                <div :style="{ width: `${space * 3}px` }" />
              </div>
              <div class="ds-shapes">
                <div
                  v-for="radius in ['sm', 'md', 'lg', 'xl']"
                  :key="radius"
                  :style="{ borderRadius: radiusValues[radius] }"
                >
                  {{ radius }}
                </div>
              </div>
              <p class="ds-caption mt-3">Radius dasar: {{ tokenValues.radius }}</p>
              <div class="ds-shadows">
                <div
                  v-for="shadow in ['sm', 'md', 'lg']"
                  :key="shadow"
                  :style="{ boxShadow: `var(--shadow-${shadow})` }"
                >
                  Shadow {{ shadow }}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="komponen" class="ds-section" aria-labelledby="judul-komponen">
          <div class="ds-section__heading">
            <h2 id="judul-komponen">Komponen</h2>
            <p>Komponen yang sama dengan aplikasi, siap dicoba di sini.</p>
          </div>
          <div class="ds-demo">
            <h3>Loading</h3>
            <p class="ds-caption mt-2">
              Spinner menandai proses yang sedang berjalan. Tetap sertakan label yang menjelaskan
              prosesnya.
            </p>
            <div class="ds-demo__row" role="status" aria-label="Contoh ukuran spinner">
              <Spinner class="size-4 text-primary" /><Spinner class="size-6 text-primary" /><Spinner
                class="size-8 text-primary"
              />
            </div>
            <Button disabled aria-busy="true"><Spinner />Menyimpan...</Button>
          </div>
          <div class="ds-demo">
            <h3>Tombol</h3>
            <div class="ds-demo__row">
              <Button
                v-for="variant in buttonVariants"
                :key="variant"
                :variant="variant"
                @click="notifikasi.sukses(`Contoh tombol ${variant} dipilih.`)"
                >{{ variant }}</Button
              >
            </div>
            <div class="ds-demo__row">
              <Button size="xs">Extra small</Button><Button size="sm">Small</Button
              ><Button>Default</Button><Button size="lg">Large</Button
              ><Button
                size="icon"
                aria-label="Contoh tambah"
                @click="notifikasi.sukses('Tombol ikon dipilih.')"
                ><Plus aria-hidden="true" /></Button
              ><Button disabled>Tidak tersedia</Button>
            </div>
            <p class="ds-caption">Arahkan kursor atau gunakan Tab untuk melihat hover dan fokus.</p>
          </div>
          <div class="ds-demo">
            <h3>Badge</h3>
            <div class="ds-demo__row">
              <Badge v-for="variant in badgeVariants" :key="variant" :variant="variant">{{
                variant
              }}</Badge>
            </div>
          </div>
          <div class="ds-demo">
            <h3>Formulir</h3>
            <form
              class="ds-form"
              @submit.prevent="
                notifikasi.sukses('Contoh formulir berhasil dicoba. Data tidak disimpan.')
              "
            >
              <div class="ds-field">
                <Label for="ds-nama">Nama sekolah</Label
                ><Input id="ds-nama" v-model="nama" placeholder="Masukkan nama sekolah" />
              </div>
              <div class="ds-field">
                <Label for="ds-jenjang">Jenjang</Label
                ><NativeSelect id="ds-jenjang" v-model="jenjang"
                  ><option value="SD">SD</option>
                  <option value="SMP">SMP</option>
                  <option value="SMA">SMA</option></NativeSelect
                >
              </div>
              <div class="ds-field">
                <Label for="ds-npsn">NPSN tersimpan</Label
                ><Input id="ds-npsn" model-value="12345678" disabled />
                <p class="ds-caption">Contoh field yang tidak dapat diubah.</p>
              </div>
              <div class="ds-field">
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
              <div class="ds-field ds-form__wide">
                <Label for="ds-catatan">Catatan menu</Label
                ><Textarea id="ds-catatan" v-model="catatan" />
              </div>
              <div class="ds-form__wide">
                <Button type="submit">Coba formulir</Button>
                <p class="ds-caption mt-2">Simulasi lokal, tanpa menyimpan ke server.</p>
              </div>
            </form>
          </div>
          <div class="ds-demo">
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
          <div class="ds-demo">
            <h3>Pesan dan progres</h3>
            <div class="ds-stack mt-4">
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
              <div class="ds-field">
                <Label for="ds-progress">Kuota terpakai: {{ progress }}%</Label
                ><Progress :model-value="progress" aria-label="Contoh kuota terpakai" /><input
                  id="ds-progress"
                  v-model.number="progress"
                  type="range"
                  min="0"
                  max="100"
                  class="ds-range"
                />
              </div>
            </div>
          </div>
          <div class="ds-demo">
            <h3>Tabel</h3>
            <p class="ds-caption mt-2">Data contoh sekolah mitra.</p>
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
          <div class="ds-demo">
            <h3>Dialog</h3>
            <p class="ds-caption mt-2">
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

        <section id="pola" class="ds-section" aria-labelledby="judul-pola">
          <div class="ds-section__heading">
            <h2 id="judul-pola">Pola aplikasi</h2>
            <p>Elemen bersama untuk memberi konteks, status, dan arah berikutnya.</p>
          </div>
          <div class="ds-demo">
            <h3>Status</h3>
            <div class="ds-status-row">
              <span>Sekolah</span
              ><StatusBadge
                v-for="status in ['AKTIF', 'NONAKTIF']"
                :key="status"
                jenis="mitra"
                :nilai="status"
              />
            </div>
            <div class="ds-status-row">
              <span>Rombel</span
              ><StatusBadge
                v-for="status in ['AKTIF', 'DITUTUP']"
                :key="status"
                jenis="rombel"
                :nilai="status"
              />
            </div>
            <div class="ds-status-row">
              <span>Penerima</span
              ><StatusBadge
                v-for="status in ['DIAJUKAN', 'TERVERIFIKASI', 'AKTIF', 'NONAKTIF', 'DITOLAK']"
                :key="status"
                jenis="penerima"
                :nilai="status"
              />
            </div>
          </div>
          <div class="ds-demo">
            <h3>Konfirmasi dan notifikasi</h3>
            <div class="ds-demo__row">
              <Button variant="destructive" @click="konfirmasi = true">Coba konfirmasi</Button
              ><Button variant="outline" @click="feedback = true">Coba feedback</Button
              ><Button
                variant="outline"
                @click="notifikasi.sukses('Contoh notifikasi: data berhasil disimpan.')"
                >Toast sukses</Button
              ><Button
                variant="outline"
                @click="notifikasi.galat('Contoh notifikasi: data gagal disimpan. Coba lagi.')"
                >Toast galat</Button
              >
            </div>
          </div>
          <div class="ds-stack">
            <KeadaanLayar jenis="memuat" /><KeadaanLayar
              jenis="kosong"
              pesan="Belum ada sekolah yang ditambahkan dalam contoh ini."
            /><KeadaanLayar
              jenis="galat"
              judul="Contoh keadaan gagal"
              pesan="Data contoh belum tersedia. Silakan coba kembali."
              ><Button
                variant="outline"
                @click="notifikasi.sukses('Contoh aksi coba lagi berhasil.')"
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

        <section id="aset" class="ds-section" aria-labelledby="judul-aset">
          <div class="ds-section__heading">
            <h2 id="judul-aset">Aset visual</h2>
            <p>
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
            <p class="ds-caption mt-2">
              Foto stok sebagai ilustrasi makanan sehat, bukan dokumentasi resmi MBG.
            </p>
            <div class="ds-photos">
              <figure v-for="asset in photos" :key="asset.file" class="ds-photo">
                <div class="ds-photo__image">
                  <img
                    :src="asset.url"
                    :alt="asset.alt"
                    :width="asset.width"
                    :height="asset.height"
                    loading="lazy"
                  />
                </div>
                <figcaption>
                  <h4>{{ asset.file }}</h4>
                  <code>{{ asset.url }}</code>
                  <p>{{ asset.suggestedUse }}</p>
                  <span class="ds-caption"
                    >{{ asset.width }} × {{ asset.height }} px ·
                    {{ Math.round(asset.bytes / 1024) }} KB</span
                  >
                  <p class="ds-photo__credit">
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
            <h3 class="ds-icons-heading">Ikon</h3>
            <p class="ds-caption mt-2">
              Garis hijau primary, latar transparan, dan ukuran dasar 24 × 24 px.
            </p>
            <div class="ds-icons">
              <figure v-for="asset in icons" :key="asset.file" class="ds-icon">
                <img :src="asset.url" :alt="asset.alt" width="64" height="64" loading="lazy" />
                <figcaption>
                  <h4>{{ asset.file }}</h4>
                  <code>{{ asset.url }}</code>
                  <p>{{ asset.width }} × {{ asset.height }} px</p>
                  <a :href="asset.source" target="_blank" rel="noopener noreferrer">Lucide Icons</a
                  ><a :href="asset.licenseUrl" target="_blank" rel="noopener noreferrer"
                    >Lisensi {{ asset.license }}</a
                  >
                </figcaption>
              </figure>
            </div>
            <p class="ds-caption mt-5">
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
        <footer class="ds-footer">SIMBG · Referensi visual untuk antarmuka yang konsisten.</footer>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ds {
  --ds-line: var(--border);
}
.ds-intro {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 56px;
  align-items: center;
  padding-bottom: 64px;
}
.ds-intro__text h1 {
  font-size: clamp(2.5rem, 5vw, 4rem);
  line-height: 1.04;
  margin: 16px 0 24px;
  letter-spacing: -0.045em;
}
.ds-intro__text > p {
  max-width: 52ch;
}
.ds-caption {
  font-size: 0.8125rem;
  color: var(--muted-foreground);
  line-height: 1.6;
}
.ds-lead {
  font-size: 1.25rem;
  margin-bottom: 16px;
  line-height: 1.6;
}
.ds-intro__photo {
  margin: 0;
}
.ds-intro__photo img {
  display: block;
  width: 100%;
  aspect-ratio: 4/3;
  object-fit: cover;
  border-radius: 40% 40% var(--radius) var(--radius);
}
.ds-intro__photo figcaption {
  font-size: 0.8125rem;
  color: var(--muted-foreground);
  margin-top: 12px;
  text-align: right;
}
.ds-layout {
  display: grid;
  grid-template-columns: 176px minmax(0, 1fr);
  gap: 48px;
  border-top: 1px solid var(--ds-line);
}
.ds-index {
  align-self: start;
  position: sticky;
  top: 100px;
  padding-top: 32px;
}
.ds-index nav {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 6px;
}
.ds-index nav > p {
  padding-left: 12px;
  margin-bottom: 8px;
}
.ds-index__note {
  margin: 32px 12px;
  color: var(--muted-foreground);
  font-size: 0.75rem;
  line-height: 1.8;
}
.ds-content {
  min-width: 0;
}
.ds-section {
  padding: 40px 0 56px;
  border-bottom: 1px solid var(--ds-line);
  scroll-margin-top: 100px;
}
.ds-section__heading {
  margin-bottom: 32px;
}
.ds-section__heading h2 {
  font-size: 2rem;
  margin-bottom: 12px;
}
.ds-section__heading p {
  color: var(--muted-foreground);
  max-width: 65ch;
}
.ds-section h3 {
  font-size: 1.125rem;
}
.ds-swatches {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px 16px;
  margin-top: 20px;
}
.ds-swatch {
  min-width: 0;
}
.ds-swatch__color {
  height: 70px;
  border: 1px solid var(--ds-line);
  border-radius: calc(var(--radius) - 2px);
}
.ds-swatch__label {
  padding-top: 8px;
  display: grid;
  gap: 3px;
}
.ds-swatch code {
  font-size: 0.75rem;
  overflow-wrap: anywhere;
}
.ds-swatch span {
  font-size: 0.6875rem;
  color: var(--muted-foreground);
  overflow-wrap: anywhere;
}
.ds-foundation-grid {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 32px;
  margin-top: 48px;
}
.ds-foundation-grid > div {
  min-width: 0;
}
.ds-type {
  padding: 18px 0;
  border-bottom: 1px solid var(--ds-line);
}
.ds-type > span {
  display: block;
  font-size: 0.75rem;
  color: var(--muted-foreground);
  margin-bottom: 8px;
}
.ds-type__display {
  font-size: clamp(2.5rem, 4vw, 4rem);
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.04em;
}
.ds-type__heading {
  font-size: 2rem;
  font-weight: 600;
  line-height: 1.2;
}
.ds-type__sub {
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1.3;
}
.ds-space {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 12px;
}
.ds-space span {
  width: 42px;
  flex-shrink: 0;
  font-size: 0.75rem;
  color: var(--muted-foreground);
}
.ds-space div {
  height: 12px;
  background: var(--secondary);
  border-left: 2px solid var(--primary);
  max-width: calc(100% - 58px);
}
.ds-shapes {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 24px;
}
.ds-shapes div {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  background: var(--accent);
  border: 1px solid var(--border);
  font-size: 0.75rem;
}
.ds-shadows {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 28px;
}
.ds-shadows div {
  padding: 18px 14px;
  border-radius: var(--radius);
  background: var(--card);
  font-size: 0.75rem;
}
.ds-demo {
  margin-bottom: 36px;
}
.ds-demo__row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin: 18px 0;
}
.ds-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  margin-top: 24px;
}
.ds-field {
  display: grid;
  align-content: start;
  gap: 10px;
  min-width: 0;
}
.ds-form__wide {
  grid-column: 1/-1;
}
.ds-stack {
  display: grid;
  gap: 16px;
}
.ds-range {
  width: 100%;
  accent-color: var(--primary);
  cursor: pointer;
}
.ds-range:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 4px;
}
.ds-status-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 20px;
}
.ds-status-row > span:first-child {
  min-width: 80px;
  font-size: 0.875rem;
}
.ds-photos {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 32px 24px;
  margin-top: 24px;
}
.ds-photo {
  margin: 0;
  min-width: 0;
}
.ds-photo__image {
  background: var(--muted);
  height: 260px;
  padding: 12px;
  border-radius: var(--radius);
}
.ds-photo__image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.ds-photo figcaption {
  padding-top: 16px;
  display: grid;
  gap: 8px;
}
.ds-photo h4,
.ds-icon h4 {
  font-size: 0.875rem;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.ds-photo code,
.ds-icon code {
  font-size: 0.75rem;
  color: var(--muted-foreground);
  overflow-wrap: anywhere;
}
.ds-photo figcaption > p {
  font-size: 0.875rem;
}
.ds-photo__credit {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
}
.ds a {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.ds a:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 3px;
}
.ds-icons-heading {
  margin-top: 40px;
}
.ds-icons {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-top: 24px;
}
.ds-icon {
  min-width: 0;
  margin: 0;
  padding: 24px 16px;
  border: 1px solid var(--ds-line);
  border-radius: var(--radius);
  background: var(--card);
}
.ds-icon > img {
  margin-bottom: 20px;
}
.ds-icon figcaption {
  display: grid;
  gap: 8px;
  font-size: 0.75rem;
}
.ds-icon figcaption > p {
  color: var(--muted-foreground);
}
.ds-footer {
  padding-top: 24px;
  font-size: 0.8125rem;
  color: var(--muted-foreground);
}
@media (max-width: 1000px) {
  .ds-intro {
    gap: 32px;
  }
  .ds-layout {
    grid-template-columns: 140px minmax(0, 1fr);
    gap: 24px;
  }
  .ds-foundation-grid {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 700px) {
  .ds-intro {
    grid-template-columns: 1fr;
    padding-bottom: 32px;
  }
  .ds-intro__photo {
    max-width: 440px;
  }
  .ds-layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }
  .ds-index {
    position: static;
    padding: 16px 0;
  }
  .ds-index nav {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 4px;
  }
  .ds-index nav > p,
  .ds-index__note {
    display: none;
  }
  .ds-section {
    scroll-margin-top: 130px;
    padding-top: 28px;
  }
  .ds-swatches {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .ds-form,
  .ds-photos {
    grid-template-columns: 1fr;
  }
  .ds-icons {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .ds-photo__image {
    height: 280px;
  }
}
</style>
