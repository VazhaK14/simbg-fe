import { expect, test, type Page } from '@playwright/test'
import { paginateMbg4Fixture } from './mbg4-pagination-fixture'

const aktif = {
  id: 'SUP0001',
  nama: 'Pangan Sejahtera',
  alamat: 'Jalan Merdeka 10',
  telepon: '0215551234',
  email: 'pangan@example.com',
  status: 'AKTIF',
}
const nonaktif = {
  ...aktif,
  id: 'SUP0002',
  nama: 'Sumber Pangan',
  email: null,
  status: 'TIDAK_AKTIF',
}
type Pemasok = typeof aktif | typeof nonaktif
const historiPesanan = [
  {
    id: 'PO0001',
    dapur: { nama: 'Dapur Harapan' },
    tanggalPesan: '2026-10-22',
    totalPesanan: 1500000,
    status: 'SEBAGIAN_DITERIMA',
  },
]
const base = '/mbg4/pemasok'

async function mockPemasok(page: Page, options: { role?: string; expired?: boolean } = {}) {
  const { role = 'ADMIN', expired = false } = options
  const payload = Buffer.from(
    JSON.stringify({ exp: Math.floor(Date.now() / 1000) + (expired ? -60 : 3600) }),
  ).toString('base64url')
  const token = `header.${payload}.signature`
  await page.addInitScript((value) => sessionStorage.setItem('simbg.session', value), token)

  const state = { rows: [nonaktif, aktif] as Pemasok[], writeStatus: 200, readStatus: 200 }
  const calls: { method: string; path: string; query: URLSearchParams; body: unknown }[] = []
  const headers = {
    'access-control-allow-origin': '*',
    'access-control-allow-headers': 'authorization, content-type',
    'access-control-allow-methods': 'GET, POST, PUT, DELETE, OPTIONS',
  }

  await page.route(
    (url) => ['8080', '8084'].includes(url.port),
    async (route) => {
      const request = route.request()
      const { pathname: path, searchParams } = new URL(request.url())
      const method = request.method()
      if (method === 'OPTIONS') {
        await route.fulfill({ status: 204, headers })
        return
      }
      expect(request.headers().authorization).toBe(`Bearer ${token}`)
      const body = request.postDataJSON() as Partial<Pemasok> | null
      calls.push({ method, path, query: searchParams, body })

      let status = 200
      let data: unknown = null
      let message = 'Success'

      if (path === '/api/auth/me') {
        data = { id: 'U1', nama: 'Pengguna Uji', role }
      } else if (method === 'GET') {
        const id = path.split('/')[3]
        const pemasok = state.rows.find((row) => row.id === id)
        if (state.readStatus !== 200) {
          status = state.readStatus
          message = 'Sesi berakhir, silakan login kembali.'
        } else if (path === '/api/pemasok') {
          const search = searchParams.get('search')?.toLowerCase() ?? ''
          const filterStatus = searchParams.get('status')
          data = state.rows
            .filter(
              (row) =>
                row.nama.toLowerCase().includes(search) &&
                (!filterStatus || row.status === filterStatus),
            )
            .sort((a, b) => a.id.localeCompare(b.id))
        } else if (pemasok) {
          data = [{ pemasok, historiPesanan: pemasok.id === aktif.id ? historiPesanan : [] }]
        } else {
          status = 404
          message = 'Pemasok tidak ditemukan.'
        }
      } else if (state.writeStatus !== 200) {
        status = state.writeStatus
        message = status === 409 ? 'Pemasok sudah tidak aktif.' : 'Data pemasok ditolak.'
      } else if (method === 'POST' && path === '/api/pemasok/create') {
        const pemasok = { ...aktif, ...body, id: 'SUP0003' }
        state.rows.push(pemasok)
        status = 201
        data = [pemasok]
      } else if (path.endsWith('/update') || path.endsWith('/deactivate')) {
        expect(method).toBe(path.endsWith('/update') ? 'PUT' : 'DELETE')
        const id = path.split('/')[3]
        state.rows = state.rows.map((row) =>
          row.id === id
            ? { ...row, ...(method === 'PUT' ? body : { status: 'TIDAK_AKTIF' }) }
            : row,
        )
      } else {
        throw new Error(`Rute uji pemasok belum tersedia: ${method} ${path}`)
      }
      await route.fulfill({
        status,
        headers,
        json: {
          status,
          message,
          timestamp: '2026-11-26T08:30:00+07:00',
          data: paginateMbg4Fixture(data, searchParams),
        },
      })
    },
  )

  return { state, calls }
}

