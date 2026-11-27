<script setup lang="ts">
import { computed, nextTick, onScopeDispose, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, PackageCheck, Pencil } from '@lucide/vue'
import { toast } from 'vue-sonner'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ApiError, getErrorMessage } from '@/lib/errorHandler'
import { formatDate, formatDateTime } from '@/lib/format'
import { sessionUser } from '@/shared/auth/session'
import { batalkanPesanan, tutupPesanan } from '../api/api'
import { usePesananDetail } from '../api/usePesananDetail'
import StatusPesananBadge from '../components/StatusPesananBadge.vue'
import { penerimaanWriteRoles, pesananFinalizeRoles, pesananWriteRoles } from '../module'
import { dapatDiubah, dapatDiterima, jumlahPesanan, rupiahPesanan } from '../pesanan'

const props = defineProps<{ id: string }>()
const router = useRouter()
const { data, pending, error, retry } = usePesananDetail(() => props.id)
const detail = computed(() => (data.value?.pesanan.id === props.id ? data.value : undefined))
const role = computed(() => sessionUser.value?.role ?? '')
const editable = computed(() => detail.value !== undefined && dapatDiubah(detail.value))
const canEdit = computed(() => editable.value && pesananWriteRoles.includes(role.value))
const canReceive = computed(
  () =>
    detail.value !== undefined &&
    dapatDiterima(detail.value.pesanan.status) &&
    penerimaanWriteRoles.includes(role.value),
)
const canCancel = computed(() => editable.value && pesananFinalizeRoles.includes(role.value))
const canClose = computed(
  () =>
    detail.value?.pesanan.status === 'SEBAGIAN_DITERIMA' &&
    pesananFinalizeRoles.includes(role.value),
)
const remaining = computed(
  () => detail.value?.detailPesanan.filter(({ sisaJumlah }) => sisaJumlah > 0) ?? [],
)
const lineColumns = [
  'Bahan',
  'Jumlah Dipesan',
  'Harga Satuan',
  'Subtotal',
  'Jumlah Diterima',
  'Sisa',
]
const receiptColumns = [
  'ID Penerimaan',
  'Tanggal Terima',
  'Nomor Dokumen',
  'Jenis Bahan Diterima',
  'Aksi',
]

type Action = 'cancel' | 'close'
const action = ref<Action>()
const saving = ref(false)
const actionError = ref('')
const dialogError = ref('')
const back = ref<{ $el: HTMLElement }>()
let trigger: HTMLElement | undefined
let active = true
onScopeDispose(() => {
  active = false
})

function openDialog(selected: Action, event: MouseEvent) {
  if (saving.value || pending.value || !(selected === 'cancel' ? canCancel.value : canClose.value))
    return
  trigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : undefined
  actionError.value = ''
  dialogError.value = ''
  action.value = selected
}

function closeDialog() {
  if (!saving.value) action.value = undefined
}

function restoreFocus(event: Event) {
  event.preventDefault()
  if (trigger?.isConnected) trigger.focus()
  else back.value?.$el.focus()
}

