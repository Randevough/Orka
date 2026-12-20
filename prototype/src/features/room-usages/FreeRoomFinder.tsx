import { useState } from 'react'
import { Badge, Button } from '../../components/ui'
import { CoordinationLink } from '../../components/CoordinationLink'
import { findRooms } from '../../lib/schedule-source'
import type { RoomFinderResult, RoomId } from '../../lib/schedule-source'
import { roomNames } from '../../room-fixtures'
import { addDays } from '../../lib/clock'
import { coordinationMessage } from './inlineConflict'

export type FinderPick = { room: RoomId; date: string; start: string; end: string }

export const FINDER_NOTE = 'Kosong di Orka belum tentu boleh dipakai, cek izin kampus.'

function ResultRow({
  result,
  canPick,
  onPick,
  date,
  start,
  end,
}: {
  result: RoomFinderResult
  canPick: boolean
  onPick: () => void
  date: string
  start: string
  end: string
}) {
  const orgs = new Map<string, string>()
  for (const o of result.overlaps) orgs.set(o.usage.org, o.orgName)
  return (
    <li className="finder-row" data-status={result.status}>
      <div className="finder-row-main">
        <strong>{roomNames[result.room]}</strong>
        {result.status === 'shared' && <Badge tone="warning">Bareng rencana lain</Badge>}
        <p>{result.reason}</p>
        {result.status === 'shared' &&
          [...orgs].map(([orgId, orgName]) => (
            <CoordinationLink
              key={orgId}
              orgId={orgId}
              orgName={orgName}
              message={coordinationMessage(orgName, result.room, date, start, end)}
            />
          ))}
      </div>
      {canPick && result.status !== 'blocked' && (
        <Button
          variant={result.status === 'free' ? 'primary' : 'secondary'}
          onClick={onPick}
          aria-label={`Pakai ${roomNames[result.room]}`}
        >
          Pakai ruangan ini
        </Button>
      )}
    </li>
  )
}

export function FreeRoomFinder({
  initial,
  canPick,
  onPick,
}: {
  initial: { date: string; start: string; end: string }
  canPick: boolean
  onPick: (pick: FinderPick) => void
}) {
  const [date, setDate] = useState(initial.date)
  const [start, setStart] = useState(initial.start)
  const [end, setEnd] = useState(initial.end)
  const [showBlocked, setShowBlocked] = useState(false)

  const outcome = findRooms(date, start, end)
  const pick = (room: RoomId) => onPick({ room, date, start, end })

  return (
    <div className="finder">
      <div className="finder-fields">
        <div className="field">
          <label htmlFor="finder-date">Tanggal</label>
          <input
            id="finder-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="finder-start">Jam mulai (WIB)</label>
          <input
            id="finder-start"
            type="time"
            value={start}
            onChange={(e) => setStart(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="finder-end">Jam selesai (WIB)</label>
          <input id="finder-end" type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
        </div>
      </div>

      {!outcome.valid ? (
        <p className="finder-error" role="alert">
          {outcome.error}
        </p>
      ) : (
        <FinderResults
          outcome={outcome}
          date={date}
          start={start}
          end={end}
          showBlocked={showBlocked}
          setShowBlocked={setShowBlocked}
          canPick={canPick}
          pick={pick}
        />
      )}

      {!canPick && (
        <p className="field-help">Pengurus yang sudah masuk bisa memilih ruangan dari hasil ini.</p>
      )}
      <p className="finder-note">{FINDER_NOTE}</p>
    </div>
  )
}

function FinderResults({
  outcome,
  date,
  start,
  end,
  showBlocked,
  setShowBlocked,
  canPick,
  pick,
}: {
  outcome: Extract<ReturnType<typeof findRooms>, { valid: true }>
  date: string
  start: string
  end: string
  showBlocked: boolean
  setShowBlocked: (next: boolean) => void
  canPick: boolean
  pick: (room: RoomId) => void
}) {
  const free = outcome.results.filter((r) => r.status === 'free')
  const shared = outcome.results.filter((r) => r.status === 'shared')
  const blocked = outcome.results.filter((r) => r.status === 'blocked')
  const row = (r: RoomFinderResult) => (
    <ResultRow
      key={r.room}
      result={r}
      canPick={canPick}
      onPick={() => pick(r.room)}
      date={date}
      start={start}
      end={end}
    />
  )

  return (
    <div className="finder-results" aria-live="polite">
      {outcome.overnight && (
        <p className="field-help">
          Lewat tengah malam: dicek sampai {addDays(date, 1)} pukul {end.replace(':', '.')} WIB dan
          dicatat sebagai satu pemakaian.
        </p>
      )}
      <section aria-label="Kosong">
        <h3>Kosong</h3>
        {free.length === 0 ? (
          <p className="finder-empty">Tidak ada ruangan yang kosong pada jam ini.</p>
        ) : (
          <ul className="finder-list">{free.map(row)}</ul>
        )}
      </section>
      {shared.length > 0 && (
        <section aria-label="Bareng rencana lain">
          <h3>Bareng rencana lain</h3>
          <ul className="finder-list">{shared.map(row)}</ul>
        </section>
      )}
      {blocked.length > 0 && (
        <section aria-label="Diblokir">
          <button
            type="button"
            className="finder-toggle"
            aria-pressed={showBlocked}
            onClick={() => setShowBlocked(!showBlocked)}
          >
            {showBlocked ? 'Sembunyikan ruangan diblokir' : 'Tampilkan ruangan diblokir'} (
            {blocked.length})
          </button>
          {showBlocked && (
            <>
              <h3>Diblokir</h3>
              <ul className="finder-list">{blocked.map(row)}</ul>
            </>
          )}
        </section>
      )}
    </div>
  )
}