test('daftar menampilkan pemasok berurutan, pencarian, filter, dan hasil kosong', async ({
  page,
}) => {
  const { calls } = await mockPemasok(page)
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto(base)
  await expect(page.getByRole('cell', { name: aktif.id })).toBeVisible()
  await expect(page.getByRole('row').nth(1)).toContainText(aktif.nama)
  await expect(page.getByRole('row').nth(2)).toContainText(nonaktif.nama)
  await expect(page.getByRole('link', { name: 'Tambah Pemasok Baru' })).toBeVisible()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  await page.getByLabel('Cari berdasarkan nama pemasok').fill('Sumber')
  await page.getByLabel('Filter status pemasok').selectOption('AKTIF')
  await expect(page.getByText('Pemasok tidak ditemukan')).toBeVisible()
  expect(calls.at(-1)?.query.toString()).toBe('search=Sumber&status=AKTIF&page=1')

  await page.getByLabel('Filter status pemasok').selectOption('TIDAK_AKTIF')
  await expect(page.getByRole('link', { name: `Detail ${nonaktif.nama}` })).toBeVisible()
  await page.getByRole('button', { name: 'Reset filter' }).click()
  await page.getByRole('link', { name: aktif.nama, exact: true }).click()
  await expect(page.getByRole('heading', { name: aktif.nama })).toBeVisible()
  await expect(page.getByText('Dapur Harapan')).toBeVisible()
  await expect(page.getByText('PO0001')).toBeVisible()
  await expect(page.getByText('22 Okt 2026')).toBeVisible()
  await expect(page.getByText(/Rp.*1\.500\.000/u)).toBeVisible()
  await expect(page.getByText('SEBAGIAN DITERIMA')).toBeVisible()
  await page.getByRole('link', { name: 'Kembali ke Daftar' }).click()
  await expect(page).toHaveURL(new RegExp(`${base}$`))
})

test('tambah memvalidasi input, mempertahankan form saat gagal, dan membuka detail setelah sukses', async ({
  page,
}) => {
  const { state, calls } = await mockPemasok(page)
  await page.goto(`${base}/tambah`)
  await page.getByRole('button', { name: 'Batal' }).click()
  await expect(page).toHaveURL(new RegExp(`${base}$`))
  await page.getByRole('link', { name: 'Tambah Pemasok Baru' }).click()
  const email = page.getByLabel('Email')
  await email.fill('salah')
  await page.getByRole('button', { name: 'Simpan' }).click()
  await expect(page.getByText('Nama pemasok wajib diisi.')).toBeVisible()
  await expect(page.getByText('Alamat wajib diisi.')).toBeVisible()
  await expect(page.getByText('Telepon wajib diisi.')).toBeVisible()
  await expect(page.getByText('Format email tidak valid.')).toBeVisible()
  expect(calls.some(({ method }) => method === 'POST')).toBe(false)
  await page.getByLabel('Nama Pemasok').fill('Toko Baru')
  await page.getByLabel('Alamat').fill('Bandung')
  await page.getByLabel('Telepon').fill('08123456')
  await email.clear()

  state.writeStatus = 400
  await page.getByRole('button', { name: 'Simpan' }).click()
  await expect(page.getByRole('alert')).toContainText('Data pemasok ditolak.')
  await expect(page.getByLabel('Nama Pemasok')).toHaveValue('Toko Baru')
  await expect(page).toHaveURL(/\/tambah$/u)

  state.writeStatus = 200
  await page.getByRole('button', { name: 'Simpan' }).click()
  await expect(page).toHaveURL(/\/SUP0003$/u)
  await expect(page.getByRole('heading', { name: 'Toko Baru' })).toBeVisible()
  await expect(page.getByText('Pemasok berhasil ditambahkan.')).toBeVisible()
  expect(calls.filter(({ method }) => method === 'POST').at(-1)?.body).toEqual({
    nama: 'Toko Baru',
    alamat: 'Bandung',
    telepon: '08123456',
    email: null,
  })
})

