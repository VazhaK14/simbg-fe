import { expect, test, type Page } from '@playwright/test'
import { paginateMbg4Fixture } from './mbg4-pagination-fixture'

const origin = '/mbg4'
const headers = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, content-type',
  'access-control-allow-methods': 'GET, POST, PUT, OPTIONS',
}
const dapur = { id: 'DPR0001', nama: 'Dapur Harapan', lokasi: 'Bogor', status: 'AKTIF' }
const dapurLain = { ...dapur, id: 'DPR0002', nama: 'Dapur Selatan' }
const bahan = { id: 'BHN0001', nama: 'Beras', satuan: 'GRAM' }
const stok = {
  dapurId: dapur.id,
  namaDapur: dapur.nama,
  bahanBakuId: bahan.id,
  namaBahan: bahan.nama,
  satuan: bahan.satuan,
  kategori: 'Karbohidrat',
  totalStokTersedia: 7.5,
  stokMinimum: 2,
  kondisiStok: 'AMAN',
}
const stokLain = {
  ...stok,
  dapurId: dapurLain.id,
  namaDapur: dapurLain.nama,
  bahanBakuId: 'BHN0002',
  namaBahan: 'Telur',
  kategori: 'Protein',
  kondisiStok: 'STOK_RENDAH',
  totalStokTersedia: 1,
}
const expired = {
  id: 'BCH0001',
  kodeBatch: 'BERAS-EXP',
  tanggalMasuk: '2026-11-18T08:00:00',
  tanggalKadaluarsa: '2026-11-25',
  stokAwal: 5,
  stokTersedia: 5,
  statusMasaSimpan: 'KEDALUWARSA',
  dapur,
  bahanBaku: bahan,
}
const near = {
  ...expired,
  id: 'BCH0002',
  kodeBatch: 'BERAS-NEAR',
  tanggalKadaluarsa: '2026-11-29',
  statusMasaSimpan: 'MENDEKATI_KEDALUWARSA',
}
const safe = {
  ...expired,
  id: 'BCH0003',
  kodeBatch: 'BERAS-OK',
  tanggalKadaluarsa: '2026-12-10',
  statusMasaSimpan: 'AMAN',
  stokTersedia: 7.5,
}
const empty = {
  ...near,
  id: 'BCH0004',
  kodeBatch: 'BERAS-EMPTY',
  statusMasaSimpan: 'HABIS',
  stokTersedia: 0,
}
const mutation = {
  id: 'MTS0001',
  batchId: safe.id,
  dapurId: dapur.id,
  namaDapur: dapur.nama,
  bahanBakuId: bahan.id,
  namaBahan: bahan.nama,
  tanggalMutasi: '2026-11-28T08:20:00',
  jenis: 'KELUAR',
  alasan: 'PEMAKAIAN',
  jumlah: 2.5,
  referensiId: 'DPM0001' as string | null,
  pemakaianId: 'PMK0001',
  keterangan: null as string | null,
  dilakukanOleh: 'USER01',
  namaPelaku: 'Petugas Harapan',
}
const reception: Omit<typeof mutation, 'pemakaianId'> & { pemakaianId: string | null } = {
  ...mutation,
  id: 'MTS0002',
  jenis: 'MASUK',
  alasan: 'PENERIMAAN',
  jumlah: 10,
  tanggalMutasi: '2026-11-27T10:00:00',
  referensiId: 'RCV0001',
  pemakaianId: null,
}
const usage = {
  id: 'PMK0001',
  namaDapur: dapur.nama,
  namaMenu: 'Nasi Campur',
  tanggalProduksi: '2026-11-28',
  jumlahPorsi: 10,
  status: 'DIKONFIRMASI',
  namaPembuat: 'Petugas Harapan',
  detail: [
    {
      id: 'DPM0001',
      namaBahan: bahan.nama,
      satuan: bahan.satuan,
      jumlahKebutuhan: 2.5,
      jumlahDipakai: 2.5,
      stokLayak: 7.5,
      kekurangan: 0,
    },
  ],
}
type Call = { path: string; method: string; query: URLSearchParams; body: unknown }

