<script setup lang="ts">
import { nextTick, reactive, ref, watch } from 'vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { Spinner } from '@/components/ui/spinner'
import { getErrorMessage } from '@/lib/errorHandler'
import { buatAkun, ubahAkun } from '../api/akun'
import { ambilOpsiDapur, type OpsiDapur } from '../api/dapur'
import type { Akun, AkunDiubah, Role } from '../types'
import { labelRole } from '../utils'
import BidangForm from './BidangForm.vue'

const props = defineProps<{
  tampil: boolean
  mode: 'tambah' | 'ubah'
  akun?: Akun | null
  fokusCadangan?: HTMLElement | null
}>()

const emit = defineEmits<{
  tutup: []
  tersimpan: [akun: Akun | AkunDiubah]
}>()

const form = reactive({ username: '', password: '', nama: '', role: '' as Role | '', dapurId: '' })
const kesalahan = ref<Partial<Record<keyof typeof form, string>>>({})
const galatKirim = ref('')
const mengirim = ref(false)
// Role ADMIN hanya milik akun seeder, jadi tidak ditawarkan saat menambah maupun mengubah akun.
const opsiRole = (Object.entries(labelRole) as [Role, string][]).filter(
  ([nilai]) => nilai !== 'ADMIN',
)
const opsiDapur = ref<OpsiDapur[]>([])
const statusDapur = ref<'belum' | 'memuat' | 'siap' | 'gagal'>('belum')
let pemicu: HTMLElement | null = null

watch(
  () => props.tampil,
  (buka) => {
    if (!buka) return
    form.username = ''
    form.password = ''
    form.nama = props.akun?.nama ?? ''
    form.role = props.akun?.role ?? ''
    form.dapurId = ''
    kesalahan.value = {}
    galatKirim.value = ''
  },
  { immediate: true },
)

function roleButuhDapur(pilihan: Role | ''): boolean {
  return pilihan === 'KEPALA_SPPG' || pilihan === 'AHLI_GIZI' || pilihan === 'PETUGAS_SPPG'
}

watch(
  () => form.role,
  async (pilihan) => {
    delete kesalahan.value.dapurId
    if (pilihan) delete kesalahan.value.role
    if (
      !props.tampil ||
      props.mode !== 'tambah' ||
      !roleButuhDapur(pilihan) ||
      statusDapur.value === 'memuat' ||
      statusDapur.value === 'siap'
    ) {
      return
    }

    statusDapur.value = 'memuat'
    try {
      opsiDapur.value = await ambilOpsiDapur()
      statusDapur.value = 'siap'
    } catch {
      statusDapur.value = 'gagal'
    }
  },
)

function roleTersedia(pilihan: Role, akun: Akun): boolean {
  if (pilihan === akun.role) return true
  if (pilihan === 'OPERATOR_SEKOLAH') return Boolean(akun.sekolahId?.trim())
  if (roleButuhDapur(pilihan)) return Boolean(akun.dapurId?.trim())
  return true
}

function simpanFokus() {
  pemicu = document.activeElement instanceof HTMLElement ? document.activeElement : null
}

function pulihkanFokus(event: Event) {
  event.preventDefault()
  const tujuan = pemicu?.isConnected ? pemicu : props.fokusCadangan
  tujuan?.focus()
}

async function kirim(event: Event) {
  if (mengirim.value) return

  const elemenForm = event.currentTarget as HTMLFormElement
  const { password, role } = form
  const nama = form.nama.trim()
  const username = form.username.trim()
  const dapurId = form.dapurId.trim()
  const tambah = props.mode === 'tambah'
  galatKirim.value = ''
  kesalahan.value = {}

  if (tambah) {
    if (!username) kesalahan.value.username = 'Username wajib diisi.'
    else if (username.length > 50) kesalahan.value.username = 'Username maksimal 50 karakter.'
    if (!password.trim()) kesalahan.value.password = 'Password wajib diisi.'
    else if (password.length < 6) kesalahan.value.password = 'Password minimal 6 karakter.'
    if (roleButuhDapur(role) && !dapurId) {
      kesalahan.value.dapurId = 'Dapur wajib dipilih untuk role ini.'
    }
  }
  if (!nama) kesalahan.value.nama = 'Nama wajib diisi.'
  else if (nama.length > 150) kesalahan.value.nama = 'Nama maksimal 150 karakter.'
  if (!role) kesalahan.value.role = 'Role wajib dipilih.'

  if (Object.keys(kesalahan.value).length > 0 || !role) {
    await nextTick()
    elemenForm.querySelector<HTMLElement>('[aria-invalid="true"]:not(:disabled)')?.focus()
    return
  }

  const akun = props.akun
  mengirim.value = true
  try {
    if (tambah) {
      const hasil = await buatAkun({
        username,
        password,
        nama,
        role,
        ...(roleButuhDapur(role) ? { dapurId } : {}),
      })
      emit('tersimpan', hasil)
    } else if (akun) {
      const hasil = await ubahAkun(akun.id, { nama, role })
      emit('tersimpan', hasil)
    }
  } catch (e) {
    galatKirim.value = getErrorMessage(e)
  } finally {
    mengirim.value = false
  }
}
</script>

