import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import {
  aktivasiApi,
  ambilDetailPenerimaApi,
  ambilPetugas,
  angkaAcak,
  buatPenerima,
  buatRombel,
  buatSekolah,
  cariTabel,
  nonaktifkanPenerimaApi,
  penerimaAktif,
  tag,
  tampilkanSemuaBaris,
  tolakApi,
  ubahRombelApi,
  verifikasiApi,
} from './api'

const barisPenerima = '[data-uji=tabel-penerima] tbody tr'

async function siapkanRombel(request: Parameters<typeof buatSekolah>[0], kuota = 20) {
  const sekolah = await buatSekolah(request)
  const rombel = await buatRombel(request, sekolah.id, { kuotaPenerima: kuota })
  return { sekolah, rombel }
}

function statusDetail(page: import('@playwright/test').Page) {
  return page.locator('.pasangan__item', { hasText: 'Status' }).first()
}

test.describe('Daftar penerima', () => {
  test('urut dari pengajuan terbaru secara bawaan', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const kata = tag('Urut')
    const pertama = await buatPenerima(request, rombel.id, { nama: `${kata} Pertama` })
    const kedua = await buatPenerima(request, rombel.id, { nama: `${kata} Kedua` })
    const ketiga = await buatPenerima(request, rombel.id, { nama: `${kata} Ketiga` })

    await page.goto('/penerima')
    await cariTabel(page, kata)
    await expect(page.locator(barisPenerima)).toHaveCount(3)
    const id = await page.locator(`${barisPenerima} td:first-child`).allInnerTexts()
    expect(id).toEqual([ketiga.id, kedua.id, pertama.id])
  })

  test('filter status dan kondisi khusus', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const kata = tag('Filter')
    await buatPenerima(request, rombel.id, { nama: `${kata} Diajukan` })
    const ditolak = await buatPenerima(request, rombel.id, { nama: `${kata} Ditolak` })
    await tolakApi(request, ditolak.id)
    await buatPenerima(request, rombel.id, {
      nama: `${kata} Alergi`,
      kondisiKhusus: 'ALERGI_MAKANAN',
      keterangan: 'Alergi kacang',
    })

    await page.goto('/penerima')
    await cariTabel(page, kata)
    await expect(page.locator(barisPenerima)).toHaveCount(3)

    await page.locator('#filter-status').selectOption('DITOLAK')
    await expect(page.locator(barisPenerima)).toHaveCount(1)
    await expect(page.locator(barisPenerima).first()).toContainText('Ditolak')

    await page.locator('#filter-status').selectOption('')
    await page.locator('#filter-kondisi').selectOption('ALERGI_MAKANAN')
    await expect(page.locator(barisPenerima)).toHaveCount(1)
    await expect(page.locator(barisPenerima).first()).toContainText('Alergi Makanan')
  })

  test('pencarian DataTables bisa memakai NISN', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const dicari = await buatPenerima(request, rombel.id)
    await buatPenerima(request, rombel.id)
    await page.goto('/penerima')
    await cariTabel(page, dicari.nisn)
    await expect(page.locator(barisPenerima)).toHaveCount(1)
    await expect(page.locator(barisPenerima).first()).toContainText(dicari.nama)
  })

  test('data tidak ditemukan saat pencarian tanpa hasil', async ({ page }) => {
    await page.goto('/penerima')
    await cariTabel(page, `tidak-ada-${angkaAcak(8)}`)
    await expect(page.getByText('Data tidak ditemukan').first()).toBeVisible()
  })

  test('tombol Reset dan tombol pintasan di kepala halaman', async ({ page }) => {
    await page.goto('/penerima')
    await page.locator('#filter-status').selectOption('AKTIF')
    await page.getByRole('button', { name: 'Reset' }).click()
    await expect(page.locator('#filter-status')).toHaveValue('')

    await page.getByRole('link', { name: 'Statistik' }).click()
    await expect(page).toHaveURL(/\/penerima\/statistik$/)
    await page.goto('/penerima')
    await page.getByRole('link', { name: 'Tambah Penerima' }).click()
    await expect(page).toHaveURL(/\/penerima\/create$/)
    await page.goto('/penerima')
    await page.getByRole('link', { name: 'Antrian Verifikasi' }).click()
    await expect(page).toHaveURL(/\/penerima\/antrian-verifikasi$/)
  })

  test('daftar lebih dari satu halaman bisa berpindah halaman', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request, 30)
    const kata = tag('Halaman')
    for (let i = 0; i < 12; i += 1) {
      await buatPenerima(request, rombel.id, { nama: `${kata} ${i}` })
    }
    await page.goto('/penerima')
    await cariTabel(page, kata)
    await expect(page.locator(barisPenerima)).toHaveCount(10)
    await page.getByRole('link', { name: 'Berikutnya' }).click()
    await expect(page.locator(barisPenerima)).toHaveCount(2)
    await tampilkanSemuaBaris(page)
    await expect(page.locator(barisPenerima)).toHaveCount(12)
  })
})