async function mockStok(page: Page, role?: string, expiredToken = false) {
  const scoped = ['PETUGAS_SPPG', 'KEPALA_SPPG', 'AHLI_GIZI'].includes(role ?? '')
  const token = `header.${Buffer.from(
    JSON.stringify({
      exp: Math.floor(Date.now() / 1000) + (expiredToken ? -10 : 3600),
      dapurId: scoped ? dapur.id : undefined,
    }),
  ).toString('base64url')}.signature`
  if (role)
    await page.addInitScript((value) => sessionStorage.setItem('simbg.session', value), token)
  const state = {
    batches: [expired, near, empty, safe].map((batch) => ({ ...batch })),
    mutations: [mutation, reception].map((row) => ({ ...row })),
    adjustmentStatus: 200,
    expiryStatus: 200,
    expiryLoadStatus: 200,
    usageStatus: 200,
    stockOnFailure: undefined as number | undefined,
    message: 'Stok telah berubah.',
    waitForSave: Promise.resolve(),
  }
  const calls: Call[] = []

  await page.route(
    (url) => ['8080', '8084'].includes(url.port),
    async (route) => {
      const request = route.request()
      const method = request.method()
      if (method === 'OPTIONS') return route.fulfill({ headers, status: 204 })
      expect(request.headers().authorization).toBe(`Bearer ${token}`)
      const { pathname: path, searchParams: query } = new URL(request.url())
      const body = request.postDataJSON()
      calls.push({ path, method, query, body })

      let status = 200
      let data: unknown = null
      if (path === '/api/auth/me') {
        data = { id: 'USER01', nama: 'Petugas Harapan', role }
      } else if (path === '/api/dapur') {
        data = scoped ? [dapur] : [dapur, dapurLain]
      } else if (path === '/api/persediaan/filter-options') {
        const rows = scoped ? [stok] : [stok, stokLain]
        data = [
          {
            dapur: rows.map(({ dapurId, namaDapur }) => ({ id: dapurId, nama: namaDapur })),
            kategori: [...new Set(rows.map(({ kategori }) => kategori))],
          },
        ]
      } else if (path === '/api/persediaan') {
        data = (scoped ? [stok] : [stok, stokLain]).filter(
          (row) =>
            (!query.get('dapurId') || query.get('dapurId') === row.dapurId) &&
            (!query.get('kategori') || query.get('kategori') === row.kategori) &&
            (!query.get('kondisi') || query.get('kondisi') === row.kondisiStok),
        )
      } else if (path === '/api/persediaan/masa-simpan') {
        const priority = ['KEDALUWARSA', 'MENDEKATI_KEDALUWARSA', 'AMAN', 'HABIS']
        data = state.batches
          .filter(({ statusMasaSimpan }) => statusMasaSimpan !== 'HABIS')
          .sort(
            (a, b) => priority.indexOf(a.statusMasaSimpan) - priority.indexOf(b.statusMasaSimpan),
          )
          .map((batch, index) => ({
            ...batch,
            batchId: batch.id,
            namaDapur: dapur.nama,
            namaBahan: bahan.nama,
            tanggalKedaluwarsa: batch.tanggalKadaluarsa,
            sisaHari: index - 3,
          }))
      } else if (path === '/api/persediaan/batch/BCH0001/expired') {
        const batch = state.batches[0]!
        if (method === 'PUT') {
          await state.waitForSave
          status = state.expiryStatus
          if (status === 200) {
            batch.stokTersedia -= (body as { jumlahKeluar: number }).jumlahKeluar
            if (batch.stokTersedia === 0) batch.statusMasaSimpan = 'HABIS'
          } else if (state.stockOnFailure !== undefined) {
            batch.stokTersedia = state.stockOnFailure
          }
        } else {
          status = batch.stokTersedia <= 0 ? 409 : state.expiryLoadStatus
          data = [batch]
        }
      } else if (path === '/api/persediaan/DPR0001/BHN0001') {
        data = [{ persediaan: stok, batch: state.batches, historiMutasi: state.mutations }]
      } else if (path === '/api/persediaan/DPR0002/BHN0002') {
        status = scoped ? 403 : 200
        data = [{ persediaan: stokLain, batch: [], historiMutasi: [] }]
      } else if (path === '/api/mutasi') {
        data = state.mutations.filter(
          (row) =>
            (!query.get('jenis') || row.jenis === query.get('jenis')) &&
            (!query.get('alasan') || row.alasan === query.get('alasan')),
        )
      } else if (path === '/api/mutasi/adjustment') {
        await state.waitForSave
        status = state.adjustmentStatus === 200 ? 201 : state.adjustmentStatus
        const payload = body as { jenisPenyesuaian: string; jumlah: number; keterangan: string }
        const batch = state.batches.find(({ id }) => id === (body as { batchId: string }).batchId)!
        if (status === 201) {
          const row = {
            ...reception,
            id: 'MTS0003',
            batchId: batch.id,
            jenis: payload.jenisPenyesuaian,
            jumlah: payload.jumlah,
            alasan: 'PENYESUAIAN',
            keterangan: payload.keterangan,
            referensiId: null,
            tanggalMutasi: '2026-11-28T15:00:00',
          }
          state.mutations.unshift(row)
          data = [row]
        } else if (state.stockOnFailure !== undefined) batch.stokTersedia = state.stockOnFailure
      } else if (path === '/api/pemakaian/PMK0001') {
        status = state.usageStatus
        data = [usage]
      } else {
        throw new Error(`Request tidak terduga: ${method} ${path}`)
      }

      await route.fulfill({
        headers,
        status,
        json: {
          status,
          message: state.message,
          data: paginateMbg4Fixture(data, query),
          timestamp: '2026-11-28T08:00:00Z',
        },
      })
    },
  )
  return { calls, state }
}

