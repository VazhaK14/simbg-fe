<script setup lang="ts">
import { computed } from 'vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import { formatDate } from '@/lib/format'
import type { Pesanan } from '../api/claimSchema'
import { labelBasisTarif, rupiah } from '../format'
import { nominalItem, type DrafItemKlaim } from '../itemKlaim'

const props = defineProps<{
  prefix: string
  komponen: {
    id: string
    componentName: string
    rateBasis: keyof typeof labelBasisTarif
    maxRate: number
  }[]
  sisaAlokasi?: number
  dapurId?: string
  pesanan: Pesanan[]
  pesananPending: boolean
  pesananError?: string
}>()
const emit = defineEmits<{ retryPesanan: [] }>()
const draf = defineModel<DrafItemKlaim>({ required: true })
const komponenPilihan = computed(() =>
  props.komponen.find(({ id }) => id === draf.value.budgetComponentId),
)
const pesananPilihan = computed(() => props.pesanan.find(({ id }) => id === draf.value.pesananId))
const nominal = computed(() => nominalItem(draf.value))
const galatNominal = computed(() => {
  if (komponenPilihan.value && Number(draf.value.unitPrice) > komponenPilihan.value.maxRate) {
    return 'Harga satuan melampaui tarif maksimum.'
  }
  if (props.sisaAlokasi !== undefined && nominal.value > props.sisaAlokasi) {
    return 'Nominal item melampaui sisa alokasi komponen.'
  }
  if (pesananPilihan.value && nominal.value > pesananPilihan.value.totalNilaiDiterima) {
    return 'Nominal item melampaui nilai barang diterima.'
  }
  if (Number(draf.value.quantity) > 0 && Number(draf.value.unitPrice) > 0 && !nominal.value) {
    return 'Masukkan kuantitas dan harga satuan bulat dalam batas yang dapat dihitung.'
  }
  return ''
})
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2">
    <div class="grid gap-2 sm:col-span-2">
      <Label :for="prefix + '-komponen'">Komponen anggaran</Label>
      <NativeSelect
        :id="prefix + '-komponen'"
        :model-value="draf.budgetComponentId"
        :aria-describedby="komponenPilihan ? prefix + '-tarif' : undefined"
        required
        @update:model-value="draf = { ...draf, budgetComponentId: String($event ?? '') }"
      >
        <option value="" disabled>Pilih komponen</option>
        <option v-for="item in komponen" :key="item.id" :value="item.id">
          {{ item.componentName }} ({{ item.id }})
        </option>
      </NativeSelect>
      <p v-if="komponenPilihan" :id="prefix + '-tarif'" class="text-sm text-muted-foreground">
        Tarif maksimum {{ rupiah.format(komponenPilihan.maxRate) }} ({{
          labelBasisTarif[komponenPilihan.rateBasis]
        }}).
        <template v-if="sisaAlokasi !== undefined">
          Sisa alokasi untuk item ini {{ rupiah.format(Math.max(0, sisaAlokasi)) }}.
        </template>
      </p>
    </div>
    <div class="grid gap-2 sm:col-span-2">
      <Label :for="prefix + '-deskripsi'">Deskripsi item</Label>
      <Textarea
        :id="prefix + '-deskripsi'"
        :model-value="draf.description"
        maxlength="255"
        required
        @update:model-value="draf = { ...draf, description: String($event ?? '') }"
      />
    </div>
    <div class="grid gap-2">
      <Label :for="prefix + '-jumlah'">Kuantitas</Label>
      <Input
        :id="prefix + '-jumlah'"
        :model-value="draf.quantity"
        type="number"
        min="1"
        max="2147483647"
        step="1"
        required
        @update:model-value="draf = { ...draf, quantity: $event }"
      />
    </div>
    <div class="grid gap-2">
      <Label :for="prefix + '-harga'">Harga satuan (Rp)</Label>
      <Input
        :id="prefix + '-harga'"
        :model-value="draf.unitPrice"
        type="number"
        min="1"
        :max="komponenPilihan?.maxRate"
        step="1"
        :aria-describedby="galatNominal ? prefix + '-galat-nominal' : undefined"
        required
        @update:model-value="draf = { ...draf, unitPrice: $event }"
      />
    </div>
    <p
      v-if="galatNominal"
      :id="prefix + '-galat-nominal'"
      class="text-sm text-destructive sm:col-span-2"
      aria-live="polite"
    >
      {{ galatNominal }}
    </p>
    <div v-if="dapurId" class="grid gap-2 sm:col-span-2">
      <Label :for="prefix + '-pesanan'">Pesanan pengadaan (opsional)</Label>
      <NativeSelect
        :id="prefix + '-pesanan'"
        :model-value="draf.pesananId"
        :disabled="pesananPending && !draf.pesananId"
        :aria-describedby="prefix + '-info-pesanan'"
        @update:model-value="draf = { ...draf, pesananId: String($event ?? '') }"
      >
        <option value="">Tanpa pesanan</option>
        <option v-if="draf.pesananId && !pesananPilihan" :value="draf.pesananId">
          {{ draf.pesananId }} (detail belum tersedia)
        </option>
        <option v-for="item in pesanan" :key="item.id" :value="item.id">
          {{ item.id }} · {{ item.pemasok.nama }}
        </option>
      </NativeSelect>
      <div :id="prefix + '-info-pesanan'" class="text-sm text-muted-foreground" aria-live="polite">
        <p v-if="pesananPending">Memuat pesanan…</p>
        <template v-else-if="pesananError">
          <p role="alert">{{ pesananError }}</p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            class="mt-2"
            @click="emit('retryPesanan')"
          >
            Muat ulang pesanan
          </Button>
        </template>
        <p v-else-if="pesananPilihan">
          {{ pesananPilihan.pemasok.nama }} · {{ formatDate(pesananPilihan.tanggalPesanan) }} ·
          {{ pesananPilihan.status }} · Nilai barang diterima
          {{ rupiah.format(pesananPilihan.totalNilaiDiterima) }}
        </p>
        <p v-else-if="!pesanan.length">Belum ada pesanan yang dapat dipilih untuk dapur ini.</p>
      </div>
    </div>
    <p class="text-sm font-medium tabular-nums sm:col-span-2">
      Nominal item {{ rupiah.format(nominal) }}
    </p>
  </div>
</template>