test.describe('Form tambah penerima', () => {
  test('menolak isian kosong', async ({ page }) => {
    await page.goto('/penerima/create')
    await page.getByRole('button', { name: 'Simpan' }).click()
    await expect(page.getByText('Rombel wajib dipilih.')).toBeVisible()
    await expect(page.getByText('NISN harus tepat 10 digit angka.')).toBeVisible()
    await expect(page.getByText('Nama wajib diisi.')).toBeVisible()
    await expect(page.getByText('Jenis kelamin wajib dipilih.')).toBeVisible()
    await expect(page.getByText('Tanggal lahir wajib diisi.')).toBeVisible()
  })

  test('tanggal lahir di masa depan dan NISN bukan 10 digit ditolak', async ({ page }) => {
    await page.goto('/penerima/create')
    await page.getByLabel('NISN').fill('12345')
    await page.getByLabel('Tanggal lahir').fill('2099-01-01')
    await page.getByRole('button', { name: 'Simpan' }).click()
    await expect(page.getByText('NISN harus tepat 10 digit angka.')).toBeVisible()
    await expect(page.getByText('Tanggal lahir tidak boleh di masa depan.')).toBeVisible()
  })

  test('kondisi khusus mewajibkan keterangan', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    await page.goto(`/penerima/create?rombelId=${rombel.id}`)
    await expect(page.getByText('(opsional)')).toBeVisible()
    await page.getByLabel('Kondisi khusus').selectOption('DIET_KHUSUS')
    await expect(page.getByText('(wajib)')).toBeVisible()

    await page.getByLabel('NISN').fill(angkaAcak(10))
    await page.getByLabel('Nama lengkap').fill('Tes Keterangan')
    await page.getByLabel('Jenis kelamin').selectOption('P')
    await page.getByLabel('Tanggal lahir').fill('2014-05-05')
    await page.getByRole('button', { name: 'Simpan' }).click()
    await expect(page.getByText('Keterangan wajib diisi jika ada kondisi khusus.')).toBeVisible()
  })

  test('penghitung karakter keterangan berjalan', async ({ page }) => {
    await page.goto('/penerima/create')
    await page.getByLabel(/Keterangan/).fill('halo')
    await expect(page.getByText('4 / 500')).toBeVisible()
  })

  test('dropdown rombel hanya berisi rombel aktif yang masih punya kuota', async ({ page, request }) => {
    const sekolah = await buatSekolah(request)
    const tersedia = await buatRombel(request, sekolah.id, { kuotaPenerima: 5 })
    const penuh = await buatRombel(request, sekolah.id, { kuotaPenerima: 1 })
    await buatPenerima(request, penuh.id)
    const tutup = await buatRombel(request, sekolah.id)
    await ubahRombelApi(request, tutup.id, { status: 'DITUTUP' })

    await page.goto('/penerima/create')
    await expect.poll(async () => page.locator('#rombelId option').count()).toBeGreaterThan(1)
    await expect(page.locator('#rombelId')).toContainText(tersedia.namaRombel)
    await expect(page.locator('#rombelId')).not.toContainText(penuh.namaRombel)
    await expect(page.locator('#rombelId')).not.toContainText(tutup.namaRombel)
  })

  test('menyimpan pengajuan baru berstatus Diajukan dengan riwayat pertama', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const nama = tag('Anak Baru ')
    const nisn = angkaAcak(10)
    await page.goto(`/penerima/create?rombelId=${rombel.id}`)
    await page.getByLabel('NISN').fill(nisn)
    await page.getByLabel('Nama lengkap').fill(nama)
    await page.getByLabel('Jenis kelamin').selectOption('P')
    await page.getByLabel('Tanggal lahir').fill('2014-05-05')
    await page.getByLabel('Kondisi khusus').selectOption('ALERGI_MAKANAN')
    await page.getByLabel(/Keterangan/).fill('Alergi telur')
    await page.getByRole('button', { name: 'Simpan' }).click()

    await expect(page.getByRole('dialog')).toContainText('Pengajuan penerima berhasil dibuat.')
    await page.getByRole('dialog').getByRole('button', { name: 'Lihat detail' }).click()

    await expect(page).toHaveURL(/\/penerima\/PNR\d{4}$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(nama)
    await expect(page.getByText(`NISN ${nisn}`)).toBeVisible()
    await expect(statusDetail(page)).toContainText('Diajukan')
    await expect(page.getByText('Alergi telur')).toBeVisible()
    await expect(page.getByText('Perempuan')).toBeVisible()
    await expect(page.locator('[data-uji=riwayat] li')).toHaveCount(1)
    await expect(page.locator('[data-uji=riwayat]')).toContainText('Pengajuan dibuat')
  })

  test('NISN dengan pengajuan berjalan ditolak server', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const ada = await buatPenerima(request, rombel.id)
    await page.goto(`/penerima/create?rombelId=${rombel.id}`)
    await page.getByLabel('NISN').fill(ada.nisn)
    await page.getByLabel('Nama lengkap').fill('Anak Kembar')
    await page.getByLabel('Jenis kelamin').selectOption('L')
    await page.getByLabel('Tanggal lahir').fill('2014-05-05')
    await page.getByRole('button', { name: 'Simpan' }).click()
    await expect(page.locator('[data-uji=galat-form]')).toContainText('masih memiliki pengajuan berjalan')
  })

  test('mengisi kuota terakhir lalu rombel hilang dari pilihan', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request, 1)
    await page.goto(`/penerima/create?rombelId=${rombel.id}`)
    await page.getByLabel('NISN').fill(angkaAcak(10))
    await page.getByLabel('Nama lengkap').fill('Penghuni Terakhir')
    await page.getByLabel('Jenis kelamin').selectOption('L')
    await page.getByLabel('Tanggal lahir').fill('2014-05-05')
    await page.getByRole('button', { name: 'Simpan' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Lihat detail' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Penghuni Terakhir')

    await page.goto('/penerima/create')
    await expect.poll(async () => page.locator('#rombelId option').count()).toBeGreaterThan(0)
    await expect(page.locator('#rombelId')).not.toContainText(rombel.namaRombel)
  })
})

