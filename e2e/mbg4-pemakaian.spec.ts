import { expect, test, type Page } from '@playwright/test'
import { paginateMbg4Fixture } from './mbg4-pagination-fixture'

const list = '/mbg4/pemakaian'
const api = '/api/pemakaian'
const headers = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, content-type',
  'access-control-allow-methods': 'GET, POST, PUT, OPTIONS',
}
const dapur = { id: 'DPR0001', nama: 'Dapur Utara', lokasi: 'Bogor', status: 'AKTIF' }
const line = {
  id: 'DPM0001',
  namaBahan: 'Beras',
  satuan: 'KILOGRAM',
  jumlahKebutuhan: 4,
  jumlahDipakai: 0,
  stokLayak: 3,
  kekurangan: 1,
}
const draft = {
  id: 'PMK0001',
  namaDapur: dapur.nama,
  namaMenu: 'Nasi Campur',
  tanggalProduksi: '2026-11-28',
  jumlahPorsi: 120,
  namaPembuat: 'Pengguna Uji',
  status: 'DRAFT',
  detail: [line],
  alasanPembatalan: undefined as string | undefined,
  namaPengonfirmasi: undefined as string | undefined,
  dikonfirmasiAt: undefined as string | undefined,
  mutasiStok: undefined as unknown[] | undefined,
}
const menu = {
  menuSiklusId: 'SKM0001',
  namaMenu: draft.namaMenu,
  sekolahId: 'SKL0001',
  namaSekolah: 'SD Harapan',
  targetPenerima: 100,
}
type Call = { path: string; method: string; query: URLSearchParams; body: unknown }

async function mockPemakaian(page: Page, role?: string) {
  const token =
    'header.' +
    Buffer.from(
      JSON.stringify({
        exp: Math.floor(Date.now() / 1000) + 3600,
        dapurId: role === 'ADMIN' ? undefined : dapur.id,
      }),
    ).toString('base64url') +
    '.signature'
  if (role)
    await page.addInitScript((value) => sessionStorage.setItem('simbg.session', value), token)
  const calls: Call[] = []
  const state = {
    detail: { ...draft },
    menuStatus: 200,
    menuEmpty: false,
    createStatus: 201,
    confirmStatus: 200,
    cancelStatus: 200,
    readStatus: 200,
  }

  await page.route(
    (url) => ['8080', '8084'].includes(url.port),
    async (route) => {
      const request = route.request()
      const method = request.method()
      if (method === 'OPTIONS') return route.fulfill({ headers, status: 204 })
      expect(request.headers().authorization).toBe('Bearer ' + token)
      const { pathname: path, searchParams: query } = new URL(request.url())
      const body = request.postDataJSON()
      calls.push({ path, method, query, body })
      let status = 200
      let data: unknown = null
      let message = 'OK'
      if (path === '/api/auth/me') {
        data = { id: 'USER01', nama: 'Pengguna Uji', role }
      } else if (path === '/api/dapur') {
        data = [dapur, { ...dapur, id: 'DPR0002', nama: 'Dapur Selatan' }]
      } else if (path === api) {
        status = state.readStatus
        data = [
          { ...draft, id: 'PMK0002', tanggalProduksi: '2026-11-29', status: 'DIKONFIRMASI' },
          state.detail,
        ].filter(
          (row) =>
            (!query.has('status') || row.status === query.get('status')) &&
            (!query.has('tanggalMulai') || row.tanggalProduksi >= query.get('tanggalMulai')!) &&
            (!query.has('tanggalSelesai') || row.tanggalProduksi <= query.get('tanggalSelesai')!),
        )
      } else if (path === api + '/menu-tersedia') {
        status = state.menuStatus
        data = state.menuEmpty ? [] : [{ ...menu, tanggal: query.get('tanggal') }]
      } else if (path === api + '/create') {
        status = state.createStatus
        message = 'Menu sudah dipakai.'
        data = [state.detail]
      } else if (path === api + '/' + draft.id) {
        status = state.readStatus
        data = [state.detail]
      } else if (path === api + '/' + draft.id + '/konfirmasi') {
        status = state.confirmStatus
        if (status === 409) {
          message = 'Stok bahan tidak cukup.'
          data = [{ ...line, dibutuhkan: 4.5, kurang: 1.5 }]
        } else {
          const jumlahDipakai = body.detail[0].jumlahDipakai as number
          state.detail = {
            ...state.detail,
            status: 'DIKONFIRMASI',
            detail: [{ ...line, jumlahDipakai, kekurangan: 0 }],
            namaPengonfirmasi: 'Pengguna Konfirmasi',
            dikonfirmasiAt: '2026-11-28T08:20:00',
            mutasiStok: ['BAT-UTARA-1', 'BAT-UTARA-2'].map((kodeBatch, index) => ({
              id: 'MTS000' + index,
              batchId: 'BAT000' + index,
              dapurId: dapur.id,
              namaDapur: dapur.nama,
              bahanBakuId: 'BHN0001',
              namaBahan: line.namaBahan,
              tanggalMutasi: '2026-11-28T08:20:00',
              jenis: 'KELUAR',
              alasan: 'PEMAKAIAN',
              jumlah: index === 0 ? 1 : jumlahDipakai - 1,
              kodeBatch,
              tanggalKedaluwarsa: index === 0 ? '2026-11-29' : '2026-11-30',
            })),
          }
          data = [state.detail]
        }
      } else if (path === api + '/batalkan') {
        status = state.cancelStatus
        message = 'Pembatalan gagal.'
        if (status === 200)
          state.detail = { ...state.detail, status: 'DIBATALKAN', alasanPembatalan: body.alasan }
        data = [state.detail]
      }
      return route.fulfill({
        headers,
        status,
        json: {
          status,
          message,
          data: paginateMbg4Fixture(data, query),
          timestamp: '2026-11-28T08:00:00Z',
        },
      })
    },
  )
  return { state, calls }
}

