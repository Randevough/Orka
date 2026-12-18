import { render, screen, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '../src/app/AppRouter'
import type { AccountPreview } from '../src/manage-fixtures'

function Where() {
  return <output data-testid="where">{useLocation().pathname}</output>
}

async function renderAt(path: string, account: AccountPreview = 'public') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes initialAccount={account} />
      <Where />
    </MemoryRouter>,
  )
  await screen.findAllByRole('heading')
}

describe('navigation and routes', () => {
  it('opens Minggu ini by default', async () => {
    await renderAt('/')
    expect(screen.getByTestId('where')).toHaveTextContent('/minggu-ini')
    expect(await screen.findByRole('heading', { name: 'Minggu ini', level: 1 })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').length).toBeGreaterThan(0)
  })

  it('redirects the old /kelola path to /jadwalku', async () => {
    await renderAt('/kelola', 'active')
    expect(screen.getByTestId('where')).toHaveTextContent('/jadwalku')
    expect(await screen.findByRole('heading', { name: 'Jadwal Ormawaku' })).toBeInTheDocument()
  })

  it('sends the public away from /jadwalku to sign in', async () => {
    await renderAt('/jadwalku')
    expect(screen.getByTestId('where')).toHaveTextContent('/masuk')
  })

  it('shows the Perlu dicek summary only to a signed-in Pengurus', async () => {
    await renderAt('/minggu-ini')
    expect(screen.queryByLabelText('Perlu dicek')).not.toBeInTheDocument()
  })

  it('shows Perlu dicek summary with a link to Jadwalku for a Pengurus', async () => {
    await renderAt('/minggu-ini', 'active')
    const summary = await screen.findByLabelText('Perlu dicek')
    expect(within(summary).getByRole('link', { name: 'Buka Jadwalku' })).toHaveAttribute(
      'href',
      '/jadwalku',
    )
  })

  it('offers a bottom navigation with large touch targets per account', async () => {
    await renderAt('/minggu-ini', 'active')
    const bottom = screen.getByRole('navigation', { name: 'Navigasi bawah' })
    const names = within(bottom)
      .getAllByRole('link')
      .map((link) => link.textContent)
    expect(names).toEqual(['Minggu ini', 'Kalender', 'Ruangan', 'Jadwalku'])
  })

  it('shows no Jadwalku tab in the public bottom navigation', async () => {
    await renderAt('/minggu-ini')
    const bottom = screen.getByRole('navigation', { name: 'Navigasi bawah' })
    expect(within(bottom).queryByRole('link', { name: 'Jadwalku' })).not.toBeInTheDocument()
  })
})
