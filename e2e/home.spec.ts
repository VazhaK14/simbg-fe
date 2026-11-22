import { expect, test } from '@playwright/test'
import {
  ambilHomeApi,
  buatPenerima,
  buatRombel,
  buatSekolah,
  penerimaAktif,
} from './api'

test.describe('Halaman Home', () => {
  test('lima kartu ringkasan sama dengan data API', async ({ page, request }) => {
    const home = await ambilHomeApi(request)
    await page.goto('/')

    await expect(page.locator('[data-uji=sekolah-aktif]')).toHaveText(String(home.jumlahSekolahAktif))
    await expect(page.locator('[data-uji=rombel-aktif]')).toHaveText(String(home.jumlahRombelAktif))
    await expect(page.locator('[data-uji=penerima-aktif]')).toHaveText(String(home.jumlahPenerimaAktif))
    await expect(page.locator('[data-uji=kuota-terpakai]')).toHaveText(
      `${home.persentaseKuotaTerpakai.toLocaleString('id-ID', { maximumFractionDigits: 2 })}%`,
    )
    await expect(page.locator('[data-uji=menunggu-verifikasi]')).toHaveText(
      String(home.jumlahMenungguVerifikasi),
    )
  })

  test('angka ringkasan ikut berubah setelah ada data baru', async ({ page, request }) => {
    const sebelum = await ambilHomeApi(request)
    const sekolah = await buatSekolah(request)
    const rombel = await buatRombel(request, sekolah.id, { kuotaPenerima: 10 })
    await buatPenerima(request, rombel.id)
    await penerimaAktif(request, rombel.id)

    await page.goto('/')
    await expect(page.locator('[data-uji=sekolah-aktif]')).toHaveText(String(sebelum.jumlahSekolahAktif + 1))
    await expect(page.locator('[data-uji=rombel-aktif]')).toHaveText(String(sebelum.jumlahRombelAktif + 1))
    await expect(page.locator('[data-uji=penerima-aktif]')).toHaveText(String(sebelum.jumlahPenerimaAktif + 1))
    await expect(page.locator('[data-uji=menunggu-verifikasi]')).toHaveText(
      String(sebelum.jumlahMenungguVerifikasi + 1),
    )
  })

  test('kartu menunggu verifikasi membuka antrian verifikasi', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: /Menunggu Verifikasi/ }).click()
    await expect(page).toHaveURL(/\/penerima\/antrian-verifikasi$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Antrian Verifikasi')
  })

  test('galat server menampilkan pesan dan tombol coba lagi yang berfungsi', async ({ page }) => {
    let gagal = true
    await page.route('**/api/home', async (route) => {
      if (gagal) {
        await route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ status: 500, message: 'Server sedang bermasalah', timestamp: '', data: null }),
        })
      } else {
        await route.continue()
      }
    })
    await page.goto('/')
    await expect(page.getByText('Ringkasan gagal dimuat')).toBeVisible()
    await expect(page.getByText('Server sedang bermasalah')).toBeVisible()

    gagal = false
    await page.getByRole('button', { name: 'Coba lagi' }).click()
    await expect(page.locator('[data-uji=sekolah-aktif]')).toBeVisible()
  })

  test('server tidak dapat dihubungi menampilkan pesan koneksi', async ({ page }) => {
    await page.route('**/api/home', (route) => route.abort('connectionrefused'))
    await page.goto('/')
    await expect(page.getByText('Server tidak dapat dihubungi')).toBeVisible()
  })
})
