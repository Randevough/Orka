import { Button, Dialog, Icon } from '../../components/ui'
import { OrgLogo } from '../../components/Organizations'
import { StatusMark } from '../../components/BoardMarks'
import { usageLabel } from '../../components/board-labels'
import { dotTime, formatLongDate, formatShortDate, weekdayLong } from '../../lib/clock'
import { formatFree, hourStates, roomDay } from '../../lib/room-board'
import { ROOMS, roomMeta, roomNames, roomShortNames } from '../../room-catalog'
import type { RoomId } from '../../room-catalog'
import type { RoomUsage } from '../../room-fixtures'
import type { SlotPick } from './RoomTimeGrid'

// Mobile dan tablet: kartu per ruangan dengan sembilan segmen jam.
export function RoomCards({
  rooms,
  date,
  onlyFree,
  onOpenDay,
}: {
  rooms: RoomId[]
  date: string
  onlyFree: boolean
  onOpenDay: (room: RoomId) => void
}) {
  const cards = ROOMS.map((room) => room.id)
    .filter((id) => rooms.includes(id))
    .map((id) => ({ id, day: roomDay(id, date) }))
    .filter(({ day }) => !onlyFree || day.state === 'open')

  if (cards.length === 0) {
    return <p className="week-empty">Tidak ada ruangan dengan jam kosong pada hari ini.</p>
  }

  return (
    <ul className="room-cards">
      {cards.map(({ id, day }) => {
        const footer =
          day.state === 'closed'
            ? 'Ditutup'
            : day.state === 'full'
              ? 'Penuh'
              : `${formatFree(day.freeMinutes)} kosong`
        return (
          <li key={id}>
            <button
              type="button"
              className={`room-card room-card--${day.state}`}
              aria-label={`${roomNames[id]}, ${roomMeta(id)}, ${footer}. Buka jadwal.`}
              onClick={() => onOpenDay(id)}
            >
              <strong className="room-card-name">{roomShortNames[id]}</strong>
              <span className="room-card-meta">{roomMeta(id)}</span>
              <span className="room-segments" aria-hidden="true">
                {hourStates(day).map((state, index) => (
                  <span key={index} className={`room-seg room-seg--${state}`} />
                ))}
              </span>
              <span className="room-card-foot">
                {day.state === 'closed' && <Icon name="warning" />}
                {footer}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

// Lembar jadwal satu ruangan pada satu hari: sheet bawah di HP, dialog di desktop.
export function RoomDaySheet({
  room,
  date,
  canBook,
  asSheet,
  onPick,
  onOpenUsage,
  onClose,
}: {
  room: RoomId
  date: string
  canBook: boolean
  asSheet: boolean
  onPick: (slot: SlotPick) => void
  onOpenUsage: (usage: RoomUsage) => void
  onClose: () => void
}) {
  const day = roomDay(room, date)
  return (
    <Dialog
      title={roomNames[room]}
      description={`${weekdayLong(date)}, ${formatLongDate(date)} · ${roomMeta(room)}`}
      drawer={asSheet}
      onClose={onClose}
    >
      <div className="room-sheet">
        {day.closure && (
          <div className="feedback-panel feedback-panel--warning">
            <Icon name="warning" />
            <span>
              <strong>Ditutup.</strong> {day.closure.reason}.
              {day.affected > 0 &&
                ` ${day.affected} jadwal terdampak; Pengurus perlu menentukan penyesuaian.`}
            </span>
          </div>
        )}
        <section aria-label="Jadwal">
          <h3>Jadwal</h3>
          {day.usages.length === 0 ? (
            <p className="finder-empty">Belum ada pemakaian tercatat.</p>
          ) : (
            <ul className="room-sheet-list">
              {day.usages.map((item) => (
                <li key={item.usage.id}>
                  <button
                    type="button"
                    className="room-sheet-row"
                    aria-label={usageLabel(
                      item.usage,
                      roomNames[room],
                      dotTime(item.start),
                      dotTime(item.end),
                    )}
                    onClick={() => onOpenUsage(item.usage)}
                  >
                    <span className="room-sheet-time">
                      {dotTime(item.start)}–{dotTime(item.end)}
                    </span>
                    <span className="room-sheet-main">
                      <strong>{item.usage.title}</strong>
                      <span>
                        <OrgLogo id={item.usage.org} />
                        {item.orgName}
                      </span>
                    </span>
                    <StatusMark status={item.usage.status} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
        {day.state !== 'closed' && (
          <section aria-label="Jam kosong">
            <h3>Jam kosong</h3>
            {day.free.length === 0 ? (
              <p className="finder-empty">Penuh pada jam layanan 08.00–17.00.</p>
            ) : (
              <ul className="room-sheet-chips">
                {day.free.map((slot) => (
                  <li key={slot.start}>
                    {canBook ? (
                      <Button
                        className="room-slot-chip"
                        aria-label={`Jam kosong ${roomNames[room]} ${formatShortDate(date)} ${dotTime(slot.start)}–${dotTime(slot.end)}. Isi form jadwal.`}
                        onClick={() => onPick({ room, date, start: slot.start, end: slot.end })}
                      >
                        <Icon name="plus" />
                        {dotTime(slot.start)}–{dotTime(slot.end)}
                      </Button>
                    ) : (
                      <span className="room-slot-chip room-slot-chip--static">
                        {dotTime(slot.start)}–{dotTime(slot.end)}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {!canBook && (
              <p className="field-help">Pengurus yang sudah masuk bisa mengisi jadwal dari sini.</p>
            )}
          </section>
        )}
      </div>
    </Dialog>
  )
}
