<script setup lang="ts">
import { CircleHelp, TriangleAlert } from '@lucide/vue'
import { Spinner } from '@/components/ui/spinner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogIcon,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

const props = withDefaults(
  defineProps<{
    tampil: boolean
    judul: string
    pesan: string
    labelYa?: string
    labelBatal?: string
    bahaya?: boolean
    memproses?: boolean
    fokusCadangan?: HTMLElement | null
  }>(),
  { labelYa: 'Ya, lanjutkan', labelBatal: 'Batal', bahaya: false, memproses: false },
)

defineEmits<{
  konfirmasi: []
  batal: []
}>()
// These dialogs are controlled by their parent rather than a DialogTrigger.
let pemicu: HTMLElement | null = null
function simpanFokus() {
  pemicu = document.activeElement instanceof HTMLElement ? document.activeElement : null
}
function pulihkanFokus(event: Event) {
  event.preventDefault()
  const tujuan = pemicu?.isConnected ? pemicu : props.fokusCadangan
  tujuan?.focus()
}
</script>

<template>
  <Dialog
    :open="tampil"
    @update:open="
      (open) => {
        if (!open && !memproses) $emit('batal')
      }
    "
  >
    <DialogContent
      @open-auto-focus="simpanFokus"
      @close-auto-focus="pulihkanFokus"
      :show-close-button="false"
      @interact-outside="
        (event) => {
          if (memproses) event.preventDefault()
        }
      "
      @escape-key-down="
        (event) => {
          if (memproses) event.preventDefault()
        }
      "
    >
      <DialogHeader>
        <DialogIcon :tone="bahaya ? 'danger' : 'default'">
          <TriangleAlert v-if="bahaya" />
          <CircleHelp v-else />
        </DialogIcon>
        <DialogTitle>{{ judul }}</DialogTitle>
        <DialogDescription class="wrap-anywhere">{{ pesan }}</DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <Button type="button" variant="outline" :disabled="memproses" @click="$emit('batal')">{{
          labelBatal
        }}</Button>
        <Button
          type="button"
          :variant="bahaya ? 'destructive' : 'default'"
          :disabled="memproses"
          :aria-busy="memproses"
          @click="$emit('konfirmasi')"
          ><Spinner v-if="memproses" />{{ memproses ? 'Memproses...' : labelYa }}</Button
        >
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
