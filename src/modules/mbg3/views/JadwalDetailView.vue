<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import ModalKonfirmasi from '@/components/elements/ModalKonfirmasi.vue'
import { ambilDetailJadwal, ambilBeritaAcara, finalisasiJadwal, batalkanJadwal, generateAlokasi, salinJadwal, ubahJadwal, type JadwalDetail } from '../api'
import { getErrorMessage } from '@/lib/errorHandler'
import { jsPDF } from 'jspdf'

const route = useRoute(); const id = computed(() => String(route.params.id))
const role = JSON.parse(sessionStorage.getItem('simbg_user') ?? '{}').role as string | undefined
const petugas = role === 'PETUGAS_SPPG'; const kepala = role === 'KEPALA_SPPG'
const data = ref<JadwalDetail | null>(null); const memuat = ref(true); const galat = ref(''); const info = ref('')
const dialog = ref<'finalisasi' | 'batalkan' | 'salin' | 'ubah' | null>(null); const alasan = ref(''); const tanggalSalin = ref(''); const totalBaru = ref(0); const memproses = ref(false)
async function muat() { memuat.value = true; galat.value = ''; try { data.value = await ambilDetailJadwal(id.value) } catch (e) { galat.value = getErrorMessage(e) } finally { memuat.value = false } }
async function finalisasi() { memproses.value = true; try { await finalisasiJadwal(id.value); dialog.value = null; info.value = 'Jadwal berhasil difinalisasi.'; await muat() } catch (e) { galat.value = getErrorMessage(e) } finally { memproses.value = false } }
async function batalkan() { if (!alasan.value.trim()) return; memproses.value = true; try { await batalkanJadwal(id.value, alasan.value.trim()); dialog.value = null; info.value = 'Jadwal dibatalkan.'; await muat() } catch (e) { galat.value = getErrorMessage(e) } finally { memproses.value = false } }
async function generate() { memproses.value = true; try { const r = await generateAlokasi(id.value); info.value = `Alokasi otomatis dibuat untuk ${r.pengiriman.length} sekolah (${r.totalPorsiDialokasikan.toLocaleString('id-ID')} porsi).`; await muat() } catch (e) { galat.value = getErrorMessage(e) } finally { memproses.value = false } }
async function salin() { if (!tanggalSalin.value) return; memproses.value = true; try { const r = await salinJadwal(id.value, tanggalSalin.value); dialog.value = null; info.value = `Jadwal ${r.jadwalId} berhasil disalin. ${r.pengiriman.length} alokasi dibuat; ${r.dilewati.length} sekolah dilewati.` } catch (e) { galat.value = getErrorMessage(e) } finally { memproses.value = false } }
async function ubah() { if (totalBaru.value < 1) return; memproses.value = true; try { await ubahJadwal(id.value, totalBaru.value); dialog.value = null; info.value = 'Total porsi tersedia diperbarui.'; await muat() } catch (e) { galat.value = getErrorMessage(e) } finally { memproses.value = false } }
async function cetak() { try { const b = await ambilBeritaAcara(id.value); const pdf = new jsPDF(); pdf.setFontSize(18); pdf.text('Berita Acara Distribusi Porsi', 14, 20); pdf.setFontSize(11); pdf.text([`Jadwal: ${b.jadwalId}`, `Tanggal: ${b.tanggalDistribusi}`, `Dapur: ${b.namaDapur}`, `Total pengiriman: ${b.totalPengiriman}`, `Porsi dikirim: ${b.porsiDikirim}`, `Porsi diterima: ${b.porsiDiterima}`, `Porsi terbuang: ${b.porsiTerbuang}`], 14, 32); let y = 94; for (const x of b.items) { if (y > 275) { pdf.addPage(); y = 18 } pdf.text(`${x.pengirimanId} · ${x.namaSekolah} · ${x.status} · dikirim ${x.jumlahPorsiDikirim} · diterima ${x.jumlahPorsiDiterima ?? 0} · terbuang ${x.porsiTerbuang}`, 14, y, { maxWidth: 180 }); y += 8 } pdf.save(`Berita-Acara-${id.value}.pdf`) } catch (e) { galat.value = getErrorMessage(e) } }
onMounted(muat)
</script>

