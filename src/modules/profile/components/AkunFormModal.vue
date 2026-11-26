<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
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
import { ambilOpsiDapur } from '../api/dapur'
import type { Akun, AkunDiubah, FormAkun, OpsiDapur } from '../types'
import BidangForm from './BidangForm.vue'
import { opsiRole, roleButuhDapur, roleDapatDipilih } from '../utils'

const props = defineProps<{
  tampil: boolean
  mode: 'tambah' | 'ubah'
  akun?: Akun | null
}>()

const emit = defineEmits<{
  tutup: []
  tersimpan: [akun: Akun | AkunDiubah]
}>()

const form = reactive<FormAkun>({ username: '', password: '', nama: '', role: '', dapurId: '' })
const kesalahan = reactive<Record<string, string>>({})
const galatKirim = ref('')
const mengirim = ref(false)
const opsiDapur = ref<OpsiDapur[]>([])
const statusDapur = ref<'belum' | 'memuat' | 'siap' | 'gagal'>('belum')

async function muatDapur() {
  if (statusDapur.value === 'memuat' || statusDapur.value === 'siap') return
  statusDapur.value = 'memuat'
  try {
    opsiDapur.value = await ambilOpsiDapur()
    statusDapur.value = 'siap'
  } catch {
    opsiDapur.value = []
    statusDapur.value = 'gagal'
  }
}

function isiAwal() {
  for (const k of Object.keys(kesalahan)) delete kesalahan[k]
  galatKirim.value = ''
  form.username = props.akun?.username ?? ''
  form.password = ''
  form.nama = props.mode === 'ubah' ? (props.akun?.nama ?? '') : ''
  form.role =
    props.mode === 'ubah' && props.akun && roleDapatDipilih.includes(props.akun.role)
      ? props.akun.role
      : ''
  form.dapurId = ''
}

watch(
  () => form.role,
  (role) => {
    if (props.tampil && props.mode === 'tambah' && roleButuhDapur(role)) void muatDapur()
  },
)

watch(
  () => props.tampil,
  (buka) => {
    if (buka) isiAwal()
  },
  { immediate: true },
)

function validasi(): boolean {
  for (const k of Object.keys(kesalahan)) delete kesalahan[k]
  if (props.mode === 'tambah') {
    const username = form.username.trim()
    if (!username) kesalahan.username = 'Username wajib diisi.'
    else if (username.length > 50) kesalahan.username = 'Username maksimal 50 karakter.'
    if (!form.password) kesalahan.password = 'Password wajib diisi.'
    else if (form.password.length < 6) kesalahan.password = 'Password minimal 6 karakter.'
  }
  const nama = form.nama.trim()
  if (!nama) kesalahan.nama = 'Nama wajib diisi.'
  else if (nama.length > 150) kesalahan.nama = 'Nama maksimal 150 karakter.'
  if (!form.role) kesalahan.role = 'Role wajib dipilih.'
  if (props.mode === 'tambah' && roleButuhDapur(form.role) && !form.dapurId.trim()) {
    kesalahan.dapurId = 'Dapur wajib dipilih untuk role ini.'
  }
  return Object.keys(kesalahan).length === 0
}

async function kirim() {
  galatKirim.value = ''
  if (!validasi() || !form.role) return
  mengirim.value = true
  try {
    const hasil =
      props.mode === 'tambah'
        ? await buatAkun({
            username: form.username.trim(),
            password: form.password,
            nama: form.nama.trim(),
            role: form.role,
            ...(roleButuhDapur(form.role) ? { dapurId: form.dapurId.trim() } : {}),
          })
        : await ubahAkun(props.akun?.id ?? '', { nama: form.nama.trim(), role: form.role })
    emit('tersimpan', hasil)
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
      data-uji="modal-akun"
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

      <form class="grid gap-6" novalidate @submit.prevent="kirim">
        <Alert v-if="galatKirim" variant="destructive" role="alert" data-uji="galat-form">
          <AlertDescription>{{ galatKirim }}</AlertDescription>
        </Alert>

        <template v-if="mode === 'tambah'">
          <BidangForm id="akun-username" label="Username" :galat="kesalahan.username">
            <template #default="{ atribut }">
              <Input v-bind="atribut" v-model="form.username" autocomplete="off" maxlength="50" />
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
              />
            </template>
          </BidangForm>
        </template>

        <BidangForm id="akun-nama" label="Nama" :galat="kesalahan.nama">
          <template #default="{ atribut }">
            <Input v-bind="atribut" v-model="form.nama" maxlength="150" />
          </template>
        </BidangForm>
        <BidangForm id="akun-role" label="Role" :galat="kesalahan.role">
          <template #default="{ atribut }">
            <NativeSelect v-bind="atribut" v-model="form.role">
              <option value="">Pilih role</option>
              <option v-for="o in opsiRole" :key="o.nilai" :value="o.nilai">{{ o.label }}</option>
            </NativeSelect>
          </template>
        </BidangForm>

        <BidangForm
          v-if="mode === 'tambah' && roleButuhDapur(form.role)"
          id="akun-dapur"
          label="Dapur"
          :catatan="
            statusDapur === 'gagal'
              ? 'Daftar dapur tidak dapat dimuat. Isi ID dapur secara manual, misalnya DPR0001.'
              : undefined
          "
          :galat="kesalahan.dapurId"
        >
          <template #default="{ atribut }">
            <Input
              v-if="statusDapur === 'gagal'"
              v-bind="atribut"
              v-model="form.dapurId"
              maxlength="20"
              placeholder="DPR0001"
            />
            <NativeSelect
              v-else
              v-bind="atribut"
              v-model="form.dapurId"
              :disabled="statusDapur === 'memuat'"
            >
              <option value="">
                {{ statusDapur === 'memuat' ? 'Memuat dapur...' : 'Pilih dapur' }}
              </option>
              <option v-for="d in opsiDapur" :key="d.id" :value="d.id">
                {{ d.nama }} ({{ d.id }})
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
