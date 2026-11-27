import { expect, test, type Page } from '@playwright/test'

const roles = ['ADMIN', 'PETUGAS_SPPG', 'AHLI_GIZI', 'OPERATOR_SEKOLAH']
const accounts = roles.map((role) => ({
  role,
  id: `U-${role}`,
  nama: `Dummy ${role}`,
  username: `dummy_${role.toLowerCase()}`,
  token: `header.${Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600, role })).toString('base64url')}.signature`,
}))
const headers = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, content-type',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
}

async function mockServices(page: Page) {
  const state = {
    attempts: [] as string[],
    rejectedUsername: '',
    waitForLogin: Promise.resolve(),
    supplierRequests: [] as { role: string; status: string | null }[],
  }

  await page.route(
    (url) => ['8080', '8084'].includes(url.port),
    async (route) => {
      const request = route.request()
      if (request.method() === 'OPTIONS') {
        await route.fulfill({ status: 204, headers })
        return
      }
      const url = new URL(request.url())
      let data: unknown = []
      let status = 200
      let message = 'OK'

      if (url.pathname === '/api/auth/login') {
        const { username, password } = request.postDataJSON()
        expect(password).toBe('ProfileDummy123!')
        state.attempts.push(username)
        await state.waitForLogin
        data = accounts.find((account) => account.username === username)
        if (!data || state.rejectedUsername === username) {
          status = 401
          message = 'Akun dummy belum tersedia.'
        }
      } else {
        const account = accounts.find(
          ({ token }) => request.headers().authorization === `Bearer ${token}`,
        )
        expect(account).toBeDefined()
        if (url.pathname === '/api/auth/me') data = account
        if (url.pathname === '/api/pemasok' && account) {
          state.supplierRequests.push({
            role: account.role,
            status: url.searchParams.get('status'),
          })
          data = [
            {
              id: 'SUP0001',
              nama: `Pemasok ${account.role}`,
              alamat: 'Jalan Merdeka',
              telepon: '0215551234',
              email: null,
              status: 'AKTIF',
            },
          ]
        }
      }

      await route.fulfill({
        status,
        headers,
        json: { status, message, timestamp: '2026-11-26T08:30:00+07:00', data },
      })
    },
  )

  return state
}

function switcher(page: Page) {
  return page.getByRole('button', { name: /^Ganti akun/u })
}

function accountMenu(page: Page) {
  return page.getByRole('dialog').filter({ hasText: 'Ganti akun dummy' })
}

async function chooseAccount(page: Page, role: string) {
  await switcher(page).click()
  await accountMenu(page).getByRole('button', { name: role }).click()
}

test('ganti akun memperbarui akses dan data sambil mempertahankan filter pada halaman yang sama', async ({
  page,
}) => {
  const state = await mockServices(page)
  await page.goto('/mbg4/pemasok?source=nav#konten-utama')
  await expect(page.getByRole('heading', { name: 'Masuk ke SIMBG' })).toBeVisible()
  await chooseAccount(page, 'Admin')
  await expect(page).toHaveURL(/\/mbg4\/pemasok\?source=nav#konten-utama$/u)

  const status = page.getByLabel('Filter status pemasok')
  const addSupplier = page.getByRole('link', { name: 'Tambah Pemasok Baru' })
  await status.selectOption('AKTIF')
  await expect(addSupplier).toBeVisible()
  await expect(page.getByRole('cell', { name: 'Pemasok ADMIN', exact: true })).toBeVisible()

  await chooseAccount(page, 'Petugas SPPG')
  await expect(switcher(page)).toHaveAccessibleName('Ganti akun Petugas SPPG')
  await expect(page).toHaveURL(/\/mbg4\/pemasok\?source=nav#konten-utama$/u)
  await expect(status).toHaveValue('AKTIF')
  await expect(addSupplier).toBeHidden()
  await expect(page.getByRole('cell', { name: 'Pemasok PETUGAS_SPPG', exact: true })).toBeVisible()
  await expect(page.getByRole('cell', { name: 'Pemasok ADMIN', exact: true })).toBeHidden()
  expect(state.supplierRequests.at(-1)).toEqual({ role: 'PETUGAS_SPPG', status: 'AKTIF' })

  await page.reload()
  await expect(switcher(page)).toHaveAccessibleName('Ganti akun Petugas SPPG')
  await expect(page.getByRole('cell', { name: 'Pemasok PETUGAS_SPPG', exact: true })).toBeVisible()

  await chooseAccount(page, 'Admin')
  await addSupplier.click()
  await expect(page).toHaveURL(/\/mbg4\/pemasok\/tambah$/u)
  await chooseAccount(page, 'Ahli Gizi')
  await expect(page).toHaveURL(/\/mbg4\/pemakaian$/u)
  await expect(page.getByRole('link', { name: 'Pemasok', exact: true })).toBeHidden()

  await chooseAccount(page, 'Operator Sekolah')
  await expect(page).toHaveURL('/')
  await expect(switcher(page)).toHaveAccessibleName('Ganti akun Operator Sekolah')
})

test('pill bisa dipakai dengan keyboard pada layar kecil dan kegagalan login mempertahankan akun aktif', async ({
  page,
}) => {
  const state = await mockServices(page)
  await page.setViewportSize({ width: 320, height: 500 })
  await page.goto('/')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await expect(switcher(page)).toBeInViewport()

  await switcher(page).focus()
  await page.keyboard.press('Enter')
  const dialog = accountMenu(page)
  await expect(dialog).toBeInViewport()
  await expect(dialog.getByRole('button', { name: 'Admin', exact: true })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(switcher(page)).toHaveAccessibleName('Ganti akun Admin')
  await expect(switcher(page)).toBeFocused()

  state.rejectedUsername = 'dummy_ahli_gizi'
  const loginGate = Promise.withResolvers<void>()
  state.waitForLogin = loginGate.promise
  try {
    await chooseAccount(page, 'Ahli Gizi')
    await expect(dialog.getByRole('button', { name: 'Petugas SPPG' })).toBeDisabled()
    await expect(dialog.getByRole('button', { name: 'Ahli Gizi' })).toBeDisabled()
    await expect.poll(() => state.attempts).toEqual(['dummy_admin', 'dummy_ahli_gizi'])
  } finally {
    loginGate.resolve()
  }
  await expect(dialog.getByRole('alert')).toHaveText('Akun dummy belum tersedia.')
  await expect(switcher(page)).toHaveAccessibleName('Ganti akun Admin')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})
