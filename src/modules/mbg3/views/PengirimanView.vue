<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { ambilAntrianKonfirmasi, ambilDapur, ambilDetailPengiriman, ambilKurir, ambilPengiriman, berangkatkan, cekKonfirmasi, konfirmasiPenerimaan, tandaiGagal, type Pengiriman, type PengirimanDetail } from '../api'
import { pesanGalat } from '@/shared/api/http'
import { jsPDF } from 'jspdf'
import { useRoute } from 'vue-router'
const route = useRoute()

const daftar = ref<Pengiriman[]>([])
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
const tabOperator = ref<'menunggu' | 'riwayat'>('menunggu')
const waktuDiterima = ref(waktuLokalSekarang())
const sekarang = ref(Date.now())
const user = JSON.parse(sessionStorage.getItem('simbg_user') ?? '{}') as { role?: string; nama?: string }
const userRole = user.role ?? ''
const operator = userRole === 'OPERATOR_SEKOLAH'
const canDispatch = userRole === 'PETUGAS_SPPG'
const canPrintWaybill = ['KEPALA_SPPG', 'PETUGAS_SPPG'].includes(userRole)
const detail = ref<PengirimanDetail | null>(null)
const cari = ref('')
const statusFilter = ref('')
const dapurFilter = ref('')
const dapurList = ref<{ id: string; namaDapur: string }[]>([])
const verifikasi = ref<{ id: string; namaSekolah: string; namaDapur: string; namaKurir: string; jumlahPorsiDikirim: number; waktuBerangkat: string; batasWaktuTiba: string } | null>(null)
const gagalPilihan = ref<Pengiriman | null>(null)
const alasanGagal = ref('')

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
  const cocokTab = !operator || (tabOperator.value === 'menunggu' ? item.status === 'DALAM_PERJALANAN' : item.status !== 'DALAM_PERJALANAN')
  const cocokDapur = !dapurFilter.value || item.dapurId === dapurFilter.value
  return cocokFilter && cocokCari && cocokTab && cocokDapur
}))

function hitungSisaWaktu(item: Pengiriman) {
  if (!item.batasWaktuTiba) return 'Batas tiba tidak tersedia'
  const sisaMenit = Math.max(0, Math.ceil((new Date(item.batasWaktuTiba).getTime() - sekarang.value) / 60_000))
  return sisaMenit > 0 ? `${sisaMenit} menit tersisa` : 'Batas waktu terlewati'
}

async function muat() {
  galat.value = ''
  try {
    daftar.value = route.path.endsWith('/antrian') ? await ambilAntrianKonfirmasi() : await ambilPengiriman()
    if (!operator) {
      const [kurir, dapurs] = await Promise.all([ambilKurir(), ambilDapur()])
      kurirList.value = kurir
      dapurList.value = dapurs.map(d => ({ id: d.id, namaDapur: d.namaDapur }))
    }
  } catch (error) { galat.value = pesanGalat(error) }
}

function waktuJakarta() { return new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().replace('Z', '+07:00') }

async function berangkat(item: Pengiriman) {
  const id = kurirId.value[item.id]
  if (!id) { galat.value = 'Pilih kurir terlebih dahulu.'; return }
  try { await berangkatkan(item.id, id, waktuJakarta()); info.value = 'Status pengiriman diperbarui.'; await muat() }
  catch (error) { galat.value = pesanGalat(error) }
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

async function lihat(item: Pengiriman) {
  try { detail.value = await ambilDetailPengiriman(item.id) }
  catch (error) { galat.value = pesanGalat(error) }
}

function cetakSurat(item: Pengiriman) {
  if (['DIJADWALKAN', 'DIBATALKAN'].includes(item.status)) return
  void lihat(item).then(() => {
    if (!detail.value) return
    const d = detail.value
    const pdf = new jsPDF()
    pdf.setFontSize(18)
    pdf.text('Surat Jalan Distribusi Porsi', 14, 20)
    pdf.setFontSize(11)
    const lines = [`ID Pengiriman: ${d.id}`, `Jadwal: ${d.jadwalId}`, `Dapur: ${d.dapur?.namaDapur ?? '—'}`, `Sekolah: ${d.sekolah.namaSekolah} (${d.sekolah.npsn})`, `Alamat: ${d.sekolah.alamat}`, `Porsi dikirim: ${d.jumlahPorsiDikirim}`, `Kurir: ${d.kurir?.nama ?? '—'} · ${d.kurir?.platNomor ?? '—'}`, `Berangkat: ${d.waktuBerangkat ?? '—'}`, `Batas tiba: ${d.batasWaktuTiba ?? '—'}`, `Kode konfirmasi: ${d.kodeKonfirmasi ?? '—'}`]
    pdf.text(lines, 14, 34)
    pdf.save(`SuratJalan-${d.id}.pdf`)
  })
}

let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => { if (route.query.status) statusFilter.value = String(route.query.status); if (route.query.view === 'konfirmasi') tabOperator.value = 'menunggu'; void muat(); timer = setInterval(() => { sekarang.value = Date.now() }, 30_000) })
onUnmounted(() => { if (timer) clearInterval(timer) })
</script>