const persediaan = '/persediaan'
const detail = '/persediaan/DPR0001/BHN0001'
const mutasi = '/mutasi'
const adjustment = '/mutasi/penyesuaian'
const priority = '/persediaan/masa-simpan'
const writeOff = '/persediaan/batch/BCH0001/keluarkan'
const go = (page: Page, path: string) => page.goto(origin + path)
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const link = (page: Page, name: string) => page.getByRole('link', { name, exact: true })

test('daftar stok memuat kolom dan mengirim filter setelah refresh', async ({ page }) => {
  const { calls } = await mockStok(page, 'ADMIN')
  await page.setViewportSize({ width: 320, height: 830 })
  await go(page, persediaan)
  const table = page.getByRole('table', { name: 'Daftar persediaan' })
  await expect(table).toContainText(/Dapur Harapan.*Beras.*gram.*7,5.*2.*Aman/u)
  await expect(table).toContainText('Stok Rendah')
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.getByLabel('Dapur', { exact: true }).selectOption(dapur.id)
  await page.getByLabel('Kategori').selectOption('Karbohidrat')
  await page.getByLabel('Kondisi stok').selectOption('AMAN')
  await page.reload()
  await expect(page.getByLabel('Dapur', { exact: true })).toHaveValue(dapur.id)
  await expect(page.getByLabel('Kategori')).toHaveValue('Karbohidrat')
  await expect(page.getByLabel('Kondisi stok')).toHaveValue('AMAN')
  await expect(table).not.toContainText('Telur')
  expect(
    calls.some(
      ({ path, query }) =>
        path === '/api/persediaan' &&
        query.get('dapurId') === dapur.id &&
        query.get('kategori') === 'Karbohidrat' &&
        query.get('kondisi') === 'AMAN',
    ),
  ).toBe(true)
  await link(page, 'Detail Beras di Dapur Harapan').click()
  await expect(page).toHaveURL(/\/persediaan\/DPR0001\/BHN0001$/u)
})

test('detail menjaga FEFO, sorotan batch, nama pelaku, dan kaitan ke pemakaian', async ({
  page,
}) => {
  await mockStok(page, 'ADMIN')
  await go(page, detail + '?batchId=BCH0002')
  const batches = page.getByRole('table', { name: 'Batch persediaan' })
  await expect(batches.locator('tbody tr').first()).toContainText('BERAS-EXP')
  await expect(page.locator('#persediaan-batch-BCH0002')).toHaveClass(/bg-accent/u)
  await expect(page.getByText('Batch dari penerimaan: BCH0002')).toBeVisible()
  await expect(link(page, 'Keluarkan Stok Kedaluwarsa BERAS-EXP')).toHaveAttribute(
    'href',
    origin + writeOff,
  )
  await expect(link(page, 'Penyesuaian Stok')).toHaveAttribute(
    'href',
    origin + adjustment + '?dapurId=DPR0001&bahanId=BHN0001',
  )
  const history = page.getByRole('table', { name: 'Riwayat mutasi stok' })
  await expect(history).toContainText('PEMAKAIAN')
  await expect(history).toContainText('Petugas Harapan')
  await expect(link(page, 'DPM0001')).toHaveAttribute('href', origin + '/pemakaian/PMK0001')
  await link(page, 'DPM0001').click()
  await expect(page.getByText('Nasi Campur', { exact: true })).toBeVisible()
  await expect(page.getByRole('table', { name: 'Rincian bahan yang dipakai' })).toContainText(
    'Beras',
  )
})

