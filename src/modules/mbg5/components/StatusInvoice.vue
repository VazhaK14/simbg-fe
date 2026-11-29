<script setup lang="ts">
import { Badge, type BadgeVariants } from '@/components/ui/badge'
import type { StatusInvoice } from '../api/invoiceSchema'
import { labelStatusInvoice } from '../format'

defineProps<{ status: StatusInvoice }>()

const varian: Record<StatusInvoice, BadgeVariants['variant']> = {
  BELUM_DIBAYAR: 'outline',
  DIBAYAR_SEBAGIAN: 'secondary',
  LUNAS: 'default',
}
</script>

<template>
  <Badge :variant="varian[status]">{{ labelStatusInvoice[status] }}</Badge>
</template>
