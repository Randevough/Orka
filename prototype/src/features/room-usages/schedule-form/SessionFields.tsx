import { useRef, useState } from 'react'
import { Select } from '../../../components/Select'
import { roomNames } from '../../../room-fixtures'
import { CoordinationLink } from '../../../components/CoordinationLink'
import { Button } from '../../../components/ui'
import { FinderDialog } from '../FinderDialog'
import { InlineConflictBanner } from '../InlineConflictBanner'
import { overlapInfo, roomConflict, timeSummary } from './formState'
import type { RoomId, SessionForm } from './formState'

const roomOptions = [
  { value: 'aula', label: roomNames.aula },
  { value: 'rapat', label: roomNames.rapat },
]

export function SessionFields({
  session,
  label,
  onPatch,
}: {
  session: SessionForm
  label: string
  onPatch: (patch: Partial<SessionForm>) => void
}) {
  const [, setRetry] = useState(0)
  const [finderOpen, setFinderOpen] = useState(false)
  const slotRef = useRef<HTMLDivElement>(null)
  const idp = `session-${session.id}`
  const conflict = roomConflict(session)
  const overlaps = overlapInfo(session)
  const summary = timeSummary(session)

  return (
    <div className="session-fields">
      <div className="field-pair">
        <div className="field">
          <label htmlFor={`${idp}-precision`}>{label} · ketepatan</label>
          <Select
            id={`${idp}-precision`}
            label={`Ketepatan jadwal ${label}`}
            value={session.precision}
            onChange={(val) =>
              onPatch({
                precision: val as 'date' | 'month',
                ...(val === 'month' ? { showRoom: false, showTime: false } : {}),
              })
            }
            options={[
              { value: 'date', label: 'Tanggal pasti' },
              { value: 'month', label: 'Bulan saja (tentatif)' },
            ]}
          />
        </div>
        {session.precision === 'month' ? (
          <div className="field">
            <label htmlFor={`${idp}-month`}>Bulan</label>
            <input
              id={`${idp}-month`}
              type="month"
              value={session.month}
              onChange={(e) => onPatch({ month: e.target.value })}
            />
          </div>
        ) : (
          <div className="field">
            <label htmlFor={`${idp}-date`}>Tanggal</label>
            <input
              id={`${idp}-date`}
              type="date"
              value={session.date}
              onChange={(e) => onPatch({ date: e.target.value })}
            />
          </div>
        )}
      </div>

      {session.showTime && (
        <div className="field-pair">
          <div className="field">
            <label htmlFor={`${idp}-start`}>Jam mulai (WIB)</label>
            <input
              id={`${idp}-start`}
              type="time"
              value={session.startTime}
              onChange={(e) => onPatch({ startTime: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor={`${idp}-end`}>Jam selesai (opsional)</label>
            <input
              id={`${idp}-end`}
              type="time"
              value={session.endTime}
              onChange={(e) => onPatch({ endTime: e.target.value })}
            />
          </div>
        </div>
      )}
      {summary && <p className="field-help time-summary">{summary}</p>}
      {overlaps.map((o) => (
        <div key={o.programName}>
          <p className="field-help overlap-info" role="status">
            Beririsan dengan {o.programName} ({o.orgName}) {o.start?.replace(':', '.')}–
            {o.end?.replace(':', '.')} WIB. Tetap bisa disimpan.
          </p>
          <CoordinationLink
            orgId={o.orgId}
            orgName={o.orgName}
            message={`Halo pengurus ${o.orgName}, kami dari Hima A. Sesi kami pada ${session.date} pukul ${session.startTime.replace(':', '.')}–${session.endTime.replace(':', '.')} WIB beririsan dengan ${o.programName}. Boleh kita koordinasikan?`}
          />
        </div>
      ))}

      {session.showRoom && session.precision === 'date' && (
        <div className="session-room" ref={slotRef}>
          <p className="field-help">
            Tersimpan sebagai pemakaian ruangan terpisah yang terhubung ke sesi ini (izin tetap
            diurus terpisah ke kampus). Jam selesai wajib untuk ruangan.
          </p>
          <Button variant="secondary" onClick={() => setFinderOpen(true)}>
            Cari ruangan kosong
          </Button>
          <div className="field">
            <label htmlFor={`${idp}-room`}>Ruangan</label>
            <Select
              id={`${idp}-room`}
              label={`Pilih ruangan ${label}`}
              value={session.room}
              onChange={(val) => onPatch({ room: val as RoomId })}
              options={roomOptions}
            />
          </div>
          <div className="field-pair">
            <div className="field">
              <label htmlFor={`${idp}-room-start`}>Mulai pakai (WIB)</label>
              <input
                id={`${idp}-room-start`}
                type="time"
                value={session.roomStart}
                onChange={(e) => onPatch({ roomStart: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor={`${idp}-room-end`}>Selesai pakai (WIB)</label>
              <input
                id={`${idp}-room-end`}
                type="time"
                value={session.roomEnd}
                onChange={(e) => onPatch({ roomEnd: e.target.value })}
              />
            </div>
          </div>
          {finderOpen && (
            <FinderDialog
              initial={{
                date: session.date,
                start: session.roomStart || '13:00',
                end: session.roomEnd || '15:00',
              }}
              onClose={() => setFinderOpen(false)}
              onPick={(pick) => {
                setFinderOpen(false)
                onPatch({
                  room: pick.room,
                  date: pick.date,
                  roomStart: pick.start,
                  roomEnd: pick.end,
                })
              }}
            />
          )}
          {conflict && (
            <InlineConflictBanner
              result={conflict}
              onChangeSlot={() =>
                slotRef.current?.querySelector<HTMLInputElement>('input[type="time"]')?.focus()
              }
              onDetachRoom={() => onPatch({ showRoom: false })}
              onRetry={() => setRetry((n) => n + 1)}
            />
          )}
        </div>
      )}
    </div>
  )
}
