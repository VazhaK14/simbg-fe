<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { ambilBeritaAcara, ambilDapur, ambilJadwal, batalkanJadwal, buatJadwal, finalisasiJadwal, generateAlokasi, salinJadwal, ubahJadwal, type Dapur, type Jadwal } from '../api'
import { pesanGalat } from '@/shared/api/http'
import { jsPDF } from 'jspdf'
import DataTabel, { type KolomTabel } from '@/components/elements/DataTabel.vue'

const daftar = ref<Jadwal[]>([]); const dapur = ref<Dapur[]>([]); const dapurId = ref(''); const tanggal = ref(''); const total = ref(0)
const galat = ref(''); const info = ref(''); const memuat = ref(false)
const userRole = JSON.parse(sessionStorage.getItem('simbg_user') ?? '{}').role; const isHead = userRole === 'KEPALA_SPPG'; const isPetugas = userRole === 'PETUGAS_SPPG'; const canBa = ['ADMIN','KOORDINATOR_BGN','KEPALA_SPPG'].includes(userRole)
const filterStatus = ref(''); const filterDapur = ref(''); const filterCari = ref(''); const filterDari = ref(''); const filterSampai = ref('')
const kolom: KolomTabel<Jadwal>[] = [
  { judul: 'ID Jadwal', data: x => x.id, tampil: x => `<a data-rute="/mbg3/jadwal/${x.id}" href="/mbg3/jadwal/${x.id}" class="tautan-tabel">${x.id}</a>` },
  { judul: 'Tanggal Distribusi', data: x => x.tanggalDistribusi },
  { judul: 'Dapur', data: x => x.namaDapur },
  { judul: 'Porsi Tersedia', data: x => x.totalPorsiTersedia },
  { judul: 'Dialokasikan', data: x => x.totalPorsiDialokasikan },
  { judul: 'Sisa Porsi', data: x => x.sisaPorsi },
  { judul: 'Sekolah', data: x => x.jumlahSekolahTeralokasi },
  { judul: 'Status', data: x => x.status },
  { judul: 'Detail', data: x => x.id, tampil: x => `<a data-rute="/mbg3/jadwal/${x.id}" href="/mbg3/jadwal/${x.id}" class="tombol tombol--kecil">Detail</a>`, bisaUrut: false },
]
async function muat() { memuat.value = true; galat.value = ''; try { [daftar.value, dapur.value] = await Promise.all([ambilJadwal({ status: filterStatus.value || undefined, dapurId: filterDapur.value || undefined, q: filterCari.value || undefined, dari: filterDari.value || undefined, sampai: filterSampai.value || undefined }), ambilDapur()]) } catch (e) { galat.value = pesanGalat(e) } finally { memuat.value = false } }
async function buat() { try { await buatJadwal({ dapurId: dapurId.value, tanggalDistribusi: tanggal.value, totalPorsiTersedia: total.value }); info.value = 'Jadwal berhasil dibuat.'; await muat() } catch (e) { galat.value = pesanGalat(e) } }
async function salin(item: Jadwal) { const tujuan = window.prompt('Tanggal jadwal baru (YYYY-MM-DD)'); if (!tujuan) return; try { const hasil = await salinJadwal(item.id, tujuan); info.value = `Jadwal berhasil disalin: ${JSON.stringify(hasil)}`; await muat() } catch (e) { galat.value = pesanGalat(e) } }
async function finalisasi(item: Jadwal) { if (!window.confirm(`Finalisasi jadwal ${item.id}?`)) return; try { await finalisasiJadwal(item.id); info.value = 'Jadwal berhasil difinalisasi.'; await muat() } catch (e) { galat.value = pesanGalat(e) } }
async function generate(item: Jadwal) { try { await generateAlokasi(item.id); info.value = 'Alokasi otomatis berhasil dibuat.'; await muat() } catch (e) { galat.value = pesanGalat(e) } }
async function ubah(item: Jadwal) { const totalBaru = Number(window.prompt(`Kapasitas jadwal ${item.id}`, String(item.totalPorsiTersedia))); if (!Number.isInteger(totalBaru) || totalBaru < 1 || totalBaru === item.totalPorsiTersedia) return; try { await ubahJadwal(item.id, totalBaru); info.value = 'Kapasitas jadwal diperbarui.'; await muat() } catch (e) { galat.value = pesanGalat(e) } }
async function batalkan(item: Jadwal) { const alasan = window.prompt(`Alasan pembatalan jadwal ${item.id}`); if (!alasan?.trim()) return; try { await batalkanJadwal(item.id, alasan.trim()); info.value = 'Jadwal dibatalkan.'; await muat() } catch (e) { galat.value = pesanGalat(e) } }
async function cetak(id: string) { try { const berita = await ambilBeritaAcara(id); const pdf = new jsPDF(); let y = 20; pdf.setFontSize(18); pdf.text('Berita Acara Distribusi Porsi', 14, y); y += 12; pdf.setFontSize(11); for (const line of [`Jadwal: ${berita.jadwalId}`, `Tanggal: ${berita.tanggalDistribusi}`, `Dapur: ${berita.namaDapur}`, `Pengiriman: ${berita.totalPengiriman}`, `Porsi dikirim: ${berita.porsiDikirim}`, `Porsi diterima: ${berita.porsiDiterima}`, `Porsi terbuang: ${berita.porsiTerbuang}`]) { pdf.text(line, 14, y); y += 7 } y += 4; pdf.text('Pengiriman per sekolah:', 14, y); y += 8; for (const item of berita.items) { if (y > 275) { pdf.addPage(); y = 18 } pdf.text(`${item.pengirimanId} | ${item.namaSekolah} | ${item.status} | ${item.jumlahPorsiDikirim} dikirim | ${item.jumlahPorsiDiterima ?? 0} diterima | ${item.porsiTerbuang} terbuang`, 14, y, { maxWidth: 180 }); y += 8 } pdf.save(`Berita-Acara-${id}.pdf`) } catch (e) { galat.value = pesanGalat(e) } }
onMounted(muat)
</script>

