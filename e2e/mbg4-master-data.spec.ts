import { expect, test, type Page } from '@playwright/test'
import { paginateMbg4Fixture } from './mbg4-pagination-fixture'

const dapur = {
  id: 'DPR1',
  nama: 'Dapur Harapan',
  lokasi: 'Bogor',
  status: 'AKTIF',
  updatedAt: '2026-11-26T08:30:00',
}
const beras = {
  id: 'BHN1',
  nama: 'Beras',
  kategori: 'Karbohidrat',
  satuan: 'KG',
  status: 'AKTIF',
  stokMinimum: 10,
}
const telur = {
  id: 'BHN2',
  nama: 'Telur',
  kategori: 'Protein',
  satuan: 'BUTIR',
  status: 'NONAKTIF',
  stokMinimum: 25,
}
const result = {
  jumlahDitambahkan: 1,
  jumlahDiperbarui: 2,
  waktuSinkron: '2026-11-26T08:30:00+07:00',
}

async function mockMasterData(page: Page, role = 'ADMIN', expired = false) {
  const payload = Buffer.from(
    JSON.stringify({
      exp: Math.floor(Date.now() / 1000) + (expired ? -60 : 3600),
    }),
  ).toString('base64url')
  const token = `header.${payload}.signature`
  await page.addInitScript((value) => sessionStorage.setItem('simbg.session', value), token)

  const state = {
    dapur: [dapur],
    bahan: [beras, telur],
    syncStatus: 200,
    syncResult: result,
    syncMessage: '',
    listStatus: 200,
    updateStatus: 200,
    onSync: () => {},
    syncBlockedBy: Promise.resolve(),
  }
  const calls: { method: string; path: string; query: URLSearchParams; body: unknown }[] = []
  const headers = {
    'access-control-allow-origin': '*',
    'access-control-allow-headers': 'authorization, content-type',
    'access-control-allow-methods': 'GET, POST, PUT, OPTIONS',
  }

  await page.route(
    (url) => ['8080', '8084'].includes(url.port),
    async (route) => {
      const request = route.request()
      const url = new URL(request.url())
      const method = request.method()
      if (method === 'OPTIONS') {
        await route.fulfill({ status: 204, headers })
        return
      }
      const path = url.pathname
      expect(request.headers().authorization).toBe(`Bearer ${token}`)
      calls.push({ method, path, query: url.searchParams, body: request.postDataJSON() })

      let data: unknown
      let status = 200
      let message = 'Success'
      if (path === '/api/auth/me') {
        data = { id: 'U1', nama: 'Pengguna Uji', role }
      } else if (method === 'POST' && path.endsWith('/sinkron')) {
        await state.syncBlockedBy
        status = state.syncStatus
        if (status === 200) {
          state.onSync()
          data = [state.syncResult]
        } else {
          message = state.syncMessage
        }
      } else if (method === 'PUT' && path === '/api/bahan/BHN1/stok-minimum') {
        status = state.updateStatus
        if (status === 200) {
          const { stokMinimum } = request.postDataJSON() as { stokMinimum: number }
          state.bahan = state.bahan.map((item) =>
            item.id === beras.id ? { ...item, stokMinimum } : item,
          )
          data = state.bahan.filter(({ id }) => id === beras.id)
        } else {
          message = 'Stok minimum tidak dapat disimpan.'
        }
      } else if (path === '/api/bahan/kategori') {
        data = [...new Set(state.bahan.map(({ kategori }) => kategori))]
      } else {
        status = state.listStatus
        if (status !== 200) message = 'Daftar sementara tidak tersedia.'
        else if (path === '/api/dapur') data = state.dapur
        else if (path === '/api/bahan')
          data = state.bahan.filter((item) => {
            const kategori = url.searchParams.get('kategori')
            const filterStatus = url.searchParams.get('status')
            return (
              (!kategori || item.kategori === kategori) &&
              (!filterStatus || item.status === filterStatus)
            )
          })
        else throw new Error(`Rute pengujian belum dimock: ${path}`)
      }

      await route.fulfill({
        status,
        headers,
        json: {
          status,
          message,
          timestamp: result.waktuSinkron,
          data: paginateMbg4Fixture(data, url.searchParams),
        },
      })
    },
  )

  return { state, calls }
}

