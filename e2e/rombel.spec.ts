import { expect, test } from '@playwright/test'
import {
  ambilDetailPenerimaApi,
  ambilDetailRombelApi,
  buatPenerima,
  buatRombel,
  buatSekolah,
  cariTabel,
  nonaktifkanSekolahApi,
  penerimaAktif,
  tag,
  tampilkanSemuaBaris,
  ubahRombelApi,
} from './api'

const barisRombel = '[data-uji=tabel-rombel] tbody tr'

test.describe('Daftar rombel', () => {
  test('urut naik berdasarkan ID secara bawaan', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    await buatRombel(request, sekolah.id)
    await buatRombel(request, sekolah.id)
    await buatRombel(request, sekolah.id)

    await page.goto('/rombel')
    await tampilkanSemuaBaris(page)
    const id = await page.locator(`${barisRombel} td:first-child`).allInnerTexts()
    expect(id.length).toBeGreaterThanOrEqual(3)
    expect(id).toEqual([...id].sort())
  })

  test('pencarian DataTables memfilter nama rombel', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const kata = tag('Cari')
    await buatRombel(request, sekolah.id, { namaRombel: `${kata} A` })
    await buatRombel(request, sekolah.id, { namaRombel: `${kata} B` })
    await buatRombel(request, sekolah.id)

    await page.goto('/rombel')
    await cariTabel(page, kata)
    await expect(page.locator(barisRombel)).toHaveCount(2)
  })

  test('filter status menampilkan rombel aktif atau ditutup saja', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const kata = tag('Status')
    await buatRombel(request, sekolah.id, { namaRombel: `${kata} Aktif` })
    const tutup = await buatRombel(request, sekolah.id, { namaRombel: `${kata} Tutup` })
    await ubahRombelApi(request, tutup.id, { status: 'DITUTUP' })

    await page.goto('/rombel')
    await cariTabel(page, kata)
    await expect(page.locator(barisRombel)).toHaveCount(2)

    await page.locator('#filter-status').selectOption('DITUTUP')
    await expect(page.locator(barisRombel)).toHaveCount(1)
    await expect(page.locator(barisRombel).first()).toContainText('Ditutup')

    await page.locator('#filter-status').selectOption('AKTIF')
    await expect(page.locator(barisRombel)).toHaveCount(1)
    await expect(page.locator(barisRombel).first()).toContainText('Aktif')
  })

  test('filter rentang kuota minimum dan maksimum', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const kata = tag('Kuota')
    await buatRombel(request, sekolah.id, { namaRombel: `${kata} Kecil`, kuotaPenerima: 7 })
    await buatRombel(request, sekolah.id, { namaRombel: `${kata} Sedang`, kuotaPenerima: 25 })
    await buatRombel(request, sekolah.id, { namaRombel: `${kata} Besar`, kuotaPenerima: 42 })

    await page.goto('/rombel')
    await cariTabel(page, kata)
    await expect(page.locator(barisRombel)).toHaveCount(3)

    await page.getByLabel('Kuota minimum').fill('10')
    await expect(page.locator(barisRombel)).toHaveCount(2)
    await expect(page.locator('[data-uji=tabel-rombel]')).not.toContainText('Kecil')

    await page.getByLabel('Kuota maksimum').fill('30')
    await expect(page.locator(barisRombel)).toHaveCount(1)
    await expect(page.locator(barisRombel).first()).toContainText('Sedang')

    await page.getByLabel('Kuota minimum').fill('')
    await expect(page.locator(barisRombel)).toHaveCount(2)
    await expect(page.locator('[data-uji=tabel-rombel]')).not.toContainText('Besar')

    await page.getByLabel('Kuota minimum').fill('50')
    await expect(page.getByText('Data tidak ditemukan').first()).toBeVisible()
  })

  test('tombol Reset mengosongkan filter status dan kuota', async ({ page }) => {
    await page.goto('/rombel')
    await page.locator('#filter-status').selectOption('DITUTUP')
    await page.getByLabel('Kuota minimum').fill('5')
    await page.getByLabel('Kuota maksimum').fill('9')
    await page.getByRole('button', { name: 'Reset' }).click()
    await expect(page.locator('#filter-status')).toHaveValue('')
    await expect(page.getByLabel('Kuota minimum')).toHaveValue('')
    await expect(page.getByLabel('Kuota maksimum')).toHaveValue('')
  })

  test('mengurutkan kolom kuota lewat header tabel', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const kata = tag('Urut')
    await buatRombel(request, sekolah.id, { namaRombel: `${kata} 1`, kuotaPenerima: 30 })
    await buatRombel(request, sekolah.id, { namaRombel: `${kata} 2`, kuotaPenerima: 5 })
    await buatRombel(request, sekolah.id, { namaRombel: `${kata} 3`, kuotaPenerima: 18 })

    await page.goto('/rombel')
    await cariTabel(page, kata)
    await page.getByRole('button', { name: /^Kuota:/ }).click()
    const kuota = (await page.locator(`${barisRombel} td:nth-child(5)`).allInnerTexts()).map(Number)
    expect(kuota).toEqual([5, 18, 30])
  })

  test('tombol Detail membuka halaman detail rombel', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const rombel = await buatRombel(request, sekolah.id)
    await page.goto('/rombel')
    await cariTabel(page, rombel.namaRombel)
    await page.locator(barisRombel).getByRole('link', { name: 'Detail' }).click()
    await expect(page).toHaveURL(new RegExp(`/rombel/${rombel.id}$`))
  })
})

