import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { AppRoutes } from '../src/app/AppRouter'
import { Button, Dialog } from '../src/components/ui'
import { MonthCalendar } from '../src/features/MonthCalendar'
import { calendarFixtures } from '../src/calendar-fixtures'
import { evaluateInlineConflict } from '../src/features/room-usages/inlineConflict'
import { ToastProvider } from '../src/lib/toast'
import { ProgramDrawer } from '../src/features/programs/ProgramDrawer'
import { computeAffectedRoomUsages } from '../src/features/programs/programImpact'
import { ManageMonthlyCalendar } from '../src/features/manage/ManageMonthlyCalendar'
import { archiveProgramDetails, archiveRoomUsages } from '../src/archive-fixtures'
import { OverflowMenu } from '../src/components/ui/OverflowMenu'
import { reviewPrograms } from '../src/timeline-scenarios'

describe('Phase 0 Routing', () => {
  it('redirects / to /minggu-ini and /kalender renders 12-month summary', async () => {
    render(
      <MemoryRouter initialEntries={['/kalender']}>
        <AppRoutes />
      </MemoryRouter>,
    )
    expect(await screen.findByRole('heading', { name: /Kalender Proker/i })).toBeInTheDocument()
    expect(await screen.findByText('September')).toBeInTheDocument()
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
      <MemoryRouter initialEntries={['/jadwalku']}>
        <AppRoutes initialAccount="public" />
      </MemoryRouter>,
    )
    expect(
      await screen.findByRole('heading', { name: /Masuk sebagai pengurus/i }),
    ).toBeInTheDocument()
  })
})

afterEach(() => {
  window.history.pushState({}, '', '/')
})

describe('Jadwal Ormawaku & Unified Form', () => {
  it('defaults to Daftar Agenda, toggles to Kalender Bulanan, and supports 1-click Masih jalan + toast', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/jadwalku']}>
        <AppRoutes initialAccount="active" />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: /Daftar agenda/i })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: /Perlu dicek/i })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /Konfirmasi 2 yang jatuh tempo/i }),
    ).toBeInTheDocument()

    // 1-click Masih jalan -> toast without Tinjau step
    const masihJalanButtons = screen.getAllByRole('button', { name: /Masih jalan/i })
    await user.click(masihJalanButtons[0])
    expect(screen.getByRole('status')).toHaveTextContent(/diperpanjang 7 hari/i)

    // Toggle to Kalender Bulanan
    await user.click(screen.getByRole('button', { name: /Kalender Bulanan/i }))
    expect(screen.getByRole('heading', { name: /Kalender Bulanan · Hima A/i })).toBeInTheDocument()
  })

  it('opens unified + Tambah jadwal form, expands optional room toggle, and saves directly with toast', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/jadwalku']}>
        <AppRoutes initialAccount="active" />
      </MemoryRouter>,
    )

    await user.click(await screen.findByRole('button', { name: /Tambah jadwal/i }))
    const dialog = screen.getByRole('dialog')
    await user.type(within(dialog).getByLabelText(/Nama proker/i), 'Festival Kampus')

    const roomToggle = within(dialog).getByRole('button', { name: /\+ Ruangan/i })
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
      date: '2026-12-16',
      start: '15:00',
      end: '17:00',
    })
    expect(adjacent.blocked).toBe(false)
    expect(adjacent.kind).toBe('free')

    // Overlapping BEM approved 13:00-15:00 -> blocked
    const approvedConflict = evaluateInlineConflict({
      room: 'rapat',
      date: '2026-12-16',
      start: '14:00',
      end: '16:00',
    })
    expect(approvedConflict.blocked).toBe(true)
    expect(approvedConflict.kind).toBe('approved')
    expect(approvedConflict.waMessage).toContain('BEM')

    // Overlapping UKM Seni pending 08:00-12:00 -> warning only (not blocked)
    const pendingConflict = evaluateInlineConflict({
      room: 'aula',
      date: '2026-12-14',
      start: '10:00',
      end: '11:00',
    })
    expect(pendingConflict.blocked).toBe(false)
    expect(pendingConflict.kind).toBe('pending')

    // Closed room Aula across full 2026-12-18..2026-12-20 range -> blocked (P0-4)
    for (const closedDate of ['2026-12-18', '2026-12-19', '2026-12-20']) {
      const closed = evaluateInlineConflict({
        room: 'aula',
        date: closedDate,
        start: '09:00',
        end: '11:00',
      })
      expect(closed.blocked).toBe(true)
      expect(closed.kind).toBe('closed')
    }

    // Outside closure range (Dec 17 & Dec 21) -> allowed
    for (const openDate of ['2026-12-17', '2026-12-21']) {
      const open = evaluateInlineConflict({
        room: 'aula',
        date: openDate,
        start: '09:00',
        end: '11:00',
      })
      expect(open.blocked).toBe(false)
      expect(open.kind).toBe('free')
    }
  })
})

