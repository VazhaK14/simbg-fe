<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
import { computed } from 'vue'
import {
  kelasKeparahan,
  kelasStatusInsiden,
  labelStatusInsiden,
  labelTingkatKeparahan,
  labelStatusMitra,
  labelStatusPenerima,
  labelStatusRombel,
} from '@/modules/mbg2/utils/format'

const props = defineProps<{
  jenis: 'mitra' | 'rombel' | 'penerima' | 'insiden' | 'keparahan'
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

const peta2: Record<string, Record<string, { label: string; kelas: string }>> = {
  insiden: Object.fromEntries(
    Object.entries(labelStatusInsiden).map(([k, v]) => [
      k,
      { label: v, kelas: kelasStatusInsiden[k as keyof typeof kelasStatusInsiden] },
    ]),
  ),
  keparahan: Object.fromEntries(
    Object.entries(labelTingkatKeparahan).map(([k, v]) => [
      k,
      { label: v, kelas: kelasKeparahan[k as keyof typeof kelasKeparahan] },
    ]),
  ),
}

const tampil = computed(
  () =>
    (peta[props.jenis] ?? peta2[props.jenis])?.[props.nilai] ?? {
      label: props.nilai,
      kelas: 'lencana--garis',
    },
)
</script>

<template>
  <Badge class="lencana" :class="tampil.kelas">{{ tampil.label }}</Badge>
</template>
