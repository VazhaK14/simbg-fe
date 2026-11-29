<script setup lang="ts">
import { Badge, type BadgeVariants } from '@/components/ui/badge'
import type { StatusKlaim } from '../api/claimSchema'

defineProps<{ status: StatusKlaim }>()

const varian: Record<StatusKlaim, BadgeVariants['variant']> = {
  DIAJUKAN: 'outline',
  DISETUJUI: 'default',
  DITOLAK: 'destructive',
  DIBATALKAN: 'secondary',
}
</script>

<template>
  <Badge :variant="varian[status]" class="capitalize">{{ status.toLowerCase() }}</Badge>
</template>
