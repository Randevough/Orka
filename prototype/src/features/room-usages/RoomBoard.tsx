import { useState } from 'react'
import { Button, Icon } from '../../components/ui'
import { DayPills } from '../../components/DayPills'
import type { DayPillItem } from '../../components/DayPills'
import { appToday } from '../../lib/clock'
import { DESKTOP_QUERY, useMediaQuery } from '../../lib/use-media-query'
import { buildWeek, dayAriaLabel } from '../../lib/week-view'
import { ROOM_IDS } from '../../room-catalog'
import type { RoomId } from '../../room-catalog'
import type { RoomUsage } from '../../room-fixtures'
import type { AccountPreview } from '../../manage-fixtures'
import { RoomDaySheet, RoomCards } from './RoomCards'
import { RoomTimeGrid } from './RoomTimeGrid'
import type { SlotPick } from './RoomTimeGrid'

const PANEL_ID = 'room-board-panel'

function Legend({ desktop, canBook }: { desktop: boolean; canBook: boolean }) {
  return (
    <ul className="room-legend" aria-label="Keterangan warna">
      <li>
        <span className="legend-swatch legend-swatch--free" aria-hidden="true" />
        Kosong
      </li>
      {desktop ? (
        <>
          <li>
            <span className="legend-swatch legend-swatch--approved" aria-hidden="true" />
            Disetujui
          </li>
          <li>
            <span className="legend-swatch legend-swatch--pending" aria-hidden="true" />
            Menunggu
          </li>
          <li>
            <span className="legend-swatch legend-swatch--planned" aria-hidden="true" />
            Rencana
          </li>
        </>
      ) : (
        <li>
          <span className="legend-swatch legend-swatch--busy" aria-hidden="true" />
          Terpakai
        </li>
      )}
      <li>
        <span className="legend-swatch legend-swatch--closed" aria-hidden="true" />
        Ditutup
      </li>
      {desktop && canBook && <li className="legend-hint">Ketuk jam kosong untuk mengisi jadwal</li>}
    </ul>
  )
}

export function AvailabilityBoard({
  weekStart,
  room,
  account,
  day,
  onSelectDay,
  onNextWeek,
  hasNextWeek,
  onPick,
  onOpenUsage,
}: {
  weekStart: string
  room: string
  account: AccountPreview
  day: string
  onSelectDay: (iso: string) => void
  onNextWeek: () => void
  hasNextWeek: boolean
  onPick: (slot: SlotPick) => void
  onOpenUsage: (usage: RoomUsage) => void
}) {
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const [sheetRoom, setSheetRoom] = useState<RoomId | null>(null)
  const [onlyFree, setOnlyFree] = useState(false)
  const today = appToday()
  const canBook = account === 'active'
  const week = buildWeek(weekStart, today)
  const selectable = week.filter((item) => item.iso >= today)
  const rooms: RoomId[] = ROOM_IDS.filter((id) => room === 'all' || room === id)

  const pills: DayPillItem[] = week.map((item) => ({
    iso: item.iso,
    weekday: item.weekday,
    dayNumber: item.dayNumber,
    count: item.items.length,
    closures: item.closures.length,
    today: item.today,
    disabled: item.iso < today,
    label: dayAriaLabel(item),
  }))

  return (
    <section className="room-board" aria-label="Papan ruangan">
      <div className="room-board-head">
        <h2>Papan ruangan</h2>
        <p className="room-board-note">
          Jam kosong 08.00–17.00 menurut catatan di sini, bukan jaminan.{' '}
          {canBook
            ? 'Ketuk jam kosong untuk mengisi form jadwal.'
            : account === 'public'
              ? 'Pengurus yang sudah masuk bisa mengisi jadwal dari papan ini.'
              : ''}
        </p>
      </div>

      {selectable.length === 0 ? (
        <div className="room-board-past">
          <p className="week-empty">Minggu ini sudah lewat.</p>
          {hasNextWeek && <Button onClick={onNextWeek}>Ke minggu berikutnya</Button>}
        </div>
      ) : (
        <>
          <DayPills
            days={pills}
            selected={day}
            onSelect={onSelectDay}
            label="Pilih hari papan ruangan"
            idPrefix="room-day"
            layoutId="room-day-pill"
            panelId={() => PANEL_ID}
          />
          <div className="room-board-tools">
            <Legend desktop={isDesktop} canBook={canBook} />
            {!isDesktop && (
              <button
                type="button"
                className="finder-toggle"
                aria-pressed={onlyFree}
                onClick={() => setOnlyFree(!onlyFree)}
              >
                <Icon name="filter" />
                Hanya yang kosong
              </button>
            )}
          </div>
          <div id={PANEL_ID} role="tabpanel" aria-labelledby={`room-day-${day}`}>
            {isDesktop ? (
              <RoomTimeGrid
                rooms={rooms}
                date={day}
                canBook={canBook}
                onPick={onPick}
                onOpenUsage={onOpenUsage}
                onOpenDay={setSheetRoom}
              />
            ) : (
              <RoomCards rooms={rooms} date={day} onlyFree={onlyFree} onOpenDay={setSheetRoom} />
            )}
          </div>
        </>
      )}

      {sheetRoom && (
        <RoomDaySheet
          room={sheetRoom}
          date={day}
          canBook={canBook}
          asSheet={!isDesktop}
          onPick={(slot) => {
            setSheetRoom(null)
            onPick(slot)
          }}
          onOpenUsage={(usage) => {
            setSheetRoom(null)
            onOpenUsage(usage)
          }}
          onClose={() => setSheetRoom(null)}
        />
      )}
    </section>
  )
}
