<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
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
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Spinner } from '@/components/ui/spinner'
import { getErrorMessage } from '@/lib/errorHandler'
import { buatAkun, ubahAkun } from '../api/akun'
import type { Akun, FormAkun } from '../types'
import { opsiRole, roleDapatDipilih } from '../utils'

const props = defineProps<{
  tampil: boolean
  mode: 'tambah' | 'ubah'
  akun?: Akun | null
}>()

const emit = defineEmits<{
  tutup: []
  tersimpan: [akun: Akun]
}>()

const form = reactive<FormAkun>({ username: '', password: '', nama: '', role: '' })
const kesalahan = reactive<Record<string, string>>({})
const galatKirim = ref('')
const mengirim = ref(false)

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
}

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

      <form class="formulir" novalidate @submit.prevent="kirim">
        <p v-if="galatKirim" class="pesan-galat" role="alert" data-uji="galat-form">
          {{ galatKirim }}
        </p>

        <template v-if="mode === 'tambah'">
          <div class="bidang">
            <Label for="akun-username">Username</Label>
            <Input id="akun-username" v-model="form.username" autocomplete="off" maxlength="50" />
            <span v-if="kesalahan.username" class="pesan-galat">{{ kesalahan.username }}</span>
          </div>
          <div class="bidang">
            <Label for="akun-password">Password</Label>
            <Input
              id="akun-password"
              v-model="form.password"
              type="password"
              autocomplete="new-password"
            />
            <span class="bidang__catatan">Minimal 6 karakter.</span>
            <span v-if="kesalahan.password" class="pesan-galat">{{ kesalahan.password }}</span>
          </div>
        </template>

        <div class="bidang">
          <Label for="akun-nama">Nama</Label>
          <Input id="akun-nama" v-model="form.nama" maxlength="150" />
          <span v-if="kesalahan.nama" class="pesan-galat">{{ kesalahan.nama }}</span>
        </div>
        <div class="bidang">
          <Label for="akun-role">Role</Label>
          <NativeSelect id="akun-role" v-model="form.role">
            <option value="">Pilih role</option>
            <option v-for="o in opsiRole" :key="o.nilai" :value="o.nilai">{{ o.label }}</option>
          </NativeSelect>
          <span v-if="kesalahan.role" class="pesan-galat">{{ kesalahan.role }}</span>
        </div>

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
