import { expect, test, type Page } from '@playwright/test'
import { paginateMbg4Fixture } from './mbg4-pagination-fixture'

const base = '/mbg4/pesanan'
const headers = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, content-type',
  'access-control-allow-methods': 'GET, POST, PUT, DELETE, OPTIONS',
}
const dapur = { id: 'DPR0001', nama: 'Dapur Harapan', lokasi: 'Bogor', status: 'AKTIF' }
const dapurLain = { ...dapur, id: 'DPR0002', nama: 'Dapur Selatan' }
const pemasok = {
  id: 'SUP0001',
  nama: 'Pemasok Nusantara',
  alamat: 'Bogor',
  telepon: '0215550001',
  status: 'AKTIF',
}
const pemasokLama = { ...pemasok, id: 'SUP0002', nama: 'Pemasok Lama', status: 'TIDAK_AKTIF' }
const beras = {
  id: 'BHN0001',
  nama: 'Beras',
  satuan: 'GRAM',
  kategori: 'Karbohidrat',
  stokMinimum: 0,
  status: 'AKTIF',
}
const telur = { ...beras, id: 'BHN0002', nama: 'Telur', satuan: 'BUTIR' }
const bahanLama = { ...beras, id: 'BHN0003', nama: 'Bahan Lama', status: 'NONAKTIF' }
const order = {
  id: 'PO0001',
  dapur,
  pemasok,
  tanggalPesan: '2026-11-24',
  estimasiTiba: '2026-11-26',
  totalPesanan: 42000,
  status: 'DIPESAN',
  catatan: 'Kirim pagi',
}
const receipt = {
  id: 'PB0001',
  pesananId: order.id,
  namaPemasok: pemasok.nama,
  namaDapur: dapur.nama,
  tanggalTerima: '2026-11-26T08:30:00',
  nomorDokumen: 'DO-01',
  jumlahJenisDiterima: 1,
}
const lines = [
  {
    id: 'DP0001',
    bahanBaku: beras,
    jumlahDipesan: 12,
    hargaSatuan: 3500,
    subtotal: 42000,
    jumlahDiterima: 0,
    sisaJumlah: 12,
  },
]
const writeRoles = ['ADMIN', 'KEPALA_SPPG', 'PETUGAS_SPPG']
const finalizeRoles = ['ADMIN', 'KEPALA_SPPG']
const receiveRoles = ['ADMIN', 'PETUGAS_SPPG']

function account(role: string, expired = false) {
  const id = `U-${role}`
  const dapurId = ['KEPALA_SPPG', 'PETUGAS_SPPG'].includes(role) ? dapur.id : undefined
  const exp = Math.floor(Date.now() / 1000) + (expired ? -60 : 3600)
  const token = `header.${Buffer.from(JSON.stringify({ exp, role, dapurId })).toString('base64url')}.signature`
  return { id, role, nama: `Pengguna ${role}`, token }
}

