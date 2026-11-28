<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft } from '@lucide/vue'
import { toast } from 'vue-sonner'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { getErrorMessage } from '@/lib/errorHandler'
import { ambilProfilSaatIni, ubahPassword, ubahProfil } from '../api/auth'
import BidangForm from '../components/BidangForm.vue'
import { perbaruiNama } from '../session'
import type { PenggunaSaatIni } from '../types'
import { labelRole } from '../utils'

const router = useRouter()

// Kembali ke halaman sebelumnya; jika tidak ada riwayat, ke beranda
function kembali() {
  if (window.history.state?.back) router.back()
  else router.push('/')
}

const profil = ref<PenggunaSaatIni | null>(null)
const memuat = ref(true)
const galatMuat = ref('')

async function muat() {
  memuat.value = true
  galatMuat.value = ''
  try {
    profil.value = await ambilProfilSaatIni()
    formNama.nama = profil.value.nama
  } catch (e) {
    galatMuat.value = getErrorMessage(e)
  } finally {
    memuat.value = false
  }
}

// Ubah nama
const formNama = reactive({ nama: '' })
const kesalahanNama = reactive<Record<string, string>>({})
const galatNama = ref('')
const menyimpanNama = ref(false)

async function simpanNama() {
  for (const k of Object.keys(kesalahanNama)) delete kesalahanNama[k]
  galatNama.value = ''
  const nama = formNama.nama.trim()
  if (!nama) kesalahanNama.nama = 'Nama wajib diisi.'
  else if (nama.length > 150) kesalahanNama.nama = 'Nama maksimal 150 karakter.'
  if (Object.keys(kesalahanNama).length > 0) return

  menyimpanNama.value = true
  try {
    profil.value = await ubahProfil(nama)
    formNama.nama = profil.value.nama
    perbaruiNama(profil.value.nama)
    toast.success('Nama berhasil diperbarui.')
  } catch (e) {
    galatNama.value = getErrorMessage(e)
  } finally {
    menyimpanNama.value = false
  }
}

// Ubah password
const formPassword = reactive({ lama: '', baru: '', konfirmasi: '' })
const kesalahanPassword = reactive<Record<string, string>>({})
const galatPassword = ref('')
const menyimpanPassword = ref(false)

async function simpanPassword() {
  for (const k of Object.keys(kesalahanPassword)) delete kesalahanPassword[k]
  galatPassword.value = ''
  if (!formPassword.lama) kesalahanPassword.lama = 'Password lama wajib diisi.'
  if (!formPassword.baru) kesalahanPassword.baru = 'Password baru wajib diisi.'
  else if (formPassword.baru.length < 6)
    kesalahanPassword.baru = 'Password baru minimal 6 karakter.'
  else if (formPassword.baru === formPassword.lama)
    kesalahanPassword.baru = 'Password baru harus berbeda dari password lama.'
  if (!formPassword.konfirmasi) kesalahanPassword.konfirmasi = 'Konfirmasi password wajib diisi.'
  else if (formPassword.konfirmasi !== formPassword.baru)
    kesalahanPassword.konfirmasi = 'Konfirmasi password harus sama dengan password baru.'
  if (Object.keys(kesalahanPassword).length > 0) return

  menyimpanPassword.value = true
  try {
    await ubahPassword(formPassword.lama, formPassword.baru)
    Object.assign(formPassword, { lama: '', baru: '', konfirmasi: '' })
    toast.success('Password berhasil diubah.')
  } catch (e) {
    galatPassword.value = getErrorMessage(e)
  } finally {
    menyimpanPassword.value = false
  }
}

onMounted(muat)
</script>

