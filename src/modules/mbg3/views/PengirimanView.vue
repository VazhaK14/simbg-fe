<script setup lang="ts">
import { sessionUser } from '@/shared/auth/session'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { ambilAntrianKonfirmasi, ambilDapur, ambilDetailPengiriman, ambilKurir, ambilPengiriman, berangkatkan, batalkanAlokasi, ubahAlokasi, cekKonfirmasi, konfirmasiPenerimaan, tandaiGagal, type Pengiriman, type PengirimanDetail } from '../api'
import { pesanGalat } from '@/shared/api/http'
import { unduhSuratJalan } from '../utils/suratJalan'
import { useRoute, useRouter } from 'vue-router'
import { RouterLink } from 'vue-router'
import DataTabel, { type KolomTabel } from '@/components/elements/DataTabel.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
const route = useRoute()
const router = useRouter()
const antrian = computed(() => route.path.endsWith('/antrian'))

const daftar = ref<Pengiriman[]>([])
const memuat = ref(true)
const kurirList = ref<{ id: string; nama: string }[]>([])
const galat = ref('')
const info = ref('')
const kurirId = ref<Record<string, string>>({})
const pilihan = ref<Pengiriman | null>(null)
const kode = ref('')
const diterima = ref(0)
const nama = ref('')
const catatan = ref('')
const jenis = ref<'TERIMA' | 'TOLAK'>('TERIMA')
const kondisi = ref('BAIK')
type TabOperator = 'semua' | 'menunggu' | 'riwayat'
const tabOperator = ref<TabOperator>('semua')
const waktuDiterima = ref(waktuLokalSekarang())
const sekarang = ref(Date.now())
const user = (sessionUser.value ?? {}) as { role?: string; nama?: string }
const userRole = user.role ?? ''
const operator = userRole === 'OPERATOR_SEKOLAH'
const canDispatch = userRole === 'PETUGAS_SPPG'
const canPrintWaybill = ['KEPALA_SPPG', 'PETUGAS_SPPG'].includes(userRole)
const detail = ref<PengirimanDetail | null>(null)
const mode = ref<'ubah' | 'batal' | null>(null); const jumlahBaru = ref(0); const memproses = ref(false)
const bisaKelola = computed(() => canDispatch && detail.value?.status === 'DIJADWALKAN' && detail.value?.jadwalStatus === 'DRAF')
const bisaBerangkat = computed(() => canDispatch && detail.value?.status === 'DIJADWALKAN' && detail.value?.jadwalStatus === 'FINAL')
function bukaAksi(m: 'ubah' | 'batal') { mode.value = m; jumlahBaru.value = detail.value?.jumlahPorsiDikirim ?? 0; galat.value = '' }
async function simpanAksiAlokasi() {
  if (!detail.value) return; memproses.value = true; galat.value = ''
  try {
    if (mode.value === 'ubah') { if (!Number.isInteger(jumlahBaru.value) || jumlahBaru.value < 1) { galat.value = 'Jumlah porsi harus bilangan bulat positif.'; return } await ubahAlokasi(detail.value.id, jumlahBaru.value); info.value = 'Jumlah alokasi diperbarui.' }
    else { await batalkanAlokasi(detail.value.id); info.value = 'Alokasi dibatalkan.' }
    const id = detail.value.id; mode.value = null; await muat(); detail.value = await ambilDetailPengiriman(id)
  } catch (error) { galat.value = pesanGalat(error) } finally { memproses.value = false }
}
const cari = ref('')
const statusFilter = ref('')
const dapurFilter = ref('')
const dapurList = ref<{ id: string; namaDapur: string }[]>([])
const verifikasi = ref<{ id: string; namaSekolah: string; namaDapur: string; namaKurir: string; jumlahPorsiDikirim: number; waktuBerangkat: string; batasWaktuTiba: string } | null>(null)
const gagalPilihan = ref<Pengiriman | null>(null)
const alasanGagal = ref('')
const dispatchPilihan = ref<Pengiriman | null>(null)

