<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { ambilAntrianKonfirmasi, ambilDapur, ambilDetailPengiriman, ambilKurir, ambilPengiriman, berangkatkan, cekKonfirmasi, konfirmasiPenerimaan, tandaiGagal, type Pengiriman, type PengirimanDetail } from '../api'
import { pesanGalat } from '@/shared/api/http'
import { jsPDF } from 'jspdf'
import { useRoute } from 'vue-router'
import { RouterLink } from 'vue-router'
import DataTabel, { type KolomTabel } from '@/components/elements/DataTabel.vue'
const route = useRoute()
const antrian = computed(() => route.path.endsWith('/antrian'))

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
  const cocokTab = !operator || (tabOperator.value === 'menunggu' ? item.status === 'DALAM_PERJALANAN' : item.status !== 'DALAM_PERJALANAN')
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
  { judul: 'Aksi', data: x => x.id, tampil: x => `<a data-rute="/mbg3/pengiriman?detail=${x.id}" href="/mbg3/pengiriman?detail=${x.id}" class="tautan-tabel">Detail</a>${x.batasWaktuTiba && new Date(x.batasWaktuTiba).getTime() <= sekarang.value ? ` · <a data-rute="/mbg3/pengiriman/${x.id}/gagal" href="/mbg3/pengiriman/${x.id}/gagal" class="tautan-tabel">Tandai gagal</a>` : ''}`, bisaUrut: false },
] : [
  { judul: 'ID Pengiriman', data: x => x.id }, { judul: 'Tanggal Distribusi', data: x => x.tanggalDistribusi ?? '' },
  { judul: 'Dapur', data: x => x.namaDapur ?? '' }, { judul: 'Sekolah', data: x => x.sekolah?.namaSekolah ?? '' },
  { judul: 'Dikirim', data: x => x.jumlahPorsiDikirim }, { judul: 'Diterima', data: x => x.jumlahPorsiDiterima ?? '' },
  { judul: 'Status', data: x => x.status }, { judul: 'Aksi', data: x => x.id, tampil: x => {
    const links = [`<a data-rute="/mbg3/pengiriman?detail=${x.id}" href="/mbg3/pengiriman?detail=${x.id}" class="tautan-tabel">Detail</a>`]
    if (canPrintWaybill && !['DIJADWALKAN','DIBATALKAN'].includes(x.status)) links.push(`<a data-rute="/mbg3/pengiriman?surat=${x.id}" href="/mbg3/pengiriman?surat=${x.id}" class="tautan-tabel">Surat jalan</a>`)
    if (canDispatch && x.status === 'DIJADWALKAN') links.push(`<a data-rute="/mbg3/pengiriman/${x.id}/berangkat" href="/mbg3/pengiriman/${x.id}/berangkat" class="tautan-tabel">Berangkat</a>`)
    if (canDispatch && x.status === 'DALAM_PERJALANAN') links.push(`<a data-rute="/mbg3/pengiriman/${x.id}/gagal" href="/mbg3/pengiriman/${x.id}/gagal" class="tautan-tabel">Tandai gagal</a>`)
    if (operator && x.status === 'DALAM_PERJALANAN') links.push(`<a data-rute="/mbg3/pengiriman?konfirmasi=${x.id}" href="/mbg3/pengiriman?konfirmasi=${x.id}" class="tautan-tabel">Konfirmasi</a>`)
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
    const lines = [`ID Pengiriman: ${d.id}`, `Tanggal distribusi: ${d.tanggalDistribusi ?? '—'}`, `Jadwal: ${d.jadwalId}`, `Dapur: ${d.dapur?.namaDapur ?? '—'}`, `Sekolah: ${d.sekolah.namaSekolah} (${d.sekolah.npsn})`, `Alamat: ${d.sekolah.alamat}`, `Kontak sekolah: ${d.sekolah.namaKontak ?? '—'} · ${d.sekolah.teleponKontak ?? '—'}`, `Porsi dikirim: ${d.jumlahPorsiDikirim}`, `Kurir: ${d.kurir?.nama ?? '—'} · ${d.kurir?.telepon ?? '—'}`, `Kendaraan: ${d.kurir?.jenisKendaraan ?? '—'} · ${d.kurir?.platNomor ?? '—'}`, `Berangkat: ${d.waktuBerangkat ?? '—'}`, `Estimasi batas tiba: ${d.batasWaktuTiba ?? '—'}`, `Diterima: ${d.waktuDiterima ?? '—'}`, `Porsi diterima: ${d.jumlahPorsiDiterima ?? '—'}`, `Status/kondisi: ${d.status} · ${d.kondisiPenerimaan ?? '—'}`, `Porsi terbuang: ${d.porsiTerbuang ?? '—'}`, `Penerima: ${d.namaPenerimaSekolah ?? '—'}`, `Kode konfirmasi: ${d.kodeKonfirmasi ?? '—'}`, `Catatan: ${d.catatanPenerimaan ?? '—'}`]
    pdf.text(lines, 14, 34, { maxWidth: 180 })
    pdf.text('Tanda tangan penerima: __________________________', 14, 177)
    pdf.text('Tanda tangan kurir: ______________________________', 14, 189)
    pdf.save(`SuratJalan-${d.id}.pdf`)
  })
}

