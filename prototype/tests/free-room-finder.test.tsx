import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { AppRoutes } from '../src/app/AppRouter'
import { findRooms } from '../src/lib/schedule-source'
import { evaluateInlineConflict } from '../src/features/room-usages/inlineConflict'
import type { AccountPreview } from '../src/manage-fixtures'

const statusOf = (outcome: ReturnType<typeof findRooms>, room: string) => {
  if (!outcome.valid) throw new Error('expected a valid outcome')
  return outcome.results.find((r) => r.room === room)?.status
}

describe('findRooms (single conflict checker)', () => {
  it('splits rooms into free, shared and blocked', () => {
    const shared = findRooms('2026-12-14', '10:00', '11:00')
    expect(statusOf(shared, 'aula')).toBe('shared')
    expect(statusOf(shared, 'rapat')).toBe('free')

    const blocked = findRooms('2026-12-16', '14:00', '16:00')
    expect(statusOf(blocked, 'rapat')).toBe('blocked')
    expect(statusOf(blocked, 'aula')).toBe('free')

    const closed = findRooms('2026-12-19', '10:00', '11:00')
    expect(statusOf(closed, 'aula')).toBe('blocked')
  })

  it('rejects an empty or zero-length range', () => {
    expect(findRooms('2026-12-14', '10:00', '10:00').valid).toBe(false)
    expect(findRooms('2026-12-14', '', '11:00').valid).toBe(false)
    expect(findRooms('', '10:00', '11:00').valid).toBe(false)
  })

  it('checks both days of an overnight session', () => {
    const outcome = findRooms('2026-12-17', '21:00', '01:00')
    expect(outcome.valid && outcome.overnight).toBe(true)
    // Aula ditutup mulai 18 Des 00.00, jadi sesi lewat tengah malam kena di hari kedua.
    expect(statusOf(outcome, 'aula')).toBe('blocked')
    expect(statusOf(outcome, 'rapat')).toBe('free')
    expect(
      evaluateInlineConflict({ room: 'rapat', date: '2026-12-17', start: '21:00', end: '01:00' })
        .kind,
    ).toBe('free')
    expect(
      evaluateInlineConflict({ room: 'aula', date: '2026-12-17', start: '21:00', end: '01:00' })
        .blocked,
    ).toBe(true)
  })
})

async function openFinder(account: AccountPreview) {
  const user = userEvent.setup()
  render(
    <MemoryRouter initialEntries={['/ruangan']}>
      <AppRoutes initialAccount={account} />
    </MemoryRouter>,
  )
  await user.click(await screen.findByRole('button', { name: 'Cari ruangan kosong' }))
  return { user, dialog: await screen.findByRole('dialog', { name: 'Cari ruangan kosong' }) }
}

function fill(dialog: HTMLElement, date: string, start: string, end: string) {
  fireEvent.change(within(dialog).getByLabelText('Tanggal'), { target: { value: date } })
  fireEvent.change(within(dialog).getByLabelText(/Jam mulai/), { target: { value: start } })
  fireEvent.change(within(dialog).getByLabelText(/Jam selesai/), { target: { value: end } })
}

describe('Cari ruangan kosong', () => {
  it('lists free rooms first, then shared, with the fixed campus note', async () => {
    const { dialog } = await openFinder('active')
    fill(dialog, '2026-12-14', '10:00', '11:00')
    const headings = within(dialog)
      .getAllByRole('heading', { level: 3 })
      .map((h) => h.textContent)
    expect(headings).toEqual(['Kosong', 'Bareng rencana lain'])
    expect(
      within(dialog).getByText('Bareng rencana lain', { selector: 'span' }),
    ).toBeInTheDocument()
    expect(
      within(dialog).getByText('Kosong di Orka belum tentu boleh dipakai, cek izin kampus.'),
    ).toBeInTheDocument()
  })

  it('hides blocked rooms until the toggle is used', async () => {
    const { user, dialog } = await openFinder('active')
    fill(dialog, '2026-12-16', '14:00', '16:00')
    expect(within(dialog).queryByText(/Izin disetujui untuk/)).not.toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: /Tampilkan ruangan diblokir/ }))
    expect(within(dialog).getByText(/Izin disetujui untuk BEM/)).toBeInTheDocument()
    expect(
      within(dialog).queryByRole('button', { name: 'Pakai Ruang Rapat Ormawa' }),
    ).not.toBeInTheDocument()
  })

  it('shows an error for an invalid range and accepts an overnight range', async () => {
    const { dialog } = await openFinder('active')
    fill(dialog, '2026-12-14', '10:00', '10:00')
    expect(within(dialog).getByRole('alert')).toHaveTextContent(/tidak boleh sama/)
    fill(dialog, '2026-12-17', '21:00', '01:00')
    expect(within(dialog).queryByRole('alert')).not.toBeInTheDocument()
    expect(within(dialog).getByText(/Lewat tengah malam/)).toBeInTheDocument()
  })

  it('prefills Tambah jadwal with the chosen room, date and time', async () => {
    const { user, dialog } = await openFinder('active')
    fill(dialog, '2026-12-14', '10:00', '11:00')
    await user.click(within(dialog).getByRole('button', { name: 'Pakai Ruang Rapat Ormawa' }))
    expect(await screen.findByDisplayValue('2026-12-14')).toBeInTheDocument()
    expect(screen.getByDisplayValue('10:00')).toBeInTheDocument()
    expect(screen.getByDisplayValue('11:00')).toBeInTheDocument()
  })

  it('shows results to the public without selection buttons', async () => {
    const { dialog } = await openFinder('public')
    fill(dialog, '2026-12-14', '10:00', '11:00')
    expect(within(dialog).getByRole('heading', { name: 'Kosong' })).toBeInTheDocument()
    expect(within(dialog).queryByRole('button', { name: /Pakai/ })).not.toBeInTheDocument()
  })

  it('is reachable from the + Ruangan chip in Tambah jadwal', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/jadwalku']}>
        <AppRoutes initialAccount="active" />
      </MemoryRouter>,
    )
    await user.click(await screen.findByRole('button', { name: /Tambah jadwal/ }))
    const modal = await screen.findByRole('dialog')
    await user.click(within(modal).getByRole('button', { name: /\+ Ruangan/ }))
    await user.click(within(modal).getByRole('button', { name: 'Cari ruangan kosong' }))
    expect(await screen.findByRole('dialog', { name: 'Cari ruangan kosong' })).toBeInTheDocument()
  })
})
