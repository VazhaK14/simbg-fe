<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatDate, formatDateTime } from '@/lib/format'
import { sessionDapurId, sessionUser } from '@/shared/auth/session'
import { ambilDaftarKomponen } from '../api/api'
import { ambilKlaim } from '../api/claimApi'
import type { Klaim } from '../api/claimSchema'
import { useData } from '../api/useData'
import AksiKlaim from '../components/AksiKlaim.vue'
import BuktiKlaim from '../components/BuktiKlaim.vue'
import KeadaanData from '../components/KeadaanData.vue'
import PesananKlaim from '../components/PesananKlaim.vue'
import StatusKlaim from '../components/StatusKlaim.vue'
import { labelBasisTarif, rupiah } from '../format'
import { roleKelolaAnggaran, roleKelolaKlaim } from '../module'

const props = defineProps<{ claimId: string }>()
const { data, pending, error, retry } = useData((signal) => ambilKlaim(props.claimId, signal))
const anggaranId = computed(() => data.value?.anggaranId)
const {
  data: komponen,
  pending: memuatKomponen,
  error: galatKomponen,
  retry: muatUlangKomponen,
} = useData((signal) => {
  if (!anggaranId.value) return Promise.resolve([])
  return ambilDaftarKomponen(anggaranId.value, signal)
})

const bisaKelola = computed(() => {
  const role = sessionUser.value?.role
  if (!roleKelolaKlaim.some((pilihan) => pilihan === role)) return false
  const dapurId = sessionDapurId.value
  return role !== 'KEPALA_SPPG' || Boolean(dapurId && data.value?.dapurId === dapurId)
})
const bisaUbahItem = computed(() => bisaKelola.value && data.value?.status === 'DIAJUKAN')
const bisaProses = computed(() =>
  roleKelolaAnggaran.some((role) => role === sessionUser.value?.role),
)
const rincianItem = computed(() => {
  const alokasi = new Map(komponen.value?.map((baris) => [baris.id, baris]))
  return (data.value?.claimItems ?? []).map((item) => ({
    item,
    komponen: alokasi.get(item.budgetComponentId),
  }))
})

function perbarui(klaim: Klaim) {
  if (klaim.id !== props.claimId) return
  const statusBerubah = klaim.status !== data.value?.status
  data.value = klaim
  if (statusBerubah) muatUlangKomponen()
}
</script>

