import { describe, expect, it } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { AppRoutes } from '../src/app/AppRouter'
import type { AccountPreview } from '../src/manage-fixtures'
import { APP_NOW_ISO, appToday, appMonthParam, addDays, weekStartOf } from '../src/lib/clock'

const LEAKED = /Contoh|akun\.invalid|simulasi|mockup|Pengelola BEM|\b[QD]-\d\d\b|\bPIC\b/i

async function renderRoute(path: string, account: AccountPreview = 'public') {
  const view = render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes initialAccount={account} />
    </MemoryRouter>,
  )
  await screen.findAllByRole('heading')
  return view
}

describe('single app clock', () => {
  it('freezes today at 18 Dec 2026 and derives everything from it', () => {
    expect(APP_NOW_ISO).toBe('2026-12-18T08:00:00+07:00')
    expect(appToday()).toBe('2026-12-18')
    expect(appMonthParam()).toBe('2026-12')
    expect(weekStartOf(appToday())).toBe('2026-12-14')
    expect(addDays(appToday(), 7)).toBe('2026-12-25')
  })

  it('shows the same current week on the rooms page', async () => {
    await renderRoute('/ruangan')
    expect(await screen.findByText(/14–20 Des 2026/)).toBeInTheDocument()
  })
})

describe('copy hygiene per route', () => {
  const routes: [string, AccountPreview][] = [
    ['/kalender', 'public'],
    ['/kalender/2026-12', 'public'],
    ['/timeline', 'public'],
    ['/ruangan', 'public'],
    ['/masuk', 'public'],
    ['/jadwalku', 'active'],
    ['/jadwalku', 'unverified'],
    ['/admin', 'admin'],
  ]
  it.each(routes)('%s as %s has no fixture or internal text', async (path, account) => {
    await renderRoute(path, account)
    expect(document.body.textContent ?? '').not.toMatch(LEAKED)
  })

  it('does not render a simulation card on the login page', async () => {
    await renderRoute('/masuk')
    expect(screen.queryByText(/Ruang uji akses/)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Masuk dengan Google/ })).toBeInTheDocument()
  })
})

describe('roles and routes', () => {
  it('shows Admin nav only for the primary admin, without Jadwal Ormawaku', async () => {
    await renderRoute('/admin', 'admin')
    const nav = screen.getByRole('navigation', { name: 'Navigasi utama' })
    expect(within(nav).getByRole('link', { name: /^Admin$/ })).toBeInTheDocument()
    expect(within(nav).queryByRole('link', { name: /Jadwalku/ })).not.toBeInTheDocument()
  })

  it('hides Admin nav from ormawa accounts', async () => {
    await renderRoute('/jadwalku', 'active')
    const nav = screen.getByRole('navigation', { name: 'Navigasi utama' })
    expect(within(nav).getByRole('link', { name: /Jadwalku/ })).toBeInTheDocument()
    expect(within(nav).queryByRole('link', { name: /^Admin$/ })).not.toBeInTheDocument()
  })

  it('blocks ormawa accounts from /admin', async () => {
    await renderRoute('/admin', 'active')
    expect(await screen.findByText(/Khusus Admin utama/)).toBeInTheDocument()
  })

  it.each(['unverified', 'revoked'] as const)(
    'shows a waiting state instead of forms for %s accounts',
    async (account) => {
      await renderRoute('/jadwalku', account)
      expect(screen.queryByRole('button', { name: /Tambah jadwal/ })).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: /Lihat kalender publik/ })).toBeInTheDocument()
    },
  )

  it('labels the unverified state as waiting for the primary admin', async () => {
    await renderRoute('/jadwalku', 'unverified')
    expect(screen.getByText(/Menunggu verifikasi Admin utama/)).toBeInTheDocument()
  })
})

describe('success feedback matches visible state', () => {
  it('verifying an account in Admin changes its status', async () => {
    const user = userEvent.setup()
    await renderRoute('/admin', 'admin')
    await user.click(screen.getByRole('button', { name: /Ormawa & akses/ }))
    const verify = (await screen.findAllByRole('button', { name: /Verifikasi akun/ }))[0]
    const before = screen.getAllByRole('button', { name: /Verifikasi akun/ }).length
    await user.click(verify)
    await waitFor(() =>
      expect(screen.queryAllByRole('button', { name: /Verifikasi akun/ }).length).toBe(before - 1),
    )
  })

  it('does not offer the removed fake buttons', async () => {
    await renderRoute('/admin', 'admin')
    expect(screen.queryByRole('button', { name: /Verifikasi semua/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Simpan cepat info/ })).not.toBeInTheDocument()
  })

  it('handover dialog uses the new wording', async () => {
    const user = userEvent.setup()
    await renderRoute('/jadwalku', 'active')
    await user.click(await screen.findByRole('button', { name: /Serah terima pengurus/ }))
    expect(
      await screen.findByRole('button', { name: /Keluarkan semua perangkat/ }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/Keamanan akses/)).not.toBeInTheDocument()
  })
})
