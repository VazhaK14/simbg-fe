<script setup lang="ts" generic="T extends object">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import DataTable from 'datatables.net-dt'
import 'datatables.net-dt/css/dataTables.dataTables.min.css'

export interface KolomTabel<R> {
  judul: string
  data: (baris: R) => string | number
  tampil?: (baris: R) => string
  kelas?: string
  bisaUrut?: boolean
}

const props = defineProps<{
  kolom: KolomTabel<T>[]
  baris: T[]
  urutKolom: number
  urutArah: 'asc' | 'desc'
  penyaring?: (baris: T) => boolean
  teksKosong?: string
  idUji?: string
}>()

const router = useRouter()
const elemen = ref<HTMLTableElement | null>(null)
let tabel: InstanceType<typeof DataTable> | null = null
let fungsiSaring: ((settings: unknown, data: unknown, indeks: number, asli: unknown) => boolean) | null = null

function bangun() {
  if (!elemen.value) {
    return
  }
  const penggunaan = props.kolom
  tabel = new DataTable(elemen.value, {
    data: props.baris,
    columns: penggunaan.map((k, i) => ({
      title: k.judul,
      className: k.kelas,
      orderable: k.bisaUrut !== false,
      data: (baris: T, tipe: string) => {
        if (tipe === 'display') {
          return (k.tampil ?? ((b: T) => String(k.data(b))))(baris)
        }
        return k.data(baris)
      },
      targets: i,
    })),
    order: [[props.urutKolom, props.urutArah]],
    pageLength: 10,
    language: {
      search: 'Cari:',
      lengthMenu: 'Tampilkan _MENU_ data',
      info: 'Menampilkan _START_ sampai _END_ dari _TOTAL_ data',
      infoEmpty: 'Tidak ada data',
      infoFiltered: '(disaring dari _MAX_ data)',
      emptyTable: props.teksKosong ?? 'Data tidak ditemukan',
      zeroRecords: props.teksKosong ?? 'Data tidak ditemukan',
      paginate: { first: 'Awal', last: 'Akhir', next: 'Berikutnya', previous: 'Sebelumnya' },
      aria: {
        orderable: ': Klik untuk mengurutkan',
        orderableReverse: ': Klik untuk membalik urutan',
        orderableRemove: ': Klik untuk menghapus urutan',
        paginate: {
          first: 'Awal',
          last: 'Akhir',
          next: 'Berikutnya',
          previous: 'Sebelumnya',
          number: 'Halaman ',
        },
      },
    },
  })

  fungsiSaring = (settings, _data, _indeks, asli) => {
    const sasaran = (settings as { table: HTMLElement }).table
    if (sasaran !== elemen.value || !props.penyaring) {
      return true
    }
    return props.penyaring(asli as T)
  }
  DataTable.ext.search.push(fungsiSaring as never)
}

function hancurkan() {
  if (fungsiSaring) {
    const daftar = DataTable.ext.search as unknown[]
    const posisi = daftar.indexOf(fungsiSaring)
    if (posisi >= 0) {
      daftar.splice(posisi, 1)
    }
    fungsiSaring = null
  }
  if (tabel) {
    tabel.destroy()
    tabel = null
  }
}

function klik(e: MouseEvent) {
  const sasaran = (e.target as HTMLElement).closest('a[data-rute]') as HTMLAnchorElement | null
  if (sasaran) {
    e.preventDefault()
    router.push(sasaran.dataset.rute!)
  }
}

onMounted(bangun)
onBeforeUnmount(hancurkan)

watch(
  () => props.baris,
  async () => {
    hancurkan()
    await nextTick()
    bangun()
  },
)

watch(
  () => props.penyaring,
  () => tabel?.draw(),
)
</script>

<template>
  <div @click="klik">
    <table ref="elemen" class="display" :data-uji="idUji" style="width: 100%"></table>
  </div>
</template>