test('Dapur menampilkan data, mencegah sinkronisasi ganda, dan memuat ulang tabel', async ({
  page,
}) => {
  const { state, calls } = await mockMasterData(page)
  let finishSync: () => void = () => {}
  state.syncBlockedBy = new Promise((resolve) => {
    finishSync = resolve
  })
  state.onSync = () => {
    state.dapur = [{ ...dapur, nama: 'Dapur Baru', updatedAt: '2026-11-27T09:45:00' }]
  }

  await page.goto('/mbg4/dapur')
  await expect(page.getByRole('cell', { name: 'Dapur Harapan' })).toBeVisible()
  await expect(page.locator('table time')).toHaveAttribute('datetime', dapur.updatedAt)
  await page.getByRole('button', { name: 'Sinkronkan dari SIMBG3' }).click()
  const pending = page.getByRole('button', { name: 'Sedang menyinkronkan…' })
  await expect(pending).toBeDisabled()
  await pending.dispatchEvent('click')
  await expect(page.getByRole('cell', { name: 'Dapur Harapan' })).toBeVisible()

  finishSync()
  await expect(page.getByText('1 ditambahkan, 2 diperbarui.')).toBeVisible()
  await expect(page.getByRole('cell', { name: 'Dapur Baru' })).toBeVisible()
  expect(calls.filter(({ method }) => method === 'POST').map(({ path }) => path)).toEqual([
    '/api/dapur/sinkron',
  ])
  expect(
    calls.filter(({ method, path }) => method === 'GET' && path === '/api/dapur'),
  ).toHaveLength(2)
})

test('Bahan Baku memuat 10 baris per halaman dan kembali ke awal saat filter berubah', async ({
  page,
}) => {
  const { state, calls } = await mockMasterData(page)
  state.bahan = Array.from({ length: 23 }, (_, index) => ({
    ...beras,
    id: String(index + 1).padStart(3, '0'),
    nama: String(index + 1).padStart(3, '0'),
    kategori: index < 20 ? beras.kategori : telur.kategori,
  }))
  await page.goto('/mbg4/bahan')
  const rows = page.locator('tbody tr')
  const next = page.getByRole('button', { name: 'Berikutnya' })
  const previous = page.getByRole('button', { name: 'Sebelumnya' })
  await expect(rows).toHaveCount(10)
  await expect(previous).toBeDisabled()
  await next.click()
  await expect(page.getByText('Halaman 2 dari 3')).toBeVisible()
  await expect(rows).toHaveCount(10)
  await next.click()
  await expect(page.getByText('Halaman 3 dari 3')).toBeVisible()
  await expect(rows).toHaveCount(3)
  await expect(next).toBeDisabled()
  await previous.click()
  await expect(page.getByText('Halaman 2 dari 3')).toBeVisible()
  await page.getByLabel('Kategori').selectOption(telur.kategori)
  await expect(rows).toHaveCount(3)
  await expect(page.getByText('Menampilkan 1–3 dari 3 data')).toBeVisible()
  expect(
    calls.filter(({ path }) => path === '/api/bahan').map(({ query }) => query.get('page')),
  ).toEqual(['1', '2', '3', '2', '1'])
})

test('daftar kembali ke halaman terakhir yang tersedia setelah sinkronisasi', async ({ page }) => {
  const { state, calls } = await mockMasterData(page)
  state.dapur = Array.from({ length: 21 }, (_, index) => ({
    ...dapur,
    id: String(index + 1).padStart(3, '0'),
    nama: 'Dapur ' + String(index + 1),
  }))
  await page.goto('/mbg4/dapur')
  const next = page.getByRole('button', { name: 'Berikutnya' })
  await next.click()
  await expect(page.getByText('Halaman 2 dari 3')).toBeVisible()
  await next.click()
  await expect(page.getByText('Halaman 3 dari 3')).toBeVisible()
  state.onSync = () => {
    state.dapur = state.dapur.slice(0, 12)
  }
  await page.getByRole('button', { name: 'Sinkronkan dari SIMBG3' }).click()
  await expect(page.getByText('Halaman 2 dari 2')).toBeVisible()
  await expect(page.locator('tbody tr')).toHaveCount(2)
  expect(
    calls
      .filter(({ path }) => path === '/api/dapur')
      .slice(-2)
      .map(({ query }) => query.get('page')),
  ).toEqual(['3', '2'])
})

