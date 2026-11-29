<script setup lang="ts">
import { computed, onScopeDispose, ref, useTemplateRef, watch } from 'vue'
import { useRoute } from 'vue-router'
import { toast } from 'vue-sonner'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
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
import { ubahKlaim, ubahStatusKlaim } from '../api/claimApi'
import type { Klaim, StatusKlaim } from '../api/claimSchema'
import { rupiah } from '../format'

const props = defineProps<{ klaim: Klaim; bisaKelola: boolean; bisaProses: boolean }>()
const emit = defineEmits<{ updated: [klaim: Klaim] }>()

type Aksi = StatusKlaim | 'UBAH'

const labelAksi: Record<Aksi, string> = {
  UBAH: 'Ubah Klaim',
  DIAJUKAN: 'Ajukan Ulang',
  DISETUJUI: 'Setujui Klaim',
  DITOLAK: 'Tolak Klaim',
  DIBATALKAN: 'Batalkan Klaim',
}

const aksiTersedia = computed(() => {
  const aksi: Aksi[] = []
  if (props.klaim.status === 'DIAJUKAN') {
    if (props.bisaKelola) aksi.push('UBAH')
    if (props.bisaProses) aksi.push('DISETUJUI', 'DITOLAK', 'DIBATALKAN')
  }
  if (
    props.bisaKelola &&
    props.klaim.status === 'DITOLAK' &&
    props.klaim.rejectionCount < 3 &&
    props.klaim.claimItems.length
  ) {
    aksi.push('DIAJUKAN')
  }
  return aksi
})

const route = useRoute()
const areaAksi = useTemplateRef<HTMLElement>('areaAksi')
watch(
  [areaAksi, () => route.hash],
  ([area, hash]) => {
    if (area && hash === '#aksi-klaim') area.focus()
  },
  { flush: 'post' },
)

const dialog = ref<Aksi>()
const tanggal = ref(props.klaim.claimDate)
const deskripsi = ref(props.klaim.description ?? '')
const alasan = ref('')
const galat = ref('')
const menyimpan = ref(false)
let pemicu: HTMLElement | undefined
let pengiriman: AbortController | undefined
onScopeDispose(() => pengiriman?.abort())

const bisaSimpan = computed(() => {
  const aksi = dialog.value
  if (!aksi || menyimpan.value || !aksiTersedia.value.includes(aksi)) return false
  if (aksi === 'DITOLAK') return alasan.value.trim().length > 0 && alasan.value.length <= 255
  if (aksi === 'UBAH') {
    return (
      z.iso.date().safeParse(tanggal.value).success &&
      deskripsi.value.length <= 255 &&
      (tanggal.value !== props.klaim.claimDate ||
        deskripsi.value !== (props.klaim.description ?? ''))
    )
  }
  return true
})

function buka(aksi: Aksi, event: MouseEvent) {
  pemicu = event.currentTarget instanceof HTMLElement ? event.currentTarget : undefined
  tanggal.value = props.klaim.claimDate
  deskripsi.value = props.klaim.description ?? ''
  alasan.value = ''
  galat.value = ''
  dialog.value = aksi
}

function tutup(terbuka = false) {
  if (!terbuka && !menyimpan.value) dialog.value = undefined
}

function pulihkanFokus(event: Event) {
  const tujuan = pemicu?.isConnected ? pemicu : document.getElementById('ringkasan-klaim')
  if (!tujuan) return
  event.preventDefault()
  tujuan.focus()
}

async function simpan() {
  const aksi = dialog.value
  if (!aksi || !bisaSimpan.value) return

  const controller = new AbortController()
  pengiriman = controller
  menyimpan.value = true
  galat.value = ''
  try {
    const klaim =
      aksi === 'UBAH'
        ? await ubahKlaim(
            props.klaim.id,
            { claimDate: tanggal.value, description: deskripsi.value.trim() },
            controller.signal,
          )
        : await ubahStatusKlaim(
            props.klaim.id,
            {
              status: aksi,
              ...(aksi === 'DITOLAK' ? { rejectedReason: alasan.value.trim() } : {}),
            },
            controller.signal,
          )
    if (controller.signal.aborted) return

    dialog.value = undefined
    emit('updated', klaim)
    toast.success(
      aksi === 'UBAH' ? 'Klaim berhasil diperbarui.' : 'Status klaim berhasil diperbarui.',
    )
  } catch (cause) {
    if (!controller.signal.aborted) galat.value = getErrorMessage(cause)
  } finally {
    menyimpan.value = false
  }
}
</script>