test.describe('Detail penerima dan tombol aksi per status', () => {
  test('Diajukan: Ubah, Verifikasi, dan Tolak tersedia', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const p = await buatPenerima(request, rombel.id)
    await page.goto(`/penerima/${p.id}`)
    await expect(statusDetail(page)).toContainText('Diajukan')
    await expect(page.getByRole('link', { name: 'Ubah', exact: true })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Verifikasi', exact: true })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Tolak', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Aktivasi', exact: true })).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'Nonaktifkan', exact: true })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Cetak Kartu' })).toHaveCount(0)
  })

  test('Terverifikasi: Aktivasi, Tinjau Ulang, dan Tolak tersedia', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const p = await buatPenerima(request, rombel.id)
    await verifikasiApi(request, p.id)
    await page.goto(`/penerima/${p.id}`)
    await expect(statusDetail(page)).toContainText('Terverifikasi')
    await expect(page.getByRole('button', { name: 'Aktivasi', exact: true })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Tinjau Ulang' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Tolak', exact: true })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Verifikasi', exact: true })).toHaveCount(0)
  })

  test('Aktif: Nonaktifkan, Cetak Kartu, dan Ubah tersedia', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const p = await penerimaAktif(request, rombel.id)
    await page.goto(`/penerima/${p.id}`)
    await expect(statusDetail(page)).toContainText('Aktif')
    await expect(page.getByRole('link', { name: 'Nonaktifkan', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Cetak Kartu' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Ubah', exact: true })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Tolak', exact: true })).toHaveCount(0)
  })

  test('Ditolak dan Nonaktif: tidak ada aksi selain kembali', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const ditolak = await buatPenerima(request, rombel.id)
    await tolakApi(request, ditolak.id)
    const nonaktif = await penerimaAktif(request, rombel.id)
    await nonaktifkanPenerimaApi(request, nonaktif.id)

    for (const p of [ditolak, nonaktif]) {
      await page.goto(`/penerima/${p.id}`)
      await expect(page.getByRole('link', { name: 'Kembali' })).toBeVisible()
      for (const nama of ['Ubah', 'Verifikasi', 'Tolak', 'Nonaktifkan', 'Tinjau Ulang']) {
        await expect(page.getByRole('link', { name: nama, exact: true })).toHaveCount(0)
      }
      await expect(page.getByRole('button', { name: 'Aktivasi', exact: true })).toHaveCount(0)
      await expect(page.getByRole('button', { name: 'Cetak Kartu' })).toHaveCount(0)
    }
  })

  test('menampilkan tautan ke rombel dan sekolah serta petugas verifikasi', async ({ page, request }) => {
    const { sekolah, rombel } = await siapkanRombel(request)
    const p = await penerimaAktif(request, rombel.id)
    const [petugas] = await ambilPetugas(request)
    await page.goto(`/penerima/${p.id}`)
    await expect(page.getByRole('link', { name: rombel.namaRombel })).toHaveAttribute('href', `/rombel/${rombel.id}`)
    await expect(page.getByRole('link', { name: sekolah.namaSekolah })).toHaveAttribute('href', `/sekolah/${sekolah.id}`)
    await expect(page.getByText(`${petugas!.nama} (${petugas!.nip})`)).toBeVisible()
  })

  test('riwayat status tampil berurutan dari awal sampai terbaru', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const p = await penerimaAktif(request, rombel.id)
    await page.goto(`/penerima/${p.id}`)
    const item = page.locator('[data-uji=riwayat] li')
    await expect(item).toHaveCount(3)
    await expect(item.nth(0)).toContainText('Diajukan')
    await expect(item.nth(1)).toContainText('Diajukan → Terverifikasi')
    await expect(item.nth(2)).toContainText('Terverifikasi → Aktif')
  })

  test('penerima yang tidak ada menampilkan pesan dan tombol kembali', async ({ page }) => {
    await page.goto('/penerima/PNR9999')
    await expect(page.getByText('Penerima tidak ditemukan')).toBeVisible()
    await page.getByRole('button', { name: 'Kembali' }).click()
    await expect(page).toHaveURL(/\/penerima$/)
  })
})

