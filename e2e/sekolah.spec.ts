import { expect, test } from '@playwright/test'
import {
  angkaAcak,
  buatRombel,
  buatSekolah,
  isiWilayah,
  nonaktifkanSekolahApi,
  tag,
} from './api'

const barisSekolah = '[data-uji=tabel-sekolah] tbody tr'

test.describe('Daftar sekolah', () => {
  test('pencarian nama menampilkan sekolah yang cocok', async ({ page, request }) => {
    const kata = tag('Cari')
    const a = await buatSekolah(request, { namaSekolah: `${kata} Alpha` })
    await buatSekolah(request, { namaSekolah: `${kata} Beta` })
    await buatSekolah(request)

    await page.goto('/sekolah')
    await page.getByLabel('Cari nama atau NPSN').fill(kata)
    await expect(page.locator(barisSekolah)).toHaveCount(2)
    await expect(page.locator(barisSekolah).first()).toContainText(kata)

    await page.getByLabel('Cari nama atau NPSN').fill(a.npsn)
    await expect(page.locator(barisSekolah)).toHaveCount(1)
    await expect(page.locator(barisSekolah).first()).toContainText(`${kata} Alpha`)
  })

  test('filter jenjang dan status mitra bekerja bersama pencarian', async ({ page, request }) => {
    const kata = tag('Filter')
    await buatSekolah(request, { namaSekolah: `${kata} SD`, jenjang: 'SD' })
    await buatSekolah(request, { namaSekolah: `${kata} SMP`, jenjang: 'SMP' })
    const nonaktif = await buatSekolah(request, { namaSekolah: `${kata} SMA`, jenjang: 'SMA_SMK' })
    await nonaktifkanSekolahApi(request, nonaktif.id)

    await page.goto('/sekolah')
    await page.getByLabel('Cari nama atau NPSN').fill(kata)
    await expect(page.locator(barisSekolah)).toHaveCount(3)

    await page.getByLabel('Jenjang').selectOption('SMP')
    await expect(page.locator(barisSekolah)).toHaveCount(1)
    await expect(page.locator(barisSekolah).first()).toContainText('SMP')

    await page.getByLabel('Jenjang').selectOption('')
    await page.getByLabel('Status mitra').selectOption('NONAKTIF')
    await expect(page.locator(barisSekolah)).toHaveCount(1)
    await expect(page.locator(barisSekolah).first()).toContainText('Nonaktif')

    await page.getByLabel('Status mitra').selectOption('AKTIF')
    await expect(page.locator(barisSekolah)).toHaveCount(2)
  })

  test('tombol reset mengosongkan semua filter', async ({ page, request }) => {
    const kata = tag('Reset')
    await buatSekolah(request, { namaSekolah: `${kata} X` })
    await page.goto('/sekolah')
    await page.getByLabel('Cari nama atau NPSN').fill(kata)
    await page.getByLabel('Jenjang').selectOption('SMP')
    await expect(page.getByText('Data tidak ditemukan')).toBeVisible()

    await page.getByRole('button', { name: 'Reset' }).click()
    await expect(page.getByLabel('Cari nama atau NPSN')).toHaveValue('')
    await expect(page.getByLabel('Jenjang')).toHaveValue('')
    await expect(page.locator(barisSekolah).first()).toBeVisible()
  })

  test('pencarian tanpa hasil menampilkan keadaan kosong', async ({ page }) => {
    await page.goto('/sekolah')
    await page.getByLabel('Cari nama atau NPSN').fill(`tidak-ada-${angkaAcak(8)}`)
    await expect(page.getByText('Data tidak ditemukan').first()).toBeVisible()
    await expect(page.locator(barisSekolah)).toHaveCount(0)
  })

  test('tombol Detail membuka halaman detail sekolah', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    await page.goto('/sekolah')
    await page.getByLabel('Cari nama atau NPSN').fill(sekolah.npsn)
    await expect(page.locator(barisSekolah)).toHaveCount(1)
    await page.locator(barisSekolah).getByRole('link', { name: 'Detail' }).click()
    await expect(page).toHaveURL(new RegExp(`/sekolah/${sekolah.id}$`))
  })

  test('tombol Tambah Sekolah membuka form', async ({ page }) => {
    await page.goto('/sekolah')
    await page.getByRole('link', { name: 'Tambah Sekolah' }).click()
    await expect(page).toHaveURL(/\/sekolah\/create$/)
  })
})