<template>
  <div
    v-if="aksiTersedia.length"
    id="aksi-klaim"
    ref="areaAksi"
    role="group"
    aria-label="Aksi klaim"
    tabindex="-1"
    class="flex scroll-mt-24 flex-wrap gap-2"
  >
    <Button
      v-for="aksi in aksiTersedia"
      :key="aksi"
      type="button"
      :variant="aksi === 'DISETUJUI' || aksi === 'DIAJUKAN' ? 'default' : 'outline'"
      @click="buka(aksi, $event)"
      >{{ labelAksi[aksi] }}</Button
    >
  </div>

  <Dialog :open="Boolean(dialog)" @update:open="tutup">
    <DialogContent
      class="max-h-[90svh] overflow-y-auto"
      :show-close-button="false"
      @close-auto-focus="pulihkanFokus"
      @escape-key-down="
        (event) => {
          if (menyimpan) event.preventDefault()
        }
      "
      @interact-outside="
        (event) => {
          if (menyimpan) event.preventDefault()
        }
      "
    >
      <form v-if="dialog" class="space-y-5" @submit.prevent="simpan">
        <DialogHeader>
          <DialogTitle>{{ labelAksi[dialog] }}</DialogTitle>
          <DialogDescription v-if="dialog === 'DITOLAK' && klaim.rejectionCount === 2">
            Penolakan ketiga untuk klaim {{ klaim.id }} bersifat final. Pengaju perlu membuat klaim
            baru.
          </DialogDescription>
          <DialogDescription v-else-if="dialog === 'DIBATALKAN'">
            Setelah dibatalkan, klaim {{ klaim.id }} tidak dapat diajukan ulang.
          </DialogDescription>
          <DialogDescription v-else-if="dialog === 'UBAH'">
            Perbarui tanggal atau deskripsi klaim {{ klaim.id }}.
          </DialogDescription>
          <DialogDescription v-else>
            {{ labelAksi[dialog] }} {{ klaim.id }} dengan total
            {{ rupiah.format(klaim.totalClaim) }}?
          </DialogDescription>
        </DialogHeader>

        <fieldset v-if="dialog === 'UBAH'" :disabled="menyimpan" class="grid min-w-0 gap-4">
          <div class="grid gap-2">
            <Label for="edit-tanggal-klaim">Tanggal klaim</Label>
            <Input id="edit-tanggal-klaim" v-model="tanggal" type="date" required />
          </div>
          <div class="grid gap-2">
            <Label for="edit-deskripsi-klaim">Deskripsi (opsional)</Label>
            <Textarea id="edit-deskripsi-klaim" v-model="deskripsi" maxlength="255" />
          </div>
        </fieldset>
        <div v-else-if="dialog === 'DITOLAK'" class="grid gap-2">
          <Label for="alasan-tolak-klaim">Alasan penolakan</Label>
          <Textarea
            id="alasan-tolak-klaim"
            v-model="alasan"
            maxlength="255"
            :disabled="menyimpan"
            required
          />
        </div>

        <p v-if="galat" class="pesan-galat wrap-anywhere" role="alert">{{ galat }}</p>

        <DialogFooter class="flex-col">
          <Button type="button" variant="outline" :disabled="menyimpan" @click="tutup()"
            >Kembali</Button
          >
          <Button
            type="submit"
            :variant="dialog === 'DITOLAK' || dialog === 'DIBATALKAN' ? 'destructive' : 'default'"
            :disabled="!bisaSimpan"
            :aria-busy="menyimpan"
            >{{
              menyimpan ? 'Memproses…' : dialog === 'UBAH' ? 'Simpan Perubahan' : labelAksi[dialog]
            }}</Button
          >
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
