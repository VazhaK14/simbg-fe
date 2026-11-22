import { ref } from 'vue'
import { defineStore } from 'pinia'

export interface Notifikasi {
  id: number
  pesan: string
  jenis: 'sukses' | 'galat'
}

export const useNotifikasiStore = defineStore('notifikasi', () => {
  const daftar = ref<Notifikasi[]>([])
  let penghitung = 0

  function tampilkan(pesan: string, jenis: Notifikasi['jenis'], durasi = 4500) {
    penghitung += 1
    const id = penghitung
    daftar.value.push({ id, pesan, jenis })
    setTimeout(() => tutup(id), durasi)
  }

  function sukses(pesan: string) {
    tampilkan(pesan, 'sukses')
  }

  function galat(pesan: string) {
    tampilkan(pesan, 'galat', 7000)
  }

  function tutup(id: number) {
    daftar.value = daftar.value.filter((item) => item.id !== id)
  }

  return { daftar, sukses, galat, tutup }
})