describe('ProgramDrawer Focus, Per-Session Impact & Stale Reload (P0-1, P0-3)', () => {
  it('keeps focus in Nama proker input continuously while typing multiple characters (P0-1)', async () => {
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

    const input = screen.getByLabelText(/Nama proker/i) as HTMLInputElement
    await user.clear(input)
    await user.type(input, 'Lokakarya Baru 2026')
    expect(document.activeElement).toBe(input)
    expect(input.value).toBe('Lokakarya Baru 2026')

    await user.click(screen.getByRole('button', { name: /Simpan perubahan/i }))
    expect(closed).toBe(true)
  })

  it('does NOT flag session 2 Aula when editing session 1 (no room), and flags ONLY session 2 room when editing session 2 (P0-3)', async () => {
    const user = userEvent.setup()
    let closed = false
    const { unmount } = render(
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

    // Edit session 1 (no linked room) -> saves directly without impact dialog
    await user.click(screen.getByRole('button', { name: /Aksi sesi 1/i }))
    await user.click(screen.getByRole('menuitem', { name: /Tunda/i }))
    expect(screen.getByRole('button', { name: /Simpan perubahan/i })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Simpan perubahan/i }))
    expect(closed).toBe(true)
    unmount()

    // Edit session 2 (linked to Aula) -> opens impact dialog with exact count 1
    render(
      <ToastProvider>
        <ProgramDrawer program={reviewPrograms.closure} canEdit onClose={() => {}} />
      </ToastProvider>,
    )
    await user.click(screen.getByRole('button', { name: /Aksi sesi 2/i }))
    await user.click(screen.getByRole('menuitem', { name: /Tunda/i }))
    await user.click(screen.getByRole('button', { name: /Tinjau dampak & simpan/i }))

    expect(
      screen.getByRole('heading', { name: /Tinjau dampak pemakaian ruangan/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Pemakaian ruangan terdampak \(1\)/i)).toBeInTheDocument()
    expect(screen.getByText(/Aula · sesi 2/i)).toBeInTheDocument()
  })

  it('excludes executed sessions and terminal usages on partial cancel and refreshes impact state on stale conflict reload (P0-3)', async () => {
    const user = userEvent.setup()
    window.history.pushState({}, '', '/?dev=1&now=2026-12-27')

    // Unit check: terminal usages are always excluded
    const affectedWithTerminal = computeAffectedRoomUsages({
      sessions: reviewPrograms.partial.occurrences.map((s, idx) => ({
        ...s,
        sessionId: s.id ?? `part-s${idx + 1}`,
      })),
      rooms: reviewPrograms.partial.rooms,
      cancelRemaining: true,
    })
    expect(affectedWithTerminal).toHaveLength(0)

    // Mark session 2 (which owns Aula) as Terlaksana -> partial cancel excludes Aula (0 affected)
    const { unmount } = render(
      <ToastProvider>
        <ProgramDrawer program={reviewPrograms.closure} canEdit onClose={() => {}} />
      </ToastProvider>,
    )
    const markButtons = screen.getAllByRole('button', { name: /Tandai terlaksana/i })
    await user.click(markButtons[1]) // session 2
    await user.click(screen.getByRole('button', { name: /Aksi lanjutan proker/i }))
    await user.click(screen.getByRole('menuitem', { name: /Batalkan sisa kegiatan/i }))
    expect(
      screen.getByText(/Tidak ada pemakaian ruangan aktif yang terdampak/i),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /Batalkan sisa kegiatan \(0 ruangan terkait\)/i }),
    ).toBeInTheDocument()
    unmount()

    // Stale conflict reload refreshes impact snapshot (v2) and re-enables confirmation
    let confirmed = false
    render(
      <ToastProvider>
        <ProgramDrawer
          program={reviewPrograms.closure}
          canEdit
          showDevTools
          onClose={() => {
            confirmed = true
          }}
        />
      </ToastProvider>,
    )
    await user.click(screen.getByRole('button', { name: /Aksi lanjutan proker/i }))
    await user.click(screen.getByRole('menuitem', { name: /Batalkan seluruh proker/i }))
    await user.click(screen.getByLabelText(/Simulasi konflik versi \(stale\)/i))

    const confirmBtn = screen.getByRole('button', {
      name: /Batalkan sisa kegiatan \(1 ruangan terkait\)/i,
    })
    expect(confirmBtn).toBeDisabled()

    await user.click(screen.getByRole('button', { name: /Muat ulang dampak terbaru/i }))
    expect(screen.getByText(/Versi dampak v2 · terbaru/i)).toBeInTheDocument()
    expect(screen.getByText(/diperbarui v2/i)).toBeInTheDocument()
    expect(confirmBtn).not.toBeDisabled()

    await user.click(confirmBtn)
    expect(confirmed).toBe(true)
  })
})