<template>
  <section>
    <Button type="button" class="mb-4" data-uji="tombol-kembali" @click="kembali">
      <ArrowLeft class="size-4" />
      Back
    </Button>

    <KepalaHalaman judul="Profil Saya" sub="Lihat data akun Anda, ubah nama, dan ganti password." />

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar
      v-else-if="galatMuat"
      jenis="galat"
      judul="Profil gagal dimuat"
      :pesan="galatMuat"
    >
      <Button type="button" variant="outline" @click="muat">Coba lagi</Button>
    </KeadaanLayar>

    <div v-else-if="profil" class="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Data akun</CardTitle>
          <CardDescription
            >Username dan role hanya dapat diubah oleh administrator.</CardDescription
          >
        </CardHeader>
        <CardContent>
          <dl class="grid gap-6 min-[701px]:grid-cols-3" data-uji="data-profil">
            <div class="grid content-start gap-1.5">
              <dt
                class="text-[0.8125rem] font-semibold tracking-wide text-muted-foreground uppercase"
              >
                Username
              </dt>
              <dd>{{ profil.username }}</dd>
            </div>
            <div class="grid content-start gap-1.5">
              <dt
                class="text-[0.8125rem] font-semibold tracking-wide text-muted-foreground uppercase"
              >
                Nama
              </dt>
              <dd>{{ profil.nama }}</dd>
            </div>
            <div class="grid content-start gap-1.5">
              <dt
                class="text-[0.8125rem] font-semibold tracking-wide text-muted-foreground uppercase"
              >
                Role
              </dt>
              <dd>{{ labelRole[profil.role] }}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <div class="grid items-start gap-6 min-[901px]:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ubah nama</CardTitle>
          </CardHeader>
          <CardContent>
            <form class="grid gap-6" novalidate data-uji="form-nama" @submit.prevent="simpanNama">
              <Alert v-if="galatNama" variant="destructive" role="alert" data-uji="galat-nama">
                <AlertDescription>{{ galatNama }}</AlertDescription>
              </Alert>
              <BidangForm id="profil-nama" label="Nama" :galat="kesalahanNama.nama">
                <template #default="{ atribut }">
                  <Input v-bind="atribut" v-model="formNama.nama" maxlength="150" />
                </template>
              </BidangForm>
              <div>
                <Button type="submit" :disabled="menyimpanNama" :aria-busy="menyimpanNama">
                  <Spinner v-if="menyimpanNama" />
                  {{ menyimpanNama ? 'Menyimpan...' : 'Simpan nama' }}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ubah password</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              class="grid gap-6"
              novalidate
              data-uji="form-password"
              @submit.prevent="simpanPassword"
            >
              <Alert
                v-if="galatPassword"
                variant="destructive"
                role="alert"
                data-uji="galat-password"
              >
                <AlertDescription>{{ galatPassword }}</AlertDescription>
              </Alert>
              <BidangForm
                id="profil-password-lama"
                label="Password lama"
                :galat="kesalahanPassword.lama"
              >
                <template #default="{ atribut }">
                  <Input
                    v-bind="atribut"
                    v-model="formPassword.lama"
                    type="password"
                    autocomplete="current-password"
                  />
                </template>
              </BidangForm>
              <BidangForm
                id="profil-password-baru"
                label="Password baru"
                catatan="Minimal 6 karakter dan berbeda dari password lama."
                :galat="kesalahanPassword.baru"
              >
                <template #default="{ atribut }">
                  <Input
                    v-bind="atribut"
                    v-model="formPassword.baru"
                    type="password"
                    autocomplete="new-password"
                  />
                </template>
              </BidangForm>
              <BidangForm
                id="profil-password-konfirmasi"
                label="Konfirmasi password baru"
                :galat="kesalahanPassword.konfirmasi"
              >
                <template #default="{ atribut }">
                  <Input
                    v-bind="atribut"
                    v-model="formPassword.konfirmasi"
                    type="password"
                    autocomplete="new-password"
                  />
                </template>
              </BidangForm>
              <div>
                <Button type="submit" :disabled="menyimpanPassword" :aria-busy="menyimpanPassword">
                  <Spinner v-if="menyimpanPassword" />
                  {{ menyimpanPassword ? 'Menyimpan...' : 'Ubah password' }}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  </section>
</template>