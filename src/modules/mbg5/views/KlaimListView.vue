<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatDate } from '@/lib/format'
import { sessionDapurId, sessionUser } from '@/shared/auth/session'
import { ambilDaftarKlaim } from '../api/claimApi'
import { statusKlaimSchema, type StatusKlaim } from '../api/claimSchema'
import { useData } from '../api/useData'
import KeadaanData from '../components/KeadaanData.vue'
import StatusKlaimBadge from '../components/StatusKlaim.vue'
import { rupiah } from '../format'
import { roleKelolaAnggaran, roleKelolaKlaim } from '../module'

const { data, pending, error, retry } = useData(ambilDaftarKlaim)
const status = ref<StatusKlaim | ''>('')
const anggaranId = ref('')
const bisaBuat = computed(
  () =>
    roleKelolaKlaim.some((role) => role === sessionUser.value?.role) &&
    (sessionUser.value?.role !== 'KEPALA_SPPG' || Boolean(sessionDapurId.value)),
)
const bisaProses = computed(() =>
  roleKelolaAnggaran.some((role) => role === sessionUser.value?.role),
)
const anggaran = computed(() => [...new Set(data.value?.map((klaim) => klaim.anggaranId))].sort())
const klaimTersaring = computed(() =>
  (data.value ?? []).filter(
    (klaim) =>
      (!status.value || klaim.status === status.value) &&
      (!anggaranId.value || klaim.anggaranId === anggaranId.value),
  ),
)
</script>

<template>
  <section>
    <KepalaHalaman judul="Daftar Klaim">
      <Button v-if="bisaBuat" as-child>
        <RouterLink :to="{ name: 'mbg5-klaim-tambah' }">Buat Klaim</RouterLink>
      </Button>
    </KepalaHalaman>

    <KeadaanData
      :pending="pending"
      :error="error"
      judul-galat="Daftar klaim gagal dimuat"
      @retry="retry"
    >
      <div v-if="data?.length" class="mb-5 grid max-w-xl gap-4 sm:grid-cols-2">
        <div class="grid gap-2">
          <Label for="filter-status-klaim">Status</Label>
          <NativeSelect id="filter-status-klaim" v-model="status">
            <option value="">Semua status</option>
            <option v-for="pilihan in statusKlaimSchema.options" :key="pilihan" :value="pilihan">
              {{ pilihan.charAt(0) + pilihan.slice(1).toLowerCase() }}
            </option>
          </NativeSelect>
        </div>
        <div class="grid gap-2">
          <Label for="filter-anggaran-klaim">Anggaran</Label>
          <NativeSelect id="filter-anggaran-klaim" v-model="anggaranId">
            <option value="">Semua anggaran</option>
            <option v-for="id in anggaran" :key="id" :value="id">{{ id }}</option>
          </NativeSelect>
        </div>
      </div>

      <KeadaanLayar
        v-if="!klaimTersaring.length"
        jenis="kosong"
        :judul="data?.length ? 'Tidak ada klaim yang sesuai filter' : 'Belum ada klaim'"
      />
      <Table v-else>
        <TableCaption class="sr-only">Daftar klaim</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">ID klaim</TableHead>
            <TableHead scope="col">Tanggal klaim</TableHead>
            <TableHead scope="col">Anggaran</TableHead>
            <TableHead scope="col" class="text-right">Total klaim</TableHead>
            <TableHead scope="col">Status</TableHead>
            <TableHead scope="col">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="klaim in klaimTersaring" :key="klaim.id">
            <TableCell class="font-mono text-xs">{{ klaim.id }}</TableCell>
            <TableCell>{{ formatDate(klaim.claimDate) }}</TableCell>
            <TableCell class="font-mono text-xs">{{ klaim.anggaranId }}</TableCell>
            <TableCell class="text-right tabular-nums">{{
              rupiah.format(klaim.totalClaim)
            }}</TableCell>
            <TableCell><StatusKlaimBadge :status="klaim.status" /></TableCell>
            <TableCell>
              <div class="flex gap-2">
                <Button as-child variant="outline" size="sm">
                  <RouterLink
                    :to="{ name: 'mbg5-klaim-detail', params: { claimId: klaim.id } }"
                    :aria-label="'Detail klaim ' + klaim.id"
                    >Detail</RouterLink
                  >
                </Button>
                <Button v-if="bisaProses && klaim.status === 'DIAJUKAN'" as-child size="sm">
                  <RouterLink
                    :to="{
                      name: 'mbg5-klaim-detail',
                      params: { claimId: klaim.id },
                      hash: '#aksi-klaim',
                    }"
                    :aria-label="'Proses klaim ' + klaim.id"
                    >Proses</RouterLink
                  >
                </Button>
              </div>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </KeadaanData>
  </section>
</template>
