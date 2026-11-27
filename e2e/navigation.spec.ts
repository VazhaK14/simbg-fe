import { expect, test, type Page } from '@playwright/test'

const sekolah = {
  id: 'SKL0001',
  npsn: '12345678',
  namaSekolah: 'SD Harapan',
  jenjang: 'SD',
  statusMitra: 'AKTIF',
}

const rombel = {
  id: 'RMB0001',
  sekolahId: sekolah.id,
  namaSekolah: sekolah.namaSekolah,
  namaRombel: 'Kelas 1A',
  tingkat: 1,
  tahunAjaran: '2026/2027',
  kuotaPenerima: 20,
  jumlahPenerimaTerdaftar: 0,
  sisaKuota: 20,
  status: 'AKTIF',
}

const penerima = {
  id: 'PNR0001',
  nama: 'Penerima Contoh',
  nisn: '1234567890',
  sekolahId: sekolah.id,
  namaSekolah: sekolah.namaSekolah,
  rombelId: rombel.id,
  namaRombel: rombel.namaRombel,
  jenisKelamin: 'P',
  kondisiKhusus: 'TIDAK_ADA',
  status: 'DIAJUKAN',
  tanggalPengajuan: '2026-11-20',
  tanggalLahir: '2019-03-14',
  keterangan: null,
  tanggalVerifikasi: null,
  tanggalAktivasi: null,
  petugasVerifikasi: null,
  riwayat: [],
}

async function mockMbg2(page: Page) {
  const timestamp = '2026-11-25T00:00:00Z'
  const audit = { createdAt: timestamp, updatedAt: timestamp }
  const rombelDetail = { ...rombel, ...audit, penerima: [] }
  const responses: Record<string, unknown> = {
    '/home': {
      jumlahSekolahAktif: 1,
      jumlahRombelAktif: 1,
      jumlahPenerimaAktif: 0,
      persentaseKuotaTerpakai: 0,
      jumlahMenungguVerifikasi: 1,
    },
    '/sekolah': [sekolah],
    '/rombel': [rombel],
    '/rombel/tersedia': [rombel],
    '/rombel/create': rombelDetail,
    [`/rombel/${rombel.id}`]: rombelDetail,
    '/penerima/antrian-verifikasi': [],
    [`/penerima/${penerima.id}`]: { ...penerima, ...audit },
    '/petugas': [],
  }

  await page.route(
    (url) => Object.hasOwn(responses, url.pathname.replace(/^\/api(?=\/)/, '')),
    async (route) => {
      const request = route.request()
      if (request.resourceType() !== 'fetch' && request.method() !== 'OPTIONS') {
        await route.fallback()
        return
      }
      const headers = {
        'access-control-allow-origin': '*',
        'access-control-allow-headers': 'content-type',
        'access-control-allow-methods': 'GET, POST, OPTIONS',
      }
      if (request.method() === 'OPTIONS') {
        await route.fulfill({ status: 204, headers })
        return
      }
      const path = new URL(request.url()).pathname.replace(/^\/api(?=\/)/, '')
      await route.fulfill({
        headers,
        json: { status: 200, message: 'OK', timestamp, data: responses[path] },
      })
    },
  )
}

test('landing page connects all five modules and offers sign-in for guests', async ({ page }) => {
  await mockMbg2(page)
  const modules = [
    ['Dapur dan Menu', 'Menu Siklus'],
    ['Sekolah dan Penerima Manfaat', 'Antrian Verifikasi'],
    ['Distribusi Porsi', 'Jadwal Distribusi'],
    ['Pengadaan dan Persediaan', 'Pesanan Pembelian'],
    ['Anggaran', 'Komponen Anggaran'],
  ]
  for (const [index, [name, feature]] of modules.entries()) {
    await page.goto('/')
    await page.getByRole('button', { name: 'Modul SIMBG' }).click()
    await page.getByRole('link', { name: `SIMBG ${index + 1} ${name}`, exact: true }).click()
    if (index === 3) {
      await expect(page).toHaveURL(/\/login\?redirect=/)
      expect(new URL(page.url()).searchParams.get('redirect')).toBe('/mbg4')
      continue
    }
    await expect(page).toHaveURL(new RegExp(`/mbg${index + 1}$`))
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible()
    const nav = page.getByRole('navigation', { name: `Navigasi SIMBG ${index + 1}` })
    await expect(nav.getByRole('link', { name: 'Beranda' })).toHaveAttribute('aria-current', 'page')
    await expect(nav.getByText(feature, { exact: true })).toBeVisible()
    if (index !== 1) {
      await expect(nav.getByText('Belum tersedia').first()).toBeVisible()
      await expect(nav.getByRole('link')).toHaveCount(1)
    }
  }

  await page.goto('/')
  const primaryNav = page.getByRole('navigation', { name: 'Navigasi utama' })
  await expect(primaryNav.getByRole('link', { name: 'Profil', exact: true })).toHaveCount(0)
  await primaryNav.getByRole('link', { name: 'Masuk' }).click()
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByRole('heading', { name: 'Masuk ke SIMBG' })).toBeVisible()
})

