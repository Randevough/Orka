import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { AppRoutes } from '../src/app/AppRouter'

describe('Admin tabs', () => {
  it('lets the main admin reach every section', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <AppRoutes initialAccount="admin" />
      </MemoryRouter>,
    )
    const group = await screen.findByRole('group', { name: 'Bagian Admin' })
    const buttons = Array.from(group.querySelectorAll('button'))
    expect(buttons).toHaveLength(7)
    for (const b of buttons) {
      await user.click(b)
      expect(b).toHaveAttribute('aria-pressed', 'true')
    }
  })
})