<template>
  <section>
    <KepalaHalaman judul="Detail Klaim">
      <Button as-child variant="outline">
        <RouterLink :to="{ name: 'mbg5-klaim' }">Kembali ke Daftar Klaim</RouterLink>
      </Button>
    </KepalaHalaman>

    <KeadaanData
      :pending="pending"
      :error="error"
      judul-galat="Klaim gagal dimuat"
      judul-tidak-ditemukan="Klaim tidak ditemukan"
      @retry="retry"
    >
      <template v-if="data">
        <Card class="gap-5 p-5 sm:p-6">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div class="space-y-1">
              <h2 id="ringkasan-klaim" tabindex="-1" class="text-lg font-semibold">
                Klaim {{ data.id }}
              </h2>
              <StatusKlaim :status="data.status" />
            </div>
            <div>
              <p class="text-sm text-muted-foreground">Total klaim</p>
              <p class="text-xl font-semibold tabular-nums">{{ rupiah.format(data.totalClaim) }}</p>
            </div>
          </div>

          <AksiKlaim
            :klaim="data"
            :bisa-kelola="bisaKelola"
            :bisa-proses="bisaProses"
            @updated="perbarui"
          />

          <dl
            class="grid gap-4 border-t pt-4 sm:grid-cols-2 lg:grid-cols-3 [&_dt]:text-sm [&_dt]:text-muted-foreground [&_dd]:mt-1"
          >
            <div>
              <dt>Tanggal klaim</dt>
              <dd>{{ formatDate(data.claimDate) }}</dd>
            </div>
            <div>
              <dt>ID anggaran</dt>
              <dd class="font-mono text-sm wrap-anywhere">{{ data.anggaranId }}</dd>
            </div>
            <div v-if="data.dapurId">
              <dt>ID dapur</dt>
              <dd class="font-mono text-sm wrap-anywhere">{{ data.dapurId }}</dd>
            </div>
            <div v-if="data.submittedAt || data.submittedBy">
              <dt>Pengajuan</dt>
              <dd v-if="data.submittedAt">{{ formatDateTime(data.submittedAt) }}</dd>
              <dd v-if="data.submittedBy" class="text-sm wrap-anywhere">{{ data.submittedBy }}</dd>
            </div>
            <div v-if="data.approvedAt || data.approvedBy">
              <dt>Persetujuan</dt>
              <dd v-if="data.approvedAt">{{ formatDateTime(data.approvedAt) }}</dd>
              <dd v-if="data.approvedBy" class="text-sm wrap-anywhere">{{ data.approvedBy }}</dd>
            </div>
            <div v-if="data.rejectedBy">
              <dt>Ditolak oleh</dt>
              <dd class="text-sm wrap-anywhere">{{ data.rejectedBy }}</dd>
            </div>
            <div v-if="data.rejectionCount">
              <dt>Jumlah penolakan</dt>
              <dd>{{ data.rejectionCount }} dari 3</dd>
            </div>
            <div v-if="data.rejectedReason" class="sm:col-span-full">
              <dt>Alasan penolakan</dt>
              <dd class="wrap-anywhere whitespace-pre-line">{{ data.rejectedReason }}</dd>
            </div>
            <div v-if="data.description" class="sm:col-span-full">
              <dt>Deskripsi</dt>
              <dd class="wrap-anywhere whitespace-pre-line">{{ data.description }}</dd>
            </div>
          </dl>
          <p
            v-if="data.status === 'DITOLAK' && data.rejectionCount >= 3"
            class="text-sm text-muted-foreground"
          >
            Penolakan ketiga bersifat final. Pengaju perlu membuat klaim baru.
          </p>
        </Card>

        <section aria-labelledby="judul-item-klaim" class="mt-8 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <h2 id="judul-item-klaim" class="text-lg font-semibold">Item Klaim</h2>
            <Button v-if="bisaUbahItem" as-child>
              <RouterLink :to="{ name: 'mbg5-klaim-item-tambah', params: { claimId } }">
                Tambah Item
              </RouterLink>
            </Button>
          </div>
          <KeadaanLayar v-if="!rincianItem.length" jenis="kosong" judul="Belum ada item klaim" />
          <p
            v-if="memuatKomponen && rincianItem.length"
            class="text-sm text-muted-foreground"
            role="status"
          >
            Memuat sisa alokasi komponen…
          </p>
          <KeadaanLayar
            v-else-if="galatKomponen && rincianItem.length"
            jenis="galat"
            judul="Alokasi komponen gagal dimuat"
            :pesan="galatKomponen.message"
          >
            <Button type="button" variant="outline" size="sm" @click="muatUlangKomponen">
              Coba lagi
            </Button>
          </KeadaanLayar>

          <Card v-for="baris in rincianItem" :key="baris.item.id" class="gap-4 p-5 sm:p-6">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div class="min-w-0">
                <h3 class="font-semibold wrap-anywhere">{{ baris.item.componentName }}</h3>
                <p class="font-mono text-xs text-muted-foreground">{{ baris.item.id }}</p>
              </div>
              <Button v-if="bisaUbahItem" as-child variant="outline" size="sm">
                <RouterLink
                  :to="{ name: 'mbg5-klaim-item-ubah', params: { claimId, itemId: baris.item.id } }"
                  :aria-label="'Ubah item ' + baris.item.id"
                  >Ubah Item</RouterLink
                >
              </Button>
            </div>
            <dl
              class="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3 [&_dt]:text-muted-foreground [&_dd]:mt-1"
            >
              <div class="sm:col-span-full">
                <dt>Deskripsi item</dt>
                <dd class="wrap-anywhere whitespace-pre-line">{{ baris.item.description }}</dd>
              </div>
              <div>
                <dt>Kuantitas</dt>
                <dd class="tabular-nums">{{ baris.item.quantity.toLocaleString('id-ID') }}</dd>
              </div>
              <div>
                <dt>Harga satuan</dt>
                <dd class="tabular-nums">{{ rupiah.format(baris.item.unitPrice) }}</dd>
              </div>
              <div>
                <dt>Nominal item</dt>
                <dd class="font-semibold tabular-nums">{{ rupiah.format(baris.item.amount) }}</dd>
              </div>
              <div>
                <dt>Tarif maksimum</dt>
                <dd class="tabular-nums">
                  {{ rupiah.format(baris.item.maxRate) }} ·
                  {{ labelBasisTarif[baris.item.rateBasis] }}
                </dd>
              </div>
              <template v-if="baris.komponen && !memuatKomponen && !galatKomponen">
                <div>
                  <dt>Alokasi komponen</dt>
                  <dd class="tabular-nums">{{ rupiah.format(baris.komponen.allocatedAmount) }}</dd>
                </div>
                <div>
                  <dt>Sisa alokasi</dt>
                  <dd class="tabular-nums">{{ rupiah.format(baris.komponen.remainingAmount) }}</dd>
                </div>
              </template>
            </dl>
            <PesananKlaim
              v-if="baris.item.pesananId"
              :key="baris.item.pesananId"
              :pesanan-id="baris.item.pesananId"
            />
            <BuktiKlaim :claim-id="claimId" :item="baris.item" :bisa-kelola="bisaUbahItem" />
          </Card>
        </section>
      </template>
    </KeadaanData>
  </section>
</template>
