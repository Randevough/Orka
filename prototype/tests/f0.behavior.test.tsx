import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { AppRoutes } from '../src/app/AppRouter'
import { MonthCalendar } from '../src/features/MonthCalendar'
import { calendarFixtures } from '../src/calendar-fixtures'
import { evaluateInlineConflict } from '../src/features/room-usages/InlineConflictBanner'
import { ToastProvider } from '../src/lib/toast'
import { ProgramDrawer } from '../src/features/programs/ProgramDrawer'
import { reviewPrograms } from '../src/timeline-scenarios'

describe('Phase 0 Routing', () => {
  it('redirects / to /kalender and renders 12-month summary', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>,
    )
    expect(await screen.findByRole('heading', { name: /Satu kalender/i })).toBeInTheDocument()
    expect(screen.getByText('September')).toBeInTheDocument()
    expect(screen.getByText('Agustus')).toBeInTheDocument()
  })

  it('renders NotFoundPage for invalid /kalender/:bulan and unknown routes', async () => {
    render(
      <MemoryRouter initialEntries={['/kalender/2026-99']}>
        <AppRoutes />
      </MemoryRouter>,
    )
    expect(
      await screen.findByRole('heading', { name: /Halaman tidak ditemukan/i }),
    ).toBeInTheDocument()
  })

  it('redirects unauthenticated /kelola to /masuk', async () => {
    render(
      <MemoryRouter initialEntries={['/kelola']}>
        <AppRoutes initialAccount="public" />
      </MemoryRouter>,
    )
    expect(await screen.findByRole('heading', { name: /Masuk ke Orka/i })).toBeInTheDocument()
  })
})

describe('Jadwal Ormawaku & Unified Form', () => {
  it('defaults to Daftar Agenda, toggles to Kalender Bulanan, and supports 1-click Masih jalan + toast', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/kelola']}>
        <AppRoutes initialAccount="active" />
      </MemoryRouter>,
    )

    expect(
      await screen.findByRole('heading', { name: /Daftar Agenda kronologis/i }),
    ).toBeInTheDocument()
    expect(screen.getByRole('region', { name: /Perlu dicek/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Konfirmasi semua/i })).toBeInTheDocument()

    // 1-click Masih jalan -> toast without Tinjau step
    const masihJalanButtons = screen.getAllByRole('button', { name: /Masih jalan/i })
    await user.click(masihJalanButtons[0])
    expect(screen.getByRole('status')).toHaveTextContent(/diperpanjang 7 hari/i)

    // Toggle to Kalender Bulanan
    await user.click(screen.getByRole('button', { name: /Kalender Bulanan/i }))
    expect(
      screen.getByRole('heading', { name: /Kalender Bulanan · Hima A Contoh/i }),
    ).toBeInTheDocument()
  })

  it('opens unified + Tambah jadwal form, expands optional room toggle, and saves directly with toast', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/kelola']}>
        <AppRoutes initialAccount="active" />
      </MemoryRouter>,
    )

    await user.click(await screen.findByRole('button', { name: /Tambah jadwal/i }))
    const dialog = screen.getByRole('dialog')
    await user.type(within(dialog).getByLabelText(/Nama proker/i), 'Festival Kampus')

    const roomToggle = within(dialog).getByLabelText(/Sekalian catat ruangan\?/i)
    await user.click(roomToggle)
    expect(
      within(dialog).getByText(/Tersimpan sebagai pemakaian ruangan terpisah/i),
    ).toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: /Simpan proker/i }))
    expect(screen.getByRole('status')).toHaveTextContent(/Festival Kampus/i)
  })
})