test('daftar memakai filter URL, menjaga urutan dan membuka detail', async ({ page }) => {
  const { calls } = await mockPemakaian(page, 'ADMIN')
  await page.goto(list)
  const table = page.getByRole('table', { name: 'Daftar pemakaian bahan' })
  await expect(table.getByRole('row').nth(1)).toContainText('PMK0002')
  await expect(table.getByRole('row').nth(2)).toContainText('PMK0001')
  await expect(page.getByRole('link', { name: 'Catat Pemakaian' })).toBeVisible()

  await page.getByLabel('Status pemakaian').selectOption('DRAFT')
  await expect(page).toHaveURL(/status=DRAFT/)
  await page.getByLabel('Tanggal produksi mulai').fill('2026-11-29')
  await expect(page.getByText('Tidak ada pemakaian untuk ditampilkan')).toBeVisible()
  await page.getByLabel('Tanggal produksi selesai').fill('2026-11-28')
  await expect(page.getByRole('alert')).toContainText('Tanggal produksi mulai harus sebelum')
  await page.getByLabel('Tanggal produksi mulai').fill('2026-11-28')
  await expect(table.getByRole('row')).toHaveCount(2)
  expect(Object.fromEntries(calls.filter(({ path }) => path === api).at(-1)!.query)).toEqual({
    status: 'DRAFT',
    tanggalMulai: '2026-11-28',
    tanggalSelesai: '2026-11-28',
    page: '1',
  })
  await page.getByRole('link', { name: 'Detail PMK0001' }).click()
  await expect(page).toHaveURL(list + '/PMK0001')
  await expect(page.getByRole('row', { name: /Beras/ })).toHaveClass(/bg-destructive/)
})