test('riwayat memakai urutan terbaru dan hanya menautkan referensi pemakaian', async ({ page }) => {
  const { calls } = await mockStok(page, 'ADMIN')
  await go(page, mutasi)
  const table = page.getByRole('table', { name: 'Riwayat mutasi stok' })
  await expect(table.locator('tbody tr').first()).toContainText('MTS0001')
  await expect(table.getByRole('link', { name: 'RCV0001' })).toHaveCount(0)
  await page.getByLabel('Jenis', { exact: true }).selectOption('KELUAR')
  await page.getByLabel('Alasan', { exact: true }).selectOption('PEMAKAIAN')
  await page.reload()
  await expect(page.getByLabel('Jenis', { exact: true })).toHaveValue('KELUAR')
  await expect(page.getByLabel('Alasan', { exact: true })).toHaveValue('PEMAKAIAN')
  await expect(table.locator('tbody tr')).toHaveCount(1)
  expect(
    calls.some(
      ({ path, query }) =>
        path === '/api/mutasi' &&
        query.get('jenis') === 'KELUAR' &&
        query.get('alasan') === 'PEMAKAIAN',
    ),
  ).toBe(true)
})

for (const role of [
  'ADMIN',
  'KOORDINATOR_BGN',
  'KEPALA_SPPG',
  'PETUGAS_SPPG',
  'AHLI_GIZI',
  'OPERATOR_SEKOLAH',
]) {
  test(`akses persediaan dan mutasi untuk ${role}`, async ({ page }) => {
    const { calls } = await mockStok(page, role)
    const write = ['ADMIN', 'PETUGAS_SPPG'].includes(role)
    const operations = role !== 'AHLI_GIZI' && role !== 'OPERATOR_SEKOLAH'
    const crossKitchen = ['ADMIN', 'KOORDINATOR_BGN'].includes(role)

    await go(page, persediaan + '?dapurId=DPR0001')
    if (role === 'OPERATOR_SEKOLAH') {
      await expect(page).toHaveURL(/\/403$/u)
      expect(calls.filter(({ path }) => path === '/api/persediaan')).toHaveLength(0)
    } else {
      await expect(page.getByRole('table', { name: 'Daftar persediaan' })).toBeVisible()
      await expect(page.getByLabel('Dapur', { exact: true })).toHaveCount(crossKitchen ? 1 : 0)
      await expect(link(page, 'Penyesuaian Stok')).toHaveCount(write ? 1 : 0)
      await expect(link(page, 'Prioritas Masa Simpan')).toHaveCount(operations ? 1 : 0)
      expect(
        calls.some(({ path, query }) => path === '/api/persediaan' && query.has('dapurId')),
      ).toBe(crossKitchen)

      await go(page, detail)
      await expect(page.getByRole('table', { name: 'Batch persediaan' })).toBeVisible()
      await expect(link(page, 'Penyesuaian Stok')).toHaveCount(write ? 1 : 0)
      await expect(link(page, 'Keluarkan Stok Kedaluwarsa BERAS-EXP')).toHaveCount(write ? 1 : 0)
    }

    if (!operations) {
      for (const path of [mutasi, priority]) {
        await go(page, path)
        await expect(page).toHaveURL(/\/403$/u)
      }
    }
    if (!write) {
      for (const path of [adjustment, writeOff]) {
        await go(page, path)
        await expect(page).toHaveURL(/\/403$/u)
      }
    }
  })
}

