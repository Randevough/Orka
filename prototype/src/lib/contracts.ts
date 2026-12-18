// Kontrak tipe lintas fitur F0–F2 (acuan: F0_CONTRACTS.md).
export type Id = string
export type Version = number
export type Month = string // YYYY-MM
export type DateOnly = string // YYYY-MM-DD (tanggal kalender WIB)
export type Instant = string // ISO 8601 UTC berakhiran Z

export type Slot = {
  roomId: Id
  startsAt: Instant
  endsAt: Instant
}

export type PermitStatus = 'planned' | 'pending' | 'approved' | 'rejected' | 'cancelled'

export type WorkRange = {
  startsOn: DateOnly
  endsOn: DateOnly | null
}

export type SessionWhen =
  | { precision: 'month'; month: Month }
  | { precision: 'date'; startsOn: DateOnly; endsOn?: DateOnly; time?: Omit<Slot, 'roomId'> }

export type RoomDraft = Slot & { purpose: string }

export type SessionDraft =
  | { when: Extract<SessionWhen, { precision: 'month' }> }
  | { when: Extract<SessionWhen, { precision: 'date' }>; roomUsage?: Slot & { purpose?: string } }

export type ProgramDraft = {
  periodId: Id
  name: string
  collaboratorIds: Id[]
  workRange: WorkRange | null
  sessions: [SessionDraft, ...SessionDraft[]]
}

export type UsageState = {
  usageId: Id
  version: Version
  status: PermitStatus
  expiresAt: Instant | null
  needsAdjustment: boolean
  disputeId: Id | null
}

export type SessionState = {
  sessionId: Id
  version: Version
  status: 'scheduled' | 'postponed' | 'cancelled' | 'executed'
}

export type SlotCheck = {
  warnings: {
    status: 'planned' | 'pending'
    orgName: string
    slot: Slot
    whatsappUrl?: string
  }[]
  blockers: (
    | { reason: 'approved'; orgName: string; slot: Slot; whatsappUrl?: string }
    | { reason: 'closed'; slot: Slot; note?: string }
  )[]
}

export type ProgramChange =
  | {
      kind: 'edit'
      fields?: Partial<Pick<ProgramDraft, 'name' | 'collaboratorIds' | 'workRange'>>
      addSessions?: { when: SessionWhen }[]
      sessionChanges?: (
        | { sessionId: Id; action: 'reschedule'; when: SessionWhen }
        | { sessionId: Id; action: 'postpone' | 'cancel' }
      )[]
    }
  | { kind: 'cancel_program' | 'cancel_remaining' }

export type EditInput = {
  programId: Id
  expectedVersion: Version
  change: ProgramChange
}

export type Impact = {
  requiresConfirmation: boolean
  impactToken: string
  affected: {
    sessionId: Id
    usageId: Id
    orgName: string
    slot: Slot
    status: PermitStatus
  }[]
  preservedSessionIds: Id[]
}

export type UsageTarget = {
  usageId: Id
  expectedVersion: Version
}

export type ConfirmationItem =
  | { usageId: Id; outcome: 'confirmed'; usage: UsageState }
  | { usageId: Id; outcome: 'expired' | 'ineligible' | 'stale' | 'unavailable' }

export type Mutation = { operationId: Id }

export type ResultCode =
  | 'invalid'
  | 'forbidden'
  | 'unavailable'
  | 'read_only'
  | 'session_revoked'
  | 'expired'
  | 'stale'
  | 'impact_required'
  | 'blocked'
  | 'retryable'

export type Result<T> =
  | { ok: true; data: T }
  | {
      ok: false
      code: ResultCode
      fieldErrors?: Record<string, string>
      slotCheck?: SlotCheck
    }

// Cek rutin kampus dan Konfirmasi semua.
export type RoutineCampusCheck = {
  weekday: 1 | 2 | 3 | 4 | 5 | 6 | 7 // Senin = 1 … Minggu = 7
  localTime: string // HH:mm WIB
}

