<script setup lang="ts">
import { Ban, CircleCheck } from '@lucide/vue'
import { onScopeDispose, ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogIcon,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { ApiError, getErrorMessage } from '@/lib/errorHandler'
import { sessionUser } from '@/shared/auth/session'
import { batalkanPemakaian, konfirmasiPemakaian } from '../api/api'
import { kekuranganPemakaianSchema, type DetailPemakaian } from '../api/schema'
import { pemakaianWriteRoles } from '../module'
import { formatJumlahStok } from '../stok'

const props = defineProps<{ pemakaian: DetailPemakaian }>()
const emit = defineEmits<{ saved: [] }>()
const router = useRouter()
const action = ref<'konfirmasi' | 'batalkan'>()
const jumlah = ref<Record<string, number | string | null>>({})
const alasan = ref('')
const errorMessage = ref('')
const kekurangan = ref<ReturnType<typeof kekuranganPemakaianSchema.parse>['data']>([])
const saving = ref(false)
let trigger: HTMLElement | undefined
let active = true
onScopeDispose(() => {
  active = false
})

function openDialog(next: NonNullable<typeof action.value>, event: MouseEvent) {
  trigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : undefined
  jumlah.value = Object.fromEntries(
    props.pemakaian.detail.map((line) => [line.id, line.jumlahKebutuhan]),
  )
  alasan.value = ''
  errorMessage.value = ''
  kekurangan.value = []
  action.value = next
}

function closeDialog(open = false) {
  if (!open && !saving.value) action.value = undefined
}

function restoreFocus(event: Event) {
  if (!trigger?.isConnected) return
  event.preventDefault()
  trigger.focus()
}

async function submit() {
  const actor = sessionUser.value
  const currentAction = action.value
  if (
    saving.value ||
    !currentAction ||
    props.pemakaian.status !== 'DRAFT' ||
    !pemakaianWriteRoles.includes(actor?.role ?? '')
  )
    return

  errorMessage.value = ''
  kekurangan.value = []
  const detail = props.pemakaian.detail.map(({ id }) => ({
    id,
    jumlahDipakai: Number(jumlah.value[id]),
  }))
  const reason = alasan.value.trim()
  if (
    currentAction === 'konfirmasi' &&
    (!detail.length ||
      detail.some(({ jumlahDipakai }) => !Number.isFinite(jumlahDipakai) || jumlahDipakai <= 0))
  ) {
    errorMessage.value = 'Jumlah dipakai untuk setiap bahan harus lebih dari 0.'
    return
  }
  if (currentAction === 'batalkan' && !reason) return

  saving.value = true
  try {
    if (currentAction === 'konfirmasi') await konfirmasiPemakaian(props.pemakaian.id, detail)
    else await batalkanPemakaian(props.pemakaian.id, reason)

    if (active && sessionUser.value === actor) {
      action.value = undefined
      toast.success(
        currentAction === 'konfirmasi'
          ? 'Pemakaian berhasil dikonfirmasi.'
          : 'Pemakaian berhasil dibatalkan.',
      )
      emit('saved')
    }
  } catch (error) {
    if (!active || sessionUser.value !== actor) return
    if (error instanceof ApiError && error.status === 403) {
      await router.replace({ name: 'forbidden' })
      return
    }
    if (currentAction === 'konfirmasi' && error instanceof ApiError && error.status === 409) {
      const result = kekuranganPemakaianSchema.safeParse(error.payload)
      if (result.success) kekurangan.value = result.data.data
    }
    errorMessage.value = getErrorMessage(error)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <Button type="button" @click="openDialog('konfirmasi', $event)">Konfirmasi</Button>
    <Button type="button" variant="outline" @click="openDialog('batalkan', $event)"
      >Batalkan</Button
    >
  </div>
  <Dialog :open="!!action" @update:open="closeDialog">
    <DialogContent
      class="max-h-[90svh] overflow-y-auto sm:max-w-2xl"
      :show-close-button="false"
      @close-auto-focus="restoreFocus"
    >
      <DialogHeader>
        <DialogIcon :tone="action === 'batalkan' ? 'danger' : 'success'">
          <Ban v-if="action === 'batalkan'" />
          <CircleCheck v-else />
        </DialogIcon>
        <DialogTitle>{{
          action === 'konfirmasi' ? 'Konfirmasi Pemakaian Bahan' : 'Batalkan Pemakaian Bahan'
        }}</DialogTitle>
        <DialogDescription v-if="action === 'konfirmasi'">
          Stok akan dikurangi dari batch dengan tanggal kedaluwarsa terdekat (FEFO). Konfirmasi ini
          tidak dapat dibatalkan.
        </DialogDescription>
        <DialogDescription v-else>Catat alasan pembatalan pemakaian bahan ini.</DialogDescription>
      </DialogHeader>
      <form class="space-y-4" novalidate @submit.prevent="submit">
        <fieldset :disabled="saving" class="min-w-0">
          <Table v-if="action === 'konfirmasi'">
            <TableCaption class="sr-only">Jumlah bahan yang dipakai</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Bahan</TableHead>
                <TableHead scope="col">Kebutuhan</TableHead>
                <TableHead scope="col">Jumlah dipakai</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="line in pemakaian.detail" :key="line.id">
                <TableCell>{{ line.namaBahan }}</TableCell>
                <TableCell class="tabular-nums"
                  >{{ formatJumlahStok.format(line.jumlahKebutuhan) }}
                  {{ line.satuan.toLowerCase() }}</TableCell
                >
                <TableCell>
                  <Label :for="`jumlah-${line.id}`" class="sr-only"
                    >Jumlah dipakai {{ line.namaBahan }}</Label
                  >
                  <Input
                    :id="`jumlah-${line.id}`"
                    v-model="jumlah[line.id]"
                    class="min-w-24"
                    type="number"
                    step="any"
                    required
                  />
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
          <div v-else class="grid gap-2">
            <Label for="alasan-pembatalan-pemakaian">Alasan pembatalan</Label>
            <Textarea id="alasan-pembatalan-pemakaian" v-model="alasan" required />
          </div>
        </fieldset>
        <Alert v-if="errorMessage" variant="destructive">
          <AlertDescription>{{ errorMessage }}</AlertDescription>
        </Alert>
        <Table v-if="kekurangan.length">
          <TableCaption class="caption-top mb-2 text-left font-medium"
            >Kekurangan stok per bahan</TableCaption
          >
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Bahan</TableHead>
              <TableHead scope="col">Dibutuhkan</TableHead>
              <TableHead scope="col">Stok layak</TableHead>
              <TableHead scope="col">Kurang</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="line in kekurangan" :key="line.id">
              <TableCell>{{ line.namaBahan }} ({{ line.satuan.toLowerCase() }})</TableCell>
              <TableCell class="tabular-nums">{{
                formatJumlahStok.format(line.dibutuhkan)
              }}</TableCell>
              <TableCell class="tabular-nums">{{
                formatJumlahStok.format(line.stokLayak)
              }}</TableCell>
              <TableCell class="tabular-nums">{{ formatJumlahStok.format(line.kurang) }}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <DialogFooter>
          <Button type="button" variant="outline" :disabled="saving" @click="closeDialog()"
            >Kembali</Button
          >
          <Button
            type="submit"
            :variant="action === 'batalkan' ? 'destructive' : 'default'"
            :disabled="saving || (action === 'batalkan' && !alasan.trim())"
            :aria-busy="saving"
          >
            {{ saving ? 'Menyimpan…' : action === 'konfirmasi' ? 'Konfirmasi' : 'Simpan' }}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
