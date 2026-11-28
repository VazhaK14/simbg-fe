<script setup lang="ts">
import { Badge } from '@/components/ui/badge'

defineProps<{ status: 'AKTIF' | 'NONAKTIF' }>()
</script>

<template>
  <Badge :variant="status === 'AKTIF' ? 'default' : 'secondary'">
    {{ status === 'AKTIF' ? 'Aktif' : 'Nonaktif' }}
  </Badge>
</template>
