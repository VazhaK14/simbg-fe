<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import ModalFeedback from '@/components/elements/ModalFeedback.vue'
import { ambilDetailDapur, buatDapur, ubahDapur } from '../api'
import { getErrorMessage } from '@/lib/errorHandler'

const route = useRoute(); const router = useRouter()
const id = computed(() => String(route.params.id ?? ''))
const edit = computed(() => Boolean(id.value))
const form = reactive({ namaDapur: '', alamat: '', wilayah: '', kapasitasProduksiHarian: 101, namaPenanggungJawab: '', telepon: '' })
const memuat = ref(edit.value); const mengirim = ref(false); const galat = ref(''); const berhasil = ref(false)
async function muat() {
  if (!edit.value) return
  try { const d = await ambilDetailDapur(id.value); form.namaDapur=d.namaDapur; form.alamat=d.alamat ?? ''; form.wilayah=d.wilayah ?? ''; form.kapasitasProduksiHarian=d.kapasitasProduksiHarian ?? 101; form.namaPenanggungJawab=d.namaPenanggungJawab ?? ''; form.telepon=d.telepon ?? '' }
  catch (error) { galat.value = getErrorMessage(error) }
  finally { memuat.value = false }
}
async function simpan() {
  galat.value = ''; mengirim.value = true
  try {
    if (edit.value) await ubahDapur(id.value, form)
    else await buatDapur(form)
    berhasil.value = true
  } catch (error) { galat.value = getErrorMessage(error) }
  finally { mengirim.value = false }
}
function lanjut() { void router.replace(edit.value ? `/mbg3/dapur/${id.value}` : '/mbg3/dapur') }
onMounted(muat)
</script>

<template>
  <section>
    <KepalaHalaman :judul="edit ? 'Ubah Dapur' : 'Tambah Dapur'" sub="Lengkapi informasi dapur dan kapasitas produksi hariannya.">
      <Button as-child variant="outline"><RouterLink :to="edit ? `/mbg3/dapur/${id}` : '/mbg3/dapur'">Batal</RouterLink></Button>
    </KepalaHalaman>
    <div v-if="memuat" class="keadaan-memuat"><Spinner class="size-8 text-primary" /><p>Memuat data dapur…</p></div>
    <form v-else class="grid grid-cols-12 gap-5" @submit.prevent="simpan">
      <p v-if="galat" class="pesan-galat col-span-12" role="alert">{{ galat }}</p>
      <div class="col-span-12 min-[701px]:col-span-6 grid gap-2"><Label for="nama-dapur">Nama dapur</Label><Input id="nama-dapur" v-model="form.namaDapur" required /></div>
      <div class="col-span-12 min-[701px]:col-span-6 grid gap-2"><Label for="wilayah">Wilayah</Label><Input id="wilayah" v-model="form.wilayah" required /></div>
      <div class="col-span-12 grid gap-2"><Label for="alamat">Alamat</Label><Input id="alamat" v-model="form.alamat" required /></div>
      <div class="col-span-12 min-[701px]:col-span-6 grid gap-2"><Label for="kapasitas">Kapasitas produksi harian (porsi)</Label><Input id="kapasitas" v-model.number="form.kapasitasProduksiHarian" type="number" min="101" required /><span class="text-sm text-muted-foreground">Kapasitas minimal 101 porsi per hari.</span></div>
      <div class="col-span-12 min-[701px]:col-span-6 grid gap-2"><Label for="penanggung-jawab">Nama penanggung jawab</Label><Input id="penanggung-jawab" v-model="form.namaPenanggungJawab" required /></div>
      <div class="col-span-12 min-[701px]:col-span-6 grid gap-2"><Label for="telepon">Telepon</Label><Input id="telepon" v-model="form.telepon" type="tel" required /></div>
      <div class="col-span-12 mt-2 flex justify-end gap-3"><Button as-child variant="outline"><RouterLink :to="edit ? `/mbg3/dapur/${id}` : '/mbg3/dapur'">Batal</RouterLink></Button><Button type="submit" :disabled="mengirim"><Spinner v-if="mengirim" />{{ mengirim ? 'Menyimpan…' : 'Simpan' }}</Button></div>
    </form>
    <ModalFeedback :tampil="berhasil" judul="Berhasil" :pesan="edit ? 'Data dapur berhasil diperbarui.' : 'Dapur berhasil ditambahkan.'" label-tombol="Lanjut" @tutup="lanjut" />
  </section>
</template>
