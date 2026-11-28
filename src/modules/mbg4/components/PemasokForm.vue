<script setup lang="ts">
import { reactive, ref, useId } from 'vue'
import { Save } from '@lucide/vue'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { pemasokFormSchema, type PemasokFormValues, type PemasokPayload } from '../api/schema'

const props = defineProps<{
  initialValues?: PemasokFormValues
  pending: boolean
  serverError: string
}>()
const emit = defineEmits<{ save: [payload: PemasokPayload]; cancel: [] }>()

const prefix = useId()
const form = reactive<PemasokFormValues>({
  nama: '',
  alamat: '',
  telepon: '',
  email: '',
  ...props.initialValues,
})
type Field = keyof PemasokFormValues
const errors = ref<Partial<Record<Field, string[]>>>({})
const fields = [
  { key: 'nama', label: 'Nama Pemasok', autocomplete: 'organization', wide: true },
  { key: 'alamat', label: 'Alamat', autocomplete: 'street-address', wide: true },
  { key: 'telepon', label: 'Telepon', autocomplete: 'tel', type: 'tel' },
  { key: 'email', label: 'Email', autocomplete: 'email', type: 'email' },
] as const

function submit() {
  if (props.pending) return

  const result = pemasokFormSchema.safeParse(form)
  if (!result.success) {
    errors.value = result.error.flatten().fieldErrors
    return
  }

  errors.value = {}
  emit('save', result.data)
}
</script>

<template>
  <form class="space-y-6" novalidate @submit.prevent="submit">
    <Alert v-if="serverError" variant="destructive" role="alert">
      <AlertTitle>Data pemasok belum dapat disimpan</AlertTitle>
      <AlertDescription>{{ serverError }}</AlertDescription>
    </Alert>
    <fieldset :disabled="pending" class="grid min-w-0 gap-5 sm:grid-cols-2">
      <div
        v-for="field in fields"
        :key="field.key"
        class="grid gap-2"
        :class="{ 'sm:col-span-2': 'wide' in field }"
      >
        <Label :for="`${prefix}-${field.key}`">
          {{ field.label }}
          <span v-if="field.key === 'email'" class="text-muted-foreground">(opsional)</span>
        </Label>
        <component
          :is="field.key === 'alamat' ? Textarea : Input"
          :id="`${prefix}-${field.key}`"
          v-model="form[field.key]"
          :type="'type' in field ? field.type : undefined"
          :class="{ 'min-h-24': field.key === 'alamat' }"
          :autocomplete="field.autocomplete"
          :required="field.key !== 'email'"
          :aria-invalid="Boolean(errors[field.key])"
          :aria-describedby="errors[field.key] ? `${prefix}-${field.key}-error` : undefined"
          @update:model-value="delete errors[field.key]"
        />
        <p
          v-if="errors[field.key]"
          :id="`${prefix}-${field.key}-error`"
          role="alert"
          class="text-sm text-destructive"
        >
          {{ errors[field.key]?.[0] }}
        </p>
      </div>
    </fieldset>
    <div class="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
      <Button type="button" variant="outline" :disabled="pending" @click="emit('cancel')">
        Batal
      </Button>
      <Button type="submit" :disabled="pending">
        <Save aria-hidden="true" /> {{ pending ? 'Menyimpan…' : 'Simpan' }}
      </Button>
    </div>
  </form>
</template>
