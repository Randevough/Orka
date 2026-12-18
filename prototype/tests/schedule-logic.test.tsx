import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { UnifiedScheduleModal } from '../src/features/room-usages/UnifiedScheduleModal'
import { ToastProvider } from '../src/lib/toast'
import { evaluateInlineConflict } from '../src/features/room-usages/inlineConflict'
import {
  createSession,
  overlapInfo,
  roomConflict,
  timeSummary,
} from '../src/features/room-usages/schedule-form/formState'
import {
  confirmAll,
  confirmAllOffer,
  formatDeadline,
  nextRoutineCheckAt,
} from '../src/lib/routine-check'
import type { ConfirmableUsage } from '../src/lib/routine-check'
import { buildWhatsAppUrl, isSafeWhatsAppUrl, projectWhatsAppUrl } from '../src/lib/whatsapp'
import {
  canResolveDispute,
  classifyPermitReport,
  HISTORICAL_MARKER,
} from '../src/lib/permit-conflict'
import { allScheduled, executedBlockReason, overlappingUsages } from '../src/lib/schedule-source'
import { managedUsages } from '../src/manage-fixtures'
import type { PermitReport } from '../src/lib/contracts'

const monday9 = { weekday: 1 as const, localTime: '09:00' }
const at = (iso: string) => new Date(iso)

describe('routine campus check (next occurrence strictly after now)', () => {
  it('Sunday and Monday 09:00 resolve to Monday; 09:01 rolls to next week', () => {
    expect(nextRoutineCheckAt(monday9, at('2026-12-20T10:00:00+07:00'))).toBe(
      '2026-12-21T02:00:00.000Z',
    )
    expect(nextRoutineCheckAt(monday9, at('2026-12-21T09:00:00+07:00'))).toBe(
      '2026-12-28T02:00:00.000Z',
    )
    expect(nextRoutineCheckAt(monday9, at('2026-12-21T09:01:00+07:00'))).toBe(
      '2026-12-28T02:00:00.000Z',
    )
    expect(nextRoutineCheckAt(null, at('2026-12-18T08:00:00+07:00'))).toBeNull()
  })

  const now = at('2026-12-18T08:00:00+07:00')
  const base: ConfirmableUsage = {
    usageId: 'u1',
    version: 1,
    status: 'planned',
    expiresAt: '2026-12-21T01:30:00.000Z',
    endsAt: '2026-12-30T08:00:00.000Z',
    own: true,
    inActivePeriod: true,
    kind: 'usage',
  }

  it('offers only own pending/planned usages that expire before the next check', () => {
    const usages: ConfirmableUsage[] = [
      base,
      { ...base, usageId: 'late', expiresAt: '2026-12-23T00:00:00.000Z' },
      { ...base, usageId: 'approved', status: 'approved', expiresAt: null },
      { ...base, usageId: 'proker', kind: 'proker' },
      { ...base, usageId: 'other', own: false },
    ]
    const offer = confirmAllOffer({ routineCampusCheck: monday9 }, usages, now)
    expect(offer.items.map((i) => i.usageId)).toEqual(['u1'])
  })

  it('offers nothing when the routine check is not configured', () => {
    expect(confirmAllOffer({ routineCampusCheck: null }, [base], now)).toEqual({
      nextCheckAt: null,
      items: [],
    })
  })

  it('reports a per-item outcome and extends by 168 hours', () => {
    const result = confirmAll(
      [
        { usageId: 'u1', expectedVersion: 1 },
        { usageId: 'gone', expectedVersion: 1 },
        { usageId: 'u1', expectedVersion: 9 },
      ],
      (id) => (id === 'u1' ? base : undefined),
      now,
    )
    expect(result.map((r) => r.outcome)).toEqual(['confirmed', 'unavailable', 'stale'])
    const ok = result[0]
    expect(ok.outcome === 'confirmed' && ok.usage.expiresAt).toBe('2026-12-25T01:00:00.000Z')
  })

  it('rejects an item already past its deadline instead of extending it', () => {
    const late = { ...base, expiresAt: '2026-12-18T00:00:00.000Z' }
    const [item] = confirmAll([{ usageId: 'u1', expectedVersion: 1 }], () => late, now)
    expect(item.outcome).toBe('expired')
    expect(formatDeadline('2026-12-21T02:00:00.000Z')).toBe('Batas Sen 21 Des 09.00 WIB')
  })
})

describe('permit conflicts', () => {
  const report = (reportedAt: string): PermitReport => ({
    reportId: 'r',
    usageId: 'u',
    orgId: 'hima',
    slot: { startsAt: '2026-12-10T06:00:00.000Z', endsAt: '2026-12-10T08:00:00.000Z' },
    claimedStatus: 'approved',
    reportedByAccountId: 'a',
    reportedAt,
  })

  it('holds the second report while the event is still ahead, records it historically afterwards', () => {
    const early = classifyPermitReport(
      [report('2026-12-09T00:00:00.000Z'), report('2026-12-09T01:00:00.000Z')],
      'c1',
    )
    expect(early.kind).toBe('dispute')
    const late = classifyPermitReport(
      [report('2026-12-09T00:00:00.000Z'), report('2026-12-11T01:00:00.000Z')],
      'c2',
    )
    expect(late.kind).toBe('historical_conflict')
    expect(HISTORICAL_MARKER).toBe('Dicatat setelah acara selesai')
  })

  it('only the primary admin can resolve, and only with a reason', () => {
    expect(canResolveDispute('admin', '  ')).toBe(false)
    expect(canResolveDispute('pengurus', 'Sudah dicek')).toBe(false)
    expect(canResolveDispute('admin', 'Sudah dicek ke kampus')).toBe(true)
  })
})