let timer: ReturnType<typeof setInterval> | undefined
async function bukaDariRute() {
  if (route.query.status) statusFilter.value = String(route.query.status)
  if (route.query.view === 'konfirmasi') tabOperator.value = 'menunggu'
  await muat()
  const target = String(route.query.detail ?? route.query.gagal ?? route.query.konfirmasi ?? route.query.dispatch ?? route.query.surat ?? '')
  if (target) {
    const row = daftar.value.find(x => x.id === target)
    if (route.query.detail && row) await lihat(row)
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
  <section>
    <header class="kepala-halaman">
      <div><p class="label">MBG3 / Operasional</p><h1>{{ antrian ? 'Antrian Menunggu Konfirmasi' : operator ? 'Pengiriman Saya' : 'Pengiriman' }}</h1><p class="kepala-halaman__sub">{{ antrian ? `${daftar.filter(x => x.status === 'DALAM_PERJALANAN').length} pengiriman menunggu konfirmasi.` : 'Perbarui perjalanan atau catat penerimaan untuk sekolah Anda.' }}</p></div>
      <div class="aksi"><RouterLink v-if="canDispatch && !antrian" to="/mbg3/pengiriman/create" class="tombol tombol--utama">Buat alokasi</RouterLink><RouterLink v-if="!operator && !antrian" to="/mbg3/pengiriman/antrian" class="tombol">Antrian ({{ daftar.filter(x => x.status === 'DALAM_PERJALANAN').length }})</RouterLink><button class="tombol" @click="muat">Muat ulang</button></div>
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
    <div v-if="antrian" class="tabel-bungkus jarak-atas"><DataTabel :kolom="kolomTabel" :baris="filtered" :urut-kolom="5" urut-arah="asc" :kelas-baris="kelasAntrian" teks-kosong="Semua pengiriman sudah dikonfirmasi." nomor /></div>
    <div v-else class="tabel-bungkus jarak-atas"><DataTabel :kolom="kolomTabel" :baris="filtered" :urut-kolom="1" urut-arah="desc" teks-kosong="Tidak ada pengiriman." nomor /></div>
    <div v-if="detail" class="latar-modal" role="dialog" aria-modal="true"><div class="modal"><h2>Pengiriman {{ detail.id }}</h2><p>{{ detail.sekolah.namaSekolah }} · {{ detail.status }}</p><div class="pasangan"><div class="pasangan__item"><strong>Alokasi</strong><div>{{ detail.jadwalId }} · {{ detail.dapur.namaDapur }}</div><div>{{ detail.jumlahPorsiDikirim }} porsi dikirim</div><div>Menu: {{ detail.menuSiklusId ?? '—' }}</div></div><div class="pasangan__item"><strong>Keberangkatan</strong><div>Kurir: {{ detail.kurir?.nama ?? '—' }}</div><div>{{ detail.waktuBerangkat ?? 'Belum berangkat' }}</div><div>Batas tiba: {{ detail.batasWaktuTiba ?? '—' }}</div></div><div class="pasangan__item"><strong>Penerimaan</strong><div>Waktu: {{ detail.waktuDiterima ?? 'Belum diterima' }}</div><div>Porsi diterima: {{ detail.jumlahPorsiDiterima ?? '—' }}</div><div>Porsi terbuang: {{ detail.porsiTerbuang ?? '—' }}</div><div>Lama perjalanan: {{ detail.lamaPerjalananMenit ?? '—' }} menit</div><div>Kondisi: {{ detail.kondisiPenerimaan ?? '—' }}</div><div>Penerima: {{ detail.namaPenerimaSekolah ?? '—' }}</div><div>Catatan: {{ detail.catatanPenerimaan ?? '—' }}</div></div></div><h3 class="jarak-atas">Riwayat status (terlama ke terbaru)</h3><ol><li v-for="row in detail.riwayat" :key="row.id">{{ row.tanggalPerubahan }} · {{ row.statusSebelumnya ?? '—' }} → {{ row.statusBaru }} · {{ row.namaPelaku }} ({{ row.rolePengubah }})<span v-if="row.keterangan"> · {{ row.keterangan }}</span></li></ol><div class="formulir__aksi"><button class="tombol" @click="detail = null">Tutup</button></div></div></div>

    <div v-if="dispatchPilihan" class="latar-modal" role="dialog" aria-modal="true"><form class="modal formulir" @submit.prevent="berangkat(dispatchPilihan).then(ok => { if (ok) dispatchPilihan = null })"><h2>Catat keberangkatan</h2><p>{{ dispatchPilihan.id }} · {{ dispatchPilihan.sekolah.namaSekolah }} · {{ dispatchPilihan.jumlahPorsiDikirim }} porsi</p><div class="bidang"><label :for="`kurir-${dispatchPilihan.id}`">Kurir</label><select :id="`kurir-${dispatchPilihan.id}`" v-model="kurirId[dispatchPilihan.id]" class="masukan" required><option value="">Pilih kurir</option><option v-for="kurir in kurirList" :key="kurir.id" :value="kurir.id">{{ kurir.nama }}</option></select></div><p>Waktu berangkat dicatat saat Anda menyimpan.</p><div class="formulir__aksi"><button type="button" class="tombol" @click="dispatchPilihan = null">Batal</button><button class="tombol tombol--utama" type="submit">Simpan keberangkatan</button></div></form></div>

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

<style scoped>.tenggat--dekat{color:#946200;font-weight:700}.tenggat--lewat{color:#a12622;font-weight:700}:global(tr.antrian-dekat){background:#fff8db!important}:global(tr.antrian-lewat){background:#fee9e7!important}</style>