<template>
  <Dialog
    :open="tampil"
    @update:open="
      (buka) => {
        if (!buka && !mengirim) emit('tutup')
      }
    "
  >
    <DialogContent
      class="max-h-[calc(100dvh-2rem)] overflow-y-auto"
      :show-close-button="false"
      data-uji="modal-akun"
      @open-auto-focus="simpanFokus"
      @close-auto-focus="pulihkanFokus"
      @interact-outside="
        (event) => {
          if (mengirim) event.preventDefault()
        }
      "
      @escape-key-down="
        (event) => {
          if (mengirim) event.preventDefault()
        }
      "
    >
      <DialogHeader>
        <DialogTitle>{{ mode === 'tambah' ? 'Tambah Akun' : 'Ubah Akun' }}</DialogTitle>
        <DialogDescription>
          {{
            mode === 'tambah'
              ? 'Buat akun baru untuk pengguna SIMBG.'
              : `Perbarui nama dan role akun ${akun?.username ?? ''}.`
          }}
        </DialogDescription>
      </DialogHeader>

      <form v-if="mode === 'tambah' || akun" class="grid gap-6" novalidate @submit.prevent="kirim">
        <Alert v-if="galatKirim" variant="destructive" role="alert" data-uji="galat-form">
          <AlertDescription>{{ galatKirim }}</AlertDescription>
        </Alert>

        <template v-if="mode === 'tambah'">
          <BidangForm id="akun-username" label="Username" :galat="kesalahan.username">
            <template #default="{ atribut }">
              <Input
                v-bind="atribut"
                v-model="form.username"
                autocomplete="off"
                maxlength="50"
                required
              />
            </template>
          </BidangForm>
          <BidangForm
            id="akun-password"
            label="Password"
            catatan="Minimal 6 karakter."
            :galat="kesalahan.password"
          >
            <template #default="{ atribut }">
              <Input
                v-bind="atribut"
                v-model="form.password"
                type="password"
                autocomplete="new-password"
                required
              />
            </template>
          </BidangForm>
        </template>

        <BidangForm id="akun-nama" label="Nama" :galat="kesalahan.nama">
          <template #default="{ atribut }">
            <Input v-bind="atribut" v-model="form.nama" maxlength="150" required />
          </template>
        </BidangForm>
        <BidangForm
          id="akun-role"
          label="Role"
          :galat="kesalahan.role"
          :catatan="
            mode === 'ubah'
              ? 'Role terkait dapur atau sekolah hanya bisa dipilih jika relasinya sudah tersimpan pada akun.'
              : undefined
          "
        >
          <template #default="{ atribut }">
            <NativeSelect v-bind="atribut" v-model="form.role" required>
              <option v-if="mode === 'tambah'" value="">Pilih role</option>
              <option
                v-for="[nilai, label] in opsiRole"
                :key="nilai"
                :value="nilai"
                :disabled="mode === 'ubah' && !!akun && !roleTersedia(nilai, akun)"
              >
                {{ label }}
              </option>
            </NativeSelect>
          </template>
        </BidangForm>
        <BidangForm
          v-if="mode === 'tambah' && roleButuhDapur(form.role)"
          id="akun-dapur"
          label="Dapur"
          :galat="kesalahan.dapurId"
          :catatan="
            statusDapur === 'gagal'
              ? 'Daftar dapur tidak dapat dimuat. Isi ID dapur secara manual, misalnya DPR0001.'
              : undefined
          "
        >
          <template #default="{ atribut }">
            <Input
              v-if="statusDapur === 'gagal'"
              v-bind="atribut"
              v-model="form.dapurId"
              maxlength="20"
              placeholder="DPR0001"
              required
            />
            <NativeSelect
              v-else
              v-bind="atribut"
              v-model="form.dapurId"
              :disabled="statusDapur === 'memuat'"
              required
            >
              <option value="">
                {{ statusDapur === 'memuat' ? 'Memuat dapur...' : 'Pilih dapur' }}
              </option>
              <option v-for="dapur in opsiDapur" :key="dapur.id" :value="dapur.id">
                {{ dapur.nama }} ({{ dapur.id }})
              </option>
            </NativeSelect>
          </template>
        </BidangForm>

        <DialogFooter>
          <Button type="button" variant="outline" :disabled="mengirim" @click="emit('tutup')">
            Batal
          </Button>
          <Button type="submit" :disabled="mengirim" :aria-busy="mengirim">
            <Spinner v-if="mengirim" />
            {{ mengirim ? 'Menyimpan...' : 'Simpan' }}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
