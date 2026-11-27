<script setup lang="ts">
import { computed } from 'vue'
import { Label } from '@/components/ui/label'

const props = defineProps<{
  id: string
  label: string
  galat?: string
  catatan?: string
}>()

const idGalat = computed(() => `${props.id}-galat`)
const idCatatan = computed(() => `${props.id}-catatan`)

// Atribut aksesibilitas yang dipasang pada kontrol di dalam slot.
const atribut = computed(() => {
  const deskripsi = [props.galat ? idGalat.value : '', props.catatan ? idCatatan.value : '']
    .filter(Boolean)
    .join(' ')
  return {
    id: props.id,
    'aria-invalid': props.galat ? ('true' as const) : undefined,
    'aria-describedby': deskripsi || undefined,
  }
})
</script>

<template>
  <div class="grid min-w-0 content-start gap-2.5">
    <Label :for="id">{{ label }}</Label>
    <slot :atribut="atribut" />
    <p v-if="catatan" :id="idCatatan" class="text-[0.8125rem] leading-[1.6] text-muted-foreground">
      {{ catatan }}
    </p>
    <p v-if="galat" :id="idGalat" class="text-sm text-destructive">{{ galat }}</p>
  </div>
</template>
