<script setup lang="ts">
import { Badge, type BadgeVariants } from '@/components/ui/badge'

const statuses = {
  AMAN: { label: 'Aman', variant: 'default' },
  STOK_RENDAH: { label: 'Stok Rendah', variant: 'secondary' },
  KEDALUWARSA: { label: 'Kedaluwarsa', variant: 'destructive' },
  MENDEKATI_KEDALUWARSA: { label: 'Mendekati Kedaluwarsa', variant: 'secondary' },
  HABIS: { label: 'Habis', variant: 'outline' },
} as const satisfies Record<string, { label: string; variant: BadgeVariants['variant'] }>
defineProps<{ status: keyof typeof statuses }>()
</script>

<template>
  <Badge :variant="statuses[status].variant">{{ statuses[status].label }}</Badge>
</template>
