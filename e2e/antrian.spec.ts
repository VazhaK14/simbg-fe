import { expect, test } from '@playwright/test'
import {
  ambilHomeApi,
  buatPenerima,
  buatRombel,
  buatSekolah,
  tag,
  verifikasiApi,
} from './api'

const barisAntrian = '[data-uji=tabel-antrian] tbody tr'

test.describe('Antrian verifikasi', () => {
  test('menampilkan pengajuan Diajukan dari yang paling lama', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const rombel = await buatRombel(request, sekolah.id)
    const kata = tag('Antri')
    const pertama = await buatPenerima(request, rombel.id, { nama: `${kata} Pertama` })
    const kedua = await buatPenerima(request, rombel.id, { nama: `${kata} Kedua` })

    await page.goto('/penerima/antrian-verifikasi')
    const baris = page.locator(barisAntrian)
    await expect(baris.filter({ hasText: kata })).toHaveCount(2)

    const semuaId = await page.locator(`${barisAntrian} td:first-child`).allInnerTexts()
    expect(semuaId.indexOf(pertama.id)).toBeGreaterThanOrEqual(0)
    expect(semuaId.indexOf(pertama.id)).toBeLessThan(semuaId.indexOf(kedua.id))
  })

  test('menampilkan lama menunggu dari batas 14 hari', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const rombel = await buatRombel(request, sekolah.id)
    const p = await buatPenerima(request, rombel.id)
    await page.goto('/penerima/antrian-verifikasi')
    const baris = page.locator(barisAntrian).filter({ hasText: p.id })
    await expect(baris).toContainText('0 dari 14 hari')
    await expect(baris).toContainText(sekolah.namaSekolah)
    await expect(baris).toContainText(rombel.namaRombel)
    await expect(baris.locator('.lencana')).toHaveClass(/lencana--garis/)
  })

  test('tombol Verifikasi membuka form verifikasi penerima tersebut', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const rombel = await buatRombel(request, sekolah.id)
    const p = await buatPenerima(request, rombel.id)
    await page.goto('/penerima/antrian-verifikasi')
    await page.locator(barisAntrian).filter({ hasText: p.id }).getByRole('link', { name: 'Verifikasi' }).click()
    await expect(page).toHaveURL(new RegExp(`/penerima/${p.id}/verifikasi$`))
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Verifikasi Penerima')
  })

  test('penerima yang sudah diverifikasi keluar dari antrian', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const rombel = await buatRombel(request, sekolah.id)
    const p = await buatPenerima(request, rombel.id)
    await page.goto('/penerima/antrian-verifikasi')
    await expect(page.locator(barisAntrian).filter({ hasText: p.id })).toHaveCount(1)

    await verifikasiApi(request, p.id)
    await page.reload()
    await expect(page.locator('[data-uji=tabel-antrian], .keadaan').first()).toBeVisible()
    await expect(page.locator(barisAntrian).filter({ hasText: p.id })).toHaveCount(0)
  })

  test('jumlah antrian sama dengan angka Menunggu Verifikasi di Home', async ({ page, request }) => {
    const home = await ambilHomeApi(request)
    await page.goto('/penerima/antrian-verifikasi')
    if (home.jumlahMenungguVerifikasi === 0) {
      await expect(page.getByText('Antrian kosong')).toBeVisible()
    } else {
      await expect(page.locator(barisAntrian)).toHaveCount(home.jumlahMenungguVerifikasi)
    }
  })

  test('tombol Kembali membuka daftar penerima', async ({ page }) => {
    await page.goto('/penerima/antrian-verifikasi')
    await page.getByRole('link', { name: 'Kembali' }).click()
    await expect(page).toHaveURL(/\/penerima$/)
  })

  test('antrian kosong menampilkan keadaan kosong', async ({ page }) => {
    await page.route('**/api/penerima/antrian-verifikasi', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ status: 200, message: 'Success', timestamp: '', data: [] }),
      }),
    )
    await page.goto('/penerima/antrian-verifikasi')
    await expect(page.getByText('Antrian kosong')).toBeVisible()
  })

  test('penanda warna berubah mendekati batas 14 hari', async ({ page }) => {
    const antrian = [
      { id: 'PNR0001', nama: 'Biasa', namaSekolah: 'S', namaRombel: 'R', tanggalPengajuan: '2026-10-20T08:00:00.000+07:00', hariMenunggu: 2, batasHari: 14 },
      { id: 'PNR0002', nama: 'Waspada', namaSekolah: 'S', namaRombel: 'R', tanggalPengajuan: '2026-10-10T08:00:00.000+07:00', hariMenunggu: 9, batasHari: 14 },
      { id: 'PNR0003', nama: 'Mendesak', namaSekolah: 'S', namaRombel: 'R', tanggalPengajuan: '2026-10-01T08:00:00.000+07:00', hariMenunggu: 13, batasHari: 14 },
    ]
    await page.route('**/api/penerima/antrian-verifikasi', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ status: 200, message: 'Success', timestamp: '', data: antrian }),
      }),
    )
    await page.goto('/penerima/antrian-verifikasi')
    await expect(page.locator('tr[data-tingkat=biasa] .lencana')).toHaveClass(/lencana--garis/)
    await expect(page.locator('tr[data-tingkat=waspada] .lencana')).toHaveClass(/lencana--penuh/)
    await expect(page.locator('tr[data-tingkat=mendesak] .lencana')).toHaveClass(/lencana--aksen/)
    await expect(page.locator('tr[data-tingkat=mendesak]')).toContainText('13 dari 14 hari')
  })
})
