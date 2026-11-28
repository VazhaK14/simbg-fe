<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
import type { StatusAkun } from '../types'
import { labelStatusAkun } from '../utils'

defineProps<{ nilai: StatusAkun }>()
</script>

<template>
  <Badge :variant="nilai === 'ACTIVE' ? 'default' : 'secondary'">{{
    labelStatusAkun[nilai]
  }}</Badge>
</template>
