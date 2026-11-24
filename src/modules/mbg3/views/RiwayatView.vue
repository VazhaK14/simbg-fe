<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ambilRiwayat, type HalamanRiwayat } from '../api'
import { pesanGalat } from '@/shared/api/http'

const hasil = ref<HalamanRiwayat | null>(null); const galat = ref(''); const pengirimanId = ref(''); const statusBaru = ref(''); const diubahOleh = ref(''); const sumber = ref(''); const dari = ref(''); const sampai = ref('')
async function muat() { galat.value = ''; try { hasil.value = await ambilRiwayat({ pengirimanId: pengirimanId.value, statusBaru: statusBaru.value, diubahOleh: diubahOleh.value, sumber: sumber.value, dari: dari.value, sampai: sampai.value, page: 0, size: 50 }) } catch (e) { galat.value = pesanGalat(e) } }
onMounted(muat)
</script>

<template>
  <section><header class="kepala-halaman"><div><p class="label">MBG3 / Audit</p><h1>Riwayat status</h1><p class="kepala-halaman__sub">Perubahan status tersimpan sebagai catatan audit.</p></div><button class="tombol" @click="muat">Muat ulang</button></header>
    <p v-if="galat" class="pesan-galat" role="alert">{{ galat }}</p>
    <form class="kartu kartu--putih formulir jarak-atas" @submit.prevent="muat"><div class="grid"><div class="kolom-3 bidang"><label for="id">ID pengiriman</label><input id="id" v-model="pengirimanId" class="masukan"></div><div class="kolom-3 bidang"><label for="status">Status</label><select id="status" v-model="statusBaru" class="masukan"><option value="">Semua status</option><option v-for="s in ['DIJADWALKAN','DALAM_PERJALANAN','DITERIMA','DITERIMA_SEBAGIAN','DITOLAK','GAGAL','KEDALUWARSA','DIBATALKAN']" :key="s">{{ s }}</option></select></div><div class="kolom-3 bidang"><label for="actor">ID pelaku</label><input id="actor" v-model="diubahOleh" class="masukan"></div><div class="kolom-3 bidang"><label for="sumber">Sumber</label><select id="sumber" v-model="sumber" class="masukan"><option value="">Semua</option><option>MANUAL</option><option>SISTEM</option></select></div><div class="kolom-3 bidang"><label for="dari">Dari</label><input id="dari" v-model="dari" class="masukan" type="date"></div><div class="kolom-3 bidang"><label for="sampai">Sampai</label><input id="sampai" v-model="sampai" class="masukan" type="date"></div><div class="kolom-3"><button class="tombol tombol--utama" type="submit">Filter</button></div></div></form>
    <div class="tabel-bungkus jarak-atas"><table class="tabel"><thead><tr><th>Waktu</th><th>Pengiriman</th><th>Sekolah / dapur</th><th>Status</th><th>Pelaku</th><th>Sumber</th><th>Keterangan</th></tr></thead><tbody><tr v-for="item in hasil?.items ?? []" :key="item.id"><td>{{ new Date(item.tanggalPerubahan).toLocaleString('id-ID') }}</td><td>{{ item.pengirimanId }}</td><td>{{ item.namaSekolah }}<small>{{ item.namaDapur }}</small></td><td>{{ item.statusSebelumnya ?? '—' }} → {{ item.statusBaru }}</td><td>{{ item.namaPelaku || item.dilakukanOleh }}<small>{{ item.rolePengubah }}</small></td><td>{{ item.sumber }}</td><td>{{ item.keterangan || '—' }}</td></tr><tr v-if="hasil && !hasil.items.length"><td colspan="7" class="teks-redup">Tidak ada riwayat yang cocok.</td></tr></tbody></table></div>
  </section>
</template>

<style scoped>.jarak-atas{margin-top:24px}</style>
