<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ambilDapur, buatDapur, nonaktifkanDapur, ubahDapur, type Dapur } from '../api'
import { pesanGalat } from '@/shared/api/http'

type FormDapur = { namaDapur: string; alamat: string; wilayah: string; kapasitasProduksiHarian: number; namaPenanggungJawab: string; telepon: string }
const kosong = (): FormDapur => ({ namaDapur: '', alamat: '', wilayah: '', kapasitasProduksiHarian: 101, namaPenanggungJawab: '', telepon: '' })
const daftar = ref<Dapur[]>([]); const form = ref<FormDapur>(kosong()); const editId = ref(''); const galat = ref(''); const info = ref('')
const admin = JSON.parse(sessionStorage.getItem('simbg_user') ?? '{}').role === 'ADMIN'
async function muat() { try { daftar.value = await ambilDapur() } catch (e) { galat.value = pesanGalat(e) } }
function mulaiEdit(item: Dapur) { editId.value = item.id; form.value = { namaDapur: item.namaDapur, alamat: item.alamat ?? '', wilayah: item.wilayah ?? '', kapasitasProduksiHarian: item.kapasitasProduksiHarian ?? 101, namaPenanggungJawab: item.namaPenanggungJawab ?? '', telepon: item.telepon ?? '' } }
async function simpan() { galat.value = ''; try { if (editId.value) await ubahDapur(editId.value, form.value); else await buatDapur(form.value); info.value = editId.value ? 'Data dapur diperbarui.' : 'Dapur dibuat.'; editId.value = ''; form.value = kosong(); await muat() } catch (e) { galat.value = pesanGalat(e) } }
async function nonaktif(item: Dapur) { if (!window.confirm(`Nonaktifkan dapur ${item.namaDapur}?`)) return; try { await nonaktifkanDapur(item.id); info.value = 'Dapur dinonaktifkan.'; await muat() } catch (e) { galat.value = pesanGalat(e) } }
onMounted(muat)
</script>

<template><section><header class="kepala-halaman"><div><p class="label">MBG3 / Referensi</p><h1>Dapur</h1><p class="kepala-halaman__sub">Kapasitas dapur divalidasi terhadap kebutuhan dan jadwal aktif.</p></div><button class="tombol" @click="muat">Muat ulang</button></header>
  <p v-if="galat" class="pesan-galat" role="alert">{{ galat }}</p><p v-if="info" class="pesan-info" role="status">{{ info }}</p>
  <form v-if="admin" class="kartu kartu--putih formulir jarak-atas" @submit.prevent="simpan"><h2>{{ editId ? `Ubah dapur ${editId}` : 'Tambah dapur' }}</h2><div class="grid"><div class="kolom-6 bidang"><label>Nama dapur<input v-model="form.namaDapur" class="masukan" required></label></div><div class="kolom-6 bidang"><label>Wilayah<input v-model="form.wilayah" class="masukan" required></label></div><div class="kolom-6 bidang"><label>Alamat<input v-model="form.alamat" class="masukan" required></label></div><div class="kolom-3 bidang"><label>Kapasitas harian<input v-model.number="form.kapasitasProduksiHarian" class="masukan" type="number" min="101" required></label></div><div class="kolom-3 bidang"><label>Penanggung jawab<input v-model="form.namaPenanggungJawab" class="masukan" required></label></div><div class="kolom-6 bidang"><label>Telepon<input v-model="form.telepon" class="masukan" required></label></div></div><button class="tombol tombol--utama" type="submit">{{ editId ? 'Simpan perubahan' : 'Buat dapur' }}</button><button v-if="editId" class="tombol" type="button" @click="editId = ''; form = kosong()">Batal</button></form>
  <div class="tabel-bungkus jarak-atas"><table class="tabel"><thead><tr><th>Dapur</th><th>Wilayah</th><th>Kapasitas/hari</th><th>Penanggung jawab</th><th>Status</th><th v-if="admin">Aksi</th></tr></thead><tbody><tr v-for="item in daftar" :key="item.id"><td>{{ item.namaDapur }}<small>{{ item.id }} · {{ item.alamat }}</small></td><td>{{ item.wilayah }}</td><td>{{ item.kapasitasProduksiHarian?.toLocaleString('id-ID') }}</td><td>{{ item.namaPenanggungJawab }}<small>{{ item.telepon }}</small></td><td>{{ item.status }}</td><td v-if="admin" class="aksi"><button class="tombol tombol--kecil" @click="mulaiEdit(item)">Ubah</button><button v-if="item.status === 'AKTIF'" class="tombol tombol--kecil" @click="nonaktif(item)">Nonaktifkan</button></td></tr><tr v-if="!daftar.length"><td colspan="6">Belum ada data dapur.</td></tr></tbody></table></div>
</section></template>

<style scoped>.jarak-atas{margin-top:24px}.aksi{display:flex;gap:8px}</style>
