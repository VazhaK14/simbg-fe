<script setup lang="ts">
import { Badge, type BadgeVariants } from '@/components/ui/badge'
import type { DendaInsiden } from '../api/fineSchema'

defineProps<{ status: DendaInsiden['status'] }>()

const varian: Record<DendaInsiden['status'], BadgeVariants['variant']> = {
  DITETAPKAN: 'outline',
  LUNAS: 'default',
  DIBATALKAN: 'secondary',
}
</script>

<template>
  <Badge :variant="varian[status]" class="capitalize">{{ status.toLowerCase() }}</Badge>
</template>
