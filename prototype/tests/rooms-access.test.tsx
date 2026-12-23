import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { AppRoutes } from '../src/app/AppRouter'
import type { AccountPreview } from '../src/manage-fixtures'

describe('/ruangan booking access', () => {
  it.each(['unverified', 'revoked', 'admin'] as AccountPreview[])(
    'hides the booking action for %s',
    async (account) => {
      render(
        <MemoryRouter initialEntries={['/ruangan']}>
          <AppRoutes initialAccount={account} />
        </MemoryRouter>,
      )
      await screen.findByRole('button', { name: 'Cari ruangan kosong' })
      expect(screen.queryByRole('button', { name: 'Catat pemakaian ruangan' })).toBeNull()
      expect(screen.queryByRole('button', { name: 'Masuk sebagai pengurus' })).toBeNull()
    },
  )

  it('shows it for an active pengurus', async () => {
    render(
      <MemoryRouter initialEntries={['/ruangan']}>
        <AppRoutes initialAccount="active" />
      </MemoryRouter>,
    )
    expect(
      await screen.findByRole('button', { name: 'Catat pemakaian ruangan' }),
    ).toBeInTheDocument()
  })
})