test('Bahan Baku mengirim kedua filter, mempertahankannya setelah refresh dan sinkronisasi', async ({
  page,
}) => {
  const { state, calls } = await mockMasterData(page)
  state.syncResult = { ...result, jumlahDitambahkan: 0, jumlahDiperbarui: 0 }
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/mbg4/bahan')
  await expect(page.getByRole('cell', { name: 'Beras', exact: true })).toBeVisible()
  await page.getByLabel('Kategori').selectOption('Protein')
  await expect(page.getByRole('cell', { name: 'Telur', exact: true })).toBeVisible()
  await page.getByLabel('Status', { exact: true }).selectOption('NONAKTIF')
  await expect(page).toHaveURL(/kategori=Protein&status=NONAKTIF$/u)
  await page.reload()
  await expect(page.getByLabel('Kategori')).toHaveValue('Protein')
  await expect(page.getByLabel('Status', { exact: true })).toHaveValue('NONAKTIF')
  await expect(page.getByRole('cell', { name: 'Telur', exact: true })).toBeVisible()
  await expect(page.getByRole('cell', { name: 'Beras', exact: true })).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)

  const filteredCalls = () =>
    calls.filter(
      ({ path, query }) =>
        path === '/api/bahan' &&
        query.get('kategori') === 'Protein' &&
        query.get('status') === 'NONAKTIF',
    )
  const beforeSync = filteredCalls().length
  let finishSync: () => void = () => {}
  state.syncBlockedBy = new Promise((resolve) => {
    finishSync = resolve
  })
  await page.getByRole('button', { name: 'Sinkronkan dari SIMBG1' }).click()
  const pending = page.getByRole('button', { name: 'Sedang menyinkronkan…' })
  await expect(pending).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Ubah stok minimum Telur' })).toBeDisabled()
  await pending.dispatchEvent('click')
  finishSync()
  await expect(page.getByText('0 ditambahkan, 0 diperbarui.')).toBeVisible()
  await expect.poll(() => filteredCalls().length).toBe(beforeSync + 1)
  expect(calls.filter(({ method }) => method === 'POST')).toHaveLength(1)
  await page.getByLabel('Status', { exact: true }).selectOption('AKTIF')
  await expect(page.getByText('Tidak ada bahan baku yang sesuai dengan filter')).toBeVisible()
})

for (const [path, source, row] of [
  ['dapur', 'SIMBG3', 'Dapur Harapan'],
  ['bahan', 'SIMBG1', 'Beras'],
]) {
  test(`Sinkronisasi ${path} mempertahankan data pada 409, 503, dan kegagalan muat ulang`, async ({
    page,
  }) => {
    const { state, calls } = await mockMasterData(page)
    await page.goto(`/mbg4/${path}`)
    const oldRow = page.getByRole('cell', { name: row, exact: true })
    await expect(oldRow).toBeVisible()
    const sync = page.getByRole('button', { name: `Sinkronkan dari ${source}` })
    for (const status of [409, 503]) {
      state.syncStatus = status
      state.syncMessage =
        status === 409 ? 'Sinkronisasi masih berjalan.' : 'Sumber sedang dalam pemeliharaan.'
      await sync.click()
      await expect(page.getByRole('alert')).toContainText(state.syncMessage)
      if (status === 503)
        await expect(page.getByRole('alert')).toContainText(
          `Layanan ${source} sedang tidak tersedia`,
        )
      await expect(oldRow).toBeVisible()
    }
    expect(
      calls.filter(({ method, path: endpoint }) => method === 'GET' && endpoint === `/api/${path}`),
    ).toHaveLength(1)

    state.syncStatus = 200
    state.onSync = () => {
      state.listStatus = 503
    }
    await sync.click()
    await expect(page.getByText('1 ditambahkan, 2 diperbarui.')).toBeVisible()
    await expect(page.getByRole('alert')).toContainText('Daftar sementara tidak tersedia.')
    await expect(oldRow).toBeVisible()
    state.listStatus = 200
    await page.getByRole('button', { name: 'Coba lagi' }).click()
    await expect(page.getByRole('alert')).toHaveCount(0)
    await expect(oldRow).toBeVisible()
    expect(calls.filter(({ method }) => method === 'POST')).toHaveLength(3)
  })
}

