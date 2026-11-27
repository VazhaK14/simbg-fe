<script setup lang="ts">
import { onScopeDispose, ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ApiError, getErrorMessage } from '@/lib/errorHandler'
import { formatDate } from '@/lib/format'
import { sessionUser } from '@/shared/auth/session'
import { fetchBatchKedaluwarsa, keluarkanStokKedaluwarsa } from '../api/api'
import { useMbg4ScopedResource } from '../api/useMbg4Resource'
import { stockWriteRoles } from '../module'
import { dapatKeluarkanStok, formatJumlahStok as number, validasiPerubahanStok } from '../stok'

const props = defineProps<{ id: string }>()
const router = useRouter()
const { data, pending, error, retry } = useMbg4ScopedResource((signal) =>
  fetchBatchKedaluwarsa(props.id, signal),
)
const jumlah = ref<number | string | null>('')
const keterangan = ref('')
const formError = ref('')
const saving = ref(false)
let active = true
onScopeDispose(() => {
  active = false
})

async function submit() {
  const actor = sessionUser.value
  const batch = data.value
  if (
    !batch ||
    pending.value ||
    error.value ||
    saving.value ||
    !dapatKeluarkanStok(batch) ||
    !stockWriteRoles.includes(actor?.role ?? '')
  )
    return
  const result = validasiPerubahanStok(jumlah.value, keterangan.value, {
    maksimum: batch.stokTersedia,
  })
  if (!result.ok) {
    formError.value = result.error
    return
  }

  saving.value = true
  formError.value = ''
  try {
    await keluarkanStokKedaluwarsa(props.id, {
      jumlahKeluar: result.jumlah,
      keterangan: result.keterangan || null,
    })
    if (active && sessionUser.value === actor) {
      toast.success('Stok kedaluwarsa berhasil dikeluarkan.')
      await router.push({ name: 'mbg4-masaSimpan' })
    }
  } catch (error) {
    if (!active || sessionUser.value !== actor) return
    if (error instanceof ApiError && error.status === 403) {
      await router.replace({ name: 'forbidden' })
    } else {
      formError.value = getErrorMessage(error)
      if (error instanceof ApiError && [400, 409].includes(error.status)) retry()
    }
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="mx-auto max-w-3xl space-y-5">
    <KepalaHalaman judul="Keluarkan Stok Kedaluwarsa" :sub="id" />
    <KeadaanLayar v-if="pending && !data" jenis="memuat" />
    <KeadaanLayar v-if="error" jenis="galat" :judul="error.title" :pesan="error.message">
      <Button type="button" variant="outline" @click="retry">Coba lagi</Button>
    </KeadaanLayar>
    <form v-if="data" class="space-y-5" novalidate @submit.prevent="submit">
      <Alert v-if="formError" variant="destructive"
        ><AlertDescription>{{ formError }}</AlertDescription></Alert
      >
      <Card>
        <CardHeader
          ><CardTitle>{{ data.bahanBaku.nama }}</CardTitle></CardHeader
        >
        <CardContent class="space-y-5">
          <dl class="grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt class="text-muted-foreground">Kode batch</dt>
              <dd class="font-mono">{{ data.kodeBatch }}</dd>
            </div>
            <div>
              <dt class="text-muted-foreground">Tanggal kedaluwarsa</dt>
              <dd>{{ formatDate(data.tanggalKadaluarsa) }}</dd>
            </div>
            <div>
              <dt class="text-muted-foreground">Stok tersedia</dt>
              <dd>
                {{ number.format(data.stokTersedia) }} {{ data.bahanBaku.satuan.toLowerCase() }}
              </dd>
            </div>
          </dl>
          <Alert v-if="!error && !dapatKeluarkanStok(data)" variant="destructive">
            <AlertDescription
              >Batch ini sudah tidak memenuhi syarat untuk pengeluaran stok
              kedaluwarsa.</AlertDescription
            >
          </Alert>
          <fieldset
            :disabled="saving || Boolean(error) || !dapatKeluarkanStok(data)"
            class="grid gap-4 border-t border-border pt-4"
          >
            <div class="grid gap-2">
              <Label for="expiry-jumlah"
                >Jumlah keluar ({{ data.bahanBaku.satuan.toLowerCase() }})</Label
              >
              <Input
                id="expiry-jumlah"
                v-model="jumlah"
                type="number"
                min="0"
                :max="data.stokTersedia"
                step="any"
                inputmode="decimal"
                required
              />
            </div>
            <div class="grid gap-2">
              <Label for="expiry-keterangan">Keterangan (opsional)</Label>
              <Textarea id="expiry-keterangan" v-model="keterangan" maxlength="255" rows="3" />
            </div>
          </fieldset>
        </CardContent>
      </Card>
      <div class="flex justify-end">
        <Button
          type="submit"
          variant="destructive"
          :disabled="pending || saving || Boolean(error) || !dapatKeluarkanStok(data)"
          :aria-busy="saving"
          >{{ saving ? 'Memproses…' : 'Keluarkan Stok' }}</Button
        >
      </div>
    </form>
    <Button as-child variant="outline"
      ><RouterLink :to="{ name: 'mbg4-masaSimpan' }"
        >Kembali ke Prioritas Masa Simpan</RouterLink
      ></Button
    >
  </section>
</template>