describe('ManagePage Kalender Bulanan Grid & Filters (P0-5)', () => {
  it('renders a Monday-Sunday monthly grid populated with sessions and room usages, honors filters, and keeps archive read-only', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/jadwalku']}>
        <AppRoutes initialAccount="active" />
      </MemoryRouter>,
    )

    await user.click(await screen.findByRole('button', { name: /Kalender Bulanan/i }))

    const grid = screen.getByRole('grid', { name: /Kalender bulanan Desember 2026/i })
    expect(within(grid).getByRole('columnheader', { name: 'Sen' })).toBeInTheDocument()
    expect(within(grid).getByRole('columnheader', { name: 'Min' })).toBeInTheDocument()

    // Both program sessions and room usages appear in Semua mode
    expect(grid.querySelectorAll('.manage-cal-pill--program').length).toBeGreaterThan(0)
    expect(grid.querySelectorAll('.manage-cal-pill--room').length).toBeGreaterThan(0)
    expect(within(grid).getAllByText(/^Lokakarya tiga sesi$/i).length).toBeGreaterThan(0)
    expect(within(grid).getAllByText(/Koordinasi panitia/i).length).toBeGreaterThan(0)

    // Filter: Proker only -> hides room usages
    await user.click(screen.getByRole('button', { name: /^Proker$/i }))
    expect(grid.querySelectorAll('.manage-cal-pill--program').length).toBeGreaterThan(0)
    expect(grid.querySelectorAll('.manage-cal-pill--room').length).toBe(0)
    expect(within(grid).queryByText(/Koordinasi panitia/i)).not.toBeInTheDocument()

    // Filter: Ruangan only -> hides program sessions, keeps room usages
    await user.click(screen.getByRole('button', { name: /^Ruangan$/i }))
    expect(grid.querySelectorAll('.manage-cal-pill--program').length).toBe(0)
    expect(grid.querySelectorAll('.manage-cal-pill--room').length).toBeGreaterThan(0)
    expect(within(grid).queryByText(/^Lokakarya tiga sesi$/i)).not.toBeInTheDocument()
    expect(within(grid).getAllByText(/Koordinasi panitia/i).length).toBeGreaterThan(0)
  })

  it('keeps 2025/2026 archive read-only in ManageMonthlyCalendar', async () => {
    const user = userEvent.setup()
    let openedEditable: boolean | null = null
    render(
      <ManageMonthlyCalendar
        period="2025/2026"
        isArchive
        filter="all"
        programs={archiveProgramDetails
          .filter((p) => p.orgIds.includes('hima'))
          .map((program) => ({ program, editable: true }))}
        usages={archiveRoomUsages.filter((u) => u.org === 'hima')}
        onOpenProgram={(_, editable) => {
          openedEditable = editable
        }}
        onOpenUsage={() => {}}
      />,
    )

    expect(screen.getByText(/Arsip · hanya baca/i)).toBeInTheDocument()
    const grid = screen.getByRole('grid', { name: /Kalender bulanan Februari 2026/i })
    const buttons = within(grid).getAllByRole('button', { name: /Kelas berbagi mahasiswa/i })
    await user.click(buttons[0])
    expect(openedEditable).toBe(false)
  })
})

