<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { ArrowLeft, Pencil, Power } from '@lucide/vue'
import { toast } from 'vue-sonner'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { getErrorMessage } from '@/lib/errorHandler'
import { formatDate } from '@/lib/format'
import { sessionUser } from '@/shared/auth/session'
import { fetchDetailPemasok, nonaktifkanPemasok } from '../api/api'
import { useMbg4Resource } from '../api/useMbg4Resource'
import { pemasokWriteRoles } from '../module'

const props = defineProps<{ id: string }>()
const { data, pending, error, retry } = useMbg4Resource((signal) =>
  fetchDetailPemasok(props.id, signal),
)
const detail = computed(() => (data.value?.pemasok.id === props.id ? data.value : undefined))
const canEdit = computed(
  () =>
    detail.value?.pemasok.status === 'AKTIF' &&
    pemasokWriteRoles.includes(sessionUser.value?.role ?? ''),
)
const dialogOpen = ref(false)
const deactivating = ref(false)
const deactivateError = ref('')
const backLink = ref<HTMLElement>()
const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})
const orderColumns = ['ID Pesanan', 'Nama Dapur', 'Tanggal Pesanan', 'Total Pesanan', 'Status']

function toggleDialog(open: boolean) {
  if (deactivating.value) return
  deactivateError.value = ''
  dialogOpen.value = open
}

watch(
  () => props.id,
  () => {
    dialogOpen.value = false
    deactivateError.value = ''
  },
)

async function deactivate() {
  if (!canEdit.value || deactivating.value) return

  const id = props.id
  deactivating.value = true
  deactivateError.value = ''
  try {
    await nonaktifkanPemasok(id)
    toast.success('Pemasok berhasil dinonaktifkan.')
    if (props.id === id && detail.value) {
      dialogOpen.value = false
      data.value = { ...detail.value, pemasok: { ...detail.value.pemasok, status: 'TIDAK_AKTIF' } }
      retry()
      void nextTick(() => backLink.value?.querySelector('a')?.focus())
    }
  } catch (cause) {
    if (props.id === id) deactivateError.value = getErrorMessage(cause)
  } finally {
    deactivating.value = false
  }
}
</script>

<template>
  <section class="space-y-5">
    <template v-if="detail">
      <KepalaHalaman :judul="detail.pemasok.nama" :sub="detail.pemasok.id">
        <template #tambahan>
          <Badge
            class="mt-2"
            :variant="detail.pemasok.status === 'AKTIF' ? 'secondary' : 'outline'"
          >
            {{ detail.pemasok.status === 'AKTIF' ? 'Aktif' : 'Tidak aktif' }}
          </Badge>
        </template>
        <template v-if="canEdit">
          <Button as-child variant="outline">
            <RouterLink :to="{ name: 'mbg4-pemasok-ubah', params: { id } }">
              <Pencil aria-hidden="true" /> Ubah Pemasok
            </RouterLink>
          </Button>
          <Dialog :open="dialogOpen" @update:open="toggleDialog">
            <DialogTrigger as-child>
              <Button type="button" variant="destructive">
                <Power aria-hidden="true" /> Nonaktifkan Pemasok
              </Button>
            </DialogTrigger>
            <DialogContent class="motion-reduce:animate-none" :show-close-button="!deactivating">
              <DialogHeader>
                <DialogTitle>Nonaktifkan pemasok?</DialogTitle>
                <DialogDescription>
                  {{ detail.pemasok.nama }} tidak akan dapat dipilih untuk pesanan baru. Histori
                  pesanan tetap tersimpan.
                </DialogDescription>
              </DialogHeader>
              <Alert v-if="deactivateError" variant="destructive" role="alert">
                <AlertTitle>Pemasok belum dapat dinonaktifkan</AlertTitle>
                <AlertDescription>{{ deactivateError }}</AlertDescription>
              </Alert>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  :disabled="deactivating"
                  @click="toggleDialog(false)"
                >
                  Batal
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  :disabled="deactivating"
                  @click="deactivate"
                >
                  {{ deactivating ? 'Memproses…' : 'Ya, Nonaktifkan' }}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </template>
      </KepalaHalaman>

      <Alert v-if="error" variant="destructive" role="alert">
        <AlertTitle>{{ error.title }}</AlertTitle>
        <AlertDescription>
          {{ error.message }}
          <Button variant="outline" size="sm" @click="retry">Coba lagi</Button>
        </AlertDescription>
      </Alert>
      <div class="grid min-w-0 gap-5 xl:grid-cols-[20rem_minmax(0,1fr)] xl:items-start">
        <Card>
          <CardHeader><CardTitle>Informasi Pemasok</CardTitle></CardHeader>
          <CardContent>
            <dl class="grid gap-4 break-words sm:grid-cols-2 xl:grid-cols-1">
              <div>
                <dt class="text-sm text-muted-foreground">Nama</dt>
                <dd class="font-medium">{{ detail.pemasok.nama }}</dd>
              </div>
              <div>
                <dt class="text-sm text-muted-foreground">Telepon</dt>
                <dd>{{ detail.pemasok.telepon }}</dd>
              </div>
              <div>
                <dt class="text-sm text-muted-foreground">Alamat</dt>
                <dd>{{ detail.pemasok.alamat }}</dd>
              </div>
              <div>
                <dt class="text-sm text-muted-foreground">Email</dt>
                <dd>{{ detail.pemasok.email || 'Tidak tersedia' }}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
        <Card class="min-w-0">
          <CardHeader><CardTitle>Histori Pesanan Pembelian</CardTitle></CardHeader>
          <CardContent class="px-0">
            <Table>
              <TableCaption class="sr-only">Histori pesanan pembelian</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead v-for="column in orderColumns" :key="column" scope="col">
                    {{ column }}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-if="detail.historiPesanan.length === 0">
                  <TableCell
                    :colspan="orderColumns.length"
                    class="py-8 text-center text-muted-foreground"
                  >
                    Belum ada histori pesanan.
                  </TableCell>
                </TableRow>
                <TableRow v-for="pesanan in detail.historiPesanan" :key="pesanan.id">
                  <TableCell class="font-mono">{{ pesanan.id }}</TableCell>
                  <TableCell>{{ pesanan.dapur.nama }}</TableCell>
                  <TableCell>{{ formatDate(pesanan.tanggalPesan) }}</TableCell>
                  <TableCell class="tabular-nums">{{
                    rupiah.format(pesanan.totalPesanan)
                  }}</TableCell>
                  <TableCell
                    ><Badge variant="outline">{{
                      pesanan.status.replaceAll('_', ' ')
                    }}</Badge></TableCell
                  >
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </template>
    <KeadaanLayar v-else-if="pending" jenis="memuat" />
    <KeadaanLayar v-else-if="error" jenis="galat" :judul="error.title" :pesan="error.message">
      <Button variant="outline" @click="retry">Coba lagi</Button>
    </KeadaanLayar>

    <div ref="backLink">
      <Button as-child variant="outline">
        <RouterLink :to="{ name: 'mbg4-pemasok' }">
          <ArrowLeft aria-hidden="true" /> Kembali ke Daftar
        </RouterLink>
      </Button>
    </div>
  </section>
</template>
