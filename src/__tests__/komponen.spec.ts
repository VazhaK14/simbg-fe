import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import StatusBadge from '@/components/StatusBadge.vue'
import ModalKonfirmasi from '@/components/ModalKonfirmasi.vue'
import KeadaanLayar from '@/components/KeadaanLayar.vue'

describe('StatusBadge', () => {
  it('menampilkan label status penerima', () => {
    const wrapper = mount(StatusBadge, { props: { jenis: 'penerima', nilai: 'DITOLAK' } })
    expect(wrapper.text()).toBe('Ditolak')
    expect(wrapper.classes()).toContain('lencana--aksen')
  })

  it('memakai gaya redup untuk rombel ditutup', () => {
    const wrapper = mount(StatusBadge, { props: { jenis: 'rombel', nilai: 'DITUTUP' } })
    expect(wrapper.text()).toBe('Ditutup')
    expect(wrapper.classes()).toContain('lencana--redup')
  })
})

describe('ModalKonfirmasi', () => {
  it('tidak dirender saat tidak tampil', () => {
    const wrapper = mount(ModalKonfirmasi, { props: { tampil: false, judul: 'Judul', pesan: 'Pesan' } })
    expect(wrapper.find('[role=dialog]').exists()).toBe(false)
  })

  it('memancarkan konfirmasi dan batal', async () => {
    const wrapper = mount(ModalKonfirmasi, { props: { tampil: true, judul: 'Judul', pesan: 'Pesan' } })
    const tombol = wrapper.findAll('button')
    await tombol[0]!.trigger('click')
    await tombol[1]!.trigger('click')
    expect(wrapper.emitted('batal')).toHaveLength(1)
    expect(wrapper.emitted('konfirmasi')).toHaveLength(1)
  })

  it('menonaktifkan tombol saat memproses', () => {
    const wrapper = mount(ModalKonfirmasi, {
      props: { tampil: true, judul: 'Judul', pesan: 'Pesan', memproses: true },
    })
    wrapper.findAll('button').forEach((tombol) => expect(tombol.attributes('disabled')).toBeDefined())
  })
})

describe('KeadaanLayar', () => {
  it('menampilkan judul bawaan untuk keadaan kosong', () => {
    const wrapper = mount(KeadaanLayar, { props: { jenis: 'kosong' } })
    expect(wrapper.text()).toContain('Data tidak ditemukan')
  })

  it('memakai role alert untuk galat', () => {
    const wrapper = mount(KeadaanLayar, { props: { jenis: 'galat', pesan: 'Gagal' } })
    expect(wrapper.attributes('role')).toBe('alert')
    expect(wrapper.text()).toContain('Gagal')
  })
})