test.describe('Detail rombel', () => {
  test('menampilkan data rombel dan penerima yang berjalan', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const rombel = await buatRombel(request, sekolah.id, { kuotaPenerima: 12, tingkat: 5 })
    const pengaju = await buatPenerima(request, rombel.id)
    await penerimaAktif(request, rombel.id)

    await page.goto(`/rombel/${rombel.id}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(rombel.namaRombel)
    await expect(page.getByRole('link', { name: sekolah.namaSekolah })).toBeVisible()
    await expect(page.getByText('2 terisi dari 12 (sisa 10)')).toBeVisible()
    await expect(page.locator('[data-uji=tabel-penerima-rombel] tbody tr')).toHaveCount(2)
    await expect(page.locator('[data-uji=tabel-penerima-rombel]')).toContainText(pengaju.nisn)
  })

  test('rombel tanpa penerima menampilkan keadaan kosong', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const rombel = await buatRombel(request, sekolah.id)
    await page.goto(`/rombel/${rombel.id}`)
    await expect(page.getByText('Belum ada penerima manfaat')).toBeVisible()
  })

  test('tombol Tambah Penerima membawa id rombel ke form penerima', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const rombel = await buatRombel(request, sekolah.id)
    await page.goto(`/rombel/${rombel.id}`)
    await page.getByRole('link', { name: 'Tambah Penerima' }).click()
    await expect(page).toHaveURL(new RegExp(`/penerima/create\\?rombelId=${rombel.id}$`))
    await expect(page.getByLabel('Rombel')).toBeDisabled()
    await expect(page.getByLabel('Rombel')).toHaveValue(rombel.id)
  })

  test('rombel penuh atau ditutup tidak menawarkan Tambah Penerima', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const penuh = await buatRombel(request, sekolah.id, { kuotaPenerima: 1 })
    await buatPenerima(request, penuh.id)
    await page.goto(`/rombel/${penuh.id}`)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Tambah Penerima' })).toHaveCount(0)

    const tutup = await buatRombel(request, sekolah.id)
    await ubahRombelApi(request, tutup.id, { status: 'DITUTUP' })
    await page.goto(`/rombel/${tutup.id}`)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Tambah Penerima' })).toHaveCount(0)
  })

  test('rombel yang tidak ada menampilkan pesan dan tombol kembali', async ({ page }) => {
    await page.goto('/rombel/RBL9999')
    await expect(page.getByText('Rombel tidak ditemukan')).toBeVisible()
    await page.getByRole('button', { name: 'Kembali' }).click()
    await expect(page).toHaveURL(/\/rombel$/)
  })
})

test.describe('Form tambah rombel', () => {
  test('menolak isian tidak valid', async ({ page }) => {
    await page.goto('/rombel/create')
    await page.getByRole('button', { name: 'Simpan' }).click()
    await expect(page.getByText('Sekolah wajib dipilih.')).toBeVisible()
    await expect(page.getByText('Nama rombel wajib diisi.')).toBeVisible()
    await expect(page.getByText('Tingkat harus antara 1 sampai 12.')).toBeVisible()
    await expect(page.getByText('Format tahun ajaran 2026/2027.')).toBeVisible()
    await expect(page.getByText('Kuota harus lebih dari 0.')).toBeVisible()
  })

  test('tingkat di luar 1 sampai 12 dan tahun ajaran tidak berurutan ditolak', async ({ page }) => {
    await page.goto('/rombel/create')
    await page.getByLabel('Tingkat (1-12)').fill('13')
    await page.getByLabel('Tahun ajaran').fill('2026/2028')
    await page.getByLabel('Kuota penerima').fill('0')
    await page.getByRole('button', { name: 'Simpan' }).click()
    await expect(page.getByText('Tingkat harus antara 1 sampai 12.')).toBeVisible()
    await expect(page.getByText('Tahun akhir harus satu tahun setelah tahun awal.')).toBeVisible()
    await expect(page.getByText('Kuota harus lebih dari 0.')).toBeVisible()
  })

  test('dropdown sekolah hanya berisi sekolah aktif', async ({ page, request }) => {
    const aktif = await buatSekolah(request)
    const nonaktif = await buatSekolah(request)
    await nonaktifkanSekolahApi(request, nonaktif.id)

    await page.goto('/rombel/create')
    const pilihan = page.locator('#sekolahId option')
    await expect.poll(async () => pilihan.count()).toBeGreaterThan(1)
    await expect(page.locator('#sekolahId')).toContainText(aktif.namaSekolah)
    await expect(page.locator('#sekolahId')).not.toContainText(nonaktif.namaSekolah)
  })

  test('menyimpan rombel baru lewat tombol Tambah Rombel di detail sekolah', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const nama = tag('Kelas Baru ')
    await page.goto(`/sekolah/${sekolah.id}`)
    await page.getByRole('link', { name: 'Tambah Rombel' }).click()

    await page.getByLabel('Nama rombel').fill(nama)
    await page.getByLabel('Tingkat (1-12)').fill('6')
    await page.getByLabel('Tahun ajaran').fill('2026/2027')
    await page.getByLabel('Kuota penerima').fill('28')
    await page.getByRole('button', { name: 'Simpan' }).click()

    await expect(page.getByRole('dialog')).toContainText('Rombel baru berhasil ditambahkan.')
    await page.getByRole('dialog').getByRole('button', { name: 'Lihat detail' }).click()
    await expect(page).toHaveURL(/\/rombel\/RBL\d{4}$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(nama)
    await expect(page.getByText('0 terisi dari 28 (sisa 28)')).toBeVisible()
  })

  test('menyimpan rombel dengan memilih sekolah dari dropdown', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const nama = tag('Kelas Pilih ')
    await page.goto('/rombel/create')
    await expect.poll(async () => page.locator('#sekolahId option').count()).toBeGreaterThan(1)
    await page.locator('#sekolahId').selectOption(sekolah.id)
    await page.getByLabel('Nama rombel').fill(nama)
    await page.getByLabel('Tingkat (1-12)').fill('2')
    await page.getByLabel('Tahun ajaran').fill('2026/2027')
    await page.getByLabel('Kuota penerima').fill('15')
    await page.getByRole('button', { name: 'Simpan' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Lihat detail' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(nama)
    await expect(page.getByRole('link', { name: sekolah.namaSekolah })).toBeVisible()
  })
})

test.describe('Form ubah rombel', () => {
  test('nama dan tahun ajaran terkunci, kuota dan status bisa diubah', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const rombel = await buatRombel(request, sekolah.id, { kuotaPenerima: 20 })
    await page.goto(`/rombel/${rombel.id}/update`)

    await expect(page.getByLabel('Nama rombel')).toBeDisabled()
    await expect(page.getByLabel('Tahun ajaran')).toBeDisabled()
    await expect(page.getByLabel('Kuota penerima')).toHaveValue('20')
    await expect(page.locator('#status')).toHaveValue('AKTIF')
  })

  test('mengubah kuota tanpa menutup rombel tidak meminta konfirmasi', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const rombel = await buatRombel(request, sekolah.id, { kuotaPenerima: 20 })
    await page.goto(`/rombel/${rombel.id}/update`)
    await expect(page.getByLabel('Kuota penerima')).toHaveValue('20')
    await page.getByLabel('Kuota penerima').fill('35')
    await page.getByRole('button', { name: 'Simpan' }).click()

    await expect(page.getByRole('dialog')).toContainText('Rombel berhasil diperbarui.')
    await page.getByRole('dialog').getByRole('button', { name: 'Lihat detail' }).click()
    await expect(page.getByText('0 terisi dari 35 (sisa 35)')).toBeVisible()
  })

  test('kuota di bawah jumlah penerima terdaftar ditolak', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const rombel = await buatRombel(request, sekolah.id, { kuotaPenerima: 10 })
    await buatPenerima(request, rombel.id)
    await buatPenerima(request, rombel.id)
    await buatPenerima(request, rombel.id)
    await page.goto(`/rombel/${rombel.id}/update`)
    await expect(page.getByLabel('Kuota penerima')).toHaveValue('10')
    await page.getByLabel('Kuota penerima').fill('2')
    await page.getByRole('button', { name: 'Simpan' }).click()
    await expect(page.getByText('Kuota tidak boleh kurang dari 3 penerima yang sudah terdaftar.')).toBeVisible()
  })

  test('batal pada konfirmasi tutup rombel tidak mengubah apa pun', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const rombel = await buatRombel(request, sekolah.id)
    await page.goto(`/rombel/${rombel.id}/update`)
    await expect(page.locator('#status')).toHaveValue('AKTIF')
    await page.locator('#status').selectOption('DITUTUP')
    await page.getByRole('button', { name: 'Simpan' }).click()

    const modal = page.getByRole('dialog')
    await expect(modal).toContainText('Tutup rombel?')
    await modal.getByRole('button', { name: 'Batal' }).click()
    await expect(modal).toHaveCount(0)
    expect((await ambilDetailRombelApi(request, rombel.id)).status).toBe('AKTIF')
  })

  test('menutup rombel menonaktifkan semua penerima yang berjalan', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const rombel = await buatRombel(request, sekolah.id)
    const diajukan = await buatPenerima(request, rombel.id)
    const aktif = await penerimaAktif(request, rombel.id)

    await page.goto(`/rombel/${rombel.id}/update`)
    await expect(page.locator('#status')).toHaveValue('AKTIF')
    await page.locator('#status').selectOption('DITUTUP')
    await page.getByRole('button', { name: 'Simpan' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Ya, tutup rombel' }).click()

    await expect(page.getByRole('dialog')).toContainText('Rombel berhasil diperbarui.')
    await page.getByRole('dialog').getByRole('button', { name: 'Lihat detail' }).click()
    await expect(page.locator('.pasangan__item', { hasText: 'Status' }).first()).toContainText('Ditutup')
    await expect(page.getByText('Belum ada penerima manfaat')).toBeVisible()

    expect((await ambilDetailPenerimaApi(request, diajukan.id)).status).toBe('NONAKTIF')
    expect((await ambilDetailPenerimaApi(request, aktif.id)).status).toBe('NONAKTIF')
  })

  test('rombel yang sudah ditutup tidak bisa diaktifkan kembali', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const rombel = await buatRombel(request, sekolah.id)
    await ubahRombelApi(request, rombel.id, { status: 'DITUTUP' })
    await page.goto(`/rombel/${rombel.id}/update`)
    await expect(page.locator('#status')).toHaveValue('DITUTUP')
    await page.locator('#status').selectOption('AKTIF')
    await page.getByRole('button', { name: 'Simpan' }).click()
    await expect(page.locator('[data-uji=galat-form]')).toContainText('tidak dapat diaktifkan kembali')
  })

  test('rombel yang tidak ada menampilkan pesan', async ({ page }) => {
    await page.goto('/rombel/RBL9999/update')
    await expect(page.getByText('Rombel tidak ditemukan')).toBeVisible()
  })
})
