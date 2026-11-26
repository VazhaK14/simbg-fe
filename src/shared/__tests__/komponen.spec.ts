import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ModalKonfirmasi from '@/components/elements/ModalKonfirmasi.vue'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'

describe('ModalKonfirmasi', () => {
  const dialogStubs = {
    Dialog: { props: ['open'], template: '<div v-if="open"><slot /></div>' },
    DialogContent: { template: '<div role="dialog"><slot /></div>' },
    DialogHeader: { template: '<div><slot /></div>' },
    DialogTitle: { template: '<h2><slot /></h2>' },
    DialogDescription: { template: '<p><slot /></p>' },
    DialogFooter: { template: '<div><slot /></div>' },
    Button: {
      props: ['disabled', 'variant', 'type'],
      emits: ['click'],
      template: '<button :disabled="disabled" @click="$emit(\'click\')"><slot /></button>',
    },
    Spinner: { template: '<span />' },
  }

  it('tidak dirender saat tidak tampil', () => {
    const wrapper = mount(ModalKonfirmasi, {
      props: { tampil: false, judul: 'Judul', pesan: 'Pesan' },
      global: { stubs: dialogStubs },
    })
    expect(wrapper.find('[role=dialog]').exists()).toBe(false)
  })

  it('memancarkan konfirmasi dan batal', async () => {
    const wrapper = mount(ModalKonfirmasi, {
      props: { tampil: true, judul: 'Judul', pesan: 'Pesan' },
      global: { stubs: dialogStubs },
    })
    const tombol = wrapper.findAll('button')
    await tombol[0]!.trigger('click')
    await tombol[1]!.trigger('click')
    expect(wrapper.emitted('batal')).toHaveLength(1)
    expect(wrapper.emitted('konfirmasi')).toHaveLength(1)
  })

  it('menonaktifkan tombol saat memproses', () => {
    const wrapper = mount(ModalKonfirmasi, {
      props: { tampil: true, judul: 'Judul', pesan: 'Pesan', memproses: true },
      global: { stubs: dialogStubs },
    })
    wrapper
      .findAll('button')
      .forEach((tombol) => expect(tombol.attributes('disabled')).toBeDefined())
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
