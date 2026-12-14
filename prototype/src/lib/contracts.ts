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
