<script setup lang="ts">
import { sessionUser } from '@/shared/auth/session'
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import { ambilHome, type Jadwal } from '../api'
import { getErrorMessage } from '@/lib/errorHandler'

interface Ringkasan { jadwalHariIni: Jadwal[]; sedangDalamPerjalanan: number; tingkatKeberhasilanBulanIni: number; pengirimanGagalKedaluwarsaBulanIni: number; porsiTerbuangBulanIni: number }
const ringkasan = ref<Ringkasan | null>(null)
const galat = ref(''); const memuat = ref(true)
const role = sessionUser.value?.role as string | undefined
const operator = role === 'OPERATOR_SEKOLAH'

async function muat() {
  memuat.value = true; galat.value = ''
  try { ringkasan.value = await ambilHome() }
  catch (error) { galat.value = getErrorMessage(error) }
  finally { memuat.value = false }
}
function angka(value: number) { return Number(value ?? 0).toLocaleString('id-ID') }
function persen(value: number) { return `${Number(value ?? 0).toLocaleString('id-ID', { maximumFractionDigits: 1 })}%` }
onMounted(muat)
</script>

<template>
  <section>
    <KepalaHalaman judul="Beranda" :sub="operator ? 'Ringkasan pengiriman yang melayani sekolah Anda.' : 'Ringkasan distribusi porsi dan jadwal operasional hari ini.'">
      <Button variant="outline" @click="muat">Muat ulang</Button>
    </KepalaHalaman>
    <KeadaanLayar v-if="memuat" jenis="memuat" judul="Memuat ringkasan distribusi…" />
    <KeadaanLayar v-else-if="galat" jenis="galat" judul="Ringkasan gagal dimuat" :pesan="galat"><Button variant="outline" @click="muat">Coba lagi</Button></KeadaanLayar>
    <template v-else-if="ringkasan">
      <div v-if="operator" class="grid grid-cols-1 gap-4 min-[701px]:grid-cols-2">
<<<<<<< HEAD
        <RouterLink to="/mbg3/pengiriman?view=konfirmasi" class="block rounded-xl border bg-primary p-6 text-primary-foreground shadow-sm transition hover:brightness-95">
=======
        <RouterLink to="/mbg3/pengiriman/konfirmasi" class="block rounded-xl border bg-primary p-6 text-primary-foreground shadow-sm transition hover:brightness-95">
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
          <span class="text-xs font-semibold uppercase tracking-wider">Pengiriman menunggu konfirmasi</span>
          <strong class="mt-3 block text-4xl font-extrabold">{{ angka(ringkasan.sedangDalamPerjalanan) }}</strong>
          <span class="mt-2 block text-sm">Lihat pengiriman untuk sekolah Anda</span>
        </RouterLink>
        <Card class="grid content-between gap-2 rounded-xl p-6">
          <span class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Peran Anda</span>
          <strong class="text-2xl">Operator Sekolah</strong>
          <span class="text-muted-foreground">Periksa pengiriman dan catat penerimaan dari halaman Pengiriman Saya.</span>
        </Card>
      </div>
      <template v-else>
        <div class="grid grid-cols-1 gap-4 min-[561px]:grid-cols-2 min-[1001px]:grid-cols-4">
          <RouterLink to="/mbg3/pengiriman/antrian" class="grid content-between gap-2 rounded-xl border bg-primary p-5 text-primary-foreground shadow-sm transition hover:brightness-95">
            <span class="text-xs font-semibold uppercase tracking-wider">Dalam perjalanan</span><strong class="text-4xl font-extrabold">{{ angka(ringkasan.sedangDalamPerjalanan) }}</strong><span class="text-sm">Buka antrian menunggu konfirmasi</span>
          </RouterLink>
          <Card class="grid content-between gap-2 rounded-xl p-5"><span class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tingkat keberhasilan</span><strong class="text-4xl font-extrabold">{{ persen(ringkasan.tingkatKeberhasilanBulanIni) }}</strong><span class="text-sm text-muted-foreground">Bulan berjalan</span></Card>
          <Card class="grid content-between gap-2 rounded-xl p-5"><span class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Gagal dan kedaluwarsa</span><strong class="text-4xl font-extrabold">{{ angka(ringkasan.pengirimanGagalKedaluwarsaBulanIni) }}</strong><span class="text-sm text-muted-foreground">Bulan berjalan</span></Card>
          <Card class="grid content-between gap-2 rounded-xl p-5"><span class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Porsi terbuang</span><strong class="text-4xl font-extrabold">{{ angka(ringkasan.porsiTerbuangBulanIni) }}</strong><span class="text-sm text-muted-foreground">Porsi · bulan berjalan</span></Card>
        </div>
        <div class="mt-10 flex items-end justify-between gap-4"><div><h2>Jadwal distribusi hari ini</h2><p class="mt-1 text-muted-foreground">Daftar jadwal sesuai cakupan dapur akun Anda.</p></div><Button as-child variant="outline"><RouterLink to="/mbg3/jadwal">Lihat jadwal</RouterLink></Button></div>
        <div v-if="ringkasan.jadwalHariIni.length" class="mt-4 grid grid-cols-1 gap-3 min-[701px]:grid-cols-2">
          <Card v-for="jadwal in ringkasan.jadwalHariIni" :key="jadwal.id" class="grid gap-3 p-5">
            <div class="flex flex-wrap items-start justify-between gap-3"><div><p class="font-mono text-sm text-muted-foreground">{{ jadwal.id }}</p><h3 class="mt-1!">{{ jadwal.namaDapur }}</h3></div><span class="lencana" :class="jadwal.status === 'FINAL' ? 'lencana--penuh' : 'lencana--garis'">{{ jadwal.status }}</span></div>
            <div class="flex flex-wrap justify-between gap-3 text-sm"><span>{{ new Date(`${jadwal.tanggalDistribusi}T00:00:00`).toLocaleDateString('id-ID', { dateStyle: 'full' }) }}</span><span class="font-medium tabular-nums">{{ angka(jadwal.totalPorsiDialokasikan) }} / {{ angka(jadwal.totalPorsiTersedia) }} porsi dialokasikan</span></div>
          </Card>
        </div>
        <KeadaanLayar v-else class="mt-4" jenis="kosong" judul="Tidak ada jadwal hari ini" pesan="Jadwal distribusi untuk hari ini akan muncul di sini." />
      </template>
    </template>
  </section>
</template>