test('ADMIN memilih dapur, menangani hasil kosong dan 503, lalu membuat DRAFT', async ({
  page,
}) => {
  const { state, calls } = await mockPemakaian(page, 'ADMIN')
  await page.goto(list + '/catat')
  const date = page.getByLabel('Tanggal produksi')
  const kitchen = page.getByLabel('Dapur')
  const select = page.getByLabel('Menu tersedia')
  const portions = page.getByLabel('Jumlah porsi')
  const save = page.getByRole('button', { name: 'Simpan' })
  const today = await date.inputValue()
  await date.fill('2000-01-01')
  await kitchen.selectOption(dapur.id)
  await expect(page.getByText('Tanggal produksi tidak boleh di masa lalu.')).toBeVisible()
  expect(calls.filter(({ path }) => path === api + '/menu-tersedia')).toHaveLength(0)
  state.menuEmpty = true
  await date.fill(today)
  await expect(page.getByText(/Tidak ada menu DISETUJUI/)).toBeVisible()
  state.menuStatus = 503
  await kitchen.selectOption('DPR0002')
  await expect(page.getByText(/SIMBG1 atau SIMBG3 sedang tidak tersedia/)).toBeVisible()
  state.menuStatus = 200
  state.menuEmpty = false
  await page.getByRole('button', { name: 'Coba lagi' }).click()
  await expect(select.locator('option')).toHaveText([
    'Pilih menu',
    'Nasi Campur · SD Harapan · 100 penerima',
  ])
  await select.selectOption(menu.menuSiklusId)
  await expect(portions).toHaveValue('100')
  await kitchen.selectOption(dapur.id)
  await expect(portions).toHaveValue('')
  await select.selectOption(menu.menuSiklusId)
  await portions.fill('0')
  await save.click()
  await expect(page.getByRole('alert')).toContainText('Masukkan jumlah porsi')
  await portions.fill('120')
  state.createStatus = 409
  await save.click()
  await expect(page.getByRole('alert')).toContainText('Menu sudah dipakai.')
  await expect(portions).toHaveValue('120')
  state.createStatus = 201
  await save.click()
  await expect(page).toHaveURL(list + '/PMK0001')
  await expect(page.getByText('DRAFT', { exact: true })).toBeVisible()
  const request = calls.filter(({ path }) => path === api + '/create').at(-1)!
  expect(request.method).toBe('POST')
  expect(request.query.has('dapurId')).toBe(false)
  expect(request.body).toEqual({
    menuSiklusId: menu.menuSiklusId,
    jumlahPorsi: 120,
    dapurId: dapur.id,
  })
})

test('PETUGAS mencatat dengan dapur dari sesi', async ({ page }) => {
  const { calls } = await mockPemakaian(page, 'PETUGAS_SPPG')
  await page.goto(list)
  await page.getByRole('link', { name: 'Catat Pemakaian' }).click()
  await expect(page.getByLabel('Dapur', { exact: true })).toHaveCount(0)
  await page.getByLabel('Menu tersedia').selectOption(menu.menuSiklusId)
  await expect(page.getByLabel('Jumlah porsi')).toHaveValue('100')
  await page.getByRole('button', { name: 'Simpan' }).click()
  await expect(page).toHaveURL(list + '/PMK0001')
  for (const suffix of ['/menu-tersedia', '/create']) {
    expect(calls.find(({ path }) => path === api + suffix)!.query.has('dapurId')).toBe(false)
  }
  expect(calls.find(({ path }) => path === api + '/create')!.body).toEqual({
    menuSiklusId: menu.menuSiklusId,
    jumlahPorsi: 100,
  })
  expect(calls.some(({ path }) => path === '/api/dapur')).toBe(false)
})

