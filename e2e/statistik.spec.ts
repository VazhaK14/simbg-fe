import { expect, test } from '@playwright/test'
import { API, buatPenerima, buatRombel, buatSekolah, tolakApi, verifikasiApi } from './api'

interface Statistik {
  labels: string[]
  diajukan: number[]
  diverifikasi: number[]
  ditolak: number[]
}

const barisStatistik = '[data-uji=tabel-statistik] tbody tr'
const tahunIni = new Date().getFullYear()

async function ambilStatistik(
  request: import('@playwright/test').APIRequestContext,
  period: string,
  year: number,
): Promise<Statistik> {
  const respons = await request.get(`${API}/penerima/statistik?period=${period}&year=${year}`)
  expect(respons.status()).toBe(200)
  return ((await respons.json()) as { data: Statistik }).data
}

test.describe('Statistik penerima', () => {
  test('bawaan bulanan tahun berjalan dengan 12 baris dan grafik', async ({ page }) => {
    await page.goto('/penerima/statistik')
    await expect(page.getByLabel('Periode')).toHaveValue('BULANAN')
    await expect(page.getByLabel('Tahun')).toHaveValue(String(tahunIni))
    await expect(page.locator(barisStatistik)).toHaveCount(12)
    await expect(page.locator('canvas')).toBeVisible()
    await expect(page.getByRole('columnheader', { name: 'Bulan' })).toBeVisible()
    const label = await page.locator(`${barisStatistik} td:first-child`).allInnerTexts()
    expect(label).toEqual(['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'])
  })

  test('tabel rincian sama dengan data API untuk bulanan', async ({ page, request }) => {
    const rombel = await buatRombel(request, (await buatSekolah(request)).id)
    const a = await buatPenerima(request, rombel.id)
    const b = await buatPenerima(request, rombel.id)
    await buatPenerima(request, rombel.id)
    await verifikasiApi(request, a.id)
    await tolakApi(request, b.id)

    const api = await ambilStatistik(request, 'BULANAN', tahunIni)
    await page.goto('/penerima/statistik')
    await expect(page.locator(barisStatistik)).toHaveCount(12)
    for (let i = 0; i < 12; i += 1) {
      const sel = page.locator(barisStatistik).nth(i).locator('td')
      await expect(sel.nth(1)).toHaveText(String(api.diajukan[i]))
      await expect(sel.nth(2)).toHaveText(String(api.diverifikasi[i]))
      await expect(sel.nth(3)).toHaveText(String(api.ditolak[i]))
    }
    const bulan = new Date().getMonth()
    expect(api.diajukan[bulan]).toBeGreaterThanOrEqual(3)
    expect(api.diverifikasi[bulan]).toBeGreaterThanOrEqual(1)
    expect(api.ditolak[bulan]).toBeGreaterThanOrEqual(1)
  })

  test('periode kuartal menampilkan empat baris Q1 sampai Q4', async ({ page, request }) => {
    const api = await ambilStatistik(request, 'KUARTAL', tahunIni)
    await page.goto('/penerima/statistik')
    await page.getByLabel('Periode').selectOption('KUARTAL')
    await expect(page.locator(barisStatistik)).toHaveCount(4)
    await expect(page.getByRole('columnheader', { name: 'Kuartal' })).toBeVisible()
    const label = await page.locator(`${barisStatistik} td:first-child`).allInnerTexts()
    expect(label).toEqual(['Q1', 'Q2', 'Q3', 'Q4'])
    for (let i = 0; i < 4; i += 1) {
      await expect(page.locator(barisStatistik).nth(i).locator('td').nth(1)).toHaveText(String(api.diajukan[i]))
    }
  })

  test('mengganti tahun memuat data tahun tersebut', async ({ page, request }) => {
    const api = await ambilStatistik(request, 'BULANAN', 2020)
    await page.goto('/penerima/statistik')
    await page.getByLabel('Tahun').fill('2020')
    await page.getByRole('button', { name: 'Tampilkan' }).click()
    await expect(page.locator(barisStatistik)).toHaveCount(12)
    for (let i = 0; i < 12; i += 1) {
      await expect(page.locator(barisStatistik).nth(i).locator('td').nth(1)).toHaveText(String(api.diajukan[i]))
    }
  })

  test('tahun tidak valid menampilkan pesan dan tidak memanggil server', async ({ page }) => {
    let dipanggil = 0
    await page.goto('/penerima/statistik')
    await expect(page.locator(barisStatistik)).toHaveCount(12)
    await page.route('**/api/penerima/statistik**', async (route) => {
      dipanggil += 1
      await route.continue()
    })
    await page.getByLabel('Tahun').fill('1800')
    await page.getByRole('button', { name: 'Tampilkan' }).click()
    await expect(page.getByText('Tahun harus berupa angka antara 2000 dan 2100.')).toBeVisible()
    expect(dipanggil).toBe(0)
  })

  test('galat server menampilkan pesan dan tombol coba lagi', async ({ page }) => {
    let gagal = true
    await page.route('**/api/penerima/statistik**', async (route) => {
      if (gagal) {
        await route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({ status: 400, message: 'Period harus BULANAN atau KUARTAL', timestamp: '', data: null }),
        })
      } else {
        await route.continue()
      }
    })
    await page.goto('/penerima/statistik')
    await expect(page.getByText('Statistik gagal dimuat')).toBeVisible()
    await expect(page.getByText('Period harus BULANAN atau KUARTAL')).toBeVisible()
    gagal = false
    await page.getByRole('button', { name: 'Coba lagi' }).click()
    await expect(page.locator(barisStatistik)).toHaveCount(12)
  })

  test('grafik tampil dan tabel punya tiga seri: diajukan, diverifikasi, ditolak', async ({ page }) => {
    await page.goto('/penerima/statistik')
    await expect(page.locator('canvas')).toBeVisible()
    const kotak = await page.locator('canvas').boundingBox()
    expect(kotak!.width).toBeGreaterThan(300)
    expect(kotak!.height).toBeGreaterThan(150)
    await expect(page.getByRole('columnheader', { name: 'Diajukan' })).toBeVisible()
    await expect(page.getByRole('columnheader', { name: 'Diverifikasi' })).toBeVisible()
    await expect(page.getByRole('columnheader', { name: 'Ditolak' })).toBeVisible()
  })

  test('tombol Kembali membuka daftar penerima', async ({ page }) => {
    await page.goto('/penerima/statistik')
    await page.getByRole('link', { name: 'Kembali' }).click()
    await expect(page).toHaveURL(/\/penerima$/)
  })
})
