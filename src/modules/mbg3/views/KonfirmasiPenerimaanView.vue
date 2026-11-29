<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { sessionUser } from '@/shared/auth/session'
import { pesanGalat } from '@/shared/api/http'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import { Spinner } from '@/components/ui/spinner'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import ModalFeedback from '@/components/elements/ModalFeedback.vue'
import { ambilPengiriman, cekKonfirmasi, konfirmasiPenerimaan, type Pengiriman } from '../api'

type Ringkasan = { id: string; namaSekolah: string; namaDapur: string; namaKurir: string; jumlahPorsiDikirim: number; waktuBerangkat: string; batasWaktuTiba: string }
const route = useRoute()
const user = (sessionUser.value ?? {}) as { nama?: string }
const lokal = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 16)

const idPengiriman = ref(''); const kode = ref('')
const verifikasi = ref<Ringkasan | null>(null)
const jenis = ref<'TERIMA' | 'TOLAK'>('TERIMA'); const diterima = ref(0); const kondisi = ref('BAIK')
const waktuDiterima = ref(lokal()); const nama = ref(user.nama ?? ''); const catatan = ref('')
const menunggu = ref<Pengiriman[]>([]); const daftarDimuat = ref(false)
const memeriksa = ref(false); const menyimpan = ref(false); const galat = ref(''); const berhasil = ref(false)

const idBersih = computed(() => idPengiriman.value.trim().toUpperCase())
const kodeBersih = computed(() => kode.value.trim().toUpperCase())
const lewatBatas = computed(() => !!verifikasi.value && !!waktuDiterima.value
  && new Date(waktuDiterima.value).getTime() > new Date(verifikasi.value.batasWaktuTiba).getTime())
const ringkasan = computed(() => {
  const v = verifikasi.value
  if (!v || !waktuDiterima.value) return null
  const menit = Math.max(0, Math.floor((new Date(waktuDiterima.value).getTime() - new Date(v.waktuBerangkat).getTime()) / 60_000))
  const jumlah = lewatBatas.value || jenis.value === 'TOLAK' ? 0 : diterima.value
  const status = lewatBatas.value ? 'KEDALUWARSA' : jenis.value === 'TOLAK' ? 'DITOLAK' : jumlah === v.jumlahPorsiDikirim ? 'DITERIMA' : 'DITERIMA_SEBAGIAN'
  return { menit, jumlah, status, terbuang: v.jumlahPorsiDikirim - jumlah }
})
const sebelumBerangkat = computed(() => !!verifikasi.value && !!waktuDiterima.value
  && new Date(waktuDiterima.value).getTime() < new Date(verifikasi.value.waktuBerangkat).getTime())
