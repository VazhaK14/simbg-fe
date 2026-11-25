<script setup lang="ts">
import { computed } from 'vue'
import { Badge } from '@/components/ui/badge'
import type { StatusAkun } from '../types'
import { labelStatusAkun } from '../utils'

const props = defineProps<{ nilai: StatusAkun }>()
const kelas = computed(() => (props.nilai === 'ACTIVE' ? 'lencana--penuh' : 'lencana--redup'))
</script>

<template>
  <Badge class="lencana" :class="kelas">{{ labelStatusAkun[nilai] }}</Badge>
</template>