describe('OverflowMenu Keyboard Navigation (P1-A)', () => {
  it('focuses first menuitem on open, supports ArrowDown/ArrowUp/Home/End, and restores trigger focus on Escape', async () => {
    const user = userEvent.setup()
    render(
      <OverflowMenu
        label="Aksi uji"
        items={[
          { label: 'Item pertama', onSelect: () => {} },
          { label: 'Item kedua', onSelect: () => {} },
          { label: 'Item ketiga', danger: true, onSelect: () => {} },
        ]}
      />,
    )

    const trigger = screen.getByRole('button', { name: 'Aksi uji' })
    await user.click(trigger)

    const items = screen.getAllByRole('menuitem')
    expect(document.activeElement).toBe(items[0])

    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(items[1])

    await user.keyboard('{End}')
    expect(document.activeElement).toBe(items[2])

    await user.keyboard('{Home}')
    expect(document.activeElement).toBe(items[0])

    await user.keyboard('{ArrowUp}')
    expect(document.activeElement).toBe(items[2])

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(document.activeElement).toBe(trigger)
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

describe('ProgramsLayout Persistent Shell & Clean Copy (?dev=1)', () => {
  it('keeps Control Strip & SlidingTabs mounted across Ringkasan, Timeline, and Kalender', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/kalender']}>
        <AppRoutes />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: /Kalender Proker/i })).toBeInTheDocument()
    const tabGroup = screen.getByRole('group', { name: /Tampilan kalender proker/i })
    expect(within(tabGroup).getByRole('button', { name: /Setahun/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    // Switch to Timeline: same persistent Control Strip stays visible
    await user.click(within(tabGroup).getByRole('button', { name: /Timeline/i }))
    expect(
      await screen.findByRole('table', { name: /Pengerjaan proker per bulan/i }),
    ).toBeInTheDocument()
    expect(within(tabGroup).getByRole('button', { name: /Timeline/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    // Switch to Kalender: opens default current month (Desember 2026) inside ProgramsLayout
    await user.click(within(tabGroup).getByRole('button', { name: /Bulan/i }))
    expect(
      await screen.findByRole('heading', { level: 2, name: /^Desember 2026$/i }),
    ).toBeInTheDocument()
    expect(screen.getByRole('group', { name: /Tampilan kalender proker/i })).toBe(tabGroup)
    expect(within(tabGroup).getByRole('button', { name: /Bulan/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('hides Ruang uji UI on normal /kalender and reveals it only with ?dev=1', async () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/kalender']}>
        <AppRoutes />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: /Kalender Proker/i })).toBeInTheDocument()
    expect(screen.queryByText(/Ruang uji UI/i)).not.toBeInTheDocument()
    unmount()

    render(
      <MemoryRouter initialEntries={['/kalender?dev=1']}>
        <AppRoutes />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: /Kalender Proker/i })).toBeInTheDocument()
    expect(screen.getByText(/Ruang uji UI/i)).toBeInTheDocument()
  })
})

describe('Fixed-Frame Modals & Universal Backdrop Auto-Close', () => {
  it('renders fixed header, scrollable body, and fixed footer and closes on backdrop click', async () => {
    let closed = false
    render(
      <Dialog
        title="Konfirmasi uji"
        description="Deskripsi ringkas modal"
        onClose={() => {
          closed = true
        }}
        footer={<Button variant="primary">Simpan</Button>}
      >
        <p>Isi body modal</p>
      </Dialog>,
    )

    const dialog = screen.getByRole('dialog')
    const header = dialog.querySelector(':scope > .dialog-header')
    const body = dialog.querySelector(':scope > .dialog-body')
    const footer = dialog.querySelector(':scope > .dialog-footer')

    expect(header).not.toBeNull()
    expect(body).not.toBeNull()
    expect(footer).not.toBeNull()
    expect(
      within(footer as HTMLElement).getByRole('button', { name: 'Simpan' }),
    ).toBeInTheDocument()

    // Clicking inside body does NOT close modal
    fireEvent.pointerDown(body as HTMLElement)
    fireEvent.click(body as HTMLElement)
    expect(closed).toBe(false)

    // Clicking backdrop (dialog element itself) closes modal
    fireEvent.pointerDown(dialog)
    fireEvent.click(dialog)
    await waitFor(() => expect(closed).toBe(true))
  })

  it('auto-closes form/drawer modals on backdrop click as well', async () => {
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

    const dialog = screen.getByRole('dialog')
    expect(dialog.querySelector(':scope > .dialog-header')).not.toBeNull()
    expect(dialog.querySelector(':scope > .dialog-body')).not.toBeNull()
    expect(dialog.querySelector(':scope > .dialog-footer')).not.toBeNull()

    fireEvent.pointerDown(dialog)
    fireEvent.click(dialog)
    await waitFor(() => expect(closed).toBe(true))
  })
})

describe('/ruangan Scalable Filters (Searchable Combobox & Week Stepper)', () => {
  it('filters rooms by typing in the searchable Ruangan combobox and resets cleanly', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/ruangan']}>
        <AppRoutes />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: /Pemakaian Ruangan/i })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: /Tahun akademik/i })).toBeInTheDocument()
    expect(screen.getByText(/16 catatan \(WIB\)/i)).toBeInTheDocument()

    // Open searchable Ruangan combobox and filter by typing
    await user.click(screen.getByRole('combobox', { name: /Filter ruangan/i }))
    const searchInput = screen.getByRole('searchbox', { name: /Cari ruangan/i })
    await user.type(searchInput, 'Rapat')

    const listbox = screen.getByRole('listbox', { name: /Filter ruangan/i })
    expect(within(listbox).getByRole('option', { name: /Ruang Rapat/i })).toBeInTheDocument()
    expect(within(listbox).queryByRole('option', { name: /Aula/i })).not.toBeInTheDocument()

    await user.click(within(listbox).getByRole('option', { name: /Ruang Rapat/i }))
    expect(screen.getByText(/3 catatan \(WIB\)/i)).toBeInTheDocument()

    // Reset restores all rooms
    await user.click(screen.getByRole('button', { name: /^Reset$/i }))
    expect(screen.getByText(/16 catatan \(WIB\)/i)).toBeInTheDocument()
  })

  it('navigates weeks via Minggu stepper buttons and Minggu ini quick jump', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/ruangan']}>
        <AppRoutes />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: /Pemakaian Ruangan/i })).toBeInTheDocument()

    const prevBtn = screen.getByRole('button', { name: /Minggu sebelumnya/i })
    const nextBtn = screen.getByRole('button', { name: /Minggu berikutnya/i })
    const weekSelect = screen.getByRole('combobox', { name: /Rentang minggu/i })

    expect(prevBtn).toBeDisabled()
    expect(nextBtn).not.toBeDisabled()
    expect(weekSelect).toHaveTextContent(/14–20 Des 2026/i)
    expect(screen.queryByRole('button', { name: /Minggu ini/i })).not.toBeInTheDocument()

    await user.click(nextBtn)
    expect(weekSelect).toHaveTextContent(/21–27 Des 2026/i)
    expect(nextBtn).toBeDisabled()
    expect(prevBtn).not.toBeDisabled()

    const jumpToday = screen.getByRole('button', { name: /Minggu ini/i })
    await user.click(jumpToday)
    expect(weekSelect).toHaveTextContent(/14–20 Des 2026/i)
    expect(screen.queryByRole('button', { name: /Minggu ini/i })).not.toBeInTheDocument()
  })
})
