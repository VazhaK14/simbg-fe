<script setup lang="ts">
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

defineProps<{
  tampil: boolean
  judul: string
  pesan: string
  labelTombol?: string
}>()

defineEmits<{
  tutup: []
}>()
// These dialogs are controlled by their parent rather than a DialogTrigger.
let pemicu: HTMLElement | null = null
function simpanFokus() {
  pemicu = document.activeElement instanceof HTMLElement ? document.activeElement : null
}
function pulihkanFokus(event: Event) {
  event.preventDefault()
  pemicu?.focus()
}
</script>

<template>
  <Dialog
    :open="tampil"
    @update:open="
      (open) => {
        if (!open) $emit('tutup')
      }
    "
  >
    <DialogContent
      @open-auto-focus="simpanFokus"
      @close-auto-focus="pulihkanFokus"
      :show-close-button="false"
    >
      <DialogHeader>
        <DialogTitle>{{ judul }}</DialogTitle>
        <DialogDescription>{{ pesan }}</DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <Button type="button" @click="$emit('tutup')">{{ labelTombol ?? 'Lanjut' }}</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