test('guest dan sesi kedaluwarsa kembali ke login dengan tujuan asli', async ({ page }) => {
  await go(page, adjustment + '?dapurId=DPR0001&bahanId=BHN0001')
  await expect(page).toHaveURL(/\/login\?redirect=/u)
  expect(new URL(page.url()).searchParams.get('redirect')).toBe(
    origin + adjustment + '?dapurId=DPR0001&bahanId=BHN0001',
  )
  const { calls } = await mockStok(page, 'ADMIN', true)
  await go(page, writeOff)
  await expect(page).toHaveURL(/\/login\?redirect=/u)
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('simbg.session'))).toBeNull()
  expect(calls).toHaveLength(0)
})

test('backend 403 membatasi detail persediaan dan pemakaian lintas dapur', async ({ page }) => {
  const { state } = await mockStok(page, 'PETUGAS_SPPG')
  await go(page, '/persediaan/DPR0002/BHN0002')
  await expect(page).toHaveURL(/\/403$/u)
  state.usageStatus = 403
  await go(page, '/pemakaian/PMK0001')
  await expect(page).toHaveURL(/\/403$/u)
})

test('penyesuaian dari detail mengisi pilihan awal, mereset pilihan turunan, dan menyimpan MASUK', async ({
  page,
}) => {
  const { calls } = await mockStok(page, 'ADMIN')
  await go(page, detail)
  await link(page, 'Penyesuaian Stok').click()
  const kitchen = page.getByLabel('Dapur', { exact: true })
  const ingredient = page.getByLabel('Bahan', { exact: true })
  const batch = page.getByLabel('Batch', { exact: true })
  await expect(kitchen).toHaveValue(dapur.id)
  await expect(ingredient).toHaveValue(bahan.id)
  await batch.selectOption(safe.id)
  await kitchen.selectOption(dapurLain.id)
  await expect(ingredient).toHaveValue('')
  await expect(batch).toHaveValue('')
  await kitchen.selectOption(dapur.id)
  await ingredient.selectOption(bahan.id)
  await batch.selectOption(safe.id)
  await expect(page.getByText('7,5 gram', { exact: true })).toBeVisible()
  await page.getByLabel('Jenis penyesuaian').selectOption('MASUK')
  await page.getByLabel('Jumlah', { exact: true }).fill('1.25')
  await button(page, 'Simpan Penyesuaian').click()
  await expect(page.getByRole('alert')).toContainText('Keterangan wajib diisi.')
  await page.getByLabel('Keterangan').fill('Koreksi selisih timbang')
  await button(page, 'Simpan Penyesuaian').click()
  await expect(page).toHaveURL(/\/mbg4\/mutasi$/u)
  await expect(page.getByText('Koreksi selisih timbang')).toBeVisible()
  expect(calls.find(({ method }) => method === 'POST')?.body).toEqual({
    dapurId: dapur.id,
    bahanId: bahan.id,
    batchId: safe.id,
    jenisPenyesuaian: 'MASUK',
    jumlah: 1.25,
    keterangan: 'Koreksi selisih timbang',
  })
})

test('penyesuaian KELUAR memakai dapur token dan memvalidasi ulang setelah konflik', async ({
  page,
}) => {
  const { calls, state } = await mockStok(page, 'PETUGAS_SPPG')
  await go(page, adjustment + '?dapurId=DPR0002&bahanId=BHN0001')
  await expect(page.getByLabel('Dapur', { exact: true })).toHaveAttribute('readonly', '')
  await expect(page.getByLabel('Dapur', { exact: true })).toHaveValue(dapur.nama)
  await page.getByLabel('Batch', { exact: true }).selectOption(safe.id)
  await page.getByLabel('Jenis penyesuaian').selectOption('KELUAR')
  const quantity = page.getByLabel('Jumlah', { exact: true })
  await quantity.fill('8')
  await page.getByLabel('Keterangan').fill('Selisih stok')
  const save = button(page, 'Simpan Penyesuaian')
  await save.click()
  await expect(page.getByRole('alert')).toContainText('Jumlah tidak boleh melebihi stok tersedia.')
  expect(calls.filter(({ method }) => method === 'POST')).toHaveLength(0)

  state.adjustmentStatus = 409
  state.stockOnFailure = 2
  await quantity.fill('3')
  await save.click()
  await expect(page.getByRole('alert')).toContainText(state.message)
  await expect(page.getByText('2 gram', { exact: true })).toBeVisible()
  await expect(quantity).toHaveValue('3')
  await expect(page.getByLabel('Keterangan')).toHaveValue('Selisih stok')
  await save.click()
  await expect(page.getByRole('alert')).toContainText('Jumlah tidak boleh melebihi stok tersedia.')
  state.adjustmentStatus = 200
  await quantity.fill('2')
  await save.click()
  await expect(page).toHaveURL(/\/mbg4\/mutasi$/u)
  expect(calls.filter(({ method }) => method === 'POST').at(-1)?.body).toMatchObject({
    dapurId: dapur.id,
    jenisPenyesuaian: 'KELUAR',
    jumlah: 2,
  })
})