test.describe('Verifikasi, aktivasi, dan perubahan status', () => {
  test('verifikasi wajib memilih petugas dan mengisi catatan', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const p = await buatPenerima(request, rombel.id)
    await page.goto(`/penerima/${p.id}/verifikasi`)
    await page.getByRole('button', { name: 'Verifikasi', exact: true }).click()
    await expect(page.getByText('Petugas verifikasi wajib dipilih.')).toBeVisible()
    await expect(page.getByText('Catatan verifikasi wajib diisi.')).toBeVisible()
  })

  test('verifikasi berhasil mengubah status dan mencatat petugas', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const p = await buatPenerima(request, rombel.id)
    const petugas = await ambilPetugas(request)
    await page.goto(`/penerima/${p.id}/verifikasi`)
    await expect.poll(async () => page.locator('#petugas option').count()).toBeGreaterThan(1)
    await page.locator('#petugas').selectOption(petugas[1]!.id)
    await page.getByLabel('Catatan verifikasi').fill('Dokumen sudah dicek')
    await page.getByRole('button', { name: 'Verifikasi', exact: true }).click()

    await expect(page.getByRole('dialog')).toContainText('Penerima berhasil diverifikasi.')
    await page.getByRole('dialog').getByRole('button', { name: 'Lihat detail' }).click()
    await expect(statusDetail(page)).toContainText('Terverifikasi')
    await expect(page.getByText(`${petugas[1]!.nama} (${petugas[1]!.nip})`)).toBeVisible()
    await expect(page.locator('[data-uji=riwayat]')).toContainText('Dokumen sudah dicek')
  })

  test('verifikasi penerima yang bukan Diajukan ditolak server', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const p = await buatPenerima(request, rombel.id)
    await verifikasiApi(request, p.id)
    const petugas = await ambilPetugas(request)
    await page.goto(`/penerima/${p.id}/verifikasi`)
    await expect.poll(async () => page.locator('#petugas option').count()).toBeGreaterThan(1)
    await page.locator('#petugas').selectOption(petugas[0]!.id)
    await page.getByLabel('Catatan verifikasi').fill('Coba lagi')
    await page.getByRole('button', { name: 'Verifikasi', exact: true }).click()
    await expect(page.locator('[data-uji=galat-form]')).toContainText('berstatus DIAJUKAN')
  })

  test('batal pada konfirmasi aktivasi tidak mengubah status', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const p = await buatPenerima(request, rombel.id)
    await verifikasiApi(request, p.id)
    await page.goto(`/penerima/${p.id}`)
    await page.getByRole('button', { name: 'Aktivasi', exact: true }).click()
    await expect(page.getByRole('dialog')).toContainText('Aktivasi penerima?')
    await page.getByRole('dialog').getByRole('button', { name: 'Batal' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(statusDetail(page)).toContainText('Terverifikasi')
  })

  test('konfirmasi aktivasi mengubah status menjadi Aktif dan membuka tombol kartu', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const p = await buatPenerima(request, rombel.id)
    await verifikasiApi(request, p.id)
    await page.goto(`/penerima/${p.id}`)
    await page.getByRole('button', { name: 'Aktivasi', exact: true }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Ya, aktivasi' }).click()

    await expect(page.locator('.toast')).toContainText('Penerima berhasil diaktivasi.')
    await expect(statusDetail(page)).toContainText('Aktif')
    await expect(page.getByRole('button', { name: 'Cetak Kartu' })).toBeVisible()
    await expect(page.locator('[data-uji=riwayat] li')).toHaveCount(3)
  })

  test('tolak wajib alasan dan mengubah status menjadi Ditolak', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const p = await buatPenerima(request, rombel.id)
    await page.goto(`/penerima/${p.id}/tolak`)
    await page.getByRole('button', { name: 'Tolak', exact: true }).click()
    await expect(page.getByText('Alasan penolakan wajib diisi.')).toBeVisible()

    await page.getByLabel('Alasan penolakan').fill('Data tidak lengkap')
    await page.getByRole('button', { name: 'Tolak', exact: true }).click()
    await expect(page.getByRole('dialog')).toContainText('Pengajuan penerima ditolak.')
    await page.getByRole('dialog').getByRole('button', { name: 'Lihat detail' }).click()
    await expect(statusDetail(page)).toContainText('Ditolak')
    await expect(page.locator('[data-uji=riwayat]')).toContainText('Data tidak lengkap')
  })

  test('tinjau ulang mengembalikan Terverifikasi ke Diajukan', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const p = await buatPenerima(request, rombel.id)
    await verifikasiApi(request, p.id)
    await page.goto(`/penerima/${p.id}/tinjau-ulang`)
    await page.getByRole('button', { name: 'Kembalikan ke Diajukan' }).click()
    await expect(page.getByText('Alasan tinjau ulang wajib diisi.')).toBeVisible()

    await page.getByLabel('Alasan tinjau ulang').fill('Foto dokumen buram')
    await page.getByRole('button', { name: 'Kembalikan ke Diajukan' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Lihat detail' }).click()
    await expect(statusDetail(page)).toContainText('Diajukan')
    await expect(page.locator('[data-uji=riwayat]')).toContainText('Foto dokumen buram')
  })

  test('nonaktifkan penerima aktif wajib alasan', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const p = await penerimaAktif(request, rombel.id)
    await page.goto(`/penerima/${p.id}/nonaktifkan`)
    await page.getByRole('button', { name: 'Nonaktifkan', exact: true }).click()
    await expect(page.getByText('Alasan penonaktifan wajib diisi.')).toBeVisible()

    await page.getByLabel('Alasan penonaktifan').fill('Pindah sekolah')
    await page.getByRole('button', { name: 'Nonaktifkan', exact: true }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Lihat detail' }).click()
    await expect(statusDetail(page)).toContainText('Nonaktif')
    await expect(page.locator('[data-uji=riwayat]')).toContainText('Pindah sekolah')
  })

  test('menonaktifkan penerima yang belum aktif ditolak server', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const p = await buatPenerima(request, rombel.id)
    await page.goto(`/penerima/${p.id}/nonaktifkan`)
    await page.getByLabel('Alasan penonaktifan').fill('Coba')
    await page.getByRole('button', { name: 'Nonaktifkan', exact: true }).click()
    await expect(page.locator('[data-uji=galat-form]')).toContainText('berstatus AKTIF')
  })

  test('tombol Batal di form aksi kembali ke detail penerima', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const p = await buatPenerima(request, rombel.id)
    await page.goto(`/penerima/${p.id}/tolak`)
    await page.getByRole('link', { name: 'Batal' }).click()
    await expect(page).toHaveURL(new RegExp(`/penerima/${p.id}$`))
  })

  test('form aksi untuk penerima yang tidak ada menampilkan pesan', async ({ page }) => {
    await page.goto('/penerima/PNR9999/tolak')
    await expect(page.getByText('Penerima tidak ditemukan')).toBeVisible()
  })
})

