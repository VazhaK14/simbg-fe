import { expect, test, type Page } from '@playwright/test'
import { paginateMbg4Fixture } from './mbg4-pagination-fixture'

const base = '/mbg4/penerimaan'
const pemasok = { id: 'SUP0001', nama: 'Pemasok Nusantara' }
const dapur = { id: 'DPR0001', nama: 'Dapur Sejahtera' }
const bahanBaku = { id: 'BHN0001', nama: 'Beras', satuan: 'GRAM' }
const order = {
  id: 'PO0001',
  pemasok,
  dapur,
  tanggalPesan: '2025-10-20',
  status: 'SEBAGIAN_DITERIMA',
}
const receipt = {
  id: 'RCV0001',
  pesananId: order.id,
  namaDapur: dapur.nama,
  namaPemasok: pemasok.nama,
  tanggalTerima: '2025-10-22T08:30:00',
  nomorDokumen: 'SJ-001',
  catatan: 'Penerimaan pertama',
  jumlahJenisDiterima: 1,
}
const batch = {
  id: 'BCH0001',
  kodeBatch: 'BR-001',
  tanggalMasuk: receipt.tanggalTerima,
  tanggalKadaluarsa: '2025-11-20',
  stokAwal: 5,
  stokTersedia: 5,
  statusMasaSimpan: 'AMAN',
}
const detail = {
  id: 'DP0001',
  bahanBaku,
  jumlahDipesan: 20,
  jumlahDiterima: 5,
  sisaJumlah: 15,
}

async function mockPenerimaan(page: Page, { role = 'ADMIN', expired = false } = {}) {
  const payload = Buffer.from(
    JSON.stringify({ exp: Math.floor(Date.now() / 1000) + (expired ? -60 : 3600) }),
  ).toString('base64url')
  const token = `header.${payload}.signature`
  await page.addInitScript((value) => sessionStorage.setItem('simbg.session', value), token)
  const state = { writeStatus: 201, waitForSave: Promise.resolve() }
  const writes: unknown[] = []
  const queries: URLSearchParams[] = []
  const readPaths: string[] = []
  const headers = {
    'access-control-allow-origin': '*',
    'access-control-allow-headers': 'authorization, content-type',
    'access-control-allow-methods': 'GET, POST, OPTIONS',
  }
  await page.route(
    (url) => ['8080', '8084'].includes(url.port),
    async (route) => {
      const request = route.request()
      const method = request.method()
      if (method === 'OPTIONS') {
        await route.fulfill({ status: 204, headers })
        return
      }
      expect(request.headers().authorization).toBe(`Bearer ${token}`)
      const { pathname, searchParams } = new URL(request.url())
      let status = 200
      let message = 'Success'
      let data: unknown = []
      if (method === 'GET') readPaths.push(pathname)
      switch (pathname) {
        case '/api/auth/me':
          data = { nama: 'Pengguna Uji', id: 'U1', role }
          break
        case '/api/pemasok':
          data = [{ ...pemasok, alamat: 'Bogor', telepon: '08123', status: 'AKTIF' }]
          break
        case '/api/dapur':
          data = [{ ...dapur, lokasi: 'Bogor', status: 'AKTIF' }]
          break
        case '/api/penerimaan':
          queries.push(searchParams)
          data =
            searchParams.get('tanggalMulai') === '2025-11-01'
              ? []
              : [receipt, { ...receipt, id: 'RCV0000', tanggalTerima: '2025-10-21T09:00:00' }]
          break
        case '/api/penerimaan/RCV0001':
          data = [
            {
              penerimaan: receipt,
              detailPenerimaan: [
                {
                  id: 'DRCV0001',
                  bahanBaku,
                  jumlahDiterima: 5,
                  jumlahDitolak: 2,
                  alasanPenolakan: 'Kemasan rusak',
                  kodeBatch: batch.kodeBatch,
                  tanggalKadaluarsa: batch.tanggalKadaluarsa,
                  batchId: batch.id,
                },
                {
                  id: 'DRCV0002',
                  bahanBaku: { ...bahanBaku, nama: 'Tepung' },
                  jumlahDiterima: 0,
                  jumlahDitolak: 1,
                  alasanPenolakan: 'Kemasan terbuka',
                  kodeBatch: null,
                  tanggalKadaluarsa: null,
                  batchId: null,
                },
              ],
            },
          ]
          break
        case '/api/penerimaan/RCV403':
          status = 403
          message = 'Penerimaan di luar cakupan dapur.'
          break
        case '/api/pesanan':
          data =
            searchParams.get('status') === order.status
              ? [order]
              : [
                  { ...order, id: 'PO0002', status: 'DIPESAN' },
                  { ...order, id: 'PO0003', status: 'DITUTUP' },
                ]
          break
        case '/api/pesanan/PO0001':
        case '/api/pesanan/PO0003':
          data = [
            {
              pesanan: pathname.endsWith('PO0003')
                ? { ...order, id: 'PO0003', status: 'DITUTUP' }
                : order,
              detailPesanan: [
                detail,
                { ...detail, id: 'DP0002', bahanBaku: { ...bahanBaku, nama: 'Tepung' } },
              ],
            },
          ]
          break
        case '/api/penerimaan/create':
          expect(method).toBe('POST')
          writes.push(request.postDataJSON() as unknown)
          await state.waitForSave
          status = state.writeStatus
          if (status === 201) data = [receipt]
          else message = `Gagal menyimpan (${status}).`
          break
        case '/api/persediaan/DPR0001/BHN0001':
          data = [
            {
              persediaan: {
                dapurId: dapur.id,
                bahanBakuId: bahanBaku.id,
                namaDapur: dapur.nama,
                namaBahan: bahanBaku.nama,
                satuan: bahanBaku.satuan,
                totalStokTersedia: 5,
                stokMinimum: 0,
                kondisiStok: 'AMAN',
              },
              batch: [{ ...batch, id: 'BCH0002' }, batch],
              historiMutasi: [],
            },
          ]
          break
        default:
          throw new Error(`Rute uji belum tersedia: ${method} ${pathname}`)
      }
      await route.fulfill({
        status,
        headers,
        json: {
          status,
          data: paginateMbg4Fixture(data, searchParams),
          message,
          timestamp: '2025-10-22T08:30:00+07:00',
        },
      })
    },
  )
  return { state, writes, queries, readPaths }
}