test('konfirmasi mempertahankan input pada 409 dan memuat ulang mutasi tiap batch', async ({
  page,
}) => {
  const { state, calls } = await mockPemakaian(page, 'PETUGAS_SPPG')
  await page.goto(list + '/PMK0001')
  await page.getByRole('button', { name: 'Konfirmasi', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Konfirmasi Pemakaian Bahan' })
  await expect(dialog.getByText(/terdekat \(FEFO\).*tidak dapat dibatalkan/)).toBeVisible()
  const input = dialog.getByLabel('Jumlah dipakai Beras')
  await expect(input).toHaveValue('4')
  await input.fill('0')
  await dialog.getByRole('button', { name: 'Konfirmasi' }).click()
  await expect(dialog.getByRole('alert')).toContainText('harus lebih dari 0')
  expect(calls.filter(({ method }) => method === 'PUT')).toHaveLength(0)
  state.confirmStatus = 409
  await input.fill('4.5')
  await dialog.getByRole('button', { name: 'Konfirmasi' }).click()
  const shortages = dialog.getByRole('table', { name: 'Kekurangan stok per bahan' })
  await expect(shortages.getByRole('row').nth(1).getByRole('cell')).toHaveText([
    'Beras (kilogram)',
    '4,5',
    '3',
    '1,5',
  ])
  await expect(input).toHaveValue('4.5')
  expect(state.detail.status).toBe('DRAFT')

  state.confirmStatus = 200
  await input.fill('2.5')
  await dialog.getByRole('button', { name: 'Konfirmasi' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.getByText('DIKONFIRMASI', { exact: true })).toBeVisible()
  await expect(page.getByText(/Pengguna Konfirmasi/)).toBeVisible()
  const batches = page.getByRole('table', { name: 'Mutasi stok per batch' })
  await expect(batches.getByRole('row').nth(1).getByRole('cell')).toHaveText([
    'Beras',
    'BAT-UTARA-1',
    '29 Nov 2026',
    '1',
  ])
  await expect(batches.getByRole('row').nth(2).getByRole('cell')).toHaveText([
    'Beras',
    'BAT-UTARA-2',
    '30 Nov 2026',
    '1,5',
  ])
  await expect(page.getByRole('button', { name: 'Batalkan', exact: true })).toHaveCount(0)
  expect(calls.filter(({ method }) => method === 'PUT').at(-1)!.body).toEqual({
    detail: [{ id: line.id, jumlahDipakai: 2.5 }],
  })
  expect(calls.filter(({ path }) => path === api + '/PMK0001')).toHaveLength(2)
})

test('pembatalan mewajibkan alasan, mempertahankannya pada galat, lalu memuat ulang detail', async ({
  page,
}) => {
  const { state, calls } = await mockPemakaian(page, 'ADMIN')
  await page.goto(list + '/PMK0001')
  await page.getByRole('button', { name: 'Batalkan' }).click()
  const dialog = page.getByRole('dialog', { name: 'Batalkan Pemakaian Bahan' })
  const reason = dialog.getByLabel('Alasan pembatalan')
  const save = dialog.getByRole('button', { name: 'Simpan' })
  await expect(save).toBeDisabled()
  await reason.fill('  ')
  await expect(save).toBeDisabled()
  await reason.fill('  Ganti menu  ')
  state.cancelStatus = 409
  await save.click()
  await expect(dialog.getByRole('alert')).toContainText('Pembatalan gagal.')
  await expect(reason).toHaveValue('  Ganti menu  ')
  state.cancelStatus = 200
  await save.click()
  await expect(page.getByText('DIBATALKAN', { exact: true })).toBeVisible()
  await expect(page.getByText('Ganti menu', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Konfirmasi' })).toHaveCount(0)
  expect(calls.filter(({ path }) => path === api + '/batalkan').at(-1)!.body).toEqual({
    id: draft.id,
    alasan: 'Ganti menu',
  })
  expect(calls.filter(({ path }) => path === api + '/PMK0001')).toHaveLength(2)
})

for (const role of ['KOORDINATOR_BGN', 'KEPALA_SPPG', 'AHLI_GIZI']) {
  test(role + ' dapat membaca dan tidak memiliki akses tulis', async ({ page }) => {
    await mockPemakaian(page, role)
    await page.goto(list)
    await expect(page.getByRole('link', { name: 'Catat Pemakaian' })).toHaveCount(0)
    await page.getByRole('link', { name: 'Detail PMK0001' }).click()
    await expect(page).toHaveURL(list + '/PMK0001')
    await expect(page.getByText('DRAFT', { exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: /Konfirmasi|Batalkan/ })).toHaveCount(0)
    await page.goto(list + '/catat')
    await expect(page).toHaveURL('/403')
  })
}

test('peran di luar SIMBG4 ditolak sebelum memuat daftar atau detail', async ({ page }) => {
  const { calls } = await mockPemakaian(page, 'OPERATOR_SEKOLAH')
  for (const path of [list, list + '/PMK0001']) {
    await page.goto(path)
    await expect(page).toHaveURL('/403')
  }
  expect(calls.some(({ path }) => path.startsWith(api))).toBe(false)
})

test('guard mempertahankan redirect dan membersihkan sesi saat API mengembalikan 401', async ({
  page,
}) => {
  await page.goto(list + '/catat')
  await expect(page).toHaveURL(/\/login\?redirect=/)
  expect(new URL(page.url()).searchParams.get('redirect')).toBe(list + '/catat')
  const { state } = await mockPemakaian(page, 'PETUGAS_SPPG')
  state.readStatus = 401
  await page.goto(list + '?status=DRAFT')
  await expect(page).toHaveURL(/\/login\?redirect=/)
  expect(new URL(page.url()).searchParams.get('redirect')).toBe(list + '?status=DRAFT')
  expect(await page.evaluate(() => sessionStorage.getItem('simbg.session'))).toBeNull()
})