test('Modal stok minimum memvalidasi, mempertahankan isian saat gagal, dan memperbarui satu baris', async ({
  page,
}) => {
  const { state, calls } = await mockMasterData(page, 'KEPALA_SPPG')
  await page.goto('/mbg4/bahan')
  const trigger = page.getByRole('button', { name: 'Ubah stok minimum Beras' })
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: 'Ubah Stok Minimum' })
  const input = dialog.getByRole('spinbutton', { name: /Stok minimum/u })
  const save = dialog.getByRole('button', { name: 'Simpan' })
  await expect(input).toHaveValue('10')

  for (const invalid of ['', '-1']) {
    await input.fill(invalid)
    await save.click()
    await expect(dialog.getByRole('alert')).toContainText('angka nol atau lebih')
  }
  const updates = () => calls.filter(({ method }) => method === 'PUT')
  expect(updates()).toHaveLength(0)

  state.updateStatus = 409
  await input.fill('1.25')
  await save.click()
  await expect(dialog.getByRole('alert')).toContainText('Stok minimum tidak dapat disimpan.')
  await expect(input).toHaveValue('1.25')
  await expect(
    page.locator('table tbody tr').filter({ hasText: 'Beras' }).locator('td').nth(4),
  ).toHaveText('10')
  state.updateStatus = 200
  await save.click()
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
  const row = (name: string) =>
    page.getByRole('row').filter({ has: page.getByRole('cell', { name, exact: true }) })
  await expect(row('Beras').getByRole('cell', { name: '1,25', exact: true })).toBeVisible()
  await expect(row('Telur').getByRole('cell', { name: '25', exact: true })).toBeVisible()

  await trigger.click()
  await input.fill('0')
  await save.click()
  await expect(row('Beras').getByRole('cell', { name: '0', exact: true })).toBeVisible()
  expect(updates().map(({ body }) => body)).toEqual([
    { stokMinimum: 1.25 },
    { stokMinimum: 1.25 },
    { stokMinimum: 0 },
  ])
})

for (const role of [
  'ADMIN',
  'KOORDINATOR_BGN',
  'KEPALA_SPPG',
  'PETUGAS_SPPG',
  'AHLI_GIZI',
  'OPERATOR_SEKOLAH',
]) {
  test(`Akses master data untuk ${role}`, async ({ page }) => {
    const { calls } = await mockMasterData(page, role)
    for (const [path, source] of [
      ['dapur', 'SIMBG3'],
      ['bahan', 'SIMBG1'],
    ]) {
      await page.goto(`/mbg4/${path}`)
      if (role === 'AHLI_GIZI' || role === 'OPERATOR_SEKOLAH') {
        await expect(page).toHaveURL(/\/403$/u)
        expect(calls.filter(({ path: endpoint }) => endpoint === `/api/${path}`)).toHaveLength(0)
        continue
      }
      await expect(page.getByRole('table')).toBeVisible()
      await expect(page.getByRole('button', { name: `Sinkronkan dari ${source}` })).toHaveCount(
        role === 'ADMIN' ? 1 : 0,
      )
      await expect(page.getByRole('button', { name: /Ubah stok minimum/u })).toHaveCount(
        path === 'bahan' && (role === 'ADMIN' || role === 'KEPALA_SPPG') ? 2 : 0,
      )
    }
  })
}

test('Guard menyimpan URL master data dan membuang sesi kedaluwarsa', async ({ page }) => {
  await page.goto('/mbg4/bahan?kategori=Protein&status=NONAKTIF')
  await expect(page).toHaveURL(/\/login\?redirect=/u)
  expect(new URL(page.url()).searchParams.get('redirect')).toBe(
    '/mbg4/bahan?kategori=Protein&status=NONAKTIF',
  )

  const { calls } = await mockMasterData(page, 'ADMIN', true)
  await page.goto('/mbg4/dapur')
  await expect(page).toHaveURL(/\/login\?redirect=/u)
  expect(new URL(page.url()).searchParams.get('redirect')).toBe('/mbg4/dapur')
  expect(await page.evaluate(() => sessionStorage.getItem('simbg.session'))).toBeNull()
  expect(calls).toHaveLength(0)
})