describe('WhatsApp contact projection', () => {
  it('shows a link only to an active Pengurus of another org with consent', () => {
    const pengurus = { status: 'active', role: 'pengurus', accountId: 'a', orgId: 'hima' } as const
    expect(projectWhatsAppUrl(pengurus, 'bem', 'Halo')).toMatch(/^https:\/\/wa\.me\/\d+\?text=/)
    expect(projectWhatsAppUrl(pengurus, 'hima', 'Halo')).toBeUndefined()
    expect(projectWhatsAppUrl(pengurus, 'art', 'Halo')).toBeUndefined()
    expect(projectWhatsAppUrl({ status: 'public' }, 'bem', 'Halo')).toBeUndefined()
    expect(isSafeWhatsAppUrl('https://wa.me/12025550101?text=Halo')).toBe(true)
    expect(isSafeWhatsAppUrl('https://evil.example/12025550101?text=Halo')).toBe(false)
    expect(buildWhatsAppUrl('0812', 'x')).toBeNull()
  })
})

describe('single schedule source', () => {
  it('a usage in the agenda list is seen by the conflict check', () => {
    const approved = allScheduled().find((s) => s.usage.status === 'approved')!
    const hit = overlappingUsages(approved.usage.room, approved.isoDate, 0, 24 * 60)
    expect(hit.map((h) => h.usage.id)).toContain(approved.usage.id)
    const res = evaluateInlineConflict({
      room: approved.usage.room,
      date: approved.isoDate,
      start: approved.start,
      end: approved.end,
    })
    expect(res.blocked).toBe(true)
    const own = evaluateInlineConflict({
      room: approved.usage.room,
      date: approved.isoDate,
      start: approved.start,
      end: approved.end,
      excludeId: approved.usage.id,
    })
    expect(own.detail).not.toContain(approved.usage.title)
  })

  it('blocks marking executed until the session has ended', () => {
    const now = at('2026-12-18T08:00:00+07:00')
    expect(executedBlockReason('19 Desember 2026 · 09.00–11.00', now)).toBe('Sesi belum selesai')
    expect(executedBlockReason('17 Desember 2026 · 09.00–11.00', now)).toBeNull()
  })
})

describe('progressive schedule form', () => {
  it('allows a start-only time and requires an end time only for a room', () => {
    const s = { ...createSession(1), showTime: true, startTime: '09:00' }
    expect(timeSummary(s)).toBe('Mulai 09.00 WIB')
    expect(roomConflict(s)).toBeNull()
    expect(roomConflict({ ...s, showRoom: true, roomStart: '09:00', roomEnd: '' })?.blocked).toBe(
      true,
    )
  })

  it('shows overlap info only when both intervals are complete', () => {
    const full = {
      ...createSession(1),
      date: '2026-12-23',
      showTime: true,
      startTime: '10:00',
      endTime: '11:00',
    }
    expect(overlapInfo(full).length).toBeGreaterThan(0)
    expect(overlapInfo({ ...full, endTime: '' })).toEqual([])
  })

  it('shows only the core fields until a chip is opened', async () => {
    const user = userEvent.setup()
    render(
      <ToastProvider>
        <UnifiedScheduleModal onClose={() => {}} />
      </ToastProvider>,
    )
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).queryByLabelText(/Jam mulai/i)).toBeNull()
    await user.click(within(dialog).getByRole('button', { name: /\+ Jam/i }))
    expect(within(dialog).getAllByLabelText(/Jam mulai/i).length).toBeGreaterThan(0)
  })
})

describe('origin-aware edit', () => {
  const usage = managedUsages[2].usage

  it('prefills, disables save with an empty diff, and summarizes before and after', async () => {
    const user = userEvent.setup()
    render(
      <ToastProvider>
        <UnifiedScheduleModal editUsage={usage} onClose={() => {}} />
      </ToastProvider>,
    )
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText(new RegExp(`Mengganti: ${usage.title}`))).toBeInTheDocument()
    expect(within(dialog).getByLabelText(/Keperluan pemakaian/i)).toHaveValue(usage.title)
    expect(within(dialog).getByRole('button', { name: /Simpan perubahan/i })).toBeDisabled()
    const purpose = within(dialog).getByLabelText(/Keperluan pemakaian/i)
    await user.type(purpose, ' baru')
    expect(within(dialog).getByText(/Sebelum:/)).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: /Simpan perubahan/i })).toBeEnabled()
  })

  it('closes without confirmation when nothing changed, asks first when something did', async () => {
    const user = userEvent.setup()
    let closed = 0
    render(
      <ToastProvider>
        <UnifiedScheduleModal editUsage={usage} onClose={() => closed++} />
      </ToastProvider>,
    )
    const dialog = screen.getByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Batal' }))
    expect(closed).toBe(1)
    await user.type(within(dialog).getByLabelText(/Keperluan pemakaian/i), 'x')
    await user.click(within(dialog).getByRole('button', { name: 'Batal' }))
    expect(closed).toBe(1)
    expect(within(dialog).getByText(/Buang 1 perubahan\?/)).toBeInTheDocument()
  })
})