test('mobile navbar and module drawer support keyboard, navigation and resize', async ({
  page,
}) => {
  await mockMbg2(page)
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/')
  const primaryNav = page.getByRole('navigation', { name: 'Navigasi utama' })
  await expect(primaryNav.getByRole('link', { name: 'Masuk', exact: true })).toBeVisible()
  await expect(primaryNav.getByRole('link', { name: 'Profil', exact: true })).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  const modules = page.getByRole('button', { name: 'Modul SIMBG' })
  await modules.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog', { name: 'Modul SIMBG' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Modul SIMBG' })).toBeHidden()
  await expect(modules).toBeFocused()
  await page.keyboard.press('Enter')
  await page
    .getByRole('link', { name: 'SIMBG 2 Sekolah dan Penerima Manfaat', exact: true })
    .click()

  const trigger = page.getByRole('button', { name: 'Menu modul' })
  const drawer = page.getByRole('dialog', { name: 'SIMBG 2' })
  await trigger.focus()
  await page.keyboard.press('Enter')
  await expect(drawer).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(drawer).toBeHidden()
  await expect(trigger).toBeFocused()

  await trigger.click()
  await drawer.getByRole('link', { name: 'Sekolah', exact: true }).click()
  await expect(page).toHaveURL(/\/mbg2\/sekolah$/)
  await expect(drawer).toBeHidden()
  await expect(trigger).toBeFocused()

  await trigger.click()
  await expect(drawer).toBeVisible()
  await page.setViewportSize({ width: 1024, height: 800 })
  await expect(drawer).toBeHidden()
  await expect(trigger).toBeHidden()
  await expect(page.getByRole('navigation', { name: 'Navigasi SIMBG 2' })).toBeVisible()
  await page.setViewportSize({ width: 1023, height: 800 })
  await expect(trigger).toBeVisible()
  await expect(drawer).toBeHidden()
})

