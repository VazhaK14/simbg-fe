<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
defineProps<{ status: string }>()
const variant = (status: string) => {
  if (['TERSEDIA', 'LAYAK', 'DISETUJUI'].includes(status)) return 'default'
  if (['REVIEW', 'DRAFT'].includes(status)) return 'secondary'
  if (['NONAKTIF', 'DIBATALKAN', 'DITOLAK', 'TIDAK_LAYAK'].includes(status)) return 'destructive'
  return 'outline'
}
</script>
<template><Badge :variant="variant(status)">{{ status.replaceAll('_', ' ') }}</Badge></template>