test('KEPALA_SPPG dapat mengubah pemasok aktif dengan form terisi dan ID yang sesuai', async ({
  page,
}) => {
  const { state, calls } = await mockPemasok(page, { role: 'KEPALA_SPPG' })
  await page.goto(`${base}/${aktif.id}`)
  await page.getByRole('link', { name: 'Ubah Pemasok' }).click()
  await expect(page.getByLabel('Nama Pemasok')).toHaveValue(aktif.nama)
  await expect(page.getByLabel('Email')).toHaveValue(aktif.email)
  await page.getByRole('button', { name: 'Batal' }).click()
  await expect(page).toHaveURL(/\/SUP0001$/u)
  await page.getByRole('link', { name: 'Ubah Pemasok' }).click()
  await page.getByLabel('Alamat').fill('Jakarta')

  state.writeStatus = 404
  await page.getByRole('button', { name: 'Simpan' }).click()
  await expect(page.getByRole('alert')).toContainText('Data pemasok ditolak.')
  await expect(page.getByLabel('Alamat')).toHaveValue('Jakarta')
  await expect(page).toHaveURL(/\/ubah$/u)

  state.writeStatus = 200
  await page.getByRole('button', { name: 'Simpan' }).click()
  await expect(page).toHaveURL(/\/SUP0001$/u)
  await expect(page.getByText('Jakarta')).toBeVisible()
  await expect(page.getByText('Pemasok berhasil diperbarui.')).toBeVisible()
  expect(calls.filter(({ method }) => method === 'PUT').at(-1)).toMatchObject({
    path: '/api/pemasok/SUP0001/update',
    body: {
      id: aktif.id,
      nama: aktif.nama,
      alamat: 'Jakarta',
      telepon: aktif.telepon,
      email: aktif.email,
    },
  })
})

test('nonaktifkan meminta konfirmasi, menampilkan konflik, dan menyembunyikan aksi setelah sukses', async ({
  page,
}) => {
  const { state, calls } = await mockPemasok(page)
  await page.goto(`${base}/${aktif.id}`)
  const trigger = page.getByRole('button', { name: 'Nonaktifkan Pemasok', exact: true })
  await trigger.click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Batal' }).click()
  expect(calls.some(({ method }) => method === 'DELETE')).toBe(false)

  state.writeStatus = 409
  await trigger.click()
  await dialog.getByRole('button', { name: 'Ya, Nonaktifkan' }).click()
  await expect(dialog.getByRole('alert')).toContainText('Pemasok sudah tidak aktif.')
  state.writeStatus = 200
  await dialog.getByRole('button', { name: 'Ya, Nonaktifkan' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.getByText('Tidak aktif', { exact: true })).toBeVisible()
  await expect(trigger).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Ubah Pemasok' })).toHaveCount(0)
  await expect(page.getByText('PO0001')).toBeVisible()
  await expect
    .poll(() => calls.filter(({ path }) => path === '/api/pemasok/SUP0001').length)
    .toBe(2)
  await page.goto(`${base}/${aktif.id}/ubah`)
  await expect(page.getByText('Pemasok tidak aktif')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Simpan' })).toHaveCount(0)
})

for (const role of ['KOORDINATOR_BGN', 'PETUGAS_SPPG']) {
  test(`${role} dapat membaca pemasok dan tidak memiliki aksi tulis`, async ({ page }) => {
    await mockPemasok(page, { role })
    await page.goto(base)
    await expect(page.getByRole('heading', { name: 'Daftar Pemasok' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Tambah Pemasok Baru' })).toHaveCount(0)
    await page.goto(`${base}/${aktif.id}`)
    await expect(page.getByRole('heading', { name: aktif.nama })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Ubah Pemasok' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Nonaktifkan Pemasok' })).toHaveCount(0)
    for (const path of ['tambah', `${aktif.id}/ubah`]) {
      await page.goto(`${base}/${path}`)
      await expect(page).toHaveURL(/\/403$/u)
    }
  })
}

test('role di luar akses Pemasok mendapat 403 saat membuka detail langsung', async ({ page }) => {
  await mockPemasok(page, { role: 'AHLI_GIZI' })
  await page.goto(`${base}/${aktif.id}`)
  await expect(page).toHaveURL(/\/403$/u)
})

test('pengunjung tanpa sesi diarahkan ke login dengan URL tujuan', async ({ page }) => {
  const path = `${base}/${aktif.id}/ubah`
  await page.goto(path)
  await expect(page).toHaveURL(/\/login\?redirect=/u)
  expect(new URL(page.url()).searchParams.get('redirect')).toBe(path)
})

test('token kedaluwarsa dibersihkan, dengan redirect ke URL tujuan', async ({ page }) => {
  const { calls } = await mockPemasok(page, { expired: true })
  await page.goto(`${base}/tambah`)
  await expect(page).toHaveURL(/\/login\?redirect=/u)
  expect(new URL(page.url()).searchParams.get('redirect')).toBe(`${base}/tambah`)
  expect(await page.evaluate(() => sessionStorage.getItem('simbg.session'))).toBeNull()
  expect(calls).toHaveLength(0)
})

test('401 dari Pemasok mengakhiri sesi saat permintaan berjalan', async ({ page }) => {
  const { state } = await mockPemasok(page)
  state.readStatus = 401
  await page.goto(base)
  await expect(page).toHaveURL(/\/login\?redirect=/u)
  expect(new URL(page.url()).searchParams.get('redirect')).toBe(base)
  expect(await page.evaluate(() => sessionStorage.getItem('simbg.session'))).toBeNull()
})
