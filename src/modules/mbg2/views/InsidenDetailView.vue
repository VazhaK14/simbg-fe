<script setup lang="ts">
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'

import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { ambilDetailInsiden, selesaikanInsiden, tinjauInsiden } from '@/modules/mbg2/api/insiden'
import { ApiError, getErrorMessage } from '@/lib/errorHandler'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import ModalKonfirmasi from '@/components/elements/ModalKonfirmasi.vue'
import StatusBadge from '@/modules/mbg2/components/StatusBadge.vue'
import { useSesi } from '@/modules/profile/session'
import { formatDate, formatDateTime } from '@/lib/format'
import { labelJenisInsiden, labelStatusInsiden } from '@/modules/mbg2/utils/format'
import { boleh, ROLE_LIHAT_SEKOLAH, ROLE_TINJAU_INSIDEN } from '@/modules/mbg2/utils/akses'
import type { InsidenDetail } from '@/modules/mbg2/types/api'

const props = defineProps<{ id: string }>()
const router = useRouter()
const { pengguna } = useSesi()

const data = ref<InsidenDetail | null>(null)
const memuat = ref(true)
const galat = ref('')
const tidakAda = ref(false)
const konfirmasiTinjau = ref(false)
const modalSelesai = ref(false)
const tindakLanjut = ref('')
const galatSelesai = ref('')
const memproses = ref(false)

const bisaAksi = computed(() => boleh(pengguna.value?.role, ROLE_TINJAU_INSIDEN))
const bisaLihatSekolah = computed(() => boleh(pengguna.value?.role, ROLE_LIHAT_SEKOLAH))

function atauStrip(nilai: string | null | undefined): string {
  return nilai && nilai.trim() !== '' ? nilai : '-'
}

async function muat() {
  memuat.value = true
  galat.value = ''
  tidakAda.value = false
  try {
    data.value = await ambilDetailInsiden(props.id)
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) tidakAda.value = true
    else galat.value = getErrorMessage(e)
  } finally {
    memuat.value = false
  }
}

async function tinjau() {
  memproses.value = true
  try {
    data.value = await tinjauInsiden(props.id)
    konfirmasiTinjau.value = false
    toast.success('Laporan berhasil ditinjau.')
  } catch (e) {
    konfirmasiTinjau.value = false
    toast.error(getErrorMessage(e), { duration: 7000 })
  } finally {
    memproses.value = false
  }
}

function bukaSelesai() {
  tindakLanjut.value = ''
  galatSelesai.value = ''
  modalSelesai.value = true
}

async function selesaikan() {
  if (tindakLanjut.value.trim() === '') {
    galatSelesai.value = 'Tindak lanjut wajib diisi.'
    return
  }
  memproses.value = true
  galatSelesai.value = ''
  try {
    data.value = await selesaikanInsiden(props.id, tindakLanjut.value)
    modalSelesai.value = false
    toast.success('Laporan berhasil diselesaikan.')
  } catch (e) {
    galatSelesai.value = getErrorMessage(e)
  } finally {
    memproses.value = false
  }
}

onMounted(muat)
</script>