<template>
  <section>
    <KeadaanLayar v-if="memuat" jenis="memuat" />
    <KeadaanLayar v-else-if="galat && !data" jenis="galat" judul="Detail jadwal gagal dimuat" :pesan="galat"><Button as-child variant="outline"><RouterLink to="/mbg3/jadwal">Kembali</RouterLink></Button></KeadaanLayar>
    <template v-else-if="data">
      <KepalaHalaman :judul="`Jadwal ${data.id}`" :sub="`${data.dapur.namaDapur} · ${new Date(`${data.tanggalDistribusi}T00:00:00`).toLocaleDateString('id-ID', { dateStyle: 'full' })}`">
        <Button as-child variant="outline"><RouterLink to="/mbg3/jadwal">Kembali</RouterLink></Button>
        <Button v-if="petugas && data.status === 'DRAF'" as-child><RouterLink :to="`/mbg3/jadwal/${data.id}/alokasi`">Atur Alokasi</RouterLink></Button>
        <Button v-if="petugas && data.status === 'DRAF'" variant="outline" @click="dialog = 'ubah'; totalBaru = data.totalPorsiTersedia">Ubah Total</Button>
        <Button v-if="petugas && data.status === 'DRAF'" variant="outline" @click="dialog = 'salin'; tanggalSalin = ''">Salin Jadwal</Button>
        <Button v-if="petugas && data.status === 'DRAF'" variant="outline" :disabled="memproses" @click="generate">Buat Alokasi Otomatis</Button>
        <Button v-if="kepala && data.status === 'DRAF'" @click="dialog = 'finalisasi'">Finalisasi</Button>
        <Button v-if="kepala && ['DRAF','FINAL'].includes(data.status)" variant="destructive" @click="dialog = 'batalkan'">Batalkan</Button>
        <Button v-if="data.status === 'SELESAI' && ['ADMIN','KOORDINATOR_BGN','KEPALA_SPPG'].includes(role ?? '')" variant="outline" @click="cetak">Unduh Berita Acara</Button>
      </KepalaHalaman>
      <p v-if="info" class="pesan-info mb-4" role="status">{{ info }}</p><p v-if="galat" class="pesan-galat mb-4" role="alert">{{ galat }}</p>
      <dl class="pasangan"><div class="pasangan__item"><dt>Status</dt><dd>{{ data.status }}</dd></div><div class="pasangan__item"><dt>Kapasitas tersedia</dt><dd>{{ data.totalPorsiTersedia.toLocaleString('id-ID') }} porsi</dd></div><div class="pasangan__item"><dt>Telah dialokasikan</dt><dd>{{ data.totalPorsiDialokasikan.toLocaleString('id-ID') }} porsi</dd></div><div class="pasangan__item"><dt>Sisa kapasitas</dt><dd>{{ data.sisaPorsi.toLocaleString('id-ID') }} porsi</dd></div><div class="pasangan__item"><dt>Sekolah teralokasi</dt><dd>{{ data.jumlahSekolahTeralokasi }}</dd></div><div v-if="data.alasanPembatalan" class="pasangan__item"><dt>Alasan pembatalan</dt><dd>{{ data.alasanPembatalan }}</dd></div></dl>
      <section class="mt-9"><h2 class="mb-4!">Pengiriman dan progres alokasi</h2><KeadaanLayar v-if="!data.pengiriman.length" jenis="kosong" judul="Belum ada alokasi" pesan="Sekolah yang dialokasikan ke jadwal ini akan ditampilkan di sini."/><Table v-else><TableHeader><TableRow><TableHead>Sekolah</TableHead><TableHead>Kebutuhan</TableHead><TableHead>Jumlah dialokasikan</TableHead><TableHead>Status</TableHead><TableHead>Aksi</TableHead></TableRow></TableHeader><TableBody><TableRow v-for="p in data.pengiriman" :key="p.id"><TableCell><RouterLink class="text-primary underline" :to="`/mbg3/pengiriman?detail=${p.id}`">{{ p.sekolah.namaSekolah }}</RouterLink><div class="font-mono text-xs text-muted-foreground">{{ p.id }}</div></TableCell><TableCell>{{ p.sekolah.kebutuhanPorsiHarian?.toLocaleString('id-ID') ?? '—' }}</TableCell><TableCell>{{ p.jumlahPorsiDikirim.toLocaleString('id-ID') }}</TableCell><TableCell>{{ p.status }}</TableCell><TableCell><RouterLink v-if="['FINAL','SELESAI'].includes(data.status)" class="text-primary underline" :to="`/mbg3/pengiriman?detail=${p.id}`">Detail pengiriman</RouterLink><span v-else class="text-muted-foreground">Dapat diubah melalui alokasi</span></TableCell></TableRow></TableBody></Table></section>
      <section v-if="data.sekolahBelumDialokasikan.length" class="mt-9"><h2 class="mb-4!">Sekolah belum dialokasikan</h2><ul class="grid gap-2"> <li v-for="s in data.sekolahBelumDialokasikan" :key="s.id" class="rounded-lg border p-3">{{ s.namaSekolah }}<span class="ml-2 text-sm text-muted-foreground">{{ s.status === 'NONAKTIF' ? 'Sekolah nonaktif' : s.dapur ? 'Belum dialokasikan' : 'Belum ditugaskan ke dapur' }}<template v-if="!s.kebutuhanPorsiHarian"> · kebutuhan porsi belum diatur</template></span></li></ul></section>
      <div class="mt-8 flex justify-end"><Button as-child variant="outline"><RouterLink to="/mbg3/jadwal">Kembali ke Daftar Jadwal</RouterLink></Button></div>
      <ModalKonfirmasi :tampil="dialog === 'finalisasi'" judul="Finalisasi jadwal?" :pesan="data.sekolahBelumDialokasikan.length ? `Masih ada ${data.sekolahBelumDialokasikan.length} sekolah belum dialokasikan. Jadwal akan dikunci setelah difinalisasi.` : 'Jadwal akan dikunci setelah difinalisasi.'" label-ya="Finalisasi" :memproses="memproses" @konfirmasi="finalisasi" @batal="dialog = null" />
      <div v-if="dialog === 'salin' || dialog === 'ubah'" class="latar-modal" role="dialog" aria-modal="true"><form class="modal formulir" @submit.prevent="dialog === 'salin' ? salin() : ubah()"><h2>{{ dialog === 'salin' ? 'Salin jadwal' : 'Ubah total porsi' }}</h2><div v-if="dialog === 'salin'" class="bidang"><label for="tanggal-salin">Tanggal distribusi baru</label><input id="tanggal-salin" v-model="tanggalSalin" class="masukan" type="date" :min="new Date().toISOString().slice(0,10)" required></div><div v-else class="bidang"><label for="total-baru">Total porsi tersedia</label><input id="total-baru" v-model.number="totalBaru" class="masukan" type="number" min="1" required></div><div class="formulir__aksi"><Button type="button" variant="outline" @click="dialog = null">Batal</Button><Button type="submit" :disabled="memproses">{{ dialog === 'salin' ? 'Salin' : 'Simpan' }}</Button></div></form></div>
      <div v-if="dialog === 'batalkan'" class="latar-modal" role="dialog" aria-modal="true"><form class="modal formulir" @submit.prevent="batalkan"><h2>Batalkan jadwal</h2><p>Alasan pembatalan wajib diisi.</p><textarea v-model="alasan" class="masukan" rows="3" maxlength="500" required></textarea><div class="formulir__aksi"><Button type="button" variant="outline" @click="dialog = null">Kembali</Button><Button type="submit" variant="destructive" :disabled="memproses">Konfirmasi pembatalan</Button></div></form></div>
    </template>
  </section>
</template>
