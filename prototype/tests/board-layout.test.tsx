import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { AppRoutes } from '../src/app/AppRouter'
import { ROOMS, ROOM_IDS } from '../src/room-catalog'
import { usageExamples } from '../src/room-fixtures'
import { roomClosures } from '../src/lib/schedule-source'
import { shareablePath } from '../src/lib/url-state'
import type { AccountPreview } from '../src/manage-fixtures'
import { useViewport } from './viewport'

async function renderAt(path: string, account: AccountPreview = 'public') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes initialAccount={account} />
    </MemoryRouter>,
  )
  await screen.findAllByRole('heading')
}

describe('room catalog', () => {
  it('has twelve unique rooms and keeps the legacy ids', () => {
    expect(ROOMS).toHaveLength(12)
    expect(new Set(ROOM_IDS).size).toBe(12)
    expect(ROOM_IDS).toEqual(expect.arrayContaining(['aula', 'rapat']))
    expect(ROOMS.find((room) => room.id === 'aula')?.name).toBe('Aula Utama')
    expect(ROOMS.find((room) => room.id === 'rapat')?.name).toBe('Ruang Rapat Ormawa')
  })

  it('only seeds usages and closures for known rooms', () => {
    for (const usage of usageExamples) expect(ROOM_IDS).toContain(usage.room)
    expect(roomClosures).toHaveLength(3)
    for (const closure of roomClosures) expect(ROOM_IDS).toContain(closure.room)
  })
})

describe('shareablePath hari', () => {
  it('drops an impossible date', () => {
    expect(shareablePath('/ruangan', '?hari=2026-99-99')).not.toContain('hari=')
  })

  it('keeps a real date', () => {
    expect(shareablePath('/ruangan', '?hari=2026-12-19')).toContain('hari=2026-12-19')
  })

  it('drops a date outside the week named by minggu', () => {
    expect(shareablePath('/ruangan', '?minggu=2026-12-14&hari=2027-01-20')).not.toContain('hari=')
    expect(shareablePath('/ruangan', '?minggu=2026-12-14&hari=2026-12-16')).toContain(
      'hari=2026-12-16',
    )
  })
})

describe('navbar login', () => {
  useViewport(1280)

  it('shows one "Masuk sebagai pengurus" button to the public, none on the ruangan header', async () => {
    await renderAt('/ruangan')
    expect(screen.getAllByRole('button', { name: 'Masuk sebagai pengurus' })).toHaveLength(1)
    const banner = document.querySelector('.site-header') as HTMLElement
    expect(within(banner).getByRole('button', { name: 'Masuk sebagai pengurus' })).toBeVisible()
  })

  it('shows no pengurus login to a signed-in Pengurus', async () => {
    await renderAt('/ruangan', 'active')
    expect(screen.queryByRole('button', { name: 'Masuk sebagai pengurus' })).not.toBeInTheDocument()
  })
})

describe('Minggu ini on desktop', () => {
  useViewport(1280)

  it('renders seven day columns with closure chips', async () => {
    await renderAt('/minggu-ini')
    const board = screen.getByRole('list', { name: 'Papan tujuh hari' })
    expect(within(board).getAllByRole('heading', { level: 2 })).toHaveLength(7)
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument()
    expect(
      within(board).getAllByRole('list', { name: 'Penutupan ruangan' }).length,
    ).toBeGreaterThan(0)
  })
})

describe('Minggu ini on mobile', () => {
  useViewport(390)

  it('shows day pills with tabpanels instead of the seven-column board', async () => {
    const user = userEvent.setup()
    await renderAt('/minggu-ini')
    expect(screen.queryByRole('list', { name: 'Papan tujuh hari' })).not.toBeInTheDocument()
    const tabs = screen.getAllByRole('tab')
    expect(tabs).toHaveLength(7)
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
    await user.click(tabs[1])
    expect(tabs[1]).toHaveAttribute('aria-selected', 'true')
    expect(tabs[0]).toHaveAttribute('aria-selected', 'false')
  })
})

describe('Papan ruangan on desktop', () => {
  useViewport(1280)

  it('lists all twelve rooms, marks the closed Aula and a full Futsal day', async () => {
    await renderAt('/ruangan?hari=2026-12-19')
    const board = screen.getByRole('region', { name: 'Papan ruangan' })
    for (const room of ROOMS)
      expect(within(board).getAllByText(room.name).length).toBeGreaterThan(0)
    expect(
      within(board).getByRole('button', { name: /Aula Utama ditutup.*1 jadwal terdampak/ }),
    ).toBeInTheDocument()
    expect(within(board).getByText('Penuh')).toBeInTheDocument()
  })
})

describe('Papan ruangan on mobile', () => {
  useViewport(390)

  it('shows twelve cards, filters to free rooms, and opens a room sheet', async () => {
    const user = userEvent.setup()
    await renderAt('/ruangan?hari=2026-12-18')
    const board = screen.getByRole('region', { name: 'Papan ruangan' })
    const cards = within(board).getAllByRole('button', { name: /Buka jadwal\.$/ })
    expect(cards).toHaveLength(12)

    const toggle = within(board).getByRole('button', { name: 'Hanya yang kosong' })
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(within(board).getAllByRole('button', { name: /Buka jadwal\.$/ }).length).toBeLessThan(12)
    await user.click(toggle)

    await user.click(
      within(board).getByRole('button', { name: /^Lab Komputer 1, .*Buka jadwal\.$/ }),
    )
    const sheet = await screen.findByRole('dialog')
    expect(within(sheet).getByText('Jam kosong')).toBeInTheDocument()
    expect(within(sheet).getByText('Pelatihan Excel anggota')).toBeInTheDocument()
  })
})
