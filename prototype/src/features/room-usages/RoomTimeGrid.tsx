import { Icon } from '../../components/ui'
import { OrgLogo } from '../../components/Organizations'
import { FlagDots } from '../../components/BoardMarks'
import { usageLabel } from '../../components/board-labels'
import { appToday, dotTime, formatShortDate, getAppNow, wibParts } from '../../lib/clock'
import {
  BOARD_FROM_MIN,
  BOARD_SPAN_MIN,
  BOARD_TO_MIN,
  formatFree,
  percentOf,
  roomDay,
} from '../../lib/room-board'
import type { RoomDay } from '../../lib/room-board'
import { ROOMS, roomMeta, roomNames } from '../../room-catalog'
import type { RoomId } from '../../room-catalog'
import type { RoomUsage } from '../../room-fixtures'
import type { CSSProperties } from 'react'

export type SlotPick = { room: RoomId; date: string; start: string; end: string }

const HOUR_LABELS = Array.from({ length: 10 }, (_, index) => 8 + index)

function nowMinute(): number {
  const parts = wibParts(getAppNow().toISOString())
  return Number(parts.hh) * 60 + Number(parts.mm)
}

function freeText(day: RoomDay): string {
  return day.free.map((slot) => `${dotTime(slot.start)}–${dotTime(slot.end)}`).join(', ')
}

function ClosureBar({ day, onOpenDay }: { day: RoomDay; onOpenDay: (room: RoomId) => void }) {
  const closure = day.closure
  if (!closure) return null
  const left = percentOf(day.closureFrom)
  const style = { left: `${left}%`, width: `${percentOf(day.closureTo) - left}%` }
  const chip = (
    <span className="room-closure-chip">
      <Icon name="warning" />
      <span>
        {day.affected > 0
          ? `Ditutup · ${day.affected} jadwal terdampak`
          : `Ditutup · ${closure.reason}`}
      </span>
    </span>
  )
  return day.affected > 0 ? (
    <button
      type="button"
      className="room-closure"
      style={style}
      title={closure.reason}
      aria-label={`${roomNames[day.room]} ditutup, ${closure.reason}, ${day.affected} jadwal terdampak. Buka jadwal.`}
      onClick={() => onOpenDay(day.room)}
    >
      {chip}
    </button>
  ) : (
    <span className="room-closure" style={style} title={closure.reason}>
      {chip}
    </span>
  )
}
function RoomRow({
  room,
  date,
  canBook,
  onPick,
  onOpenUsage,
  onOpenDay,
}: {
  room: RoomId
  date: string
  canBook: boolean
  onPick: (slot: SlotPick) => void
  onOpenUsage: (usage: RoomUsage) => void
  onOpenDay: (room: RoomId) => void
}) {
  const day = roomDay(room, date)
  const style = { '--lanes': day.lanes } as CSSProperties
  const freeCell =
    day.state === 'closed' ? 'Tutup' : day.state === 'full' ? 'Penuh' : formatFree(day.freeMinutes)

  return (
    <li className={`room-row room-row--${day.state}`} style={style}>
      <div className="room-row-label">
        <strong title={roomNames[room]}>{roomNames[room]}</strong>
        <span>{roomMeta(room)}</span>
      </div>
      <div className="room-track">
        {day.state === 'closed' ? (
          <ClosureBar day={day} onOpenDay={onOpenDay} />
        ) : (
          <>
            {day.bars.map((bar) => {
              const { usage } = bar.scheduled
              const left = percentOf(bar.startMin)
              const width = percentOf(bar.endMin) - left
              return (
                <button
                  type="button"
                  key={usage.id}
                  className={`room-bar room-bar--${usage.status}`}
                  style={
                    { left: `${left}%`, width: `${width}%`, '--lane': bar.lane } as CSSProperties
                  }
                  title={`${usage.title} · ${dotTime(bar.scheduled.start)}–${dotTime(bar.scheduled.end)}`}
                  aria-label={usageLabel(
                    usage,
                    roomNames[room],
                    dotTime(bar.scheduled.start),
                    dotTime(bar.scheduled.end),
                  )}
                  onClick={() => onOpenUsage(usage)}
                >
                  <span className="room-bar-body">
                    <OrgLogo id={usage.org} />
                    <span className="room-bar-title">{usage.title}</span>
                    <FlagDots usage={usage} />
                    {usage.status === 'approved' ? (
                      <Icon name="check" className="room-bar-check" />
                    ) : (
                      <span className="room-bar-dot" aria-hidden="true" />
                    )}
                  </span>
                </button>
              )
            })}
            {canBook &&
              day.free.map((slot) => {
                const startMin = Number(slot.start.slice(0, 2)) * 60 + Number(slot.start.slice(3))
                const endMin = Number(slot.end.slice(0, 2)) * 60 + Number(slot.end.slice(3))
                const left = percentOf(startMin)
                return (
                  <button
                    type="button"
                    key={slot.start}
                    className="room-ghost"
                    style={{ left: `${left}%`, width: `${percentOf(endMin) - left}%` }}
                    aria-label={`Jam kosong ${roomNames[room]} ${formatShortDate(date)} ${dotTime(slot.start)}–${dotTime(slot.end)}. Isi form jadwal.`}
                    onClick={() => onPick({ room, date, start: slot.start, end: slot.end })}
                  >
                    <Icon name="plus" />
                    <span className="room-ghost-time">
                      {dotTime(slot.start)}–{dotTime(slot.end)}
                    </span>
                  </button>
                )
              })}
          </>
        )}
      </div>
      <div className="room-row-free">
        <span>{freeCell}</span>
        {!canBook && day.free.length > 0 && (
          <span className="sr-only">Jam kosong {freeText(day)}</span>
        )}
      </div>
    </li>
  )
}

// Desktop: satu baris per ruangan, bar menurut jam, garis "sekarang" untuk hari ini.
export function RoomTimeGrid({
  rooms,
  date,
  canBook,
  onPick,
  onOpenUsage,
  onOpenDay,
}: {
  rooms: RoomId[]
  date: string
  canBook: boolean
  onPick: (slot: SlotPick) => void
  onOpenUsage: (usage: RoomUsage) => void
  onOpenDay: (room: RoomId) => void
}) {
  const now = nowMinute()
  const showNow = date === appToday() && now >= BOARD_FROM_MIN && now <= BOARD_TO_MIN
  const ordered = ROOMS.map((room) => room.id).filter((id) => rooms.includes(id))

  return (
    <div className="room-grid">
      <div className="room-grid-head" aria-hidden="true">
        <span className="room-grid-corner">Ruangan</span>
        <span className="room-grid-hours">
          {HOUR_LABELS.map((hour, index) => (
            <span key={hour} style={{ left: `${(index / 9) * 100}%` }}>
              {String(hour).padStart(2, '0')}
            </span>
          ))}
        </span>
        <span className="room-grid-free-head">Kosong</span>
      </div>
      <div className="room-grid-body">
        <ul className="room-rows">
          {ordered.map((room) => (
            <RoomRow
              key={room}
              room={room}
              date={date}
              canBook={canBook}
              onPick={onPick}
              onOpenUsage={onOpenUsage}
              onOpenDay={onOpenDay}
            />
          ))}
        </ul>
        {showNow && (
          <span className="room-now-layer" aria-hidden="true">
            <span
              className="room-now"
              style={{ left: `${((now - BOARD_FROM_MIN) / BOARD_SPAN_MIN) * 100}%` }}
            />
          </span>
        )}
      </div>
    </div>
  )
}
