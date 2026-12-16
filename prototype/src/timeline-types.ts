import type { OrgId } from './components/organizations-data'

export type Session = { id?: string; when: string; status: string; tone: string }
export type ProgramRoomUsage = {
  id?: string
  sessionId?: string
  name: string
  when: string
  status: string
  tone: string
  attention?: boolean
  terminal?: boolean
  orgName?: string
}
export type ProgramDetail = {
  id: string
  name: string
  orgIds: OrgId[]
  work: string
  precision: string
  column: number | null
  width: number
  status: string
  tone: string
  openEnd: boolean
  before: boolean
  after: boolean
  markers?: { column: number; label: string; tentative: boolean }[]
  draft?: { start: string; end: string; execution: string }
  occurrences: Session[]
  rooms: ProgramRoomUsage[]
  history: string[]
}
export type TimelineSummary = { work: number; orgIds: OrgId[] }