const minWaktu = computed(() => verifikasi.value
  ? new Date(new Date(verifikasi.value.waktuBerangkat).getTime() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
  : undefined)
const waktu = (iso?: string) => iso ? new Date(iso).toLocaleString('id-ID') : '—'

watch([idPengiriman, kode], () => { verifikasi.value = null })
watch(jenis, (j) => { if (j === 'TOLAK' && kondisi.value === 'BAIK') kondisi.value = 'RUSAK' })

async function cek() {
  galat.value = ''; memeriksa.value = true
  try {
    const hasil = await cekKonfirmasi(idBersih.value, kodeBersih.value)
    verifikasi.value = hasil; diterima.value = hasil.jumlahPorsiDikirim
    jenis.value = 'TERIMA'; kondisi.value = 'BAIK'; catatan.value = ''; waktuDiterima.value = lokal()
  } catch (e) {
    verifikasi.value = null; galat.value = pesanGalat(e)
    if (daftarDimuat.value && !menunggu.value.some(x => x.id === idBersih.value)) {
      galat.value += ` ID ${idBersih.value} tidak termasuk pengiriman Dalam Perjalanan untuk sekolah pada akun ini. Pastikan Anda login sebagai operator sekolah tujuan pengiriman tersebut dan pengiriman sudah diberangkatkan.`
    } else if (daftarDimuat.value) {
      galat.value += ' Periksa kembali kode pada surat jalan (huruf O dan angka 0, huruf I dan angka 1 mudah tertukar).'
    }
  } finally { memeriksa.value = false }
}

async function simpan() {
  const v = verifikasi.value; const r = ringkasan.value
  if (!v || !r) return
  galat.value = ''
  if (sebelumBerangkat.value) { galat.value = 'Waktu diterima tidak boleh sebelum waktu berangkat.'; return }
  if (!lewatBatas.value) {
    if (jenis.value === 'TERIMA' && (!Number.isInteger(diterima.value) || diterima.value < 1 || diterima.value > v.jumlahPorsiDikirim)) { galat.value = `Porsi diterima harus antara 1 dan ${v.jumlahPorsiDikirim}.`; return }
    if (jenis.value === 'TERIMA' && kondisi.value === 'RUSAK') { galat.value = 'Kondisi Rusak hanya boleh dipilih saat menolak pengiriman.'; return }
    if ((jenis.value === 'TOLAK' || diterima.value < v.jumlahPorsiDikirim) && !catatan.value.trim()) { galat.value = 'Catatan wajib diisi untuk penerimaan sebagian atau penolakan.'; return }
  }
  menyimpan.value = true
  try {
    await konfirmasiPenerimaan({
      id: v.id, kodeKonfirmasi: kodeBersih.value, waktuDiterima: new Date(waktuDiterima.value).toISOString(),
      jenisKonfirmasi: lewatBatas.value ? undefined : jenis.value,
      jumlahPorsiDiterima: lewatBatas.value ? undefined : r.jumlah,
      kondisiPenerimaan: lewatBatas.value ? undefined : kondisi.value,
      namaPenerimaSekolah: nama.value.trim(), catatanPenerimaan: catatan.value.trim() || undefined,
    })
    berhasil.value = true
  } catch (e) { galat.value = pesanGalat(e) } finally { menyimpan.value = false }
}

function ulangi() { berhasil.value = false; verifikasi.value = null; idPengiriman.value = ''; kode.value = ''; galat.value = '' }
async function muatMenunggu() {
  try { menunggu.value = (await ambilPengiriman()).filter(x => x.status === 'DALAM_PERJALANAN'); daftarDimuat.value = true } catch { daftarDimuat.value = false }
}
onMounted(() => { if (route.query.id) idPengiriman.value = String(route.query.id); void muatMenunggu() })
</script>

<template>
  <section class="space-y-6">
    <KepalaHalaman judul="Konfirmasi Penerimaan" sub="Masukkan ID pengiriman dan kode konfirmasi dari surat jalan yang dibawa kurir.">
      <Button as-child variant="outline"><RouterLink to="/mbg3/pengiriman">Pengiriman Saya</RouterLink></Button>
    </KepalaHalaman>
    <div v-if="galat" class="pesan-galat" role="alert">{{ galat }}</div>

    <Card>
      <CardHeader><CardTitle>1. Verifikasi Kode</CardTitle><CardDescription>Kode terdiri dari huruf dan angka, tidak peka huruf besar/kecil.</CardDescription></CardHeader>
      <CardContent>
        <div v-if="daftarDimuat" class="mb-4 text-sm">
          <p v-if="menunggu.length" class="mb-2 text-muted-foreground">Pengiriman Dalam Perjalanan ke sekolah Anda (klik untuk mengisi ID):</p>
          <p v-else class="text-muted-foreground">Tidak ada pengiriman Dalam Perjalanan untuk sekolah pada akun ini.</p>
          <div class="flex flex-wrap gap-2"><Button v-for="p in menunggu" :key="p.id" type="button" size="sm" :variant="idBersih === p.id ? 'default' : 'outline'" @click="idPengiriman = p.id">{{ p.id }} · {{ p.jumlahPorsiDikirim.toLocaleString('id-ID') }} porsi</Button></div>
        </div>
        <form class="grid max-w-2xl grid-cols-1 gap-4 min-[601px]:grid-cols-[1fr_1fr_auto] min-[601px]:items-end" @submit.prevent="cek">
          <div class="grid gap-2"><Label for="id-konfirmasi">ID pengiriman</Label><Input id="id-konfirmasi" v-model="idPengiriman" placeholder="PGR0001" required autocomplete="off" /></div>
          <div class="grid gap-2"><Label for="kode-konfirmasi">Kode konfirmasi</Label><Input id="kode-konfirmasi" v-model="kode" maxlength="6" required autocomplete="off" /></div>
          <Button type="submit" :disabled="memeriksa || !idBersih || !kodeBersih"><Spinner v-if="memeriksa" />{{ memeriksa ? 'Memeriksa…' : 'Cek kode' }}</Button>
        </form>
      </CardContent>
    </Card>

    <template v-if="verifikasi">
      <Card>
        <CardHeader><CardTitle>Ringkasan Pengiriman {{ verifikasi.id }}</CardTitle><CardDescription>Kode cocok. Periksa ringkasan sebelum mencatat penerimaan.</CardDescription></CardHeader>
        <CardContent>
          <dl class="grid grid-cols-1 gap-4 min-[701px]:grid-cols-3">
            <div><dt class="text-xs font-semibold uppercase text-muted-foreground">Sekolah</dt><dd>{{ verifikasi.namaSekolah }}</dd></div>
            <div><dt class="text-xs font-semibold uppercase text-muted-foreground">Dapur</dt><dd>{{ verifikasi.namaDapur }}</dd></div>
            <div><dt class="text-xs font-semibold uppercase text-muted-foreground">Kurir</dt><dd>{{ verifikasi.namaKurir }}</dd></div>
            <div><dt class="text-xs font-semibold uppercase text-muted-foreground">Porsi dikirim</dt><dd>{{ verifikasi.jumlahPorsiDikirim.toLocaleString('id-ID') }}</dd></div>
            <div><dt class="text-xs font-semibold uppercase text-muted-foreground">Waktu berangkat</dt><dd>{{ waktu(verifikasi.waktuBerangkat) }}</dd></div>
            <div><dt class="text-xs font-semibold uppercase text-muted-foreground">Batas waktu tiba</dt><dd>{{ waktu(verifikasi.batasWaktuTiba) }}</dd></div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>2. Catat Penerimaan</CardTitle><CardDescription>Lengkapi data penerimaan di sekolah.</CardDescription></CardHeader>
        <CardContent>
          <form class="grid max-w-2xl grid-cols-12 gap-5" @submit.prevent="simpan">
            <div class="col-span-12 grid gap-2"><Label for="waktu-diterima">Waktu diterima</Label><Input id="waktu-diterima" v-model="waktuDiterima" type="datetime-local" :min="minWaktu" required /><p v-if="sebelumBerangkat" class="text-sm text-destructive" role="alert">Waktu diterima tidak boleh sebelum waktu berangkat ({{ waktu(verifikasi.waktuBerangkat) }}).</p></div>
            <p v-if="lewatBatas" class="pesan-galat col-span-12" role="alert">Waktu diterima melewati batas waktu tiba. Pengiriman akan tercatat KEDALUWARSA dengan porsi diterima 0, apa pun isian lain.</p>
            <template v-else>
              <div class="col-span-12 grid gap-2 min-[601px]:col-span-4"><Label for="jenis-konfirmasi">Keputusan</Label><NativeSelect id="jenis-konfirmasi" v-model="jenis"><option value="TERIMA">Terima</option><option value="TOLAK">Tolak</option></NativeSelect></div>
              <div v-if="jenis === 'TERIMA'" class="col-span-12 grid gap-2 min-[601px]:col-span-4"><Label for="jumlah-diterima">Porsi diterima</Label><Input id="jumlah-diterima" v-model.number="diterima" type="number" min="1" :max="verifikasi.jumlahPorsiDikirim" required /></div>
              <div class="col-span-12 grid gap-2 min-[601px]:col-span-4"><Label for="kondisi-konfirmasi">Kondisi</Label><NativeSelect id="kondisi-konfirmasi" v-model="kondisi"><option value="BAIK">Baik</option><option value="SEBAGIAN_RUSAK">Sebagian rusak</option><option value="RUSAK" :disabled="jenis === 'TERIMA'">Rusak (hanya untuk tolak)</option></NativeSelect></div>
            </template>
            <div class="col-span-12 grid gap-2"><Label for="nama-penerima">Nama penerima</Label><Input id="nama-penerima" v-model="nama" required /></div>
            <div class="col-span-12 grid gap-2"><Label for="catatan-konfirmasi">Catatan{{ !lewatBatas && (jenis === 'TOLAK' || diterima < verifikasi.jumlahPorsiDikirim) ? ' (wajib)' : ' (opsional)' }}</Label><Textarea id="catatan-konfirmasi" v-model="catatan" rows="3" maxlength="500" /></div>
            <div v-if="ringkasan" class="col-span-12 rounded-xl border bg-muted/30 p-4 text-sm"><p class="mb-2 font-semibold">Ringkasan sebelum disimpan</p><div class="grid grid-cols-1 gap-2 min-[601px]:grid-cols-3"><p>Lama perjalanan: {{ ringkasan.menit }} menit</p><p>Status akhir: <strong>{{ ringkasan.status }}</strong></p><p>Porsi terbuang: {{ ringkasan.terbuang }}</p></div></div>
            <div class="col-span-12 flex justify-end gap-3"><Button type="button" variant="outline" @click="ulangi">Mulai ulang</Button><Button type="submit" :disabled="menyimpan || sebelumBerangkat"><Spinner v-if="menyimpan" />{{ menyimpan ? 'Menyimpan…' : 'Simpan konfirmasi' }}</Button></div>
          </form>
        </CardContent>
      </Card>
    </template>

    <ModalFeedback :tampil="berhasil" judul="Penerimaan tercatat" :pesan="`Konfirmasi pengiriman ${verifikasi?.id ?? ''} berhasil disimpan dengan status ${ringkasan?.status ?? ''}.`" label-tombol="Konfirmasi lainnya" @tutup="ulangi" />
  </section>
</template>
