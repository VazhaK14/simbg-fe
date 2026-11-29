import { expect, test, type Page } from '@playwright/test'
import { paginateMbg4Fixture } from './mbg4-pagination-fixture'

const metrics = {
  jumlahPemasokAktif: 12,
  jumlahPesananBerjalan: 5,
  jumlahPenerimaanHariIni: 3,
  jumlahBatchMendekatiKedaluwarsa: 2,
  jumlahBatchKedaluwarsa: 1,
  jumlahPemakaianDraft: 4,
}
const batch = {
  batchId: 'B1',
  namaDapur: 'Dapur Harapan',
  namaBahan: 'Wortel',
  kodeBatch: 'W-01',
  tanggalMasuk: '2026-11-25T08:00:00',
  tanggalKedaluwarsa: '2026-11-26',
  sisaHari: -1,
  stokTersedia: 4,
  statusMasaSimpan: 'KEDALUWARSA',
}
const pemakaian = {
  id: 'P1',
  namaDapur: 'Dapur Harapan',
  namaMenu: 'Nasi dan ayam',
  tanggalProduksi: '2026-11-26',
  jumlahPorsi: 120,
  status: 'DRAFT',
  namaPembuat: 'Petugas',
}
const headers = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, content-type',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
}

async function mockServices(page: Page, role = 'ADMIN', options: { expired?: boolean } = {}) {
  const claims = Buffer.from(
    JSON.stringify({
      exp: Math.floor(Date.now() / 1000) + (options.expired ? -60 : 3600),
    }),
  ).toString('base64url')
  const token = `header.${claims}.signature`
  const profile = { id: 'U1', nama: 'Pengguna Uji', role }
  const requests: Array<{ path: string; status: string | null }> = []
  const state = { status: 200, data: [metrics] as unknown, message: 'OK' }

  await page.route(
    (url) => ['8080', '8084'].includes(url.port),
    async (route) => {
      const request = route.request()
      const url = new URL(request.url())
      if (request.method() === 'OPTIONS') {
        await route.fulfill({ status: 204, headers })
        return
      }
      expect(url.pathname).toMatch(/^\/api\//u)
      const path = url.pathname.slice('/api'.length)

      let data: unknown
      let status = 200
      let message = 'OK'
      if (path === '/auth/login') {
        expect(request.postDataJSON()).toEqual({ username: 'tester', password: 'test-password' })
        data = { ...profile, token }
      } else {
        expect(request.headers().authorization).toBe(`Bearer ${token}`)
        requests.push({ path, status: url.searchParams.get('status') })
        switch (path) {
          case '/auth/me':
            data = profile
            break
          case '/beranda':
            data = state.data
            status = state.status
            message = state.message
            break
          case '/pemakaian':
            data = [pemakaian]
            break
          case '/persediaan/masa-simpan':
            data = [batch]
            break
          default:
            throw new Error(`URL API tak terduga: ${url.href}`)
        }
      }
      await route.fulfill({
        status,
        headers,
        json: {
          status,
          message,
          timestamp: '2026-11-26T00:00:00Z',
          data: paginateMbg4Fixture(data, url.searchParams),
        },
      })
    },
  )

  return { requests, state, token }
}

async function signIn(page: Page) {
  await page.getByLabel('Nama pengguna').fill('tester')
  await page.getByLabel('Kata sandi').fill('test-password')
  await page.getByRole('button', { name: 'Masuk', exact: true }).click()
}

test('Home MBG4 renders six metrics and opens the live lists', async ({ page }) => {
  const { requests } = await mockServices(page)
  await page.goto('/mbg4?source=nav#ringkasan')
  await expect(page.getByRole('heading', { name: 'Masuk ke SIMBG' })).toBeVisible()
  expect(new URL(page.url()).searchParams.get('redirect')).toBe('/mbg4?source=nav#ringkasan')
  await signIn(page)
  await expect(page).toHaveURL(/\/mbg4\?source=nav#ringkasan$/u)

  for (const [label, value] of [
    ['Pemasok aktif', 12],
    ['Pesanan berjalan', 5],
    ['Penerimaan hari ini', 3],
    ['Batch mendekati kedaluwarsa', 2],
    ['Batch kedaluwarsa', 1],
    ['Pemakaian DRAFT', 4],
  ] as const) {
    await expect(
      page.getByRole('listitem').filter({ has: page.getByText(label, { exact: true }) }),
    ).toHaveText(new RegExp(`${label}\\s*${value}`, 'u'))
  }

  for (const label of ['Batch mendekati kedaluwarsa', 'Batch kedaluwarsa']) {
    await page.getByRole('link', { name: new RegExp(label, 'u') }).click()
    await expect(page).toHaveURL(/\/mbg4\/persediaan\/masa-simpan$/u)
    await expect(page.getByRole('cell', { name: 'Wortel' })).toBeVisible()
    await page.getByRole('link', { name: 'Beranda', exact: true }).click()
  }

  await page.getByRole('link', { name: /Pemakaian DRAFT/u }).click()
  await expect(page).toHaveURL(/\/mbg4\/pemakaian\?status=DRAFT$/u)
  await expect(page.getByRole('cell', { name: 'Nasi dan ayam' })).toBeVisible()
  await page.reload()
  await expect(page.getByLabel('Status pemakaian')).toHaveValue('DRAFT')
  await expect(page.getByRole('cell', { name: 'Nasi dan ayam' })).toBeVisible()
  expect(
    requests.filter(({ path, status }) => path === '/pemakaian' && status === 'DRAFT'),
  ).toHaveLength(2)
  expect(requests.some(({ path }) => path === '/auth/me')).toBe(true)
})

for (const role of [
  'ADMIN',
  'KOORDINATOR_BGN',
  'KEPALA_SPPG',
  'PETUGAS_SPPG',
  'AHLI_GIZI',
  'OPERATOR_SEKOLAH',
]) {
  test(`MBG4 access policy for ${role}`, async ({ page }) => {
    const { token, requests } = await mockServices(page, role)
    await page.addInitScript((value) => sessionStorage.setItem('simbg.session', value), token)
    await page.goto('/mbg4')
    if (role === 'AHLI_GIZI' || role === 'OPERATOR_SEKOLAH') {
      await expect(page).toHaveURL(/\/403$/u)
      expect(requests.some(({ path }) => path === '/beranda')).toBe(false)
      if (role === 'AHLI_GIZI') {
        await page.getByRole('button', { name: 'Modul SIMBG' }).click()
        await page.getByRole('link', { name: /SIMBG 4 Pengadaan/u }).click()
        await expect(page).toHaveURL(/\/mbg4\/pemakaian$/u)
        const nav = page.getByRole('navigation', { name: 'Navigasi SIMBG 4' })
        await expect(nav.getByRole('link')).toHaveText(['Persediaan', 'Pemakaian Bahan'])
        await page.goto('/mbg4/persediaan/masa-simpan')
        await expect(page).toHaveURL(/\/403$/u)
      }
      return
    }

    const nav = page.getByRole('navigation', { name: 'Navigasi SIMBG 4' })
    await expect(nav.getByRole('link')).toHaveText([
      'Beranda',
      'Dapur',
      'Bahan Baku',
      'Pemasok',
      'Pesanan Pembelian',
      'Penerimaan Barang',
      'Persediaan',
      'Mutasi Stok',
      'Masa Simpan',
      'Pemakaian Bahan',
    ])
  })
}

test('503 preserves the shell, shows the backend message, and can retry to zero metrics', async ({
  page,
}) => {
  const { state, token } = await mockServices(page)
  state.status = 503
  state.message = 'Gudang sedang dalam pemeliharaan.'
  await page.addInitScript((value) => sessionStorage.setItem('simbg.session', value), token)
  await page.goto('/mbg4')
  await expect(page.getByRole('alert')).toContainText(
    'Layanan Pengadaan dan Persediaan sedang tidak tersedia',
  )
  await expect(page.getByRole('alert')).toContainText(state.message)
  await expect(page.getByRole('navigation', { name: 'Navigasi SIMBG 4' })).toBeVisible()
  state.status = 200
  state.data = [{ jumlahPemakaianDraft: null }]
  await page.getByRole('button', { name: 'Coba lagi' }).click()
  await expect(page.locator('main').getByText('0', { exact: true })).toHaveCount(6)
})

test('401 clears the session and keeps the current URL for login', async ({ page }) => {
  const { state } = await mockServices(page)
  state.status = 401
  await page.goto('/mbg4?source=card')
  await signIn(page)
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('simbg.session'))).toBeNull()
  await expect(page.getByRole('heading', { name: 'Masuk ke SIMBG' })).toBeVisible()
  expect(new URL(page.url()).searchParams.get('redirect')).toBe('/mbg4?source=card')
})

test('expired stored tokens are discarded before accessing a protected page', async ({ page }) => {
  const { token } = await mockServices(page, 'ADMIN', { expired: true })
  await page.addInitScript((value) => sessionStorage.setItem('simbg.session', value), token)
  await page.goto('/mbg4')
  await expect(page.getByRole('heading', { name: 'Masuk ke SIMBG' })).toBeVisible()
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('simbg.session'))).toBeNull()
})

test('login ignores an external redirect', async ({ page }) => {
  await mockServices(page)
  await page.goto('/login?redirect=%2F%2Fexample.com')
  await signIn(page)
  await expect(page).toHaveURL(/\/$/u)
  await expect(
    page.getByRole('heading', { name: 'Sistem Informasi Makan Bergizi Gratis' }),
  ).toBeVisible()
})