describe('Inline Conflict Rules (Q-04, Q-07, D-48)', () => {
  it('treats adjacent half-open intervals [start, end) as non-overlapping and blocks approved/closed slots', () => {
    // 15:00-17:00 adjacent to BEM approved 13:00-15:00 -> free
    const adjacent = evaluateInlineConflict({
      room: 'rapat',
      date: '2026-11-18',
      start: '15:00',
      end: '17:00',
    })
    expect(adjacent.blocked).toBe(false)
    expect(adjacent.kind).toBe('free')

    // Overlapping BEM approved 13:00-15:00 -> blocked
    const approvedConflict = evaluateInlineConflict({
      room: 'rapat',
      date: '2026-11-18',
      start: '14:00',
      end: '16:00',
    })
    expect(approvedConflict.blocked).toBe(true)
    expect(approvedConflict.kind).toBe('approved')
    expect(approvedConflict.waContactLabel).toContain('WhatsApp')

    // Overlapping UKM Seni pending 08:00-12:00 -> warning only (not blocked)
    const pendingConflict = evaluateInlineConflict({
      room: 'aula',
      date: '2026-11-16',
      start: '10:00',
      end: '11:00',
    })
    expect(pendingConflict.blocked).toBe(false)
    expect(pendingConflict.kind).toBe('pending')

    // Closed room Aula on 2026-11-21 -> blocked
    const closed = evaluateInlineConflict({
      room: 'aula',
      date: '2026-11-21',
      start: '09:00',
      end: '11:00',
    })
    expect(closed.blocked).toBe(true)
    expect(closed.kind).toBe('closed')
  })
})

describe('ProgramDrawer Smart Impact Detection & 1-Click Terlaksana', () => {
  it('saves non-schedule edits directly and triggers impact confirmation for risky session changes', async () => {
    const user = userEvent.setup()
    let closed = false
    render(
      <ToastProvider>
        <ProgramDrawer
          program={reviewPrograms.closure}
          canEdit
          onClose={() => {
            closed = true
          }}
        />
      </ToastProvider>,
    )

    // 1-click Tandai terlaksana (Q-12)
    const markButtons = screen.getAllByRole('button', { name: /Tandai terlaksana/i })
    await user.click(markButtons[0])
    expect(screen.getByText('Terlaksana')).toBeInTheDocument()

    // Non-schedule edit saves directly without impact dialog
    await user.clear(screen.getByLabelText(/Nama proker/i))
    await user.type(screen.getByLabelText(/Nama proker/i), 'Lokakarya tiga sesi revisi')
    await user.click(screen.getByRole('button', { name: /Simpan perubahan/i }))
    expect(closed).toBe(true)
  })

  it('opens mandatory impact confirmation when canceling remaining activities with linked rooms', async () => {
    const user = userEvent.setup()
    render(
      <ToastProvider>
        <ProgramDrawer program={reviewPrograms.closure} canEdit onClose={() => {}} />
      </ToastProvider>,
    )

    await user.click(screen.getByRole('button', { name: /Aksi lanjutan proker/i }))
    await user.click(screen.getByRole('menuitem', { name: /Batalkan seluruh proker/i }))
    expect(
      screen.getByRole('heading', { name: /Tinjau dampak pemakaian ruangan/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Konfirmasi dampak wajib/i)).toBeInTheDocument()
  })
})

describe('MonthCalendar Filter Focus Fix (P1)', () => {
  function FilterHarness() {
    const [filter, setFilter] = useState<'all' | 'hima'>('all')
    const fixture = calendarFixtures[`2026/2027/Oktober/${filter}`]
    return (
      <MonthCalendar
        name="Oktober"
        year="2026"
        fixture={fixture}
        orgIds={['bem', 'hima']}
        controls={
          <button
            type="button"
            onClick={() => setFilter((prev) => (prev === 'all' ? 'hima' : 'all'))}
          >
            Ubah filter ({filter})
          </button>
        }
        onBack={() => {}}
        onOpen={() => {}}
      />
    )
  }

  it('keeps focus on the filter trigger when ormawa filter changes', async () => {
    const user = userEvent.setup()
    render(<FilterHarness />)

    const filterBtn = screen.getByRole('button', { name: /Ubah filter/i })
    filterBtn.focus()
    expect(document.activeElement).toBe(filterBtn)

    await user.click(filterBtn)
    expect(filterBtn).toHaveTextContent('Ubah filter (hima)')
    expect(document.activeElement).toBe(filterBtn)
  })
})
