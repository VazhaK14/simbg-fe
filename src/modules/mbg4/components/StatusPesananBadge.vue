<script setup lang="ts">
import { Badge, type BadgeVariants } from '@/components/ui/badge'
import type { StatusPesanan } from '../api/schema'
import { labelStatusPesanan } from '../pesanan'

defineProps<{ status: StatusPesanan }>()

const variants: Record<StatusPesanan, BadgeVariants['variant']> = {
  DIPESAN: 'outline',
  SEBAGIAN_DITERIMA: 'secondary',
  SELESAI: 'default',
  DITUTUP: 'outline',
  DIBATALKAN: 'destructive',
}
</script>

<template>
  <Badge :variant="variants[status]">{{ labelStatusPesanan[status] }}</Badge>
</template>