test.describe('Detail sekolah', () => {
  test('menampilkan data lengkap dan rombel kosong', async ({ page, request }) => {
    const sekolah = await buatSekolah(request, { jenjang: 'SMP' })
    await page.goto(`/sekolah/${sekolah.id}`)

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(sekolah.namaSekolah)
    await expect(page.getByText(`NPSN ${sekolah.npsn}`)).toBeVisible()
    await expect(page.getByText('Budi Santoso')).toBeVisible()
    await expect(page.getByText('0215550001')).toBeVisible()
    await expect(page.getByText('Jl. Margonda Raya 1, Kemiri Muka, Beji, Kota Depok, Jawa Barat')).toBeVisible()
    await expect(page.getByText('Belum ada rombongan belajar')).toBeVisible()
  })

  test('menampilkan daftar rombel milik sekolah', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const rombel = await buatRombel(request, sekolah.id, { kuotaPenerima: 15 })
    await page.goto(`/sekolah/${sekolah.id}`)

    const baris = page.locator('[data-uji=tabel-rombel-sekolah] tbody tr')
    await expect(baris).toHaveCount(1)
    await expect(baris.first()).toContainText(rombel.id)
    await expect(baris.first()).toContainText('0 / 15')
    await baris.first().getByRole('link', { name: 'Detail' }).click()
    await expect(page).toHaveURL(new RegExp(`/rombel/${rombel.id}$`))
  })

  test('tombol Tambah Rombel membawa id sekolah ke form rombel', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    await page.goto(`/sekolah/${sekolah.id}`)
    await page.getByRole('link', { name: 'Tambah Rombel' }).click()
    await expect(page).toHaveURL(new RegExp(`/rombel/create\\?sekolahId=${sekolah.id}$`))
    await expect(page.getByLabel('Sekolah')).toBeDisabled()
    await expect(page.getByLabel('Sekolah')).toHaveValue(sekolah.id)
  })

  test('sekolah yang tidak ada menampilkan pesan dan tombol kembali', async ({ page }) => {
    await page.goto('/sekolah/SKL9999')
    await expect(page.getByText('Sekolah tidak ditemukan')).toBeVisible()
    await page.getByRole('button', { name: 'Kembali' }).click()
    await expect(page).toHaveURL(/\/sekolah$/)
  })

  test('batal pada konfirmasi nonaktifkan tidak mengubah status', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    await page.goto(`/sekolah/${sekolah.id}`)
    await page.getByRole('button', { name: 'Nonaktifkan Mitra' }).click()
    await expect(page.getByRole('dialog')).toContainText('Nonaktifkan mitra?')
    await page.getByRole('dialog').getByRole('button', { name: 'Batal' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Nonaktifkan Mitra' })).toBeVisible()
  })

  test('konfirmasi nonaktifkan mengubah status menjadi Nonaktif', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    await page.goto(`/sekolah/${sekolah.id}`)
    await page.getByRole('button', { name: 'Nonaktifkan Mitra' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Ya, nonaktifkan' }).click()

    await expect(page.locator('.toast')).toContainText('Sekolah berhasil dinonaktifkan sebagai mitra.')
    await expect(page.locator('.pasangan__item', { hasText: 'Status Mitra' })).toContainText('Nonaktif')
    await expect(page.getByRole('button', { name: 'Nonaktifkan Mitra' })).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'Tambah Rombel' })).toHaveCount(0)
  })

  test('sekolah dengan rombel aktif ditolak server saat dinonaktifkan', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    await buatRombel(request, sekolah.id)
    await page.goto(`/sekolah/${sekolah.id}`)
    await page.getByRole('button', { name: 'Nonaktifkan Mitra' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Ya, nonaktifkan' }).click()

    await expect(page.locator('.toast--galat')).toContainText('masih memiliki rombongan belajar berstatus Aktif')
    await expect(page.locator('.pasangan__item', { hasText: 'Status Mitra' })).toContainText('Aktif')
  })
})

