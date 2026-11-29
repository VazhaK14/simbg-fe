<script setup lang="ts">
import { onScopeDispose, ref, shallowRef, useId, watch } from 'vue'
import { toast } from 'vue-sonner'
import ModalKonfirmasi from '@/components/elements/ModalKonfirmasi.vue'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { getErrorMessage } from '@/lib/errorHandler'
import { formatDateTime } from '@/lib/format'
import { ambilFileBukti, hapusBukti, unggahBukti } from '../api/claimApi'
import type { BuktiPengeluaran, ItemKlaim } from '../api/claimSchema'
import { formatBukti, validasiBukti } from '../bukti'

const props = defineProps<{ claimId: string; item: ItemKlaim; bisaKelola: boolean }>()
const idInput = useId()
const heading = ref<HTMLElement | null>(null)
const input = ref<HTMLInputElement | null>(null)
const daftarBukti = shallowRef(props.item.buktiPengeluaran)
const filePilihan = shallowRef<File>()
const buktiHapus = shallowRef<BuktiPengeluaran>()
const buktiLihat = shallowRef<BuktiPengeluaran>()
const galatValidasi = ref('')
const galatUnggah = ref('')
const galatHapus = ref('')
const galatLihat = ref('')
const urlBukti = ref('')
const mengunggah = ref(false)
const menghapus = ref(false)
const memuatBukti = ref(false)
let pengiriman: AbortController | undefined
let permintaanBukti: AbortController | undefined
let pemicuLihat: HTMLElement | undefined

watch(
  () => props.item.buktiPengeluaran,
  (bukti) => (daftarBukti.value = bukti),
)

onScopeDispose(() => {
  pengiriman?.abort()
  permintaanBukti?.abort()
  if (urlBukti.value) URL.revokeObjectURL(urlBukti.value)
})

function pilihFile(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  filePilihan.value = file
  galatValidasi.value = file ? validasiBukti(file) : ''
  galatUnggah.value = ''
}

async function unggah() {
  const file = filePilihan.value
  if (!props.bisaKelola || !file || galatValidasi.value || mengunggah.value || menghapus.value)
    return

  const controller = new AbortController()
  pengiriman = controller
  mengunggah.value = true
  galatUnggah.value = ''

  try {
    const hasil = await unggahBukti(props.claimId, props.item.id, file, controller.signal)
    if (controller.signal.aborted) return
    if (!daftarBukti.value.some(({ id }) => id === hasil.id)) {
      daftarBukti.value = [...daftarBukti.value, hasil]
    }
    filePilihan.value = undefined
    if (input.value) input.value.value = ''
    toast.success('Bukti pengeluaran berhasil diunggah.')
  } catch (cause) {
    if (!controller.signal.aborted) galatUnggah.value = getErrorMessage(cause)
  } finally {
    mengunggah.value = false
  }
}

function mintaHapus(bukti: BuktiPengeluaran) {
  galatHapus.value = ''
  buktiHapus.value = bukti
}

async function hapus() {
  const bukti = buktiHapus.value
  if (!props.bisaKelola || !bukti || menghapus.value || mengunggah.value) return

  const controller = new AbortController()
  pengiriman = controller
  menghapus.value = true

  try {
    await hapusBukti(props.claimId, props.item.id, bukti.id, controller.signal)
    if (controller.signal.aborted) return
    daftarBukti.value = daftarBukti.value.filter(({ id }) => id !== bukti.id)
    buktiHapus.value = undefined
    toast.success('Bukti pengeluaran berhasil dihapus.')
  } catch (cause) {
    if (!controller.signal.aborted) {
      galatHapus.value = getErrorMessage(cause)
      buktiHapus.value = undefined
    }
  } finally {
    menghapus.value = false
  }
}

async function muatBukti() {
  const bukti = buktiLihat.value
  if (!bukti || memuatBukti.value) return

  const controller = new AbortController()
  permintaanBukti = controller
  memuatBukti.value = true
  galatLihat.value = ''

  try {
    const file = await ambilFileBukti(props.claimId, props.item.id, bukti.id, controller.signal)
    if (controller.signal.aborted) return
    if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) {
      galatLihat.value = 'Format file bukti pengeluaran tidak dapat ditampilkan.'
      return
    }
    urlBukti.value = URL.createObjectURL(file)
  } catch (cause) {
    if (!controller.signal.aborted) galatLihat.value = getErrorMessage(cause)
  } finally {
    if (!controller.signal.aborted) memuatBukti.value = false
  }
}

function lihat(bukti: BuktiPengeluaran, event: MouseEvent) {
  pemicuLihat = event.currentTarget as HTMLElement
  buktiLihat.value = bukti
  void muatBukti()
}

function tutupBukti() {
  permintaanBukti?.abort()
  memuatBukti.value = false
  buktiLihat.value = undefined
  if (urlBukti.value) URL.revokeObjectURL(urlBukti.value)
  urlBukti.value = ''
}

function fokusSetelahLihat(event: Event) {
  event.preventDefault()
  const tujuan = pemicuLihat?.isConnected ? pemicuLihat : heading.value
  tujuan?.focus()
}
</script>

