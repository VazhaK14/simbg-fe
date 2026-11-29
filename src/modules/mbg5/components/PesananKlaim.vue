<script setup lang="ts">
import { ref } from 'vue'
import { formatDate } from '@/lib/format'
import { ambilPesanan } from '../api/claimApi'
import { useData } from '../api/useData'
import { rupiah } from '../format'
import KeadaanData from './KeadaanData.vue'

const props = defineProps<{ pesananId: string }>()
const terbuka = ref(false)
const { data, pending, error, retry } = useData((signal) => {
  if (!terbuka.value) return Promise.resolve(undefined)
  return ambilPesanan(props.pesananId, signal)
})

function ubahTampilan(event: Event) {
  if (event.currentTarget instanceof HTMLDetailsElement) terbuka.value = event.currentTarget.open
}
</script>

<template>
  <details class="border-t pt-4" @toggle="ubahTampilan">
    <summary
      class="cursor-pointer rounded-sm text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      Pesanan {{ pesananId }}
    </summary>
    <div v-if="terbuka" class="mt-3">
      <KeadaanData
        :pending="pending"
        :error="error"
        judul-galat="Pesanan gagal dimuat"
        judul-tidak-ditemukan="Pesanan tidak ditemukan"
        @retry="retry"
      >
        <dl
          v-if="data"
          class="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-2 [&_dt]:text-muted-foreground"
        >
          <div>
            <dt>Pemasok</dt>
            <dd>{{ data.pemasok?.nama ?? '—' }}</dd>
          </div>
          <div>
            <dt>Tanggal pesanan</dt>
            <dd>{{ formatDate(data.tanggalPesanan) }}</dd>
          </div>
          <div>
            <dt>Status pesanan</dt>
            <dd class="capitalize">{{ data.status.toLowerCase() }}</dd>
          </div>
          <div>
            <dt>Nilai barang diterima</dt>
            <dd class="font-medium tabular-nums">{{ rupiah.format(data.totalNilaiDiterima) }}</dd>
          </div>
        </dl>
      </KeadaanData>
    </div>
  </details>
</template>