export type PilotSettings = {
  routineCampusCheck: RoutineCampusCheck | null
}

export const CAMPUS_TIME_ZONE = 'Asia/Jakarta'
export const ROUTINE_CHECK_PLACEHOLDER: RoutineCampusCheck = { weekday: 1, localTime: '09:00' }

export type ConfirmAllOffer = {
  nextCheckAt: Instant | null
  items: (UsageTarget & { expiresAt: Instant })[]
}

export type ConfirmAllInput = Mutation & { items: UsageTarget[] }
export type ConfirmAllResult = Result<{ items: ConfirmationItem[] }>

// Laporan izin bentrok.
export type PermitReport = {
  reportId: Id
  usageId: Id
  orgId: Id
  slot: Slot
  claimedStatus: 'approved'
  reportedByAccountId: Id
  reportedAt: Instant
}

type PermitConflictBase = {
  conflictId: Id
  reports: readonly [PermitReport, PermitReport]
}

export type PermitClarification = {
  clarificationId: Id
  reportId: Id
  byAccountId: Id
  recordedAt: Instant
  text: string
}

export type PermitDisputeResolution = {
  acceptedReportId: Id
  reason: string
  resolvedByAccountId: Id
  resolvedAt: Instant
  auditId: Id
}

type PermitDisputeBase = PermitConflictBase & {
  kind: 'dispute'
  openedAt: Instant
  version: Version
  clarifications: readonly PermitClarification[]
}

export type PermitDispute = PermitDisputeBase &
  ({ state: 'open' } | { state: 'resolved'; resolution: PermitDisputeResolution })

export type HistoricalPermitConflict = PermitConflictBase & {
  kind: 'historical_conflict'
  recordedAt: Instant
}

export type PermitConflict = PermitDispute | HistoricalPermitConflict

export type ResolvePermitDisputeInput = Mutation & {
  conflictId: Id
  expectedVersion: Version
  acceptedReportId: Id
  reason: string
}

export type ResolvePermitDisputeResult = Result<{
  dispute: Extract<PermitDispute, { state: 'resolved' }>
  usages: UsageState[]
}>

export type PermitStatusUpdate =
  | { outcome: 'updated'; usage: UsageState }
  | { outcome: 'held_for_review'; usage: UsageState; conflict: PermitDispute }
  | { outcome: 'recorded_in_history'; conflict: HistoricalPermitConflict }

// Peran dan akses.
export type Role = 'pengurus' | 'admin'

export type AccessState =
  | { status: 'public' }
  | { status: 'unverified' | 'revoked'; accountId: Id }
  | { status: 'active'; role: 'pengurus'; accountId: Id; orgId: Id }
  | { status: 'active'; role: 'admin'; accountId: Id }

export type AccountPreview = 'public' | 'active' | 'unverified' | 'revoked' | 'admin'

// Kontak WhatsApp (hanya untuk Pengurus terverifikasi).
export type WhatsAppContact = { whatsappUrl?: string }

export type PublicSlotCheck = {
  warnings: Omit<SlotCheck['warnings'][number], 'whatsappUrl'>[]
  blockers: (
    | Omit<Extract<SlotCheck['blockers'][number], { reason: 'approved' }>, 'whatsappUrl'>
    | Extract<SlotCheck['blockers'][number], { reason: 'closed' }>
  )[]
}

export type ProgramOverlapItem = Pick<Slot, 'startsAt' | 'endsAt'> & {
  programId: Id
  programName: string
  orgName: string
} & WhatsAppContact

export type WhatsAppContactFixture = {
  orgId: Id
  phoneDigits: string
  consent: boolean
}

export const WHATSAPP_CONTACT_FIXTURES: readonly WhatsAppContactFixture[] = [
  { orgId: 'bem', phoneDigits: '12025550101', consent: true },
  { orgId: 'hima', phoneDigits: '12025550102', consent: true },
  { orgId: 'art', phoneDigits: '12025550103', consent: false },
]
