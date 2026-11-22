import { expect, test } from '@playwright/test'

test.describe('Navigasi dan halaman Home', () => {
  test('navbar membuka setiap modul dan menandai menu aktif', async ({ page }) => {
    await page.goto('/')
    const navbar = page.getByRole('navigation', { name: 'Navigasi utama' })

    await navbar.getByRole('link', { name: 'Sekolah' }).click()
    await expect(page).toHaveURL(/\/sekolah$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sekolah Mitra')
    await expect(navbar.getByRole('link', { name: 'Sekolah' })).toHaveClass(/navbar__tautan--aktif/)

    await navbar.getByRole('link', { name: 'Rombel' }).click()
    await expect(page).toHaveURL(/\/rombel$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rombongan Belajar')

    await navbar.getByRole('link', { name: 'Penerima Manfaat' }).click()
    await expect(page).toHaveURL(/\/penerima$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Penerima Manfaat')

    await navbar.getByRole('link', { name: 'Home' }).click()
    await expect(page).toHaveURL(/\/$/)
  })

  test('logo SIMBG kembali ke Home', async ({ page }) => {
    await page.goto('/sekolah')
    await page.locator('.navbar__merek').click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sekolah dan Penerima Manfaat')
  })

  test('alamat yang tidak dikenal menampilkan halaman tidak ditemukan', async ({ page }) => {
    await page.goto('/halaman/yang-tidak-ada')
    await expect(page.getByText('Halaman tidak ditemukan')).toBeVisible()
    await page.getByRole('link', { name: 'Kembali ke Home' }).click()
    await expect(page).toHaveURL(/\/$/)
  })

  test('tombol pintasan di Home membuka daftar masing-masing modul', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Lihat Sekolah' }).click()
    await expect(page).toHaveURL(/\/sekolah$/)
    await page.goto('/')
    await page.getByRole('link', { name: 'Lihat Rombel' }).click()
    await expect(page).toHaveURL(/\/rombel$/)
    await page.goto('/')
    await page.getByRole('link', { name: 'Lihat Penerima' }).click()
    await expect(page).toHaveURL(/\/penerima$/)
  })
})
