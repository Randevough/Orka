import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import { AppRoutes } from '../src/app/AppRouter'
import { AccessProvider } from '../src/app/AccessContext'
import { ToastProvider } from '../src/lib/toast'
import { UnifiedScheduleModal } from '../src/features/room-usages/UnifiedScheduleModal'
import { freeSlotsFor } from '../src/lib/schedule-source'
import { pickParam, shareablePath, withParams } from '../src/lib/url-state'
import type { AccountPreview } from '../src/manage-fixtures'

function Where() {
  const location = useLocation()
  return <output data-testid="where">{location.pathname + location.search}</output>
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

function renderConflictModal(account: AccountPreview, room: 'aula' | 'rapat', start: string) {
  render(
    <AccessProvider initialAccount={account}>
      <ToastProvider>
        <UnifiedScheduleModal
          initialMode="room"
          prefill={{
            room,
            date: room === 'rapat' ? '2026-12-16' : '2026-12-14',
            start,
            end: '16:00',
          }}
          onClose={() => {}}
        />
      </ToastProvider>
    </AccessProvider>,
  )
}

afterEach(() => vi.restoreAllMocks())

describe('WhatsApp coordination links', () => {
  it('shows no WhatsApp link to the public', () => {
    renderConflictModal('public', 'rapat', '14:00')
    expect(screen.getByText(/Beririsan dengan izin yang sudah disetujui/)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Chat WhatsApp/ })).not.toBeInTheDocument()
  })

  it('gives a signed-in Pengurus a safe wa.me link with an Indonesian message and no phone text', () => {
    renderConflictModal('active', 'rapat', '14:00')
    const link = screen.getByRole('link', { name: 'Chat WhatsApp BEM' })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    const url = new URL(link.getAttribute('href') as string)
    expect(url.origin).toBe('https://wa.me')
    expect(url.searchParams.get('text')).toMatch(/^Halo pengurus BEM, kami dari Hima A\./)
    expect(document.body.textContent).not.toMatch(/\d{9,}/)
  })

  it('omits the link when the other ormawa has no consented contact', () => {
    renderConflictModal('active', 'aula', '10:00')
    expect(screen.queryByRole('link', { name: /Chat WhatsApp/ })).not.toBeInTheDocument()
  })
})

