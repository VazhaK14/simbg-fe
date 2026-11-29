<script setup lang="ts">
import { computed, onScopeDispose, ref, useTemplateRef } from 'vue'
import { RouterLink } from 'vue-router'
import { toast } from 'vue-sonner'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { getErrorMessage } from '@/lib/errorHandler'
import { formatDateTime } from '@/lib/format'
import { sessionUser } from '@/shared/auth/session'
import { ambilDenda, ubahStatusDenda } from '../api/fineApi'
import type { PerubahanStatusDenda } from '../api/fineSchema'
import { useData } from '../api/useData'
import KeadaanData from '../components/KeadaanData.vue'
import LaporanInsidenDetail from '../components/LaporanInsidenDetail.vue'
import StatusDenda from '../components/StatusDenda.vue'
import { rupiah } from '../format'
import { roleKelolaDenda } from '../module'

const props = defineProps<{ dendaId: string }>()
const {
  data: denda,
  pending,
  error,
  retry,
} = useData((signal) => ambilDenda(props.dendaId, signal))
const ringkasan = useTemplateRef('ringkasan')
const tujuan = ref<PerubahanStatusDenda['status']>()
const alasan = ref('')
const menyimpan = ref(false)
const galat = ref('')
let pemicu: HTMLElement | undefined
let pengiriman: AbortController | undefined
onScopeDispose(() => pengiriman?.abort())

const bisaUbah = computed(
  () =>
    denda.value?.status === 'DITETAPKAN' &&
    roleKelolaDenda.some((role) => role === sessionUser.value?.role),
)
const bisaSimpan = computed(
  () =>
    bisaUbah.value &&
    !menyimpan.value &&
    Boolean(tujuan.value) &&
    (tujuan.value !== 'DIBATALKAN' ||
      (alasan.value.trim().length > 0 && alasan.value.length <= 255)),
)

function bukaKonfirmasi(status: PerubahanStatusDenda['status'], event: MouseEvent) {
  pemicu = event.currentTarget instanceof HTMLElement ? event.currentTarget : undefined
  alasan.value = ''
  galat.value = ''
  tujuan.value = status
}

function tutupKonfirmasi(terbuka = false) {
  if (!terbuka && !menyimpan.value) tujuan.value = undefined
}

function fokusAwal(event: Event) {
  const kembali = document.getElementById('kembali-status-denda')
  if (!kembali) return
  event.preventDefault()
  kembali.focus()
}

function pulihkanFokus(event: Event) {
  const target = pemicu?.isConnected ? pemicu : ringkasan.value
  if (!target) return
  event.preventDefault()
  target.focus()
}

async function simpan() {
  const status = tujuan.value
  if (!status || !bisaSimpan.value) return

  const controller = new AbortController()
  pengiriman = controller
  menyimpan.value = true
  galat.value = ''
  try {
    const perubahan: PerubahanStatusDenda =
      status === 'DIBATALKAN' ? { status, alasanPembatalan: alasan.value.trim() } : { status }
    const hasil = await ubahStatusDenda(props.dendaId, perubahan, controller.signal)
    if (controller.signal.aborted) return

    denda.value = hasil
    tujuan.value = undefined
    toast.success(status === 'LUNAS' ? 'Denda ditandai lunas.' : 'Denda berhasil dibatalkan.')
  } catch (cause) {
    if (!controller.signal.aborted) galat.value = getErrorMessage(cause)
  } finally {
    menyimpan.value = false
  }
}
</script>