test.describe('Form ubah penerima', () => {
  test('NISN dan rombel terkunci, data lama terisi', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const p = await buatPenerima(request, rombel.id)
    await page.goto(`/penerima/${p.id}/update`)
    await expect(page.getByLabel('NISN')).toBeDisabled()
    await expect(page.getByLabel('NISN')).toHaveValue(p.nisn)
    await expect(page.getByLabel('Rombel')).toBeDisabled()
    await expect(page.getByLabel('Nama lengkap')).toHaveValue(p.nama)
  })

  test('mengubah penerima Diajukan langsung tersimpan tanpa konfirmasi', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const p = await buatPenerima(request, rombel.id)
    const namaBaru = tag('Nama Ubah ')
    await page.goto(`/penerima/${p.id}/update`)
    await expect(page.getByLabel('Nama lengkap')).toHaveValue(p.nama)
    await page.getByLabel('Nama lengkap').fill(namaBaru)
    await page.getByLabel('Jenis kelamin').selectOption('P')
    await page.getByRole('button', { name: 'Simpan' }).click()

    await expect(page.getByRole('dialog')).toContainText('Data penerima berhasil diperbarui.')
    await page.getByRole('dialog').getByRole('button', { name: 'Lihat detail' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(namaBaru)
    await expect(page.getByText('Perempuan')).toBeVisible()
    await expect(statusDetail(page)).toContainText('Diajukan')
  })

  test('mengubah penerima Aktif meminta konfirmasi lalu kembali ke Diajukan', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const p = await penerimaAktif(request, rombel.id)
    await page.goto(`/penerima/${p.id}/update`)
    await expect(page.getByText('Penerima ini sedang aktif.')).toBeVisible()
    await expect(page.getByLabel('Nama lengkap')).toHaveValue(p.nama)
    await page.getByLabel('Nama lengkap').fill(`${p.nama} Revisi`)
    await page.getByRole('button', { name: 'Simpan' }).click()

    const konfirmasi = page.getByRole('dialog')
    await expect(konfirmasi).toContainText('Simpan perubahan?')
    await konfirmasi.getByRole('button', { name: 'Batal' }).click()
    expect((await ambilDetailPenerimaApi(request, p.id)).status).toBe('AKTIF')

    await page.getByRole('button', { name: 'Simpan' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Ya, simpan' }).click()
    await expect(page.getByRole('dialog')).toContainText('Data penerima berhasil diperbarui.')
    await page.getByRole('dialog').getByRole('button', { name: 'Lihat detail' }).click()
    await expect(statusDetail(page)).toContainText('Diajukan')
    await expect(page.locator('[data-uji=riwayat]')).toContainText('Aktif → Diajukan')
  })

  test('validasi tetap berjalan saat mengubah', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const p = await buatPenerima(request, rombel.id)
    await page.goto(`/penerima/${p.id}/update`)
    await expect(page.getByLabel('Nama lengkap')).toHaveValue(p.nama)
    await page.getByLabel('Nama lengkap').fill('')
    await page.getByLabel('Kondisi khusus').selectOption('DISABILITAS')
    await page.getByRole('button', { name: 'Simpan' }).click()
    await expect(page.getByText('Nama wajib diisi.')).toBeVisible()
    await expect(page.getByText('Keterangan wajib diisi jika ada kondisi khusus.')).toBeVisible()
  })

  test('penerima yang tidak ada menampilkan pesan', async ({ page }) => {
    await page.goto('/penerima/PNR9999/update')
    await expect(page.getByText('Penerima tidak ditemukan')).toBeVisible()
  })
})

test.describe('Kartu penerima PDF', () => {
  test('Cetak Kartu mengunduh Kartu-{id}.pdf yang valid', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const p = await penerimaAktif(request, rombel.id)
    await page.goto(`/penerima/${p.id}`)

    const unduhan = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Cetak Kartu' }).click()
    const berkas = await unduhan
    expect(berkas.suggestedFilename()).toBe(`Kartu-${p.id}.pdf`)

    const jalur = await berkas.path()
    const isi = await readFile(jalur)
    expect(isi.subarray(0, 5).toString()).toBe('%PDF-')
    expect(isi.length).toBeGreaterThan(1000)
  })

  test('data kartu memakai tanggal aktivasi dari detail penerima', async ({ page, request }) => {
    const { rombel } = await siapkanRombel(request)
    const p = await buatPenerima(request, rombel.id)
    await verifikasiApi(request, p.id)
    await aktivasiApi(request, p.id)
    const detail = await ambilDetailPenerimaApi(request, p.id)
    expect(detail.status).toBe('AKTIF')
    await page.goto(`/penerima/${p.id}`)
    await expect(page.locator('.pasangan__item', { hasText: 'Tanggal Aktivasi' })).not.toContainText(/^Tanggal Aktivasi\s*-$/)
  })
})