async function mockPesanan(page: Page, role?: string, expired = false) {
  const accounts = [
    'ADMIN',
    'KOORDINATOR_BGN',
    'KEPALA_SPPG',
    'PETUGAS_SPPG',
    'AHLI_GIZI',
    'OPERATOR_SEKOLAH',
  ].map((role) => account(role))
  const initial =
    role && (expired ? account(role, true) : accounts.find((item) => item.role === role))
  if (initial)
    await page.addInitScript(
      (token) => sessionStorage.setItem('simbg.session', token),
      initial.token,
    )

  const state = {
    order: { ...order },
    lines: [...lines],
    receipts: [] as (typeof receipt)[],
    bahan: [beras, telur, bahanLama],
    detailStatus: 200,
    listStatus: 200,
    mutationStatus: 200,
    message: 'Permintaan gagal diproses.',
    onConflict: () => {},
    waitForMutation: Promise.resolve(),
  }
  const calls: {
    method: string
    path: string
    params: URLSearchParams
    body: unknown
    role?: string
  }[] = []
  await page.route(
    (url) => ['8080', '8084'].includes(url.port),
    async (route) => {
      const request = route.request()
      const method = request.method()
      if (method === 'OPTIONS') return route.fulfill({ headers, status: 204 })
      const url = new URL(request.url())
      const { pathname: path, searchParams: params } = url
      const body = request.postDataJSON()
      const actor = accounts.find(
        ({ token }) => request.headers().authorization === `Bearer ${token}`,
      )
      if (path !== '/api/auth/login') expect(actor).toBeDefined()
      calls.push({ method, path, params, body, role: actor?.role })
      let status = 200
      let data: unknown = null

      if (path === '/api/auth/login') {
        const username = (body as { username: string }).username
        data =
          accounts.find(({ role }) => username === `dummy_${role.toLowerCase()}`) ?? accounts[0]
      } else if (path === '/api/auth/me') data = actor
      else if (path === '/api/dapur') {
        data = [
          dapur,
          dapurLain,
          { ...dapur, id: 'DPR0003', nama: 'Dapur Nonaktif', status: 'TIDAK_AKTIF' },
        ]
      } else if (path === '/api/pemasok') data = [pemasok, pemasokLama]
      else if (path === '/api/bahan') data = state.bahan
      else if (path === '/api/pesanan' && method === 'GET') {
        status = state.listStatus
        const search = params.get('search')?.toLowerCase()
        const options = [
          state.order,
          { ...order, id: 'PO0002', dapur: dapurLain, pemasok: pemasokLama },
        ]
        data = options.filter((item) => {
          if (
            actor &&
            ['KEPALA_SPPG', 'PETUGAS_SPPG'].includes(actor.role) &&
            item.dapur.id !== dapur.id
          )
            return false
          return (
            (!search ||
              item.id.toLowerCase().includes(search) ||
              item.pemasok.nama.toLowerCase().includes(search)) &&
            [...params]
              .filter(([key]) => key !== 'search')
              .every(([key, value]) => {
                switch (key) {
                  case 'status':
                    return item.status === value
                  case 'pemasokId':
                    return item.pemasok.id === value
                  case 'dapurId':
                    return item.dapur.id === value
                  case 'tanggalMulai':
                    return item.tanggalPesan >= value
                  case 'tanggalSelesai':
                    return item.tanggalPesan <= value
                  default:
                    return true
                }
              })
          )
        })
      } else if (path === '/api/pesanan/PO0001' && method === 'GET') {
        status = state.detailStatus
        data = [{ pesanan: state.order, detailPesanan: state.lines, penerimaan: state.receipts }]
      } else if (path.startsWith('/api/pesanan/') && method !== 'GET') {
        await state.waitForMutation
        status = state.mutationStatus
        if (status === 409) state.onConflict()
        if (status === 200) {
          if (method === 'POST') status = 201
          if (path.endsWith('/cancel')) state.order.status = 'DIBATALKAN'
          if (path.endsWith('/close')) state.order.status = 'DITUTUP'
          if (path.endsWith('/create')) data = [{ id: order.id }]
        }
      } else throw new Error(`Request tidak terduga: ${method} ${path}`)

      await route.fulfill({
        status,
        headers,
        json: {
          status,
          data: paginateMbg4Fixture(data, url.searchParams),
          message: status >= 400 ? state.message : 'Success',
          timestamp: '2026-11-26T08:30:00Z',
        },
      })
    },
  )
  return { state, calls }
}

function orderRow(page: Page, id: string) {
  return page.getByRole('row').filter({ has: page.getByRole('cell', { name: id, exact: true }) })
}