function waktuLokalSekarang() {
  const date = new Date()
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

watch(kode, () => { verifikasi.value = null })

const sudahLewatBatas = computed(() => Boolean(
  verifikasi.value && waktuDiterima.value
  && new Date(waktuDiterima.value).getTime() > new Date(verifikasi.value.batasWaktuTiba).getTime(),
))

const ringkasan = computed(() => {
  if (!verifikasi.value || !waktuDiterima.value) return null
  const elapsed = Math.max(0, Math.floor((new Date(waktuDiterima.value).getTime() - new Date(verifikasi.value.waktuBerangkat).getTime()) / 60_000))
  const jumlahDiterima = sudahLewatBatas.value || jenis.value === 'TOLAK' ? 0 : diterima.value
  const status = sudahLewatBatas.value
    ? 'KEDALUWARSA'
    : jenis.value === 'TOLAK'
      ? 'DITOLAK'
      : jumlahDiterima === verifikasi.value.jumlahPorsiDikirim ? 'DITERIMA' : 'DITERIMA_SEBAGIAN'
  return { elapsed, jumlahDiterima, status, porsiTerbuang: verifikasi.value.jumlahPorsiDikirim - jumlahDiterima }
})

const filtered = computed(() => daftar.value.filter((item) => {
  const cocokFilter = !statusFilter.value || item.status === statusFilter.value
  const cocokCari = !cari.value || `${item.id} ${item.sekolah?.namaSekolah} ${item.jadwalId}`.toLowerCase().includes(cari.value.toLowerCase())
  const cocokTab = !operator || tabOperator.value === 'semua' || (tabOperator.value === 'menunggu' ? item.status === 'DALAM_PERJALANAN' : item.status !== 'DALAM_PERJALANAN')
  const cocokDapur = !dapurFilter.value || item.dapurId === dapurFilter.value
  return cocokFilter && cocokCari && cocokTab && cocokDapur
}))
const kolomTabel = computed<KolomTabel<Pengiriman>[]>(() => antrian.value ? [
  { judul: 'ID Pengiriman', data: x => x.id },
  { judul: 'Sekolah', data: x => x.sekolah?.namaSekolah ?? '' },
  { judul: 'Dapur', data: x => x.namaDapur ?? '' },
  { judul: 'Kurir', data: x => x.namaKurir ?? '—' },
  { judul: 'Berangkat', data: x => x.waktuBerangkat ?? '' },
  { judul: 'Batas Tiba', data: x => x.batasWaktuTiba ?? '' },
  { judul: 'Hitung Mundur', data: x => x.batasWaktuTiba ? Math.max(0, new Date(x.batasWaktuTiba).getTime() - sekarang.value) : Number.MAX_SAFE_INTEGER, tampil: x => hitungSisaWaktu(x) },
<<<<<<< HEAD
  { judul: 'Aksi', data: x => x.id, tampil: x => `<a data-rute="/mbg3/pengiriman?detail=${encodeURIComponent(x.id)}" href="/mbg3/pengiriman?detail=${encodeURIComponent(x.id)}" class="${buttonVariants({ variant: 'outline', size: 'sm' })}">Detail</a>${x.batasWaktuTiba && new Date(x.batasWaktuTiba).getTime() <= sekarang.value ? ` <a data-rute="/mbg3/pengiriman/${encodeURIComponent(x.id)}/gagal" href="/mbg3/pengiriman/${encodeURIComponent(x.id)}/gagal" class="${buttonVariants({ variant: 'destructive', size: 'sm' })}">Tandai gagal</a>` : ''}`, bisaUrut: false },
=======
  { judul: 'Aksi', data: x => x.id, tampil: x => `<a data-rute="/mbg3/pengiriman/${encodeURIComponent(x.id)}" href="/mbg3/pengiriman/${encodeURIComponent(x.id)}" class="${buttonVariants({ variant: 'outline', size: 'sm' })}">Detail</a>${canDispatch && x.batasWaktuTiba && new Date(x.batasWaktuTiba).getTime() <= sekarang.value ? ` <a data-rute="/mbg3/pengiriman/${encodeURIComponent(x.id)}/gagal" href="/mbg3/pengiriman/${encodeURIComponent(x.id)}/gagal" class="${buttonVariants({ variant: 'destructive', size: 'sm' })}">Tandai gagal</a>` : ''}`, bisaUrut: false },
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
] : [
  { judul: 'ID Pengiriman', data: x => x.id }, { judul: 'Tanggal Distribusi', data: x => x.tanggalDistribusi ?? '' },
  { judul: 'Dapur', data: x => x.namaDapur ?? '' }, { judul: 'Sekolah', data: x => x.sekolah?.namaSekolah ?? '' },
  { judul: 'Dikirim', data: x => x.jumlahPorsiDikirim }, { judul: 'Diterima', data: x => x.jumlahPorsiDiterima ?? '' },
  { judul: 'Status', data: x => x.status },
  ...(operator ? [{ judul: 'Sisa Waktu', data: (x: Pengiriman) => x.batasWaktuTiba ? new Date(x.batasWaktuTiba).getTime() : Number.MAX_SAFE_INTEGER, tampil: (x: Pengiriman) => x.status === 'DALAM_PERJALANAN' ? hitungSisaWaktu(x) : '—', bisaUrut: false }] : []),
  { judul: 'Aksi', data: x => x.id, tampil: x => {
<<<<<<< HEAD
    const detailUrl = `/mbg3/pengiriman?detail=${encodeURIComponent(x.id)}`
=======
    const detailUrl = `/mbg3/pengiriman/${encodeURIComponent(x.id)}`
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
    const links = [`<a data-rute="${detailUrl}" href="${detailUrl}" class="${buttonVariants({ variant: 'outline', size: 'sm' })}">Detail</a>`]
    if (canPrintWaybill && !['DIJADWALKAN','DIBATALKAN'].includes(x.status)) { const url = `/mbg3/pengiriman?surat=${encodeURIComponent(x.id)}`; links.push(`<a data-rute="${url}" href="${url}" class="${buttonVariants({ variant: 'outline', size: 'sm' })}">Surat jalan</a>`) }
    if (canDispatch && x.status === 'DIJADWALKAN') { const url = `/mbg3/pengiriman/${encodeURIComponent(x.id)}/berangkat`; links.push(`<a data-rute="${url}" href="${url}" class="${buttonVariants({ size: 'sm' })}">Berangkat</a>`) }
    if (canDispatch && x.status === 'DALAM_PERJALANAN') { const url = `/mbg3/pengiriman/${encodeURIComponent(x.id)}/gagal`; links.push(`<a data-rute="${url}" href="${url}" class="${buttonVariants({ variant: 'destructive', size: 'sm' })}">Tandai gagal</a>`) }
    if (operator && x.status === 'DALAM_PERJALANAN') { const url = `/mbg3/pengiriman/konfirmasi?id=${encodeURIComponent(x.id)}`; links.push(`<a data-rute="${url}" href="${url}" class="${buttonVariants({ size: 'sm' })}">Konfirmasi</a>`) }
    return links.join(' · ')
  }, bisaUrut: false },
])
function kelasAntrian(item: Pengiriman) {
  const deadline = item.batasWaktuTiba ? new Date(item.batasWaktuTiba).getTime() : 0
  if (deadline && deadline <= sekarang.value) return 'antrian-lewat'
  if (deadline && deadline - sekarang.value < 30 * 60_000) return 'antrian-dekat'
  return ''
}

function hitungSisaWaktu(item: Pengiriman) {
  if (!item.batasWaktuTiba) return 'Batas tiba tidak tersedia'
  const sisaMenit = Math.max(0, Math.ceil((new Date(item.batasWaktuTiba).getTime() - sekarang.value) / 60_000))
  return sisaMenit > 0 ? `${sisaMenit} menit tersisa` : (operator ? 'Batas waktu terlewati' : 'Batas waktu terlewati — konfirmasi sekolah akan menghasilkan status Kedaluwarsa')
}

async function muat() {
  memuat.value = true
  galat.value = ''
  try {
    daftar.value = route.path.endsWith('/antrian') ? await ambilAntrianKonfirmasi() : await ambilPengiriman()
    if (!operator) {
      const [kurir, dapurs] = await Promise.all([ambilKurir(), ambilDapur()])
      kurirList.value = kurir
      dapurList.value = dapurs.map(d => ({ id: d.id, namaDapur: d.namaDapur }))
    }
  } catch (error) { galat.value = pesanGalat(error) }
  finally { memuat.value = false }
}

function waktuJakarta() { return new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().replace('Z', '+07:00') }

async function berangkat(item: Pengiriman): Promise<boolean> {
  const id = kurirId.value[item.id]
  if (!id) { galat.value = 'Pilih kurir terlebih dahulu.'; return false }
  try { await berangkatkan(item.id, id, waktuJakarta()); info.value = 'Status pengiriman diperbarui.'; await muat(); return true }
  catch (error) { galat.value = pesanGalat(error); return false }
}

async function gagal(item: Pengiriman) {
  gagalPilihan.value = item
  alasanGagal.value = ''
  galat.value = ''
}

async function simpanGagal() {
  if (!gagalPilihan.value || !alasanGagal.value.trim()) return
  try { await tandaiGagal(gagalPilihan.value.id, alasanGagal.value.trim()); info.value = 'Kegagalan pengiriman dicatat.'; gagalPilihan.value = null; await muat() }
  catch (error) { galat.value = pesanGalat(error) }
}

function mulaiKonfirmasi(item: Pengiriman) {
  pilihan.value = item
  kode.value = ''
  verifikasi.value = null
  diterima.value = item.jumlahPorsiDikirim
  nama.value = user.nama ?? ''
  catatan.value = ''
  jenis.value = 'TERIMA'
  kondisi.value = 'BAIK'
  waktuDiterima.value = waktuLokalSekarang()
  galat.value = ''
}

async function cekKode() {
  if (!pilihan.value) return
  galat.value = ''
  try { verifikasi.value = await cekKonfirmasi(pilihan.value.id, kode.value.trim().toUpperCase()) }
  catch (error) { verifikasi.value = null; galat.value = pesanGalat(error) }
}

async function konfirmasi() {
  if (!pilihan.value || !verifikasi.value || !ringkasan.value) return
  if (!sudahLewatBatas.value) {
    const perluCatatan = jenis.value === 'TOLAK' || kondisi.value !== 'BAIK' || diterima.value < verifikasi.value.jumlahPorsiDikirim
    if (perluCatatan && !catatan.value.trim()) { galat.value = 'Catatan wajib diisi untuk penolakan, penerimaan sebagian, atau porsi rusak.'; return }
    if (jenis.value === 'TERIMA' && kondisi.value === 'RUSAK') { galat.value = 'Porsi dengan kondisi rusak harus ditolak.'; return }
  }
  try {
    await konfirmasiPenerimaan({
      id: pilihan.value.id,
      kodeKonfirmasi: kode.value.trim().toUpperCase(),
      waktuDiterima: new Date(waktuDiterima.value).toISOString(),
      jenisKonfirmasi: sudahLewatBatas.value ? undefined : jenis.value,
      jumlahPorsiDiterima: sudahLewatBatas.value ? undefined : ringkasan.value.jumlahDiterima,
      kondisiPenerimaan: sudahLewatBatas.value ? undefined : kondisi.value,
      namaPenerimaSekolah: nama.value,
      catatanPenerimaan: catatan.value,
    })
    info.value = 'Penerimaan berhasil dicatat.'
    pilihan.value = null
    kode.value = ''
    await muat()
  } catch (error) { galat.value = pesanGalat(error) }
}

<<<<<<< HEAD
async function lihat(item: Pengiriman) {
  try { detail.value = await ambilDetailPengiriman(item.id) }
  catch (error) { galat.value = pesanGalat(error) }
}

function cetakSurat(item: Pengiriman) {
  if (['DIJADWALKAN', 'DIBATALKAN'].includes(item.status)) return
  void lihat(item).then(() => {
    if (!detail.value) return
    const d = detail.value
    void unduhSuratJalan(d)
  })
=======
function cetakSurat(item: Pengiriman) {
  if (['DIJADWALKAN', 'DIBATALKAN'].includes(item.status)) return
  ambilDetailPengiriman(item.id).then(unduhSuratJalan).catch((error: unknown) => { galat.value = pesanGalat(error) })
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
}

const konfirmasiOperator = computed(() => operator && tabOperator.value === 'menunggu')
function pilihTab(tab: TabOperator) {
  tabOperator.value = tab
  const query = { ...route.query }
  if (tab === 'semua') delete query.view
  else query.view = tab
  void router.replace({ query })
}
let timer: ReturnType<typeof setInterval> | undefined
async function bukaDariRute() {
  if (route.query.status) statusFilter.value = String(route.query.status)
<<<<<<< HEAD
=======
  if (route.query.detail) { void router.replace(`/mbg3/pengiriman/${String(route.query.detail)}`); return }
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
  if (operator && route.query.view === 'konfirmasi') { void router.replace('/mbg3/pengiriman/konfirmasi'); return }
  tabOperator.value = route.query.view === 'menunggu' ? 'menunggu' : route.query.view === 'riwayat' ? 'riwayat' : 'semua'
  await muat()
  const target = String(route.query.detail ?? route.query.gagal ?? route.query.konfirmasi ?? route.query.dispatch ?? route.query.surat ?? '')
  if (target) {
    const row = daftar.value.find(x => x.id === target)
<<<<<<< HEAD
    if (route.query.detail && row) await lihat(row)
=======
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
    if (route.query.gagal && row) await gagal(row)
    if (route.query.konfirmasi && row) mulaiKonfirmasi(row)
    if (route.query.dispatch && row) dispatchPilihan.value = row
    if (route.query.surat && row) cetakSurat(row)
  }
}
watch(() => [route.path, route.query.detail, route.query.gagal, route.query.konfirmasi, route.query.dispatch, route.query.surat, route.query.status, route.query.view], () => { void bukaDariRute() })
onMounted(() => { void bukaDariRute(); timer = setInterval(() => { sekarang.value = Date.now() }, 30_000) })
onUnmounted(() => { if (timer) clearInterval(timer) })
</script>

<template>
  <section class="space-y-6">
    <KepalaHalaman :judul="antrian ? 'Antrian Menunggu Konfirmasi' : konfirmasiOperator ? 'Menunggu Konfirmasi' : operator ? 'Pengiriman Saya' : 'Pengiriman'" :sub="antrian ? `${daftar.filter(x => x.status === 'DALAM_PERJALANAN').length} pengiriman menunggu konfirmasi.` : konfirmasiOperator ? `${daftar.filter(x => x.status === 'DALAM_PERJALANAN').length} pengiriman dalam perjalanan menunggu konfirmasi penerimaan dari sekolah Anda.` : 'Pantau status distribusi, jadwal keberangkatan, dan penerimaan sekolah.'">
      <Button v-if="canDispatch && !antrian" as-child><RouterLink to="/mbg3/pengiriman/create">Buat Alokasi</RouterLink></Button>
      <Button v-if="['ADMIN', 'KOORDINATOR_BGN', 'KEPALA_SPPG'].includes(userRole) && !antrian" as-child variant="outline"><RouterLink to="/mbg3/statistik">Statistik</RouterLink></Button>
      <Button v-if="!operator && !antrian" as-child variant="outline"><RouterLink to="/mbg3/pengiriman/antrian">Antrian ({{ daftar.filter(x => x.status === 'DALAM_PERJALANAN').length }})</RouterLink></Button>
      <Button variant="outline" :disabled="memuat" @click="muat">Muat ulang</Button>
    </KepalaHalaman>
    <div v-if="galat" class="pesan-galat" role="alert">{{ galat }}</div>
    <div v-if="info" class="pesan-info" role="status">{{ info }}</div>
    <div v-if="operator" class="flex flex-wrap gap-2" role="tablist" aria-label="Kelompok pengiriman">
      <Button :variant="tabOperator === 'semua' ? 'default' : 'outline'" :aria-selected="tabOperator === 'semua'" @click="pilihTab('semua')">Semua</Button>
      <Button :variant="tabOperator === 'menunggu' ? 'default' : 'outline'" :aria-selected="tabOperator === 'menunggu'" @click="pilihTab('menunggu')">Menunggu konfirmasi</Button>
      <Button :variant="tabOperator === 'riwayat' ? 'default' : 'outline'" :aria-selected="tabOperator === 'riwayat'" @click="pilihTab('riwayat')">Riwayat</Button>
    </div>
    <Card>
      <CardHeader><CardTitle>{{ antrian || konfirmasiOperator ? 'Pengiriman Menunggu' : 'Daftar Pengiriman' }}</CardTitle><CardDescription>{{ antrian ? 'Pengiriman yang belum dikonfirmasi sekolah, diurutkan berdasarkan batas waktu tiba.' : konfirmasiOperator ? 'Pilih pengiriman yang sudah tiba, lalu konfirmasi penerimaan dengan kode konfirmasi.' : 'Cari dan filter data dalam cakupan akses Anda.' }}</CardDescription></CardHeader>
      <CardContent class="space-y-5">
        <div class="alat">
          <div class="grid min-w-52 content-start gap-2.5"><Label for="cari-pengiriman">Cari</Label><Input id="cari-pengiriman" v-model="cari" placeholder="ID pengiriman atau sekolah" /></div>
          <div v-if="!operator" class="grid min-w-44 content-start gap-2.5"><Label for="dapur-pengiriman">Dapur</Label><NativeSelect id="dapur-pengiriman" v-model="dapurFilter"><option value="">Semua dapur</option><option v-for="dapur in dapurList" :key="dapur.id" :value="dapur.id">{{ dapur.namaDapur }}</option></NativeSelect></div>
          <div class="grid min-w-44 content-start gap-2.5"><Label for="status-pengiriman">Status</Label><NativeSelect id="status-pengiriman" v-model="statusFilter"><option value="">Semua status</option><option v-for="status in ['DIJADWALKAN', 'DALAM_PERJALANAN', 'DITERIMA', 'DITERIMA_SEBAGIAN', 'DITOLAK', 'GAGAL', 'KEDALUWARSA', 'DIBATALKAN']" :key="status">{{ status }}</option></NativeSelect></div>
        </div>
        <KeadaanLayar v-if="memuat" jenis="memuat" judul="Memuat pengiriman…" />
        <KeadaanLayar v-else-if="galat && !daftar.length" jenis="galat" judul="Pengiriman gagal dimuat" :pesan="galat"><Button variant="outline" @click="muat">Coba lagi</Button></KeadaanLayar>
<<<<<<< HEAD
        <DataTabel v-else-if="antrian" :kolom="kolomTabel" :baris="filtered" :urut-kolom="5" urut-arah="asc" :kelas-baris="kelasAntrian" teks-kosong="Semua pengiriman sudah dikonfirmasi." nomor />
        <DataTabel v-else :kolom="kolomTabel" :baris="filtered" :urut-kolom="1" urut-arah="desc" :teks-kosong="konfirmasiOperator ? 'Tidak ada pengiriman yang menunggu konfirmasi.' : 'Tidak ada pengiriman yang cocok.'" nomor />
=======
        <DataTabel v-else-if="antrian" :kolom="kolomTabel" :baris="filtered" tanpa-cari :urut-kolom="5" urut-arah="asc" :kelas-baris="kelasAntrian" teks-kosong="Semua pengiriman sudah dikonfirmasi." nomor />
        <DataTabel v-else :kolom="kolomTabel" :baris="filtered" tanpa-cari :urut-kolom="1" urut-arah="desc" :teks-kosong="konfirmasiOperator ? 'Tidak ada pengiriman yang menunggu konfirmasi.' : 'Tidak ada pengiriman yang cocok.'" nomor />
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
      </CardContent>
    </Card>
    <Dialog :open="!!detail" @update:open="open => { if (!open) detail = null }"><DialogContent class="max-h-[88vh] overflow-y-auto sm:max-w-3xl"><DialogHeader><DialogTitle>Detail Pengiriman {{ detail?.id }}</DialogTitle><DialogDescription>{{ detail?.sekolah.namaSekolah }} · {{ detail?.status }}</DialogDescription></DialogHeader><div v-if="detail" class="grid grid-cols-1 gap-4 min-[701px]:grid-cols-2"><Card class="p-4"><h3 class="font-semibold">Alokasi</h3><p class="mt-2 text-sm">{{ detail.jadwalId }} · {{ detail.dapur.namaDapur }}</p><p class="text-sm">{{ detail.jumlahPorsiDikirim.toLocaleString('id-ID') }} porsi dikirim</p><p class="text-sm">Menu: {{ detail.menuSiklusId ?? '—' }}</p></Card><Card class="p-4"><h3 class="font-semibold">Keberangkatan</h3><p class="mt-2 text-sm">Kurir: {{ detail.kurir?.nama ?? '—' }}</p><p class="text-sm">Berangkat: {{ detail.waktuBerangkat ?? 'Belum berangkat' }}</p><p class="text-sm">Batas tiba: {{ detail.batasWaktuTiba ?? '—' }}</p></Card><Card class="p-4 min-[701px]:col-span-2"><h3 class="font-semibold">Penerimaan</h3><div class="mt-3 grid grid-cols-2 gap-3 text-sm"><p>Waktu: {{ detail.waktuDiterima ?? 'Belum diterima' }}</p><p>Diterima: {{ detail.jumlahPorsiDiterima ?? '—' }} porsi</p><p>Terbuang: {{ detail.porsiTerbuang ?? '—' }} porsi</p><p>Lama perjalanan: {{ detail.lamaPerjalananMenit ?? '—' }} menit</p><p>Kondisi: {{ detail.kondisiPenerimaan ?? '—' }}</p><p v-if="canPrintWaybill && detail.kodeKonfirmasi && !['DIJADWALKAN','DIBATALKAN'].includes(detail.status)">Kode konfirmasi: <span class="font-mono">{{ detail.kodeKonfirmasi }}</span></p><p>Penerima: {{ detail.namaPenerimaSekolah ?? '—' }}</p><p class="col-span-2">Catatan: {{ detail.catatanPenerimaan ?? '—' }}</p></div></Card></div><div v-if="detail" class="space-y-3"><h3 class="font-semibold">Riwayat status</h3><ol class="space-y-2"> <li v-for="row in detail.riwayat" :key="row.id" class="rounded-lg border p-3 text-sm"><p class="font-medium">{{ row.statusSebelumnya ?? 'Awal' }} <span class="text-muted-foreground">→</span> {{ row.statusBaru }}</p><p class="text-muted-foreground">{{ new Date(row.tanggalPerubahan).toLocaleString('id-ID') }} · {{ row.namaPelaku }} ({{ row.rolePengubah }})</p><p v-if="row.keterangan" class="mt-1">{{ row.keterangan }}</p></li></ol></div><div v-if="galat && detail" class="pesan-galat" role="alert">{{ galat }}</div><DialogFooter class="flex-wrap gap-2"><Button v-if="bisaKelola" variant="outline" @click="bukaAksi('ubah')">Ubah Alokasi</Button><Button v-if="bisaKelola" variant="destructive" @click="bukaAksi('batal')">Batalkan Alokasi</Button><Button v-if="bisaBerangkat" as-child><RouterLink :to="`/mbg3/pengiriman/${detail?.id}/berangkat`">Berangkatkan</RouterLink></Button><Button v-if="canDispatch && detail?.status === 'DALAM_PERJALANAN'" variant="destructive" as-child><RouterLink :to="`/mbg3/pengiriman/${detail?.id}/gagal`">Tandai Gagal</RouterLink></Button><Button v-if="detail && canPrintWaybill && !['DIJADWALKAN','DIBATALKAN'].includes(detail.status)" variant="outline" @click="cetakSurat(detail)">Unduh Surat Jalan</Button><Button variant="outline" @click="detail = null">Kembali</Button></DialogFooter></DialogContent></Dialog>
    <Dialog :open="!!mode" @update:open="open => { if (!open) mode = null }"><DialogContent><form class="space-y-5" @submit.prevent="simpanAksiAlokasi"><DialogHeader><DialogTitle>{{ mode === 'ubah' ? 'Ubah Alokasi' : 'Batalkan Alokasi?' }}</DialogTitle><DialogDescription>{{ detail?.id }} · {{ detail?.sekolah.namaSekolah }}</DialogDescription></DialogHeader><div v-if="galat" class="pesan-galat" role="alert">{{ galat }}</div><div v-if="mode === 'ubah'" class="grid gap-2"><Label for="jumlah-ubah">Jumlah porsi dikirim</Label><Input id="jumlah-ubah" v-model.number="jumlahBaru" type="number" :min="detail?.kebutuhanPorsi ?? 1" required /></div><p v-else class="text-sm">Alokasi akan dibatalkan dan porsi dikembalikan ke sisa jadwal.</p><DialogFooter><Button type="button" variant="outline" @click="mode = null">Batal</Button><Button type="submit" :variant="mode === 'batal' ? 'destructive' : 'default'" :disabled="memproses">{{ mode === 'ubah' ? 'Simpan' : 'Ya, batalkan' }}</Button></DialogFooter></form></DialogContent></Dialog>

    <Dialog :open="!!dispatchPilihan" @update:open="open => { if (!open) dispatchPilihan = null }"><DialogContent><form v-if="dispatchPilihan" class="space-y-5" @submit.prevent="berangkat(dispatchPilihan).then(ok => { if (ok) dispatchPilihan = null })"><DialogHeader><DialogTitle>Catat Keberangkatan</DialogTitle><DialogDescription>{{ dispatchPilihan.id }} · {{ dispatchPilihan.sekolah.namaSekolah }} · {{ dispatchPilihan.jumlahPorsiDikirim.toLocaleString('id-ID') }} porsi</DialogDescription></DialogHeader><div v-if="galat" class="pesan-galat" role="alert">{{ galat }}</div><div class="grid gap-2"><Label :for="`kurir-${dispatchPilihan.id}`">Kurir</Label><NativeSelect :id="`kurir-${dispatchPilihan.id}`" v-model="kurirId[dispatchPilihan.id]" required><option value="">Pilih kurir</option><option v-for="kurir in kurirList" :key="kurir.id" :value="kurir.id">{{ kurir.nama }}</option></NativeSelect></div><p class="text-sm text-muted-foreground">Waktu berangkat akan dicatat saat disimpan.</p><DialogFooter><Button type="button" variant="outline" @click="dispatchPilihan = null">Batal</Button><Button type="submit">Simpan keberangkatan</Button></DialogFooter></form></DialogContent></Dialog>

    <Dialog :open="!!pilihan" @update:open="open => { if (!open) pilihan = null }"><DialogContent class="max-h-[88vh] overflow-y-auto"><form v-if="pilihan" class="space-y-5" @submit.prevent="konfirmasi"><DialogHeader><DialogTitle>Konfirmasi Penerimaan</DialogTitle><DialogDescription>{{ pilihan.id }} · {{ pilihan.sekolah.namaSekolah }}</DialogDescription></DialogHeader><div v-if="galat" class="pesan-galat" role="alert">{{ galat }}</div><div class="grid gap-2"><Label for="kode">Kode dari surat jalan</Label><div class="flex gap-2"><Input id="kode" v-model="kode" required maxlength="6" autocomplete="off" /><Button type="button" variant="outline" @click="cekKode">Verifikasi</Button></div><p v-if="verifikasi" class="pesan-info">Kode cocok untuk {{ verifikasi.namaSekolah }}, {{ verifikasi.jumlahPorsiDikirim }} porsi.</p></div><template v-if="verifikasi"><div class="grid gap-2"><Label for="waktuDiterima">Waktu diterima</Label><Input id="waktuDiterima" v-model="waktuDiterima" type="datetime-local" required /></div><p v-if="sudahLewatBatas" class="pesan-galat" role="alert">Batas tiba terlewati. Status akan menjadi kedaluwarsa dan porsi diterima dicatat 0.</p><div v-else class="grid grid-cols-1 gap-4 min-[601px]:grid-cols-2"><div class="grid gap-2"><Label for="jenis">Keputusan</Label><NativeSelect id="jenis" v-model="jenis"><option value="TERIMA">Terima</option><option value="TOLAK">Tolak</option></NativeSelect></div><div v-if="jenis === 'TERIMA'" class="grid gap-2"><Label for="jumlah">Porsi diterima</Label><Input id="jumlah" v-model.number="diterima" type="number" min="1" :max="verifikasi.jumlahPorsiDikirim" required /></div><div class="grid gap-2"><Label for="kondisi">Kondisi</Label><NativeSelect id="kondisi" v-model="kondisi"><option>BAIK</option><option>SEBAGIAN_RUSAK</option><option :disabled="jenis === 'TERIMA'">RUSAK</option></NativeSelect></div></div><div class="grid gap-2"><Label for="penerima">Nama penerima</Label><Input id="penerima" v-model="nama" required /></div><div class="grid gap-2"><Label for="catatan">Catatan</Label><Textarea id="catatan" v-model="catatan" rows="2" /></div><Card v-if="ringkasan" class="p-4"><h3 class="font-semibold">Ringkasan sebelum disimpan</h3><div class="mt-3 grid grid-cols-2 gap-2 text-sm"><p>Lama perjalanan: {{ ringkasan.elapsed }} menit</p><p>Status akhir: {{ ringkasan.status }}</p><p>Porsi terbuang: {{ ringkasan.porsiTerbuang }}</p></div></Card></template><DialogFooter><Button type="button" variant="outline" @click="pilihan = null">Batal</Button><Button type="submit" :disabled="!verifikasi || !waktuDiterima">Simpan konfirmasi</Button></DialogFooter></form></DialogContent></Dialog>

    <Dialog :open="!!gagalPilihan" @update:open="open => { if (!open) gagalPilihan = null }"><DialogContent><form v-if="gagalPilihan" class="space-y-5" @submit.prevent="simpanGagal"><DialogHeader><DialogTitle>Tandai Pengiriman Gagal</DialogTitle><DialogDescription>{{ gagalPilihan.id }} · {{ gagalPilihan.sekolah.namaSekolah }}</DialogDescription></DialogHeader><div v-if="galat" class="pesan-galat" role="alert">{{ galat }}</div><div class="grid gap-2"><Label for="alasan-gagal">Alasan kegagalan</Label><Textarea id="alasan-gagal" v-model="alasanGagal" rows="3" required maxlength="500" /></div><DialogFooter><Button type="button" variant="outline" @click="gagalPilihan = null">Batal</Button><Button type="submit" variant="destructive">Simpan kegagalan</Button></DialogFooter></form></DialogContent></Dialog>
  </section>
</template>

<style scoped>.tenggat--dekat{color:#946200;font-weight:700}.tenggat--lewat{color:#a12622;font-weight:700}:global(tr.antrian-dekat){background:#fff8db!important}:global(tr.antrian-lewat){background:#fee9e7!important}</style>
