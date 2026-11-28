<script setup lang="ts">
import { RotateCcw, SlidersHorizontal } from '@lucide/vue'
import { Button } from '@/components/ui/button'

defineProps<{ aktif: number; label?: string }>()
defineEmits<{ reset: [] }>()
</script>

<template>
  <div
    data-slot="mbg4-toolbar"
    role="group"
    :aria-label="label ?? 'Filter daftar'"
    class="space-y-3 rounded-2xl border border-border bg-card p-3 shadow-xs"
  >
    <div class="flex flex-wrap items-center gap-2">
      <div v-if="$slots.cari" class="min-w-0 flex-[1_1_18rem]">
        <slot name="cari" />
      </div>
      <div
        class="flex min-w-0 flex-wrap items-center gap-2 *:flex-[1_1_11rem] sm:*:max-w-64"
        :class="$slots.cari ? 'order-2 basis-full' : 'flex-[1_1_auto]'"
      >
        <slot />
      </div>
      <div
        v-if="aktif"
        class="ml-auto flex shrink-0 items-center gap-1"
        :class="$slots.cari ? 'order-1' : ''"
      >
        <span class="inline-flex items-center gap-1.5 px-2 text-xs text-muted-foreground">
          <SlidersHorizontal class="size-3.5" aria-hidden="true" />{{ aktif }} filter aktif
        </span>
        <Button type="button" variant="ghost" size="sm" @click="$emit('reset')">
          <RotateCcw aria-hidden="true" />Reset filter
        </Button>
      </div>
    </div>
    <slot name="pesan" />
  </div>
</template>