test('daftar mengirim pencarian dan kombinasi filter serta mempertahankannya di URL', async ({
  page,
}) => {
  const { calls } = await mockPesanan(page, 'ADMIN')
  await page.goto(base)
  await expect(page.getByRole('heading', { name: 'Daftar Pesanan Pembelian' })).toBeVisible()
  await expect(orderRow(page, 'PO0001')).toContainText(
    /Dapur Harapan.*Pemasok Nusantara.*24 Nov 2026.*26 Nov 2026.*42\.000.*Dipesan/u,
  )
  const search = page.getByRole('searchbox', { name: 'Cari pesanan' })
  await search.fill('PO0002')
  await expect(page).toHaveURL(/search=PO0002/u)
  await expect(orderRow(page, 'PO0001')).toHaveCount(0)
  await expect(orderRow(page, 'PO0002')).toBeVisible()
  await search.fill('Nusantara')
  await expect(orderRow(page, 'PO0001')).toBeVisible()
  await expect(orderRow(page, 'PO0002')).toHaveCount(0)

  await page.getByLabel('Status', { exact: true }).selectOption('DIPESAN')
  await page.getByLabel('Pemasok', { exact: true }).selectOption('SUP0001')
  await page.getByLabel('Dapur', { exact: true }).selectOption('DPR0001')
  await page.getByLabel('Tanggal mulai').fill('2026-11-20')
  await page.getByLabel('Tanggal selesai').fill('2026-11-29')
  await expect
    .poll(() => {
      const query = calls.filter(({ path }) => path === '/api/pesanan').at(-1)?.params
      return query && Object.fromEntries(query)
    })
    .toEqual({
      search: 'Nusantara',
      status: 'DIPESAN',
      pemasokId: 'SUP0001',
      dapurId: 'DPR0001',
      tanggalMulai: '2026-11-20',
      tanggalSelesai: '2026-11-29',
      page: '1',
    })
  await page.reload()
  await expect(search).toHaveValue('Nusantara')
  await expect(page.getByLabel('Tanggal selesai')).toHaveValue('2026-11-29')
  await expect(page.getByLabel('Dapur', { exact: true })).toHaveValue('DPR0001')
  await expect(orderRow(page, 'PO0001')).toBeVisible()

  const beforeInvalid = calls.filter(({ path }) => path === '/api/pesanan').length
  await page.getByLabel('Tanggal selesai').fill('2026-11-19')
  await expect(page.getByRole('alert')).toContainText(
    'Tanggal selesai tidak boleh sebelum tanggal mulai.',
  )
  expect(calls.filter(({ path }) => path === '/api/pesanan')).toHaveLength(beforeInvalid)
  await page.getByRole('button', { name: 'Reset filter' }).click()
  await expect(page).toHaveURL(new RegExp(`${base}$`, 'u'))
  await page.getByRole('link', { name: 'Detail PO0001' }).click()
  await expect(page).toHaveURL(new RegExp(`${base}/PO0001$`, 'u'))
})

