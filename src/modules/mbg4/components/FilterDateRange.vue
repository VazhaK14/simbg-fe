<script setup lang="ts">
import { CalendarRange } from '@lucide/vue'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

defineProps<{
  idMulai: string
  idSelesai: string
  labelMulai: string
  labelSelesai: string
  invalid?: boolean
  describedby?: string
}>()

const mulai = defineModel<string>('mulai', { default: '' })
const selesai = defineModel<string>('selesai', { default: '' })
const input =
  'h-9 w-auto min-w-0 flex-1 rounded-none border-0 bg-transparent px-1.5 shadow-none focus-visible:ring-0'
</script>

<template>
  <div
    data-slot="mbg4-filter"
    :title="`${labelMulai} s.d. ${labelSelesai}`"
    class="flex h-9 min-w-0 items-center gap-1 rounded-lg border border-input bg-background pr-1.5 pl-3 shadow-xs focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 has-[[aria-invalid=true]]:border-destructive"
  >
    <CalendarRange class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    <Label :for="idMulai" class="sr-only">{{ labelMulai }}</Label>
    <Input
      :id="idMulai"
      :model-value="mulai"
      type="date"
      :class="input"
      @update:model-value="mulai = String($event ?? '')"
    />
    <span class="shrink-0 text-xs text-muted-foreground">s.d.</span>
    <Label :for="idSelesai" class="sr-only">{{ labelSelesai }}</Label>
    <Input
      :id="idSelesai"
      :model-value="selesai"
      type="date"
      :class="input"
      :aria-invalid="invalid || undefined"
      :aria-describedby="describedby"
      @update:model-value="selesai = String($event ?? '')"
    />
  </div>
</template>
