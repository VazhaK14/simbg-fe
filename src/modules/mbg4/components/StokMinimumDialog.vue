<script setup lang="ts">
import { ref, useId } from 'vue'
import { PencilLine, TriangleAlert } from '@lucide/vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogIcon,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getErrorMessage } from '@/lib/errorHandler'
import { sessionUser } from '@/shared/auth/session'
import { updateStokMinimum } from '../api/api'
import { stokMinimumSchema, type BahanBaku } from '../api/schema'
import { canManageMasterData } from '../module'

const { bahan } = defineProps<{ bahan: BahanBaku }>()
const emit = defineEmits<{ close: []; saved: [bahan: BahanBaku] }>()
const inputId = useId()
const value = ref<number | string | null>(bahan.stokMinimum)
const pending = ref(false)
const validationError = ref('')
const requestError = ref('')

function close() {
  if (!pending.value) emit('close')
}

async function submit() {
  if (pending.value || !canManageMasterData('ubahStokMinimum', sessionUser.value?.role)) return

  const raw = String(value.value ?? '').trim()
  const result = stokMinimumSchema.safeParse(raw === '' ? undefined : Number(raw))
  if (!result.success) {
    validationError.value = 'Masukkan stok minimum berupa angka nol atau lebih.'
    return
  }

  pending.value = true
  validationError.value = ''
  requestError.value = ''
  try {
    emit('saved', await updateStokMinimum(bahan.id, result.data))
  } catch (error) {
    requestError.value = getErrorMessage(error)
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <Dialog
    :open="true"
    @update:open="
      (open) => {
        if (!open) close()
      }
    "
  >
    <DialogContent
      class="motion-reduce:animate-none"
      :show-close-button="!pending"
      @close-auto-focus.prevent
    >
      <DialogHeader>
        <DialogIcon><PencilLine /></DialogIcon>
        <DialogTitle>Ubah Stok Minimum</DialogTitle>
        <DialogDescription class="flex flex-wrap items-center gap-2">
          <span class="font-medium text-foreground">{{ bahan.nama }}</span>
          <span class="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs">{{ bahan.id }}</span>
        </DialogDescription>
      </DialogHeader>
      <form class="grid gap-4" novalidate @submit.prevent="submit">
        <Alert v-if="requestError" variant="destructive">
          <TriangleAlert aria-hidden="true" />
          <AlertDescription>{{ requestError }}</AlertDescription>
        </Alert>
        <div class="grid gap-2">
          <Label :for="inputId">Stok minimum ({{ bahan.satuan.toLowerCase() }})</Label>
          <Input
            :id="inputId"
            v-model="value"
            type="number"
            inputmode="decimal"
            step="any"
            min="0"
            required
            :disabled="pending"
            :aria-invalid="Boolean(validationError)"
            :aria-describedby="validationError ? `${inputId}-error` : undefined"
            @update:model-value="validationError = ''"
          />
          <p
            v-if="validationError"
            :id="`${inputId}-error`"
            role="alert"
            class="text-sm text-destructive"
          >
            {{ validationError }}
          </p>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" :disabled="pending" @click="close">Batal</Button>
          <Button type="submit" :disabled="pending">{{ pending ? 'Menyimpan…' : 'Simpan' }}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