for (const role of [
  'ADMIN',
  'KOORDINATOR_BGN',
  'KEPALA_SPPG',
  'PETUGAS_SPPG',
  'AHLI_GIZI',
  'OPERATOR_SEKOLAH',
]) {
  test(`hak akses pesanan untuk ${role}`, async ({ page }) => {
    const { calls } = await mockPesanan(page, role)
    const canRead = !['AHLI_GIZI', 'OPERATOR_SEKOLAH'].includes(role)
    await page.goto(`${base}?dapurId=DPR0001`)
    if (!canRead) {
      await expect(page).toHaveURL(/\/403$/u)
      await page.goto(`${base}/PO0001`)
      await expect(page).toHaveURL(/\/403$/u)
      await page.goto(`${base}/PO0001/ubah`)
      await expect(page).toHaveURL(/\/403$/u)
      await page.goto(`${base}/tambah`)
      await expect(page).toHaveURL(/\/403$/u)
      expect(calls.filter(({ path }) => path.startsWith('/api/pesanan'))).toHaveLength(0)
      return
    }

    const canFilterDapur = ['ADMIN', 'KOORDINATOR_BGN'].includes(role)
    await expect(page.getByLabel('Dapur', { exact: true })).toHaveCount(canFilterDapur ? 1 : 0)
    await expect(page.getByRole('link', { name: 'Tambah Pesanan Baru' })).toHaveCount(
      writeRoles.includes(role) ? 1 : 0,
    )
    await expect(orderRow(page, 'PO0001')).toBeVisible()
    expect(calls.find(({ path }) => path === '/api/pesanan')?.params.has('dapurId')).toBe(
      canFilterDapur,
    )
    await page.goto(`${base}/PO0001`)
    await expect(page.getByRole('table', { name: 'Detail bahan pesanan' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Ubah', exact: true })).toHaveCount(
      writeRoles.includes(role) ? 1 : 0,
    )
    await expect(page.getByRole('link', { name: 'Terima Barang' })).toHaveCount(
      receiveRoles.includes(role) ? 1 : 0,
    )
    await expect(page.getByRole('button', { name: 'Batalkan', exact: true })).toHaveCount(
      finalizeRoles.includes(role) ? 1 : 0,
    )
    await expect(page.getByRole('button', { name: 'Tutup Pesanan', exact: true })).toHaveCount(0)
    if (!writeRoles.includes(role)) {
      await page.goto(`${base}/PO0001/ubah`)
      await expect(page).toHaveURL(/\/403$/u)
      await page.goto(`${base}/tambah`)
      await expect(page).toHaveURL(/\/403$/u)
    }
  })
}

test('ganti akun memuat ulang daftar dan membatasi dapur', async ({ page }) => {
  const { calls } = await mockPesanan(page, 'ADMIN')
  await page.goto(base)
  await expect(orderRow(page, 'PO0002')).toBeVisible()
  await page.getByRole('button', { name: /^Ganti akun/u }).click()
  await page
    .getByRole('dialog')
    .filter({ hasText: 'Ganti akun dummy' })
    .getByRole('button', { name: 'Petugas SPPG' })
    .click()
  await expect(orderRow(page, 'PO0002')).toHaveCount(0)
  await expect(orderRow(page, 'PO0001')).toBeVisible()
  await expect(page.getByLabel('Dapur', { exact: true })).toHaveCount(0)
  expect(calls.some(({ path, role }) => path === '/api/pesanan' && role === 'PETUGAS_SPPG')).toBe(
    true,
  )
})

test('login mengembalikan guest ke form yang dituju beserta query', async ({ page }) => {
  await mockPesanan(page)
  await page.goto(`${base}/tambah?source=nav`)
  await expect(page).toHaveURL(/\/login\?redirect=/u)
  expect(new URL(page.url()).searchParams.get('redirect')).toBe(`${base}/tambah?source=nav`)
  await page.getByLabel('Nama pengguna').fill('tester')
  await page.getByLabel('Kata sandi').fill('test-password')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect(page).toHaveURL(new RegExp(`${base}/tambah[?]source=nav$`, 'u'))
  await expect(page.getByLabel('Dapur', { exact: true })).toBeVisible()
})

test('token kedaluwarsa dibersihkan sebelum memuat pesanan', async ({ page }) => {
  const { calls } = await mockPesanan(page, 'ADMIN', true)
  await page.goto(`${base}/PO0001`)
  await expect(page).toHaveURL(/\/login\?redirect=/u)
  expect(await page.evaluate(() => sessionStorage.getItem('simbg.session'))).toBeNull()
  expect(calls).toHaveLength(0)
})

test('401 dan 403 dari API menerapkan guard untuk pesanan', async ({ page }) => {
  const { state } = await mockPesanan(page, 'KEPALA_SPPG')
  state.detailStatus = 403
  await page.goto(`${base}/PO0001`)
  await expect(page).toHaveURL(/\/403$/u)
  state.detailStatus = 401
  await page.goto(`${base}/PO0001/ubah`)
  await expect(page).toHaveURL(/\/login\?redirect=/u)
  expect(await page.evaluate(() => sessionStorage.getItem('simbg.session'))).toBeNull()
})

async function fillOrder(page: Page, scoped = false) {
  const kitchen = page.getByLabel('Dapur', { exact: true })
  if (scoped) {
    await expect(kitchen).toHaveAttribute('readonly', '')
    await expect(kitchen).toHaveValue(/DPR0001/u)
  } else {
    await expect(kitchen.getByRole('option', { name: 'Dapur Nonaktif' })).toHaveCount(0)
    await kitchen.selectOption(dapur.id)
  }
  const supplier = page.getByLabel('Pemasok', { exact: true })
  await expect(supplier.getByRole('option', { name: 'Pemasok Lama' })).toHaveCount(0)
  await supplier.selectOption(pemasok.id)
  await page.getByLabel('Tanggal pesanan').fill('2026-11-24')
  await page.getByLabel('Estimasi tiba').fill('2026-11-26')
  await page.getByLabel('Catatan').fill('Tes tambah')
  const bahan = page.getByLabel('Bahan baku', { exact: true }).first()
  await expect(bahan.getByRole('option', { name: 'Bahan Lama' })).toHaveCount(0)
  await bahan.selectOption(beras.id)
  await page.getByLabel('Jumlah dipesan').first().fill('12')
  await page.getByLabel('Harga satuan (Rp)').first().fill('3500')
}

test('form pesanan tetap bisa memilih bahan baku di luar 10 data pertama', async ({ page }) => {
  const { state, calls } = await mockPesanan(page, 'ADMIN')
  state.bahan = Array.from({ length: 12 }, (_, index) => ({
    ...beras,
    id: 'BH-UJI-' + String(index + 1),
    nama: 'Bahan uji ' + String(index + 1),
  }))
  await page.goto(`${base}/tambah`)
  const bahan = page.getByLabel('Bahan baku', { exact: true }).first()
  await bahan.selectOption('BH-UJI-12')
  await expect(bahan).toHaveValue('BH-UJI-12')
  expect(calls.find(({ path }) => path === '/api/bahan')?.params.has('page')).toBe(false)
})

test('tambah pesanan menghitung total, memvalidasi input dan mempertahankan draft saat gagal', async ({
  page,
}) => {
  const { state, calls } = await mockPesanan(page, 'ADMIN')
  await page.goto(`${base}/tambah`)
  await fillOrder(page)
  await expect(page.getByText('gram', { exact: true })).toBeVisible()
  await expect(page.locator('output')).toContainText('42.000')
  await page.getByRole('button', { name: 'Tambah Bahan' }).click()
  const second = page.getByLabel('Bahan baku', { exact: true }).nth(1)
  await expect(second.getByRole('option', { name: 'Beras' })).toHaveCount(0)
  await second.selectOption(telur.id)
  await page.getByLabel('Jumlah dipesan').nth(1).fill('2')
  await page.getByLabel('Harga satuan (Rp)').nth(1).fill('4000')
  await expect(page.locator('output')).toContainText('50.000')
  await page.getByRole('button', { name: 'Hapus bahan 2' }).click()
  await expect(page.locator('output')).toContainText('42.000')
  const save = page.getByRole('button', { name: 'Simpan Pesanan' })
  await page.getByLabel('Jumlah dipesan').fill('0')
  await page.getByLabel('Harga satuan (Rp)').fill('1.5')
  await save.click()
  await expect(page.getByRole('alert')).toContainText(/Jumlah harus.*Harga satuan harus/u)
  await page.getByLabel('Jumlah dipesan').fill('12')
  await page.getByLabel('Harga satuan (Rp)').fill('3500')
  await page.getByLabel('Estimasi tiba').fill('2026-11-23')
  await save.click()
  await expect(page.getByRole('alert')).toContainText(
    'Estimasi tiba tidak boleh sebelum tanggal pesanan.',
  )
  await page.getByLabel('Estimasi tiba').fill('2026-11-26')
  await page.getByRole('button', { name: 'Hapus bahan 1' }).click()
  await save.click()
  await expect(page.getByRole('alert')).toContainText('Tambahkan minimal satu detail')
  expect(calls.filter(({ method }) => method === 'POST')).toHaveLength(0)
  await page.getByRole('button', { name: 'Tambah Bahan' }).click()
  await fillOrder(page)

  state.mutationStatus = 400
  state.message = 'Pemasok telah dinonaktifkan.'
  await save.click()
  await expect(page.getByRole('alert')).toContainText(state.message)
  await expect(page.getByLabel('Catatan')).toHaveValue('Tes tambah')
  await expect(page.getByLabel('Jumlah dipesan')).toHaveValue('12')

  state.mutationStatus = 200
  let release: () => void = () => {}
  state.waitForMutation = new Promise((resolve) => {
    release = resolve
  })
  await save.click()
  const pending = page.getByRole('button', { name: 'Menyimpan…' })
  await expect(pending).toBeDisabled()
  await pending.dispatchEvent('click')
  release()
  await expect(page.getByRole('heading', { name: 'Detail Pesanan Pembelian' })).toBeVisible()
  await expect(page.getByText('Pesanan berhasil dibuat.')).toBeVisible()
  const created = calls.filter(({ path }) => path.endsWith('/create'))
  expect(created).toHaveLength(2)
  expect(created.at(-1)?.body).toEqual({
    dapurId: dapur.id,
    pemasokId: pemasok.id,
    tanggalPesanan: '2026-11-24',
    estimasiTiba: '2026-11-26',
    catatan: 'Tes tambah',
    createDetailPesananRequest: [{ bahanBakuId: beras.id, jumlahDipesan: 12, hargaSatuan: 3500 }],
  })
})

for (const role of ['KEPALA_SPPG', 'PETUGAS_SPPG']) {
  test(`tambah oleh ${role} memakai dapur dari JWT`, async ({ page }) => {
    const { calls } = await mockPesanan(page, role)
    await page.goto(`${base}/tambah`)
    await fillOrder(page, true)
    await page.getByRole('button', { name: 'Simpan Pesanan' }).click()
    await expect(page).toHaveURL(new RegExp(`${base}/PO0001$`, 'u'))
    expect(calls.find(({ path }) => path.endsWith('/create'))?.body).not.toHaveProperty('dapurId')
  })
}

test('ubah terisi awal dan hanya mengirim field yang dapat diubah', async ({ page }) => {
  const { state, calls } = await mockPesanan(page, 'KEPALA_SPPG')
  state.order.pemasok = pemasokLama
  state.lines = [{ ...lines[0]!, bahanBaku: bahanLama }]
  await page.goto(`${base}/PO0001/ubah`)
  const dapurInput = page.getByLabel('Dapur', { exact: true })
  await expect(dapurInput).toHaveValue(/Dapur Harapan/u)
  await expect(dapurInput).toHaveAttribute('readonly', '')
  await expect(page.getByLabel('Tanggal pesanan')).toHaveAttribute('readonly', '')
  await expect(page.getByLabel('Pemasok', { exact: true })).toHaveValue(pemasokLama.id)
  await expect(page.getByLabel('Bahan baku', { exact: true })).toHaveValue(bahanLama.id)
  await expect(page.getByLabel('Catatan')).toHaveValue(order.catatan)
  await expect(page.getByLabel('Jumlah dipesan')).toHaveValue('12')
  await page.getByRole('button', { name: 'Simpan Pesanan' }).click()
  await expect(page.getByRole('alert')).toContainText(
    /pemasok yang masih aktif.*bahan yang sudah nonaktif/u,
  )
  expect(calls.filter(({ method }) => method === 'PUT')).toHaveLength(0)
  await page.getByLabel('Pemasok', { exact: true }).selectOption(pemasok.id)
  await page.getByLabel('Bahan baku', { exact: true }).selectOption(telur.id)
  await page.getByLabel('Estimasi tiba').fill('2026-11-30')
  await page.getByLabel('Catatan').fill('Revisi')
  state.mutationStatus = 409
  await page.getByRole('button', { name: 'Simpan Pesanan' }).click()
  await expect(page.getByRole('alert')).toContainText(state.message)
  await expect(page.getByLabel('Catatan')).toHaveValue('Revisi')
  state.mutationStatus = 200
  await page.getByRole('button', { name: 'Simpan Pesanan' }).click()
  await expect(page.getByText('Pesanan berhasil diperbarui.')).toBeVisible()
  await expect(page).toHaveURL(new RegExp(`${base}/PO0001$`, 'u'))
  const updates = calls.filter(({ method }) => method === 'PUT')
  expect(updates.at(-1)?.path).toBe('/api/pesanan/PO0001/update')
  expect(updates.at(-1)?.body).toEqual({
    pemasokId: pemasok.id,
    estimasiTiba: '2026-11-30',
    catatan: 'Revisi',
    createDetailPesananRequest: [{ bahanBakuId: telur.id, jumlahDipesan: 12, hargaSatuan: 3500 }],
  })
})

test('aksi detail mengikuti status dan keberadaan penerimaan', async ({ page }) => {
  const { state } = await mockPesanan(page, 'ADMIN')
  state.receipts = [receipt]
  await page.goto(`${base}/PO0001`)
  await expect(page.getByRole('link', { name: 'Detail penerimaan PB0001' })).toHaveAttribute(
    'href',
    '/mbg4/penerimaan/PB0001',
  )
  await expect(page.getByRole('link', { name: 'Terima Barang' })).toHaveAttribute(
    'href',
    '/mbg4/penerimaan/catat?pesananId=PO0001',
  )
  await expect(page.getByRole('link', { name: 'Ubah', exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Batalkan' })).toHaveCount(0)
  await page.goto(`${base}/PO0001/ubah`)
  await expect(page.getByText('Pesanan sudah tidak dapat diubah')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Simpan Pesanan' })).toHaveCount(0)

  for (const status of ['SELESAI', 'DITUTUP', 'DIBATALKAN']) {
    state.order.status = status
    await page.goto(`${base}/PO0001`)
    await expect(page.getByRole('table', { name: 'Penerimaan barang pesanan' })).toBeVisible()
    await expect(page.getByRole('link', { name: /^(Ubah|Terima Barang)$/u })).toHaveCount(0)
    await expect(page.getByRole('button', { name: /^(Batalkan|Tutup Pesanan)$/u })).toHaveCount(0)
  }
})

test('batal memakai DELETE dan konflik memuat kembali status terbaru', async ({ page }) => {
  const { state, calls } = await mockPesanan(page, 'ADMIN')
  await page.goto(`${base}/PO0001`)
  const cancel = page.getByRole('button', { name: 'Batalkan', exact: true })
  await cancel.click()
  const dialog = page.getByRole('dialog', { name: 'Batalkan pesanan?' })
  await dialog.getByRole('button', { name: 'Kembali' }).click()
  await expect(dialog).toBeHidden()
  expect(calls.filter(({ method }) => method === 'DELETE')).toHaveLength(0)

  state.mutationStatus = 409
  state.message = 'Pesanan telah berubah.'
  state.onConflict = () => {
    state.order.status = 'SELESAI'
  }
  await cancel.click()
  await dialog.getByRole('button', { name: 'Ya, Batalkan Pesanan' }).click()
  await expect(page.getByRole('alert')).toContainText(state.message)
  await expect(page.getByText('Selesai', { exact: true })).toBeVisible()
  await expect(cancel).toHaveCount(0)

  state.order.status = 'DIPESAN'
  state.mutationStatus = 200
  await page.reload()
  await cancel.click()
  await dialog.getByRole('button', { name: 'Ya, Batalkan Pesanan' }).click()
  await expect(page.getByText('Dibatalkan', { exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: /^(Ubah|Terima Barang)$/u })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^(Batalkan|Tutup Pesanan)$/u })).toHaveCount(0)
  expect(calls.filter(({ method }) => method === 'DELETE').map(({ path }) => path)).toEqual([
    '/api/pesanan/PO0001/cancel',
    '/api/pesanan/PO0001/cancel',
  ])
})

test('tutup menampilkan sisa per bahan, mempertahankan dialog saat gagal, dan memakai PUT', async ({
  page,
}) => {
  const { state, calls } = await mockPesanan(page, 'KEPALA_SPPG')
  state.order.status = 'SEBAGIAN_DITERIMA'
  state.receipts = [receipt]
  state.lines = [
    { ...lines[0]!, jumlahDiterima: 2.5, sisaJumlah: 9.5 },
    { ...lines[0]!, id: 'DP0002', bahanBaku: telur, jumlahDiterima: 12, sisaJumlah: 0 },
  ]
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto(`${base}/PO0001`)
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' })
  const logout = page.getByRole('button', { name: 'Keluar' })
  await expect
    .poll(async () => {
      const lastLink = await breadcrumb.getByRole('link', { name: 'SIMBG 4' }).boundingBox()
      const logoutButton = await logout.boundingBox()
      return Boolean(lastLink && logoutButton && lastLink.x + lastLink.width < logoutButton.x)
    })
    .toBe(true)
  await expect(page.getByText('Sebagian Diterima', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Tutup Pesanan', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Tutup pesanan?' })
  await expect(dialog).toContainText('Beras')
  await expect(dialog).toContainText('9,5 gram')
  await expect(dialog).not.toContainText('Telur')
  state.mutationStatus = 503
  await dialog.getByRole('button', { name: 'Ya, Tutup Pesanan' }).click()
  await expect(dialog.getByRole('alert')).toContainText(state.message)
  state.mutationStatus = 200
  await dialog.getByRole('button', { name: 'Ya, Tutup Pesanan' }).click()
  await expect(page.getByText('Ditutup', { exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: /^(Ubah|Terima Barang)$/u })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^(Batalkan|Tutup Pesanan)$/u })).toHaveCount(0)
  expect(calls.filter(({ method }) => method === 'PUT').map(({ path }) => path)).toEqual([
    '/api/pesanan/PO0001/close',
    '/api/pesanan/PO0001/close',
  ])
})