<template>
  <section class="space-y-3" :aria-labelledby="`${idInput}-judul`">
    <h4 :id="`${idInput}-judul`" ref="heading" tabindex="-1" class="text-sm font-semibold">
      Bukti Pengeluaran
    </h4>
    <p v-if="!daftarBukti.length" class="text-sm text-muted-foreground">Belum ada bukti.</p>
    <ul v-else class="space-y-2">
      <li
        v-for="bukti in daftarBukti"
        :key="bukti.id"
        class="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2"
      >
        <div class="min-w-0">
          <p class="text-sm font-medium break-all">{{ bukti.namaFile }}</p>
          <p class="text-xs text-muted-foreground">
            {{ formatDateTime(bukti.createdAt) }} · {{ bukti.uploadedBy }}
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            :aria-label="`Lihat bukti ${bukti.namaFile}`"
            @click="lihat(bukti, $event)"
          >
            Lihat
          </Button>
          <Button
            v-if="bisaKelola"
            type="button"
            variant="outline"
            size="sm"
            :aria-label="`Hapus bukti ${bukti.namaFile}`"
            :disabled="mengunggah || menghapus"
            @click="mintaHapus(bukti)"
          >
            Hapus
          </Button>
        </div>
      </li>
    </ul>

    <p v-if="galatHapus" role="alert" class="text-sm text-destructive">{{ galatHapus }}</p>

    <form v-if="bisaKelola" class="space-y-2" @submit.prevent="unggah">
      <Label :for="idInput">File bukti untuk item {{ item.id }}</Label>
      <p :id="`${idInput}-format`" class="text-xs text-muted-foreground">
        PDF, JPG, atau PNG, maksimal 5 MB per file.
      </p>
      <div class="flex flex-wrap items-center gap-2">
        <input
          :id="idInput"
          ref="input"
          type="file"
          :accept="formatBukti"
          :disabled="mengunggah || menghapus"
          :aria-describedby="
            galatValidasi ? `${idInput}-format ${idInput}-invalid` : `${idInput}-format`
          "
          :aria-invalid="Boolean(galatValidasi) || undefined"
          class="border-input focus-visible:ring-ring h-9 w-full min-w-0 rounded-md border px-2 text-sm focus-visible:ring-2 focus-visible:outline-none file:mr-2 file:h-full file:border-0 file:bg-transparent file:font-medium disabled:opacity-50 sm:w-auto"
          required
          @change="pilihFile"
        />
        <Button
          type="submit"
          variant="secondary"
          size="sm"
          :disabled="!filePilihan || !!galatValidasi || mengunggah || menghapus"
        >
          {{ mengunggah ? 'Mengunggah…' : galatUnggah ? 'Ulangi unggah' : 'Unggah bukti' }}
        </Button>
      </div>
      <p
        v-if="galatValidasi"
        :id="`${idInput}-invalid`"
        role="alert"
        class="text-sm text-destructive"
      >
        {{ galatValidasi }}
      </p>
      <p v-if="galatUnggah" role="alert" class="text-sm text-destructive">{{ galatUnggah }}</p>
    </form>

    <ModalKonfirmasi
      v-if="bisaKelola"
      :tampil="Boolean(buktiHapus)"
      judul="Hapus bukti pengeluaran?"
      :pesan="`File ${buktiHapus?.namaFile ?? ''} akan dihapus dari item ${item.id}.`"
      label-ya="Hapus bukti"
      bahaya
      :memproses="menghapus"
      :fokus-cadangan="heading"
      @konfirmasi="hapus"
      @batal="buktiHapus = undefined"
    />

    <Dialog
      :open="Boolean(buktiLihat)"
      @update:open="
        (open) => {
          if (!open) tutupBukti()
        }
      "
    >
      <DialogContent @close-auto-focus="fokusSetelahLihat">
        <DialogHeader>
          <DialogTitle class="pr-5 break-all">{{ buktiLihat?.namaFile }}</DialogTitle>
          <DialogDescription>Bukti pengeluaran untuk item {{ item.id }}.</DialogDescription>
        </DialogHeader>
        <p v-if="memuatBukti" role="status" class="text-sm">Memuat bukti pengeluaran…</p>
        <div v-else-if="galatLihat" class="space-y-2">
          <p role="alert" class="text-sm text-destructive">{{ galatLihat }}</p>
          <Button type="button" variant="outline" size="sm" @click="muatBukti">Coba lagi</Button>
        </div>
        <template v-else-if="urlBukti">
          <Button v-if="buktiLihat?.tipeFile === 'application/pdf'" as-child variant="outline">
            <a :href="urlBukti" target="_blank" rel="noopener noreferrer">Buka PDF di tab baru</a>
          </Button>
          <img
            v-else
            :src="urlBukti"
            :alt="`Bukti pengeluaran ${buktiLihat?.namaFile}`"
            class="max-h-[65dvh] w-full object-contain"
          />
        </template>
      </DialogContent>
    </Dialog>
  </section>
</template>