test('daftar mengirim filter dan detail menautkan batch yang benar', async ({ page }) => {
  const { queries } = await mockPenerimaan(page)
  await page.goto(base)
  await expect(page.getByRole('row').nth(1)).toContainText('RCV0001')
  await expect(page.getByRole('row').nth(2)).toContainText('RCV0000')
  await page.getByLabel('Pemasok', { exact: true }).selectOption(pemasok.id)
  await page.getByLabel('Dapur', { exact: true }).selectOption(dapur.id)
  await page.getByLabel('Tanggal mulai').fill('2025-11-01')
  await page.getByLabel('Tanggal selesai').fill('2025-11-30')
  await expect(page.getByText('Tidak ada penerimaan barang')).toBeVisible()
  await expect
    .poll(() => Object.fromEntries(queries.at(-1) ?? []))
    .toEqual({
      pemasokId: pemasok.id,
      dapurId: dapur.id,
      tanggalMulai: '2025-11-01',
      tanggalSelesai: '2025-11-30',
      page: '1',
    })
  await page.getByLabel('Tanggal selesai').fill('2025-10-01')
  await expect(page.getByText('Tanggal selesai tidak boleh sebelum tanggal mulai.')).toBeVisible()
  await page.getByRole('button', { name: 'Reset filter' }).click()
  await page.getByRole('link', { name: 'Detail RCV0001' }).click()
  await expect(page.getByRole('heading', { name: 'Detail Penerimaan Barang' })).toBeVisible()
  await expect(page.getByText('SJ-001', { exact: true })).toBeVisible()
  await expect(page.getByText('Kemasan rusak')).toBeVisible()
  await expect(page.getByText('Kemasan terbuka')).toBeVisible()
  await expect(page.getByRole('link', { name: batch.id })).toHaveCount(1)
  await page.getByRole('link', { name: batch.id }).click()
  await expect(page).toHaveURL(/\/persediaan\/DPR0001\/BHN0001\?batchId=BCH0001$/u)
  await expect(page.getByText('Batch dari penerimaan: BCH0001')).toBeVisible()
  await expect(page.getByRole('row').filter({ hasText: batch.id })).toHaveClass(/bg-accent/u)
})