<template>
  <section>
    <header class="kepala-halaman">
      <div><p class="label">MBG3 / Operasional</p><h1>{{ route.path.endsWith('/antrian') ? 'Antrian Menunggu Konfirmasi' : operator ? 'Pengiriman Saya' : 'Pengiriman' }}</h1><p class="kepala-halaman__sub">Perbarui perjalanan atau catat penerimaan untuk sekolah Anda.</p></div>
      <button class="tombol" @click="muat">Muat ulang</button>
    </header>
    <p v-if="galat" class="pesan-galat" role="alert">{{ galat }}</p>
    <p v-if="info" class="pesan-info jarak-atas" role="status">{{ info }}</p>
    <div v-if="operator" class="baris jarak-atas" role="tablist" aria-label="Kelompok pengiriman">
      <button class="tombol" :aria-selected="tabOperator === 'menunggu'" @click="tabOperator = 'menunggu'">Menunggu</button>
      <button class="tombol" :aria-selected="tabOperator === 'riwayat'" @click="tabOperator = 'riwayat'">Riwayat</button>
    </div>
    <div class="baris jarak-atas">
      <input v-model="cari" class="masukan" placeholder="Cari ID atau sekolah">
      <select v-if="!operator" v-model="dapurFilter" class="masukan"><option value="">Semua dapur</option><option v-for="dapur in dapurList" :key="dapur.id" :value="dapur.id">{{ dapur.namaDapur }}</option></select>
      <select v-model="statusFilter" class="masukan"><option value="">Semua status</option><option v-for="status in ['DIJADWALKAN', 'DALAM_PERJALANAN', 'DITERIMA', 'DITERIMA_SEBAGIAN', 'DITOLAK', 'GAGAL', 'KEDALUWARSA', 'DIBATALKAN']" :key="status">{{ status }}</option></select>
    </div>
    <div class="tabel-bungkus jarak-atas"><table class="tabel"><thead><tr><th>Pengiriman</th><th>Sekolah</th><th>Dikirim</th><th>Diterima</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
      <tr v-for="item in filtered" :key="item.id">
        <td>{{ item.id }}<small>{{ item.jadwalId }} · {{ item.namaDapur }}</small><small v-if="operator && item.status === 'DALAM_PERJALANAN'" :class="{ 'tenggat--lewat': item.batasWaktuTiba && new Date(item.batasWaktuTiba).getTime() <= sekarang, 'tenggat--dekat': item.batasWaktuTiba && new Date(item.batasWaktuTiba).getTime() > sekarang && new Date(item.batasWaktuTiba).getTime() - sekarang < 30 * 60_000 }">{{ hitungSisaWaktu(item) }}<template v-if="item.batasWaktuTiba && new Date(item.batasWaktuTiba).getTime() <= sekarang"> · segera tandai gagal/kedaluwarsa</template></small></td>
        <td>{{ item.sekolah?.namaSekolah }}</td><td>{{ item.jumlahPorsiDikirim }}</td><td>{{ item.jumlahPorsiDiterima ?? '—' }}</td><td>{{ item.status }}</td>
        <td><div class="aksi">
          <button class="tombol tombol--kecil" @click="lihat(item)">Detail</button>
          <button v-if="canPrintWaybill && !['DIJADWALKAN', 'DIBATALKAN'].includes(item.status)" class="tombol tombol--kecil" @click="cetakSurat(item)">Surat jalan</button>
          <template v-if="canDispatch && item.status === 'DIJADWALKAN'"><select v-model="kurirId[item.id]" class="masukan masukan--kecil" :aria-label="`Kurir untuk ${item.id}`"><option value="">Pilih kurir</option><option v-for="kurir in kurirList" :key="kurir.id" :value="kurir.id">{{ kurir.nama }}</option></select><button class="tombol tombol--kecil" @click="berangkat(item)">Berangkat</button></template>
          <button v-if="canDispatch && item.status === 'DALAM_PERJALANAN'" class="tombol tombol--kecil" @click="gagal(item)">Tandai gagal</button>
          <button v-if="operator && item.status === 'DALAM_PERJALANAN'" class="tombol tombol--kecil" @click="mulaiKonfirmasi(item)">Konfirmasi</button>
        </div></td>
      </tr>
      <tr v-if="!filtered.length"><td colspan="6" class="teks-redup">Tidak ada pengiriman.</td></tr>
    </tbody></table></div>

    <div v-if="detail" class="latar-modal" role="dialog" aria-modal="true"><div class="modal"><h2>Pengiriman {{ detail.id }}</h2><p>{{ detail.sekolah.namaSekolah }} · {{ detail.status }}</p><p>Dikirim {{ detail.jumlahPorsiDikirim }} · diterima {{ detail.jumlahPorsiDiterima ?? '—' }} · kurir {{ detail.kurir?.nama ?? '—' }}</p><p>{{ detail.catatanPenerimaan ?? '' }}</p><h3 class="jarak-atas">Riwayat status</h3><ul><li v-for="(row, index) in detail.riwayat" :key="index">{{ row.tanggalPerubahan }} · {{ row.statusSebelumnya ?? '—' }} → {{ row.statusBaru }} · {{ row.namaPelaku }} ({{ row.rolePengubah }})</li></ul><div class="formulir__aksi"><button class="tombol" @click="detail = null">Tutup</button></div></div></div>

    <div v-if="pilihan" class="latar-modal" role="dialog" aria-modal="true"><form class="modal formulir" @submit.prevent="konfirmasi">
      <h2>Konfirmasi penerimaan</h2><p>{{ pilihan.id }} · {{ pilihan.sekolah.namaSekolah }}</p>
      <div class="bidang"><label for="kode">Kode dari surat jalan</label><div class="baris"><input id="kode" v-model="kode" class="masukan" required maxlength="6" autocomplete="off"><button type="button" class="tombol" @click="cekKode">Verifikasi</button></div><p v-if="verifikasi" class="pesan-info">Kode cocok untuk {{ verifikasi.namaSekolah }}, {{ verifikasi.jumlahPorsiDikirim }} porsi.</p></div>
      <template v-if="verifikasi">
        <div class="bidang"><label for="waktuDiterima">Waktu diterima</label><input id="waktuDiterima" v-model="waktuDiterima" class="masukan" type="datetime-local" required></div>
        <p v-if="sudahLewatBatas" class="pesan-galat" role="alert">Batas tiba terlewati. Status akan menjadi kedaluwarsa dan porsi diterima dicatat 0.</p>
        <template v-else>
          <div class="bidang"><label for="jenis">Keputusan</label><select id="jenis" v-model="jenis" class="masukan"><option value="TERIMA">Terima</option><option value="TOLAK">Tolak</option></select></div>
          <div v-if="jenis === 'TERIMA'" class="bidang"><label for="jumlah">Porsi diterima</label><input id="jumlah" v-model.number="diterima" class="masukan" type="number" min="1" :max="verifikasi.jumlahPorsiDikirim" required></div>
          <div class="bidang"><label for="kondisi">Kondisi</label><select id="kondisi" v-model="kondisi" class="masukan"><option>BAIK</option><option>SEBAGIAN_RUSAK</option><option :disabled="jenis === 'TERIMA'">RUSAK</option></select></div>
        </template>
        <div class="bidang"><label for="penerima">Nama penerima</label><input id="penerima" v-model="nama" class="masukan" required></div>
        <div class="bidang"><label for="catatan">Catatan</label><textarea id="catatan" v-model="catatan" class="masukan" rows="2"></textarea></div>
        <div v-if="ringkasan" class="kartu kartu--putih"><h3>Ringkasan sebelum disimpan</h3><p>Lama perjalanan: {{ ringkasan.elapsed }} menit</p><p>Status akhir: {{ ringkasan.status }}</p><p>Porsi terbuang: {{ ringkasan.porsiTerbuang }}</p></div>
      </template>
      <div class="formulir__aksi"><button type="button" class="tombol" @click="pilihan = null">Batal</button><button class="tombol tombol--utama" type="submit" :disabled="!verifikasi || !waktuDiterima">Simpan konfirmasi</button></div>
    </form></div>
    <div v-if="gagalPilihan" class="latar-modal" role="dialog" aria-modal="true"><form class="modal formulir" @submit.prevent="simpanGagal"><h2>Tandai pengiriman gagal</h2><p>{{ gagalPilihan.id }} · {{ gagalPilihan.sekolah.namaSekolah }}</p><div class="bidang"><label for="alasan-gagal">Alasan kegagalan</label><textarea id="alasan-gagal" v-model="alasanGagal" class="masukan" rows="3" required maxlength="500"></textarea></div><div class="formulir__aksi"><button type="button" class="tombol" @click="gagalPilihan = null">Batal</button><button type="submit" class="tombol tombol--utama">Simpan kegagalan</button></div></form></div>
  </section>
</template>

<style scoped>.tenggat--dekat{color:#946200;font-weight:700}.tenggat--lewat{color:#a12622;font-weight:700}</style>
