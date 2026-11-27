<script setup lang="ts">
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Spinner } from '@/components/ui/spinner'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'

import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import {
  ambilDetailPenerima,
  nonaktifkanPenerima,
  tinjauUlangPenerima,
  tolakPenerima,
  verifikasiPenerima,
} from '@/modules/mbg2/api/penerima'
import { ApiError, getErrorMessage } from '@/lib/errorHandler'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import ModalFeedback from '@/components/elements/ModalFeedback.vue'
import StatusBadge from '@/modules/mbg2/components/StatusBadge.vue'
import { useSesi } from '@/modules/profile/session'
import type { PenerimaDetail } from '@/modules/mbg2/types/api'

import type { AksiPenerima } from '../types/routes'

const konfigurasi: Record<
  AksiPenerima,
  { judul: string; label: string; tombol: string; bahaya: boolean; sukses: string }
> = {
  verifikasi: {
    judul: 'Verifikasi Penerima',
    label: 'Catatan verifikasi',
    tombol: 'Verifikasi',
    bahaya: false,
    sukses: 'Penerima berhasil diverifikasi.',
  },
  tolak: {
    judul: 'Tolak Penerima',
    label: 'Alasan penolakan',
    tombol: 'Tolak',
    bahaya: true,
    sukses: 'Pengajuan penerima ditolak.',
  },
  nonaktifkan: {
    judul: 'Nonaktifkan Penerima',
    label: 'Alasan penonaktifan',
    tombol: 'Nonaktifkan',
    bahaya: true,
    sukses: 'Penerima berhasil dinonaktifkan.',
  },
  'tinjau-ulang': {
    judul: 'Tinjau Ulang Penerima',
    label: 'Alasan tinjau ulang',
    tombol: 'Kembalikan ke Diajukan',
    bahaya: false,
    sukses: 'Penerima dikembalikan ke status Diajukan.',
  },
}

const props = defineProps<{ id: string; aksi: AksiPenerima }>()
const router = useRouter()
const { pengguna } = useSesi()

const id = computed(() => props.id)
const aksi = computed(() => props.aksi)
const tampilan = computed(() => konfigurasi[aksi.value])

const data = ref<PenerimaDetail | null>(null)
const teks = ref('')

const memuat = ref(true)
const tidakAda = ref(false)
const galatMuat = ref('')
const galatKirim = ref('')
const kesalahan = ref<Record<string, string>>({})
const mengirim = ref(false)
const berhasil = ref(false)

async function muatAwal() {
  try {
    data.value = await ambilDetailPenerima(id.value)
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) {
      tidakAda.value = true
    } else {
      galatMuat.value = getErrorMessage(e)
    }
  } finally {
    memuat.value = false
  }
}

async function kirim() {
  galatKirim.value = ''
  kesalahan.value = {}
  if (!teks.value.trim()) {
    kesalahan.value.teks = `${tampilan.value.label} wajib diisi.`
  }
  if (Object.keys(kesalahan.value).length > 0) {
    return
  }
  mengirim.value = true
  try {
    switch (aksi.value) {
      case 'verifikasi':
        await verifikasiPenerima(id.value, teks.value.trim())
        break
      case 'tolak':
        await tolakPenerima(id.value, teks.value.trim())
        break
      case 'nonaktifkan':
        await nonaktifkanPenerima(id.value, teks.value.trim())
        break
      default:
        await tinjauUlangPenerima(id.value, teks.value.trim())
    }
    berhasil.value = true
  } catch (e) {
    galatKirim.value = getErrorMessage(e)
  } finally {
    mengirim.value = false
  }
}

onMounted(muatAwal)
</script>

<template>
  <section>
    <KepalaHalaman :judul="tampilan.judul" :sub="`Penerima ${id}`" />

    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="tidakAda" jenis="kosong" judul="Penerima tidak ditemukan">
      <Button as-child variant="default"
        ><RouterLink to="/mbg2/penerima">Kembali</RouterLink></Button
      >
    </KeadaanLayar>
    <KeadaanLayar
      v-else-if="galatMuat"
      jenis="galat"
      judul="Data gagal dimuat"
      :pesan="galatMuat"
    />

    <form v-else-if="data" class="grid gap-5" novalidate @submit.prevent="kirim">
      <dl class="pasangan" data-uji="info-penerima">
        <div class="pasangan__item">
          <dt>ID</dt>
          <dd class="font-mono text-[0.8125rem]">{{ data.id }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Nama</dt>
          <dd>{{ data.nama }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>NISN</dt>
          <dd class="font-mono text-[0.8125rem]">{{ data.nisn }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Rombel/Sekolah</dt>
          <dd>{{ data.namaRombel }} / {{ data.namaSekolah }}</dd>
        </div>
        <div class="pasangan__item">
          <dt>Status</dt>
          <dd><StatusBadge jenis="penerima" :nilai="data.status" /></dd>
        </div>
      </dl>
      <Alert v-if="galatKirim" role="alert" data-uji="galat-form" variant="destructive"
        ><AlertDescription>{{ galatKirim }}</AlertDescription></Alert
      >

      <div v-if="aksi === 'verifikasi'" class="grid min-w-0 content-start gap-2.5">
        <Label for="verifikator">Nama verifikator</Label>
        <Input
          id="verifikator"
          :model-value="pengguna?.nama ?? ''"
          readonly
          disabled
          data-uji="verifikator"
        />
      </div>

      <div class="grid min-w-0 content-start gap-2.5">
        <Label for="teks">{{ tampilan.label }}</Label>
        <Textarea id="teks" v-model="teks" rows="4"></Textarea>
        <p v-if="kesalahan.teks" class="text-sm text-destructive">{{ kesalahan.teks }}</p>
      </div>

      <div class="mt-2 flex flex-wrap justify-end gap-3">
        <Button as-child variant="outline"
          ><RouterLink :to="`/mbg2/penerima/${id}`">Batal</RouterLink></Button
        >
        <Button
          type="submit"
          :variant="tampilan.bahaya ? 'destructive' : 'default'"
          :disabled="mengirim"
          :aria-busy="mengirim"
        >
          <Spinner v-if="mengirim" />
          {{ mengirim ? 'Memproses...' : tampilan.tombol }}
        </Button>
      </div>
    </form>

    <ModalFeedback
      :tampil="berhasil"
      judul="Berhasil"
      :pesan="tampilan.sukses"
      label-tombol="Lihat detail"
      @tutup="router.push(`/mbg2/penerima/${id}`)"
    />
  </section>
</template>
