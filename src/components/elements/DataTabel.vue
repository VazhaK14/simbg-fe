<script setup lang="ts" generic="T extends object">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import DataTable from 'datatables.net-dt'

export interface KolomTabel<R> {
  judul: string
  data: (baris: R) => string | number
  tampil?: (baris: R) => string
  kelas?: string
  bisaUrut?: boolean
  tersembunyi?: boolean
}

const props = defineProps<{
  kolom: KolomTabel<T>[]
  baris: T[]
  urutKolom: number
  urutArah: 'asc' | 'desc'
  penyaring?: (baris: T) => boolean
  teksKosong?: string
  idUji?: string
  nomor?: boolean
<<<<<<< HEAD
=======
  /** Sembunyikan kotak cari bawaan tabel bila halaman sudah punya pencarian sendiri. */
  tanpaCari?: boolean
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
  kelasBaris?: (baris: T) => string
}>()

const router = useRouter()
const elemen = ref<HTMLTableElement | null>(null)
let tabel: InstanceType<typeof DataTable> | null = null
let fungsiSaring:
  ((settings: unknown, data: unknown, indeks: number, asli: unknown) => boolean) | null = null

function bangun() {
  if (!elemen.value) {
    return
  }
  const penggunaan = props.kolom
  const geser = props.nomor ? 1 : 0
  const kolomData = penggunaan.map((k, i) => ({
    title: k.judul,
    className: k.kelas,
    orderable: k.bisaUrut !== false,
    visible: k.tersembunyi !== true,
    data: (baris: T, tipe: string) => {
      if (tipe === 'display') {
        return (k.tampil ?? ((b: T) => String(k.data(b))))(baris)
      }
      return k.data(baris)
    },
    targets: i + geser,
  }))
  const kolomNomor = props.nomor
    ? [
        {
          title: 'Nomor',
          className: 'angka',
          orderable: false,
          searchable: false,
          data: () => '',
          targets: 0,
        },
      ]
    : []
  tabel = new DataTable(elemen.value, {
    data: props.baris,
    columns: [...kolomNomor, ...kolomData],
    order: [[props.urutKolom + geser, props.urutArah]],
    pageLength: 10,
<<<<<<< HEAD
=======
    searching: !props.tanpaCari,
>>>>>>> 2e0a7a89cc942e8e67881618e75e12df4ad8e876
    createdRow: (row: Node, data: unknown) => {
      const kelas = props.kelasBaris?.(data as T)
      if (kelas) (row as HTMLElement).classList.add(...kelas.split(/\s+/).filter(Boolean))
    },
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

  if (props.nomor) {
    tabel.on('draw', isiNomor)
    isiNomor()
  }

  fungsiSaring = (settings, _data, _indeks, asli) => {
    const sasaran = (settings as { table: HTMLElement }).table
    if (sasaran !== elemen.value || !props.penyaring) {
      return true
    }
    return props.penyaring(asli as T)
  }
  DataTable.ext.search.push(fungsiSaring as never)
}

function isiNomor() {
  if (!tabel) {
    return
  }
  const awal = tabel.page.info().start
  tabel
    .column(0, { search: 'applied', order: 'applied', page: 'current' })
    .nodes()
    .each((sel: unknown, i: number) => {
      ;(sel as HTMLElement).textContent = String(awal + i + 1)
    })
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
  () => props.kolom,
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
  <div class="overflow-x-auto" @click="klik">
    <table ref="elemen" class="display" :data-uji="idUji" style="width: 100%"></table>
  </div>
</template>