test.describe('Form tambah sekolah', () => {
  test('menolak isian kosong dengan pesan per kolom', async ({ page }) => {
    await page.goto('/sekolah/create')
    await page.getByRole('button', { name: 'Simpan' }).click()

    await expect(page.getByText('NPSN harus tepat 8 digit angka.')).toBeVisible()
    await expect(page.getByText('Nama sekolah wajib diisi.')).toBeVisible()
    await expect(page.getByText('Jenjang wajib dipilih.')).toBeVisible()
    await expect(page.getByText('Provinsi, kota, kecamatan, dan desa wajib dipilih.')).toBeVisible()
    await expect(page.getByText('Alamat jalan wajib diisi.')).toBeVisible()
    await expect(page.getByText('Nama kepala sekolah wajib diisi.')).toBeVisible()
    await expect(page.getByText('Telepon sekolah wajib diisi.')).toBeVisible()
    await expect(page.getByText('Tanggal bergabung wajib diisi.')).toBeVisible()
    await expect(page).toHaveURL(/\/sekolah\/create$/)
  })

  test('NPSN selain 8 digit angka ditolak', async ({ page }) => {
    await page.goto('/sekolah/create')
    await page.getByLabel('NPSN').fill('1234')
    await page.getByRole('button', { name: 'Simpan' }).click()
    await expect(page.getByText('NPSN harus tepat 8 digit angka.')).toBeVisible()

    await page.getByLabel('NPSN').fill('abcd1234')
    await page.getByRole('button', { name: 'Simpan' }).click()
    await expect(page.getByText('NPSN harus tepat 8 digit angka.')).toBeVisible()
  })

  test('tanggal bergabung di masa depan ditolak', async ({ page }) => {
    await page.goto('/sekolah/create')
    await page.getByLabel('Tanggal bergabung').fill('2099-01-01')
    await page.getByRole('button', { name: 'Simpan' }).click()
    await expect(page.getByText('Tanggal bergabung tidak boleh di masa depan.')).toBeVisible()
  })

  test('dropdown wilayah bertingkat aktif berurutan dan mereset tingkat di bawahnya', async ({ page }) => {
    await page.goto('/sekolah/create')
    await expect(page.locator('#wilayah-kota')).toBeDisabled()
    await expect(page.locator('#wilayah-kecamatan')).toBeDisabled()
    await expect(page.locator('#wilayah-desa')).toBeDisabled()

    await isiWilayah(page)
    await expect(page.locator('#wilayah-desa')).not.toHaveValue('')

    await page.locator('#wilayah-provinsi').selectOption({ index: 2 })
    await expect(page.locator('#wilayah-kota')).toHaveValue('')
    await expect(page.locator('#wilayah-kecamatan')).toHaveValue('')
    await expect(page.locator('#wilayah-kecamatan')).toBeDisabled()
    await expect(page.locator('#wilayah-desa')).toBeDisabled()
  })

  test('menyimpan sekolah baru lalu membuka detailnya', async ({ page }) => {
    const npsn = angkaAcak(8)
    const nama = tag('SMAN Baru ')
    await page.goto('/sekolah/create')
    await page.getByLabel('NPSN').fill(npsn)
    await page.getByLabel('Nama sekolah').fill(nama)
    await page.getByLabel('Jenjang').selectOption('SMA_SMK')
    await page.getByLabel('Tanggal bergabung').fill('2026-03-01')
    await isiWilayah(page)
    await page.getByLabel('Alamat jalan').fill('Jl. Pendidikan 10')
    await page.getByLabel('Nama kepala sekolah').fill('Siti Aminah')
    await page.getByLabel('Telepon sekolah').fill('0218889990')
    await page.getByRole('button', { name: 'Simpan' }).click()

    const modal = page.getByRole('dialog')
    await expect(modal).toContainText('Sekolah baru berhasil ditambahkan.')
    await modal.getByRole('button', { name: 'Lihat detail' }).click()

    await expect(page).toHaveURL(/\/sekolah\/SKL\d{4}$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(nama)
    await expect(page.getByText(`NPSN ${npsn}`)).toBeVisible()
    await expect(page.getByText('Siti Aminah')).toBeVisible()
    await expect(page.getByText('SMA/SMK')).toBeVisible()
  })

  test('NPSN yang sudah terdaftar menampilkan pesan server di form', async ({ page, request }) => {
    const ada = await buatSekolah(request)
    await page.goto('/sekolah/create')
    await page.getByLabel('NPSN').fill(ada.npsn)
    await page.getByLabel('Nama sekolah').fill('Sekolah Kembar')
    await page.getByLabel('Jenjang').selectOption('SD')
    await page.getByLabel('Tanggal bergabung').fill('2026-03-01')
    await isiWilayah(page)
    await page.getByLabel('Alamat jalan').fill('Jl. A')
    await page.getByLabel('Nama kepala sekolah').fill('Pak A')
    await page.getByLabel('Telepon sekolah').fill('021')
    await page.getByRole('button', { name: 'Simpan' }).click()

    await expect(page.locator('[data-uji=galat-form]')).toContainText(`NPSN ${ada.npsn} sudah terdaftar`)
    await expect(page).toHaveURL(/\/sekolah\/create$/)
  })

  test('tombol Batal kembali ke daftar sekolah', async ({ page }) => {
    await page.goto('/sekolah/create')
    await page.getByRole('link', { name: 'Batal' }).click()
    await expect(page).toHaveURL(/\/sekolah$/)
  })
})

test.describe('Form ubah sekolah', () => {
  test('NPSN terkunci dan data lama terisi', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    await page.goto(`/sekolah/${sekolah.id}/update`)

    await expect(page.getByLabel('NPSN')).toBeDisabled()
    await expect(page.getByLabel('NPSN')).toHaveValue(sekolah.npsn)
    await expect(page.getByLabel('Nama sekolah')).toHaveValue(sekolah.namaSekolah)
    await expect(page.getByLabel('Nama kepala sekolah')).toHaveValue('Budi Santoso')
    await expect(page.getByLabel('Alamat jalan')).toHaveValue('Jl. Margonda Raya 1')
  })

  test('wilayah lama dicocokkan ke daftar wilayah dan tidak hilang', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    await page.goto(`/sekolah/${sekolah.id}/update`)
    await expect(page.locator('#wilayah-provinsi option:checked')).toHaveText('Jawa Barat')
    await expect(page.locator('#wilayah-kota option:checked')).toHaveText('Kota Depok')
  })

  test('mengubah data lalu menyimpan memperbarui halaman detail', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const namaBaru = tag('Nama Baru ')
    await page.goto(`/sekolah/${sekolah.id}/update`)
    await expect(page.getByLabel('Nama sekolah')).toHaveValue(sekolah.namaSekolah)
    await page.getByLabel('Nama sekolah').fill(namaBaru)
    await page.getByLabel('Jenjang').selectOption('SMP')
    await page.getByLabel('Nama kepala sekolah').fill('Kepala Baru')
    await page.getByRole('button', { name: 'Simpan' }).click()

    await expect(page.getByRole('dialog')).toContainText('Data sekolah berhasil diperbarui.')
    await page.getByRole('dialog').getByRole('button', { name: 'Lihat detail' }).click()
    await expect(page).toHaveURL(new RegExp(`/sekolah/${sekolah.id}$`))
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(namaBaru)
    await expect(page.getByText('Kepala Baru')).toBeVisible()
    await expect(page.getByText(`NPSN ${sekolah.npsn}`)).toBeVisible()
  })

  test('menghapus nama sekolah ditolak validasi', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    await page.goto(`/sekolah/${sekolah.id}/update`)
    await expect(page.getByLabel('Nama sekolah')).toHaveValue(sekolah.namaSekolah)
    await page.getByLabel('Nama sekolah').fill('')
    await page.getByRole('button', { name: 'Simpan' }).click()
    await expect(page.getByText('Nama sekolah wajib diisi.')).toBeVisible()
  })

  test('sekolah yang tidak ada menampilkan pesan', async ({ page }) => {
    await page.goto('/sekolah/SKL9999/update')
    await expect(page.getByText('Sekolah tidak ditemukan')).toBeVisible()
  })
})
