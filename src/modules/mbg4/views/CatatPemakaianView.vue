<script setup lang="ts">
import { computed, onScopeDispose, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { z } from 'zod'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { ApiError, getErrorMessage } from '@/lib/errorHandler'
import { todayJakarta } from '@/lib/format'
import { sessionUser } from '@/shared/auth/session'
import { catatPemakaian, fetchDapur, fetchMenuTersedia } from '../api/api'
import { useMbg4ScopedResource } from '../api/useMbg4Resource'
import { pemakaianWriteRoles } from '../module'

const router = useRouter()
const isAdmin = computed(() => sessionUser.value?.role === 'ADMIN')
const tanggal = ref(todayJakarta())
const dapurId = ref('')
const menuId = ref('')
const porsi = ref<number | string | null>('')
const saving = ref(false)
const formError = ref('')
const dateSchema = z.iso.date()
const targetFormat = new Intl.NumberFormat('id-ID')
const unavailableMessage = 'SIMBG1 atau SIMBG3 sedang tidak tersedia. Coba lagi nanti.'
let active = true
onScopeDispose(() => {
  active = false
})

const dapur = useMbg4ScopedResource(async (signal) => (isAdmin.value ? fetchDapur(signal) : []))
const canLoadMenu = computed(
  () =>
    dateSchema.safeParse(tanggal.value).success &&
    tanggal.value >= todayJakarta() &&
    (!isAdmin.value || dapur.data.value?.some(({ id }) => id === dapurId.value)),
)
const menu = useMbg4ScopedResource(async (signal) => {
  if (!canLoadMenu.value) return []
  try {
    return await fetchMenuTersedia(tanggal.value, isAdmin.value ? dapurId.value : undefined, signal)
  } catch (error) {
    if (error instanceof ApiError && error.status === 503) {
      throw new ApiError(unavailableMessage, 503)
    }
    throw error
  }
})
const selected = computed(() =>
  menu.pending.value || menu.error.value
    ? undefined
    : menu.data.value?.find((item) => item.menuSiklusId === menuId.value),
)

watch(
  [tanggal, dapurId],
  () => {
    menuId.value = ''
    porsi.value = ''
    formError.value = ''
  },
  { flush: 'sync' },
)

watch(menuId, () => {
  porsi.value = selected.value?.targetPenerima ?? ''
  formError.value = ''
})

async function submit() {
  const actor = sessionUser.value
  if (saving.value || !pemakaianWriteRoles.includes(actor?.role ?? '')) return
  formError.value = ''
  if (!dateSchema.safeParse(tanggal.value).success || tanggal.value < todayJakarta()) {
    formError.value = 'Pilih tanggal produksi hari ini atau setelahnya.'
    return
  }
  if (isAdmin.value && !dapurId.value) {
    formError.value = 'Pilih dapur terlebih dahulu.'
    return
  }
  if (!selected.value) {
    formError.value = 'Pilih menu yang tersedia.'
    return
  }
  const jumlahPorsi = Number(porsi.value)
  if (!Number.isInteger(jumlahPorsi) || jumlahPorsi <= 0 || jumlahPorsi > 2_147_483_647) {
    formError.value = 'Masukkan jumlah porsi antara 1 dan 2.147.483.647.'
    return
  }

  saving.value = true
  try {
    const result = await catatPemakaian(
      { menuSiklusId: selected.value.menuSiklusId, jumlahPorsi },
      isAdmin.value ? dapurId.value : undefined,
    )
    if (active && sessionUser.value === actor) {
      toast.success('Pemakaian bahan berhasil dicatat sebagai DRAFT.')
      await router.push({ name: 'mbg4-pemakaian-detail', params: { id: result.id } })
    }
  } catch (error) {
    if (!active || sessionUser.value !== actor) return
    if (error instanceof ApiError && error.status === 403) {
      await router.replace({ name: 'forbidden' })
    } else {
      formError.value =
        error instanceof ApiError && error.status === 503
          ? unavailableMessage
          : getErrorMessage(error)
    }
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="mx-auto max-w-3xl space-y-5">
    <KepalaHalaman judul="Catat Pemakaian Bahan" />
    <form class="space-y-5" novalidate @submit.prevent="submit">
      <Card>
        <CardHeader><CardTitle>Menu Produksi</CardTitle></CardHeader>
        <CardContent>
          <fieldset :disabled="saving" class="grid min-w-0 gap-5 sm:grid-cols-2">
            <div class="grid gap-2">
              <Label for="pemakaian-tanggal">Tanggal produksi</Label>
              <Input
                id="pemakaian-tanggal"
                v-model="tanggal"
                type="date"
                :min="todayJakarta()"
                required
              />
              <p
                v-if="tanggal && tanggal < todayJakarta()"
                class="text-sm text-destructive"
                role="alert"
              >
                Tanggal produksi tidak boleh di masa lalu.
              </p>
            </div>
            <div v-if="isAdmin" class="grid gap-2">
              <Label for="pemakaian-dapur">Dapur</Label>
              <NativeSelect
                id="pemakaian-dapur"
                v-model="dapurId"
                :disabled="dapur.pending.value || !!dapur.error.value"
                required
              >
                <option value="">
                  {{ dapur.pending.value ? 'Memuat dapur…' : 'Pilih dapur' }}
                </option>
                <option v-for="item in dapur.data.value" :key="item.id" :value="item.id">
                  {{ item.nama }}
                </option>
              </NativeSelect>
              <Alert v-if="dapur.error.value" variant="destructive">
                <AlertDescription>
                  {{ dapur.error.value.message }}
                  <Button type="button" size="sm" variant="outline" @click="dapur.retry"
                    >Coba lagi</Button
                  >
                </AlertDescription>
              </Alert>
              <p
                v-else-if="!dapur.pending.value && !dapur.data.value?.length"
                class="text-sm text-muted-foreground"
              >
                Belum ada dapur yang tersedia.
              </p>
            </div>
            <div class="grid gap-2 sm:col-span-2">
              <Label for="pemakaian-menu">Menu tersedia</Label>
              <NativeSelect
                id="pemakaian-menu"
                v-model="menuId"
                :disabled="
                  !canLoadMenu ||
                  menu.pending.value ||
                  !!menu.error.value ||
                  !menu.data.value?.length
                "
                required
              >
                <option value="">
                  {{ menu.pending.value && canLoadMenu ? 'Memuat menu…' : 'Pilih menu' }}
                </option>
                <option
                  v-for="item in canLoadMenu && !menu.pending.value && !menu.error.value
                    ? menu.data.value
                    : []"
                  :key="item.menuSiklusId"
                  :value="item.menuSiklusId"
                >
                  {{ item.namaMenu }} · {{ item.namaSekolah }} ·
                  {{ targetFormat.format(item.targetPenerima) }} penerima
                </option>
              </NativeSelect>
              <Alert v-if="canLoadMenu && menu.error.value" variant="destructive">
                <AlertDescription>
                  {{ menu.error.value.message }}
                  <Button type="button" size="sm" variant="outline" @click="menu.retry"
                    >Coba lagi</Button
                  >
                </AlertDescription>
              </Alert>
              <p
                v-else-if="canLoadMenu && !menu.pending.value && !menu.data.value?.length"
                class="text-sm text-muted-foreground"
                role="status"
              >
                Tidak ada menu DISETUJUI yang tersedia pada tanggal tersebut.
              </p>
            </div>
            <div class="grid gap-2">
              <Label for="pemakaian-porsi">Jumlah porsi</Label>
              <Input
                id="pemakaian-porsi"
                v-model="porsi"
                type="number"
                min="1"
                step="1"
                :disabled="!selected"
                required
              />
            </div>
          </fieldset>
        </CardContent>
      </Card>
      <Alert v-if="formError" variant="destructive"
        ><AlertDescription>{{ formError }}</AlertDescription></Alert
      >
      <div class="flex flex-wrap gap-3">
        <Button type="submit" :disabled="saving || !selected" :aria-busy="saving">
          {{ saving ? 'Menyimpan…' : 'Simpan' }}
        </Button>
        <Button as-child variant="outline">
          <RouterLink :to="{ name: 'mbg4-pemakaian' }">Kembali ke Daftar</RouterLink>
        </Button>
      </div>
    </form>
  </section>
</template>
