<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
import { computed } from 'vue'
import {
  labelStatusMitra,
  labelStatusPenerima,
  labelStatusRombel,
} from '@/modules/mbg2/utils/format'

const props = defineProps<{
  jenis: 'mitra' | 'rombel' | 'penerima'
  nilai: string
}>()

const peta: Record<string, Record<string, { label: string; kelas: string }>> = {
  mitra: {
    AKTIF: { label: labelStatusMitra.AKTIF, kelas: 'lencana--penuh' },
    NONAKTIF: { label: labelStatusMitra.NONAKTIF, kelas: 'lencana--redup' },
  },
  rombel: {
    AKTIF: { label: labelStatusRombel.AKTIF, kelas: 'lencana--penuh' },
    DITUTUP: { label: labelStatusRombel.DITUTUP, kelas: 'lencana--redup' },
  },
  penerima: {
    DIAJUKAN: { label: labelStatusPenerima.DIAJUKAN, kelas: 'lencana--garis' },
    TERVERIFIKASI: { label: labelStatusPenerima.TERVERIFIKASI, kelas: 'lencana--abu' },
    AKTIF: { label: labelStatusPenerima.AKTIF, kelas: 'lencana--penuh' },
    NONAKTIF: { label: labelStatusPenerima.NONAKTIF, kelas: 'lencana--redup' },
    DITOLAK: { label: labelStatusPenerima.DITOLAK, kelas: 'lencana--aksen' },
  },
}

const tampil = computed(
  () => peta[props.jenis]?.[props.nilai] ?? { label: props.nilai, kelas: 'lencana--garis' },
)
</script>

<template>
  <Badge class="lencana" :class="tampil.kelas">{{ tampil.label }}</Badge>
</template>
