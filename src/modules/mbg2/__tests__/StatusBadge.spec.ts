import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import StatusBadge from '@/modules/mbg2/components/StatusBadge.vue'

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