test('legacy MBG2 routes preserve selections and lead back to canonical pages', async ({
  page,
}) => {
  await mockMbg2(page)
  await page.goto('/sekolah?q=Harapan#data')
  await expect(page).toHaveURL(/\/mbg2\/sekolah\?q=Harapan#data$/)
  const nav = page.getByRole('navigation', { name: 'Navigasi SIMBG 2' })
  await expect(nav.getByRole('link', { name: 'Sekolah', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  )

  await page.goto(`/rombel/create?sekolahId=${sekolah.id}#form`)
  await expect(page).toHaveURL(/\/mbg2\/rombel\/create\?sekolahId=SKL0001#form$/)
  await expect(page.getByLabel('Sekolah', { exact: true })).toHaveValue(sekolah.id)
  await expect(nav.getByRole('link', { name: 'Rombongan Belajar' })).toHaveAttribute(
    'aria-current',
    'location',
  )
  await page.getByLabel('Nama rombel', { exact: true }).fill(rombel.namaRombel)
  await page.getByLabel('Tingkat (1-12)').fill(String(rombel.tingkat))
  await page.getByLabel('Tahun ajaran').fill(rombel.tahunAjaran)
  await page.getByLabel('Kuota penerima', { exact: true }).fill(String(rombel.kuotaPenerima))
  await page.getByRole('button', { name: 'Simpan', exact: true }).click()
  await page
    .getByRole('dialog', { name: 'Berhasil' })
    .getByRole('button', { name: 'Lihat detail' })
    .click()
  await expect(page).toHaveURL(/\/mbg2\/rombel\/RMB0001$/)
  await page.getByRole('link', { name: 'Kembali', exact: true }).click()
  await expect(page).toHaveURL(/\/mbg2\/rombel$/)
  const detail = page.getByRole('link', { name: 'Detail', exact: true })
  await expect(detail).toHaveAttribute('href', '/mbg2/rombel/RMB0001')
  await detail.click()
  await expect(page).toHaveURL(/\/mbg2\/rombel\/RMB0001$/)

  await page.goto(`/penerima/create?rombelId=${rombel.id}`)
  await expect(page.getByLabel('Rombel', { exact: true })).toHaveValue(rombel.id)
  await expect(page).toHaveURL(/\/mbg2\/penerima\/create\?rombelId=RMB0001$/)
  await page.goto(`/penerima/${penerima.id}/verifikasi`)
  await expect(page).toHaveURL(/\/mbg2\/penerima\/PNR0001\/verifikasi$/)
  await expect(nav.getByRole('link', { name: 'Penerima Manfaat', exact: true })).toHaveAttribute(
    'aria-current',
    'location',
  )
  await page.getByRole('link', { name: 'Batal', exact: true }).click()
  await expect(page).toHaveURL(/\/mbg2\/penerima\/PNR0001$/)
  await nav.getByRole('link', { name: 'Antrian Verifikasi' }).click()
  await expect(nav.getByRole('link', { name: 'Antrian Verifikasi' })).toHaveAttribute(
    'aria-current',
    'page',
  )
  await expect(
    nav.getByRole('link', { name: 'Penerima Manfaat', exact: true }),
  ).not.toHaveAttribute('aria-current')
})

test('design system previews the sidebar for each SIMBG module', async ({ page }) => {
  await page.goto('/ds#fondasi')
  const nav = page.getByRole('navigation', { name: 'Bagian design system' })
  await expect(nav.getByRole('link', { name: 'Fondasi' })).toHaveAttribute(
    'aria-current',
    'location',
  )
  await nav.getByRole('link', { name: 'Komponen' }).click()
  await expect(page).toHaveURL(/\/ds#komponen$/)
  await expect(nav.getByRole('link', { name: 'Komponen' })).toHaveAttribute(
    'aria-current',
    'location',
  )

  const picker = page.getByLabel('Pilih modul')
  await expect(page.getByRole('heading', { name: 'Navbar landing page' })).toHaveCount(0)
  await expect(picker).toHaveValue('mbg2')
  await expect(
    page
      .getByRole('navigation', { name: 'Pratinjau sidebar SIMBG 2' })
      .getByRole('link', { name: 'Sekolah', exact: true }),
  ).toHaveAttribute('href', '/mbg2/sekolah')

  const features = [
    'Menu Siklus',
    'Sekolah',
    'Jadwal Distribusi',
    'Pesanan Pembelian',
    'Denda Insiden',
  ]
  for (const [index, feature] of features.entries()) {
    const number = index + 1
    await picker.selectOption(`mbg${number}`)
    const preview = page.getByRole('navigation', { name: `Pratinjau sidebar SIMBG ${number}` })
    await expect(preview.getByRole('link', { name: 'Beranda' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    await expect(preview.getByText(feature, { exact: true })).toBeVisible()
  }

  await page.setViewportSize({ width: 320, height: 800 })
  await picker.selectOption('mbg4')
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  const preview = page.getByRole('navigation', { name: 'Pratinjau sidebar SIMBG 4' })
  await expect(preview.getByRole('link', { name: 'Pesanan Pembelian' })).toHaveAttribute(
    'href',
    '/mbg4/pesanan',
  )
  await preview.getByRole('link', { name: 'Beranda' }).click()
  await expect(page).toHaveURL(/\/login\?redirect=/)
  expect(new URL(page.url()).searchParams.get('redirect')).toBe('/mbg4')
})

test('public landing shows the BGN logo and scrolls to the five module cards', async ({ page }) => {
  await page.goto('/')
  const logo = page.getByAltText('Logo Badan Gizi Nasional')
  await expect(logo).toBeVisible()
  await expect
    .poll(() => logo.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0)
  await page.getByRole('link', { name: 'Jelajahi modul' }).click()
  await expect(page).toHaveURL(/#modul$/)
  await expect(page.getByRole('heading', { name: 'Pilih modul SIMBG' })).toBeInViewport()
  await expect(page.locator('#modul').getByRole('link')).toHaveCount(5)
})