<template>
  <section>
    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar
      v-else-if="tidakAda"
      jenis="kosong"
      judul="Laporan tidak ditemukan"
      :pesan="`Laporan insiden dengan ID ${id} tidak ada di sistem.`"
    >
      <Button type="button" @click="router.push('/mbg2/insiden')" variant="default">Kembali</Button>
    </KeadaanLayar>
    <KeadaanLayar
      v-else-if="galat"
      jenis="galat"
      judul="Detail insiden gagal dimuat"
      :pesan="galat"
    >
      <Button type="button" @click="muat" variant="outline">Coba lagi</Button>
    </KeadaanLayar>

    <template v-else-if="data">
      <KepalaHalaman
        :judul="`Insiden ${labelJenisInsiden[data.jenis]}`"
        :sub="`${data.id} · ${data.namaSekolah}`"
      >
        <Button as-child variant="outline"
          ><RouterLink to="/mbg2/insiden">Kembali</RouterLink></Button
        >
        <Button
          v-if="bisaAksi && data.status === 'DILAPORKAN'"
          type="button"
          variant="default"
          @click="konfirmasiTinjau = true"
          >Tinjau</Button
        >
        <Button
          v-if="bisaAksi && data.status === 'DITINJAU'"
          type="button"
          variant="default"
          @click="bukaSelesai"
          >Selesaikan</Button
        >
      </KepalaHalaman>

      <dl class="pasangan">
        <div class="pasangan__item">
          <dt>Status</dt>
          <dd><StatusBadge jenis="insiden" :nilai="data.status" /></dd>
        </div>
        <div class="pasangan__item">
          <dt>Tingkat Keparahan</dt>
          <dd><StatusBadge jenis="keparahan" :nilai="data.tingkatKeparahan" /></dd>
        </div>
        <div class="pasangan__item">
          <dt>Sekolah</dt>
          <dd>
            <RouterLink v-if="bisaLihatSekolah" :to="`/mbg2/sekolah/${data.sekolahId}`">{{
              data.namaSekolah
            }}</RouterLink>
            <template v-else>{{ data.namaSekolah }}</template>
          </dd>
        </div>
        <div class="pasangan__item">
          <dt>Tanggal Kejadian</dt>
          <dd>{{ formatDate(data.tanggalKejadian) }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Jumlah Terdampak</dt>
          <dd>{{ data.jumlahTerdampak }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Deskripsi</dt>
          <dd>{{ atauStrip(data.deskripsi) }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Pelapor</dt>
          <dd>
            {{ atauStrip(data.pelapor?.nama) }}
            <template v-if="data.pelapor?.tanggal">
              · {{ formatDateTime(data.pelapor.tanggal) }}</template
            >
          </dd>
        </div>
        <div class="pasangan__item">
          <dt>Peninjau</dt>
          <dd>
            {{ atauStrip(data.peninjau?.nama) }}
            <template v-if="data.peninjau?.tanggal">
              · {{ formatDateTime(data.peninjau.tanggal) }}</template
            >
          </dd>
        </div>
        <div class="pasangan__item">
          <dt>Tindak Lanjut</dt>
          <dd data-uji="tindak-lanjut">{{ atauStrip(data.tindakLanjut) }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Dibuat</dt>
          <dd>{{ formatDateTime(data.createdAt) }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Diperbarui</dt>
          <dd>{{ formatDateTime(data.updatedAt) }}</dd>
        </div>
      </dl>

      <h2 class="mt-8! mb-4!">Pengiriman &amp; Menu</h2>
      <dl class="pasangan" data-uji="blok-pengiriman">
        <div class="pasangan__item">
          <dt>ID Pengiriman</dt>
          <dd>{{ atauStrip(data.pengirimanId) }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Tanggal Pengiriman</dt>
          <dd>{{ data.tanggalPengiriman ? formatDate(data.tanggalPengiriman) : '-' }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Dapur</dt>
          <dd>{{ atauStrip(data.namaDapur) }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Menu</dt>
          <dd>{{ atauStrip(data.namaMenu) }}</dd>
        </div>
      </dl>

      <template v-if="data.jenis === 'ALERGI'">
        <h2 class="mt-8! mb-4!">Penerima dengan Alergi Makanan</h2>
        <KeadaanLayar
          v-if="data.penerimaAlergi.length === 0"
          jenis="kosong"
          judul="Tidak ada penerima aktif dengan alergi makanan"
        />
        <Table v-else data-uji="tabel-alergi">
          <TableHeader>
            <TableRow>
              <TableHead scope="col">ID</TableHead>
              <TableHead scope="col">Nama</TableHead>
              <TableHead scope="col">Rombel</TableHead>
              <TableHead scope="col">Keterangan</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="p in data.penerimaAlergi" :key="p.id">
              <TableCell>
                <RouterLink :to="`/mbg2/penerima/${p.id}`">{{ p.id }}</RouterLink>
              </TableCell>
              <TableCell>{{ p.nama }}</TableCell>
              <TableCell>{{ p.namaRombel }}</TableCell>
              <TableCell>{{ atauStrip(p.keterangan) }}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </template>

      <h2 class="mt-8! mb-4!">Riwayat Status</h2>
      <KeadaanLayar v-if="data.riwayat.length === 0" jenis="kosong" judul="Belum ada riwayat" />
      <ol v-else class="garis-waktu" data-uji="riwayat">
        <li v-for="r in data.riwayat" :key="r.id" class="garis-waktu__item">
          <span class="garis-waktu__status">
            {{ r.statusSebelumnya ? `${labelStatusInsiden[r.statusSebelumnya]} → ` : ''
            }}{{ labelStatusInsiden[r.statusBaru] }}
          </span>
          <span class="garis-waktu__waktu">{{ formatDateTime(r.tanggalPerubahan) }}</span>
          <p>{{ r.keterangan }}</p>
          <p v-if="r.namaPelaku" class="garis-waktu__pelaku">Oleh {{ r.namaPelaku }}</p>
        </li>
      </ol>

      <ModalKonfirmasi
        :tampil="konfirmasiTinjau"
        judul="Tinjau laporan ini?"
        pesan="Status laporan akan berubah dari Dilaporkan menjadi Ditinjau."
        label-ya="Ya, tinjau"
        :memproses="memproses"
        @konfirmasi="tinjau"
        @batal="konfirmasiTinjau = false"
      />

      <Dialog :open="modalSelesai" @update:open="(o) => (modalSelesai = o && !memproses)">
        <DialogContent :show-close-button="false">
          <DialogHeader>
            <DialogTitle>Selesaikan laporan</DialogTitle>
            <DialogDescription
              >Isi tindak lanjut yang sudah dilakukan. Laporan yang selesai tidak dapat diubah
              lagi.</DialogDescription
            >
          </DialogHeader>
          <div class="grid min-w-0 content-start gap-2.5">
            <Label for="tindak-lanjut">Tindak lanjut</Label>
            <Textarea id="tindak-lanjut" v-model="tindakLanjut" rows="4" maxlength="1000" />
            <span class="text-[0.8125rem] text-muted-foreground"
              >{{ tindakLanjut.length }} / 1000</span
            >
            <p v-if="galatSelesai" class="text-sm text-destructive" role="alert">
              {{ galatSelesai }}
            </p>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              :disabled="memproses"
              @click="modalSelesai = false"
              >Batal</Button
            >
            <Button type="button" variant="default" :disabled="memproses" @click="selesaikan"
              ><Spinner v-if="memproses" />{{ memproses ? 'Memproses...' : 'Selesaikan' }}</Button
            >
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </template>
  </section>
</template>