describe('shareable URL state', () => {
  it('redirects a shared calendar link to the matching view and keeps the filter', async () => {
    await renderAt('/kalender?tampilan=timeline&ormawa=hima')
    expect(screen.getByTestId('where')).toHaveTextContent('/timeline?ormawa=hima')
  })

  it('opens the month view from a shared link', async () => {
    await renderAt('/kalender?tampilan=bulan&bulan=2026-12')
    expect(screen.getByTestId('where')).toHaveTextContent('/kalender/2026-12')
  })

  it('falls back to the year view and all ormawa for invalid params', async () => {
    await renderAt('/kalender?tampilan=zzz&ormawa=<script>')
    expect(screen.getByTestId('where')).toHaveTextContent(/^\/kalender$/)
    const tabs = screen.getByRole('group', { name: 'Tampilan kalender proker' })
    expect(within(tabs).getByRole('button', { name: /Setahun/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('reads week, room and ormawa from the room board URL', async () => {
    await renderAt('/ruangan?minggu=2026-12-21&ruangan=rapat&ormawa=hima')
    expect(screen.getByRole('combobox', { name: /Rentang minggu/i })).toHaveTextContent(
      /21–27 Des 2026/,
    )
    expect(screen.getByRole('combobox', { name: /Filter ruangan/i })).toHaveTextContent(
      /Ruang Rapat/,
    )
  })

  it('falls back to defaults for invalid room board params', async () => {
    await renderAt('/ruangan?minggu=2099-01-01&ruangan=gudang&ormawa=x')
    expect(screen.getByRole('combobox', { name: /Rentang minggu/i })).toHaveTextContent(
      /14–20 Des 2026/,
    )
    expect(screen.getByRole('combobox', { name: /Filter ruangan/i })).toHaveTextContent(
      /Semua ruangan/,
    )
  })

  it('writes filter changes back to the URL', async () => {
    const user = userEvent.setup()
    await renderAt('/ruangan')
    await user.click(screen.getByRole('button', { name: /Minggu berikutnya/i }))
    expect(screen.getByTestId('where')).toHaveTextContent('minggu=2026-12-21')
  })

  it('copies a link without dev flags or private data and shares a text summary to WhatsApp', async () => {
    const user = userEvent.setup()
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)
    await renderAt('/kalender?ormawa=hima&dev=1&now=2026-01-01', 'active')

    await user.click(screen.getByRole('button', { name: 'Bagikan' }))
    await user.click(screen.getByRole('menuitem', { name: 'Salin tautan' }))
    const copied = await navigator.clipboard.readText()
    const url = new URL(copied)
    expect(url.pathname).toBe('/kalender')
    expect([...url.searchParams.keys()].sort()).toEqual(['ormawa', 'tampilan'])
    expect(copied).not.toMatch(/dev|now|active|akun/i)

    await user.click(screen.getByRole('button', { name: 'Bagikan' }))
    await user.click(screen.getByRole('menuitem', { name: 'Bagikan ke WhatsApp' }))
    const target = new URL(open.mock.calls[0][0] as string)
    expect(target.origin + target.pathname).toBe('https://wa.me/')
    expect(target.searchParams.get('text')).toContain(copied)
  })

  it('url-state helpers drop unknown values and unshareable keys', () => {
    expect(pickParam('x', ['a', 'b'] as const, 'a')).toBe('a')
    expect(pickParam('b', ['a', 'b'] as const, 'a')).toBe('b')
    expect(
      withParams(
        new URLSearchParams('ormawa=hima'),
        { ormawa: 'all' },
        { ormawa: 'all' },
      ).toString(),
    ).toBe('')
    expect(shareablePath('/ruangan', '?ruangan=aula&dev=1&token=abc')).toBe('/ruangan?ruangan=aula')
  })
})

describe('room board', () => {
  it('lists free slots from the single schedule source', () => {
    expect(freeSlotsFor('aula', '2026-12-19').closed).toBe(true)
    const free = freeSlotsFor('rapat', '2026-12-16')
    expect(free.closed).toBe(false)
    expect(free.slots.some((s) => s.start < '13:00' && s.end <= '13:00')).toBe(true)
    expect(free.slots.every((s) => s.end > s.start)).toBe(true)
  })

  it('opens the schedule form prefilled when a Pengurus taps a free slot', async () => {
    const user = userEvent.setup()
    await renderAt('/ruangan', 'active')
    const board = screen.getByRole('region', { name: 'Papan ruangan' })
    const slot = within(board).getAllByRole('button', { name: /Jam kosong/ })[0]
    const label = slot.getAttribute('aria-label') as string
    const [, start] = /(\d{2})\.(\d{2})–/.exec(label) as RegExpExecArray
    await user.click(slot)
    expect(await screen.findByDisplayValue(new RegExp(`^${start}:`))).toBeInTheDocument()
  })

  it('shows free slots to the public without booking buttons', async () => {
    await renderAt('/ruangan')
    const board = screen.getByRole('region', { name: 'Papan ruangan' })
    expect(within(board).queryByRole('button', { name: /Jam kosong/ })).not.toBeInTheDocument()
    expect(board.textContent).toMatch(/\d{2}\.\d{2}–\d{2}\.\d{2}/)
  })
})

describe('shareablePath validation', () => {
  it('drops impossible calendar values', () => {
    expect(shareablePath('/ruangan', '?minggu=2026-99-99&ruangan=aula')).toBe(
      '/ruangan?ruangan=aula',
    )
    expect(shareablePath('/ruangan', '?minggu=2026-02-31')).toBe('/ruangan')
    expect(shareablePath('/kalender', '?bulan=2026-99&tampilan=bulan')).toBe(
      '/kalender?tampilan=bulan',
    )
    expect(shareablePath('/ruangan', '?minggu=2026-12-14')).toBe('/ruangan?minggu=2026-12-14')
  })

  it('drops invalid values on allowed keys', () => {
    expect(
      shareablePath(
        '/ruangan',
        '?ormawa=%3Cscript%3E&ruangan=gudang&minggu=besok&bulan=2026-13&tampilan=x',
      ),
    ).toBe('/ruangan')
    expect(shareablePath('/kalender', '?ormawa=hima&bulan=2026-12&tampilan=bulan')).toBe(
      '/kalender?ormawa=hima&bulan=2026-12&tampilan=bulan',
    )
  })
})