async function finalize() {
  const selected = action.value
  const actor = sessionUser.value
  const id = props.id
  if (
    saving.value ||
    pending.value ||
    !selected ||
    !detail.value ||
    !(selected === 'cancel' ? canCancel.value : canClose.value)
  )
    return

  const isCurrent = () => active && actor === sessionUser.value && id === props.id
  saving.value = true
  dialogError.value = ''
  try {
    if (selected === 'cancel') await batalkanPesanan(id)
    else await tutupPesanan(id)
    if (!isCurrent() || !detail.value) return
    action.value = undefined
    data.value = {
      ...detail.value,
      pesanan: {
        ...detail.value.pesanan,
        status: selected === 'cancel' ? 'DIBATALKAN' : 'DITUTUP',
      },
    }
    toast.success(
      selected === 'cancel' ? 'Pesanan berhasil dibatalkan.' : 'Pesanan berhasil ditutup.',
    )
    retry()
    void nextTick(() => back.value?.$el.focus())
  } catch (cause) {
    if (!isCurrent()) return
    if (cause instanceof ApiError && cause.status === 403) {
      await router.replace({ name: 'forbidden' })
    } else if (cause instanceof ApiError && cause.status === 409) {
      action.value = undefined
      actionError.value = cause.message
      retry()
    } else {
      dialogError.value = getErrorMessage(cause)
    }
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="space-y-5">
    <KepalaHalaman judul="Detail Pesanan Pembelian" :sub="id">
      <template #tambahan>
        <StatusPesananBadge v-if="detail" class="mt-2" :status="detail.pesanan.status" />
      </template>
      <Button v-if="canEdit" as-child variant="outline">
        <RouterLink :to="{ name: 'mbg4-pesanan-ubah', params: { id } }">
          <Pencil aria-hidden="true" /> Ubah
        </RouterLink>
      </Button>
      <Button v-if="canReceive" as-child>
        <RouterLink :to="{ name: 'mbg4-penerimaan-catat', query: { pesananId: id } }">
          <PackageCheck aria-hidden="true" /> Terima Barang
        </RouterLink>
      </Button>
      <Button
        v-if="canCancel"
        type="button"
        variant="destructive"
        :disabled="saving || pending"
        @click="openDialog('cancel', $event)"
        >Batalkan</Button
      >
      <Button
        v-if="canClose"
        type="button"
        variant="outline"
        :disabled="saving || pending"
        @click="openDialog('close', $event)"
        >Tutup Pesanan</Button
      >
    </KepalaHalaman>

    <KeadaanLayar v-if="pending && !detail" jenis="memuat" />
    <KeadaanLayar v-if="error" jenis="galat" :judul="error.title" :pesan="error.message">
      <Button variant="outline" @click="retry">Coba lagi</Button>
    </KeadaanLayar>
    <Alert v-if="actionError" variant="destructive">
      <AlertTitle>Pesanan belum dapat diproses</AlertTitle>
      <AlertDescription>{{ actionError }}</AlertDescription>
    </Alert>

    <template v-if="detail">
      <Card>
        <CardHeader><CardTitle>Informasi Pesanan</CardTitle></CardHeader>
        <CardContent>
          <dl class="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt class="text-muted-foreground">Dapur</dt>
              <dd class="font-medium">{{ detail.pesanan.dapur.nama }}</dd>
            </div>
            <div>
              <dt class="text-muted-foreground">Pemasok</dt>
              <dd class="font-medium">{{ detail.pesanan.pemasok.nama }}</dd>
            </div>
            <div>
              <dt class="text-muted-foreground">Tanggal pesanan</dt>
              <dd>{{ formatDate(detail.pesanan.tanggalPesan) }}</dd>
            </div>
            <div>
              <dt class="text-muted-foreground">Estimasi tiba</dt>
              <dd>{{ formatDate(detail.pesanan.estimasiTiba) }}</dd>
            </div>
            <div>
              <dt class="text-muted-foreground">Total pesanan</dt>
              <dd class="font-semibold tabular-nums">
                {{ rupiahPesanan.format(detail.pesanan.totalPesanan) }}
              </dd>
            </div>
            <div>
              <dt class="text-muted-foreground">Catatan</dt>
              <dd class="whitespace-pre-wrap wrap-anywhere">{{ detail.pesanan.catatan || '—' }}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Detail Bahan</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableCaption class="sr-only">Detail bahan pesanan</TableCaption>
            <TableHeader>
              <TableRow
                ><TableHead v-for="col in lineColumns" :key="col" scope="col">{{
                  col
                }}</TableHead></TableRow
              >
            </TableHeader>
            <TableBody>
              <TableRow v-for="line in detail.detailPesanan" :key="line.id">
                <TableCell>{{ line.bahanBaku.nama }}</TableCell>
                <TableCell
                  >{{ jumlahPesanan.format(line.jumlahDipesan) }}
                  {{ line.bahanBaku.satuan.toLowerCase() }}</TableCell
                >
                <TableCell>{{ rupiahPesanan.format(line.hargaSatuan) }}</TableCell>
                <TableCell>{{ rupiahPesanan.format(line.subtotal) }}</TableCell>
                <TableCell
                  >{{ jumlahPesanan.format(line.jumlahDiterima) }}
                  {{ line.bahanBaku.satuan.toLowerCase() }}</TableCell
                >
                <TableCell
                  >{{ jumlahPesanan.format(line.sisaJumlah) }}
                  {{ line.bahanBaku.satuan.toLowerCase() }}</TableCell
                >
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Penerimaan Barang</CardTitle></CardHeader>
        <CardContent>
          <p v-if="!detail.penerimaan.length" class="text-sm text-muted-foreground">
            Belum ada penerimaan barang.
          </p>
          <Table v-else>
            <TableCaption class="sr-only">Penerimaan barang pesanan</TableCaption>
            <TableHeader>
              <TableRow
                ><TableHead v-for="col in receiptColumns" :key="col" scope="col">{{
                  col
                }}</TableHead></TableRow
              >
            </TableHeader>
            <TableBody>
              <TableRow v-for="item in detail.penerimaan" :key="item.id">
                <TableCell class="font-mono">{{ item.id }}</TableCell>
                <TableCell>{{ formatDateTime(item.tanggalTerima) }}</TableCell>
                <TableCell>{{ item.nomorDokumen || '—' }}</TableCell>
                <TableCell>{{ item.jumlahJenisDiterima }}</TableCell>
                <TableCell>
                  <Button as-child size="sm" variant="outline">
                    <RouterLink
                      :to="{ name: 'mbg4-penerimaan-detail', params: { id: item.id } }"
                      :aria-label="`Detail penerimaan ${item.id}`"
                      >Detail</RouterLink
                    >
                  </Button>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </template>

    <Dialog
      :open="Boolean(action)"
      @update:open="
        (open) => {
          if (!open) closeDialog()
        }
      "
    >
      <DialogContent
        class="max-h-[90svh] overflow-y-auto motion-reduce:animate-none"
        :show-close-button="false"
        @close-auto-focus="restoreFocus"
      >
        <DialogHeader>
          <DialogTitle>{{
            action === 'close' ? 'Tutup pesanan?' : 'Batalkan pesanan?'
          }}</DialogTitle>
          <DialogDescription>
            {{
              action === 'close'
                ? `Sisa bahan pada pesanan ${id} tidak akan diterima.`
                : `Pesanan ${id} akan berstatus Dibatalkan.`
            }}
          </DialogDescription>
        </DialogHeader>
        <ul
          v-if="action === 'close'"
          class="divide-y divide-border rounded-lg border border-border px-3 text-sm"
          aria-label="Sisa bahan yang tidak akan diterima"
        >
          <li
            v-for="item in remaining"
            :key="item.id"
            class="flex flex-wrap justify-between gap-2 py-2"
          >
            <span>{{ item.bahanBaku.nama }}</span>
            <span class="font-medium"
              >{{ jumlahPesanan.format(item.sisaJumlah) }}
              {{ item.bahanBaku.satuan.toLowerCase() }}</span
            >
          </li>
        </ul>
        <Alert v-if="dialogError" variant="destructive"
          ><AlertDescription>{{ dialogError }}</AlertDescription></Alert
        >
        <DialogFooter>
          <Button type="button" variant="outline" :disabled="saving" @click="closeDialog"
            >Kembali</Button
          >
          <Button
            type="button"
            variant="destructive"
            :disabled="saving"
            :aria-busy="saving"
            @click="finalize"
          >
            {{
              saving
                ? 'Memproses…'
                : action === 'close'
                  ? 'Ya, Tutup Pesanan'
                  : 'Ya, Batalkan Pesanan'
            }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Button as-child variant="outline">
      <RouterLink ref="back" :to="{ name: 'mbg4-pesanan' }"
        ><ArrowLeft aria-hidden="true" /> Kembali ke Daftar</RouterLink
      >
    </Button>
  </section>
</template>