test('catat memvalidasi per bahan, mempertahankan isian saat API gagal, dan membuka detail', async ({
  page,
}) => {
  const { state, writes } = await mockPenerimaan(page, { role: 'PETUGAS_SPPG' })
  await page.goto(base)
  await page.getByRole('link', { name: 'Terima Barang' }).click()
  await expect(page.getByRole('link', { name: 'Pilih Pesanan PO0002' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Pilih Pesanan PO0003' })).toHaveCount(0)
  await page.getByRole('link', { name: 'Pilih Pesanan PO0001' }).click()
  await expect(page).toHaveURL(/\?pesananId=PO0001$/u)
  const beras = page.getByRole('group', { name: 'Beras' })
  await expect(beras).toContainText('20 gram')
  await expect(beras).toContainText('5 gram')
  await expect(beras).toContainText('15 gram')
  const save = page.getByRole('button', { name: 'Simpan Penerimaan' })
  await save.click()
  await expect(
    page.getByText('Isi jumlah diterima atau ditolak pada minimal satu bahan.'),
  ).toBeVisible()
  await beras.getByLabel('Jumlah diterima').fill('16')
  await beras.getByLabel('Jumlah ditolak').fill('2')
  await expect(page.getByText('Jumlah diterima tidak boleh melebihi sisa pesanan.')).toBeVisible()
  await expect(page.getByText('Kode batch wajib diisi.')).toBeVisible()
  await expect(page.getByText('Tanggal kedaluwarsa wajib diisi.')).toBeVisible()
  await expect(page.getByText('Alasan penolakan wajib diisi.')).toBeVisible()
  expect(writes).toHaveLength(0)
  await page.getByLabel('Tanggal penerimaan').fill('2025-10-22')
  await page.getByLabel('Nomor dokumen').fill('SJ-002')
  await page.getByLabel('Catatan').fill('Penerimaan lanjutan')
  await beras.getByLabel('Jumlah diterima').fill('2.5')
  await beras.getByLabel('Kode batch').fill('BR-002')
  await beras.getByLabel('Tanggal kedaluwarsa').fill('2025-10-01')
  await expect(
    page.getByText('Tanggal kedaluwarsa tidak boleh sebelum tanggal penerimaan.'),
  ).toBeVisible()
  await beras.getByLabel('Tanggal kedaluwarsa').fill('2025-11-20')
  await beras.getByLabel('Alasan penolakan').fill('Kemasan rusak')
  for (const status of [400, 403, 409]) {
    state.writeStatus = status
    await save.click()
    await expect(page.getByText(`Gagal menyimpan (${status}).`)).toBeVisible()
    await expect(beras.getByLabel('Jumlah diterima')).toHaveValue('2.5')
    await expect(page).toHaveURL(/\?pesananId=PO0001$/u)
  }

  state.writeStatus = 201
  let finishSave = () => {}
  state.waitForSave = new Promise<void>((resolve) => {
    finishSave = resolve
  })
  await save.click()
  const pending = page.getByRole('button', { name: 'Menyimpan…' })
  await expect(pending).toBeDisabled()
  await pending.dispatchEvent('click')
  finishSave()
  await expect(page).toHaveURL(/\/penerimaan\/RCV0001$/u)
  await expect(page.getByText('Penerimaan barang berhasil dicatat.')).toBeVisible()
  expect(writes).toHaveLength(4)
  expect(writes.at(-1)).toEqual({
    pesananId: order.id,
    tanggalPenerimaan: '2025-10-22T00:00:00',
    nomorDokumen: 'SJ-002',
    catatan: 'Penerimaan lanjutan',
    detailPenerimaan: [
      {
        detailPesananId: detail.id,
        jumlahDiterima: 2.5,
        jumlahDitolak: 2,
        kodeBatch: 'BR-002',
        alasanPenolakan: 'Kemasan rusak',
        tanggalKadaluarsa: '2025-11-20',
      },
    ],
  })
})

for (const [role, filterDapur, canWrite] of [
  ['ADMIN', true, true],
  ['KOORDINATOR_BGN', true, false],
  ['KEPALA_SPPG', false, false],
  ['PETUGAS_SPPG', false, true],
] as const) {
  test(`akses penerimaan untuk ${role}`, async ({ page }) => {
    const { queries, readPaths } = await mockPenerimaan(page, { role })
    await page.goto(base)
    await expect(page.getByRole('row').nth(1)).toContainText('RCV0001')
    await expect(page.getByLabel('Dapur', { exact: true })).toHaveCount(filterDapur ? 1 : 0)
    await expect(page.getByRole('link', { name: 'Terima Barang' })).toHaveCount(canWrite ? 1 : 0)
    if (!filterDapur) {
      expect(readPaths).not.toContain('/api/dapur')
      expect(queries.every((query) => !query.has('dapurId'))).toBe(true)
    }
    await page.goto(`${base}/RCV0001`)
    await expect(page.getByText('SJ-001')).toBeVisible()
    await page.goto(`${base}/catat?pesananId=PO0003`)
    if (canWrite)
      await expect(page.getByText('Pesanan tidak dapat diterima', { exact: true })).toBeVisible()
    else await expect(page).toHaveURL(/\/403$/u)
  })
}

test('cakupan dapur ditolak dengan pesan backend', async ({ page }) => {
  await mockPenerimaan(page, { role: 'PETUGAS_SPPG' })
  await page.goto(`${base}/RCV403`)
  await expect(page.getByText('Penerimaan di luar cakupan dapur.')).toBeVisible()
})

test('role di luar izin diarahkan ke 403', async ({ page }) => {
  await mockPenerimaan(page, { role: 'AHLI_GIZI' })
  await page.goto(`${base}/RCV0001`)
  await expect(page).toHaveURL(/\/403$/u)
})

test('sesi kosong atau kedaluwarsa diarahkan ke login dengan tujuan semula', async ({
  page,
  context,
}) => {
  await page.goto(`${base}/catat?pesananId=PO0001`)
  await expect(page).toHaveURL(/\/login\?/u)
  expect(new URL(page.url()).searchParams.get('redirect')).toBe(`${base}/catat?pesananId=PO0001`)
  const expired = await context.newPage()
  await mockPenerimaan(expired, { expired: true })
  await expired.goto(`${base}/RCV0001`)
  await expect(expired).toHaveURL(/\/login\?/u)
  expect(new URL(expired.url()).searchParams.get('redirect')).toBe(`${base}/RCV0001`)
  expect(await expired.evaluate(() => sessionStorage.getItem('simbg.session'))).toBeNull()
})