test('masa simpan menyembunyikan HABIS dan pengeluaran parsial atau penuh memperbarui daftar', async ({
  page,
}) => {
  const { state, calls } = await mockStok(page, 'PETUGAS_SPPG')
  await go(page, priority)
  const rows = page.getByRole('table', { name: 'Prioritas masa simpan batch' }).locator('tbody tr')
  await expect(rows).toHaveCount(3)
  await expect(rows.nth(0)).toContainText('BERAS-EXP')
  await expect(rows.nth(1)).toContainText('BERAS-NEAR')
  await expect(rows.nth(2)).toContainText('BERAS-OK')
  await expect(link(page, 'Keluarkan Stok BERAS-OK')).toHaveCount(0)
  await link(page, 'Keluarkan Stok BERAS-EXP').click()
  const qty = page.getByLabel(/Jumlah keluar/u)
  await qty.fill('0')
  const save = button(page, 'Keluarkan Stok')
  await save.click()
  await expect(page.getByRole('alert')).toContainText('Jumlah harus lebih dari 0.')
  await qty.fill('5.25')
  await save.click()
  await expect(page.getByRole('alert')).toContainText('Jumlah tidak boleh melebihi stok tersedia.')
  expect(calls.filter(({ method }) => method === 'PUT')).toHaveLength(0)
  await qty.fill('2')
  let release: () => void = () => {}
  state.waitForSave = new Promise((resolve) => {
    release = resolve
  })
  await save.click()
  const saving = button(page, 'Memproses…')
  await expect(saving).toBeDisabled()
  await saving.dispatchEvent('click')
  release()
  await expect(link(page, 'Keluarkan Stok BERAS-EXP')).toBeVisible()
  await link(page, 'Keluarkan Stok BERAS-EXP').click()
  await expect(page.getByText('3 gram', { exact: true })).toBeVisible()
  await qty.fill('3')
  await page.getByLabel('Keterangan (opsional)').fill('Dibuang sesuai prosedur')
  await save.click()
  await expect(page).toHaveURL(/\/mbg4\/persediaan\/masa-simpan$/u)
  await expect(rows).toHaveCount(2)
  expect(calls.filter(({ method }) => method === 'PUT').map(({ body }) => body)).toEqual([
    { jumlahKeluar: 2, keterangan: null },
    { jumlahKeluar: 3, keterangan: 'Dibuang sesuai prosedur' },
  ])
})

test('form kedaluwarsa mempertahankan isian, memuat stok baru, dan menolak batch habis', async ({
  page,
}) => {
  const { state, calls } = await mockStok(page, 'ADMIN')
  await go(page, writeOff)
  const qty = page.getByLabel(/Jumlah keluar/u)
  await qty.fill('4')
  await page.getByLabel('Keterangan (opsional)').fill('Pengeluaran')
  state.expiryStatus = 400
  state.stockOnFailure = 2
  await button(page, 'Keluarkan Stok').click()
  await expect(page.getByRole('alert')).toContainText(state.message)
  await expect(page.getByText('2 gram', { exact: true })).toBeVisible()
  await expect(qty).toHaveValue('4')
  await expect(page.getByLabel('Keterangan (opsional)')).toHaveValue('Pengeluaran')

  state.expiryStatus = 409
  state.stockOnFailure = 0
  await qty.fill('2')
  await button(page, 'Keluarkan Stok').click()
  await expect(button(page, 'Keluarkan Stok')).toBeDisabled()
  await expect(qty).toHaveValue('2')
  await expect
    .poll(
      () =>
        calls.filter(({ path, method }) => path.endsWith('/expired') && method === 'GET').length,
    )
    .toBe(3)
  await page.reload()
  await expect(qty).toHaveCount(0)
})