<template>
  <section>
    <KepalaHalaman judul="Detail Denda Insiden">
      <Button as-child variant="outline">
        <RouterLink :to="{ name: 'mbg5-denda' }">Kembali ke Daftar Denda</RouterLink>
      </Button>
    </KepalaHalaman>
    <KeadaanData
      :pending="pending"
      :error="error"
      judul-galat="Detail denda gagal dimuat"
      judul-tidak-ditemukan="Denda insiden tidak ditemukan"
      @retry="retry"
    >
      <div v-if="denda" class="max-w-3xl space-y-5">
        <Card class="gap-4 p-5 sm:p-6">
          <h2 ref="ringkasan" tabindex="-1" class="text-lg font-semibold">Penetapan denda</h2>
          <dl class="grid gap-4 sm:grid-cols-2">
            <div>
              <dt class="text-sm text-muted-foreground">ID denda</dt>
              <dd class="font-mono">{{ denda.id }}</dd>
            </div>
            <div>
              <dt class="text-sm text-muted-foreground">ID laporan</dt>
              <dd class="font-mono">{{ denda.laporanInsidenId }}</dd>
            </div>
            <div>
              <dt class="text-sm text-muted-foreground">Sekolah</dt>
              <dd>{{ denda.laporanInsiden?.namaSekolah || denda.sekolahId }}</dd>
            </div>
            <div>
              <dt class="text-sm text-muted-foreground">Jenis denda</dt>
              <dd class="wrap-anywhere">{{ denda.jenisDenda }}</dd>
            </div>
            <div>
              <dt class="text-sm text-muted-foreground">Nominal</dt>
              <dd class="tabular-nums">{{ rupiah.format(denda.nominal) }}</dd>
            </div>
            <div>
              <dt class="text-sm text-muted-foreground">Status</dt>
              <dd><StatusDenda :status="denda.status" /></dd>
            </div>
            <div>
              <dt class="text-sm text-muted-foreground">Tanggal penetapan</dt>
              <dd>{{ formatDateTime(denda.ditetapkanAt) }}</dd>
            </div>
            <div>
              <dt class="text-sm text-muted-foreground">Ditetapkan oleh</dt>
              <dd class="font-mono">{{ denda.ditetapkanOleh }}</dd>
            </div>
            <div class="sm:col-span-2">
              <dt class="text-sm text-muted-foreground">Alasan penetapan</dt>
              <dd class="wrap-anywhere whitespace-pre-wrap">{{ denda.alasanPenetapan }}</dd>
            </div>
            <div v-if="denda.statusDiubahAt">
              <dt class="text-sm text-muted-foreground">Tanggal ubah status</dt>
              <dd>{{ formatDateTime(denda.statusDiubahAt) }}</dd>
            </div>
            <div v-if="denda.statusDiubahOleh">
              <dt class="text-sm text-muted-foreground">Status diubah oleh</dt>
              <dd class="font-mono">{{ denda.statusDiubahOleh }}</dd>
            </div>
            <div v-if="denda.alasanPembatalan" class="sm:col-span-2">
              <dt class="text-sm text-muted-foreground">Alasan pembatalan</dt>
              <dd class="wrap-anywhere whitespace-pre-wrap">{{ denda.alasanPembatalan }}</dd>
            </div>
          </dl>
          <div v-if="bisaUbah" role="group" aria-label="Aksi denda" class="flex flex-wrap gap-2">
            <Button type="button" @click="bukaKonfirmasi('LUNAS', $event)">Tandai Lunas</Button>
            <Button type="button" variant="outline" @click="bukaKonfirmasi('DIBATALKAN', $event)">
              Batalkan Denda
            </Button>
          </div>
        </Card>
        <LaporanInsidenDetail v-if="denda.laporanInsiden" :laporan="denda.laporanInsiden" />
        <KeadaanLayar
          v-else
          jenis="galat"
          judul="Laporan sumber tidak tersedia"
          :pesan="`Detail laporan ${denda.laporanInsidenId} belum dapat dimuat dari SIMBG2.`"
        />

        <Dialog :open="Boolean(tujuan)" @update:open="tutupKonfirmasi">
          <DialogContent
            :show-close-button="false"
            @open-auto-focus="fokusAwal"
            @close-auto-focus="pulihkanFokus"
          >
            <form class="space-y-5" @submit.prevent="simpan">
              <DialogHeader>
                <DialogTitle>{{
                  tujuan === 'DIBATALKAN' ? 'Batalkan denda' : 'Tandai denda lunas'
                }}</DialogTitle>
                <DialogDescription>
                  {{ tujuan === 'DIBATALKAN' ? 'Batalkan' : 'Tandai lunas' }} denda
                  <strong>{{ denda.id }}</strong> sebesar
                  <strong>{{ rupiah.format(denda.nominal) }}</strong
                  >?
                </DialogDescription>
              </DialogHeader>
              <div v-if="tujuan === 'DIBATALKAN'" class="grid gap-2">
                <Label for="alasan-pembatalan">Alasan pembatalan</Label>
                <Textarea
                  id="alasan-pembatalan"
                  v-model="alasan"
                  maxlength="255"
                  :disabled="menyimpan"
                  required
                />
              </div>
              <p v-if="galat" class="pesan-galat wrap-anywhere" role="alert">{{ galat }}</p>
              <DialogFooter class="flex-col">
                <Button
                  id="kembali-status-denda"
                  type="button"
                  variant="outline"
                  :disabled="menyimpan"
                  @click="tutupKonfirmasi()"
                >
                  Kembali
                </Button>
                <Button
                  type="submit"
                  :variant="tujuan === 'DIBATALKAN' ? 'destructive' : 'default'"
                  :disabled="!bisaSimpan"
                  :aria-busy="menyimpan"
                  >{{
                    menyimpan
                      ? 'Menyimpan…'
                      : tujuan === 'DIBATALKAN'
                        ? 'Batalkan Denda'
                        : 'Tandai Lunas'
                  }}</Button
                >
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </KeadaanData>
  </section>
</template>