<template>
  <section><header class="kepala-halaman"><div><p class="label">MBG3 / Operasional</p><h1>Jadwal distribusi</h1><p class="kepala-halaman__sub">Atur kapasitas harian dan alokasi untuk dapur.</p></div><button class="tombol" @click="muat">Muat ulang</button></header>
    <p v-if="galat" class="pesan-galat" role="alert">{{ galat }}</p><p v-if="info" class="pesan-info jarak-atas" role="status">{{ info }}</p>
    <form v-if="isPetugas" class="kartu kartu--putih formulir jarak-atas" @submit.prevent="buat"><h2>Tambah jadwal</h2><div class="grid"><div class="kolom-4 bidang"><label for="dapur">Dapur</label><select id="dapur" v-model="dapurId" class="masukan" required><option value="" disabled>Pilih dapur</option><option v-for="item in dapur.filter((d) => d.status === 'AKTIF')" :key="item.id" :value="item.id">{{ item.namaDapur }} · kapasitas {{ item.kapasitasProduksiHarian?.toLocaleString('id-ID') }} porsi/hari</option></select></div><div class="kolom-4 bidang"><label for="tanggal">Tanggal distribusi</label><input id="tanggal" v-model="tanggal" class="masukan" type="date" :min="new Date().toISOString().slice(0,10)" required></div><div class="kolom-4 bidang"><label for="total">Total porsi tersedia</label><input id="total" v-model.number="total" class="masukan" type="number" min="1" :disabled="!dapurId" required></div></div><div><button class="tombol tombol--utama" type="submit">Simpan jadwal</button></div></form>
    <form class="baris jarak-atas" @submit.prevent="muat"><input v-model="filterCari" class="masukan" placeholder="Cari ID atau nama dapur"><select v-model="filterStatus" class="masukan"><option value="">Semua status</option><option>DRAF</option><option>FINAL</option><option>SELESAI</option><option>DIBATALKAN</option></select><select v-model="filterDapur" class="masukan"><option value="">Semua dapur</option><option v-for="d in dapur" :key="d.id" :value="d.id">{{ d.namaDapur }}</option></select><label class="bidang">Dari<input v-model="filterDari" class="masukan" type="date"></label><label class="bidang">Sampai<input v-model="filterSampai" class="masukan" type="date"></label><button class="tombol" type="submit">Filter</button></form>
    <p v-if="memuat" class="teks-redup jarak-atas">Memuat jadwal…</p><div v-else class="tabel-bungkus jarak-atas"><DataTabel :kolom="kolom" :baris="daftar" :urut-kolom="1" urut-arah="desc" teks-kosong="Belum ada jadwal." nomor /></div>
  </section>
</template>

<style scoped>.jarak-atas{margin-top:24px}.aksi{display:flex;gap:6px}</style>
