import { useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { Link } from 'react-router'
import { Badge, Icon } from '../../components/ui'
import { FlagDots, StatusMark } from '../../components/BoardMarks'
import { usageLabel } from '../../components/board-labels'
import { OrgLogo } from '../../components/Organizations'
import { dotTime } from '../../lib/clock'
import {
  BOARD_FROM_MIN,
  BOARD_SPAN_MIN,
  BOARD_TO_MIN,
  nowMinute,
  percentOf,
} from '../../lib/room-board'
import type { BoardBar } from '../../lib/room-board'
import { dayAriaLabel } from '../../lib/week-view'
import type { WeekDay } from '../../lib/week-view'
import type { ScheduledUsage } from '../../lib/schedule-source'
import { roomNames, roomShortNames } from '../../room-catalog'
import type { RoomUsage } from '../../room-fixtures'

const MAX_LANES = 3
const MAX_CLOSURES = 2
const AGENDA_ROWS = 3
// Bar yang lebarnya di bawah 8% sumbu jam hanya menampilkan logo.
const NARROW_PERCENT = 8
const MIN_BAR_PERCENT = 2
const HOUR_LABELS = Array.from({ length: 10 }, (_, index) => 8 + index)

function ClosureChips({ day, compact = false }: { day: WeekDay; compact?: boolean }) {
  if (day.closures.length === 0) return null
  const shown = day.closures.slice(0, MAX_CLOSURES)
  const rest = day.closures.length - shown.length
  return (
    <ul className="closure-chips" aria-label="Penutupan ruangan">
      {shown.map((closure) => (
        <li className="closure-chip" key={`${closure.room}-${closure.startDate}`}>
          <Icon name="warning" />
          <span title={`${roomNames[closure.room]} ditutup. ${closure.reason}`}>
            {compact ? roomShortNames[closure.room] : roomNames[closure.room]} ditutup
          </span>
        </li>
      ))}
      {rest > 0 && <li className="closure-chip">+{rest} penutupan</li>}
    </ul>
  )
}

function countText(day: WeekDay): string {
  return day.items.length === 0 ? 'Kosong' : `${day.items.length} kegiatan`
}

function WeekRow({ item, onOpen }: { item: ScheduledUsage; onOpen: (usage: RoomUsage) => void }) {
  const { usage } = item
  const start = dotTime(item.start)
  const end = dotTime(item.end)
  return (
    <button
      type="button"
      className="week-row"
      onClick={() => onOpen(usage)}
      aria-label={usageLabel(usage, roomNames[usage.room], start, end)}
    >
      <span className="week-row-time">
        <strong>{start}</strong>
        <small>{end}</small>
      </span>
      <span className="week-row-main">
        <strong className="week-row-title">{usage.title}</strong>
        <span className="week-row-meta">
          <OrgLogo id={usage.org} />
          <span>
            {roomNames[usage.room]} · {item.orgName}
          </span>
        </span>
      </span>
      <span className="week-row-status">
        <StatusMark status={usage.status} />
        {usage.adjustment && (
          <Badge tone="warning" variant="flag">
            Perlu penyesuaian
          </Badge>
        )}
        {usage.dispute && (
          <Badge tone="review" variant="flag">
            Peninjauan
          </Badge>
        )}
      </span>
    </button>
  )
}

// Bar kegiatan memakai kelas yang sama dengan Papan ruangan agar tampilannya identik.
function WeekBarButton({ bar, onOpen }: { bar: BoardBar; onOpen: (usage: RoomUsage) => void }) {
  const { usage } = bar.scheduled
  const start = dotTime(bar.scheduled.start)
  const end = dotTime(bar.scheduled.end)
  const from = percentOf(bar.startMin)
  const width = Math.max(percentOf(bar.endMin) - from, MIN_BAR_PERCENT)
  const left = Math.min(from, 100 - width)
  const narrow = width < NARROW_PERCENT
  return (
    <button
      type="button"
      className={`room-bar week-bar room-bar--${usage.status}${narrow ? ' week-bar--narrow' : ''}`}
      style={{ left: `${left}%`, width: `${width}%`, '--lane': bar.lane } as CSSProperties}
      title={`${usage.title} · ${start}–${end}`}
      aria-label={usageLabel(usage, roomNames[usage.room], start, end)}
      onClick={() => onOpen(usage)}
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
}

function WeekTimeRow({
  day,
  expanded,
  onToggle,
  onOpen,
}: {
  day: WeekDay
  expanded: boolean
  onToggle: () => void
  onOpen: (usage: RoomUsage) => void
}) {
  const hidden = day.bars.filter((bar) => bar.lane >= MAX_LANES).length
  const shown = expanded ? day.bars : day.bars.filter((bar) => bar.lane < MAX_LANES)
  const lanes = expanded ? day.lanes : Math.min(day.lanes, MAX_LANES)
  const style = { '--lanes': lanes, '--more': hidden > 0 ? '44px' : '0px' } as CSSProperties
  return (
    <li className={`week-time-row ${day.today ? 'week-time-row--today' : ''}`}>
      <div className="week-time-label">
        <h2 aria-label={day.label}>
          <span className="week-time-weekday" aria-hidden="true">
            {day.weekday}
          </span>
          <span className="week-time-number" aria-hidden="true">
            {day.dayNumber}
          </span>
        </h2>
        {day.today && <span className="today-pill">Hari ini</span>}
        <span className="week-time-count">{countText(day)}</span>
        <ClosureChips day={day} compact />
      </div>
      <div className="week-time-track" style={style}>
        {day.items.length === 0 ? (
          <span className="week-time-empty">Kosong</span>
        ) : (
          shown.map((bar) => (
            <WeekBarButton key={bar.scheduled.usage.id} bar={bar} onOpen={onOpen} />
          ))
        )}
        {hidden > 0 && (
          <button
            type="button"
            className="week-lane-more"
            aria-expanded={expanded}
            onClick={onToggle}
          >
            {expanded ? 'Lebih sedikit' : `+${hidden} lagi`}
          </button>
        )}
      </div>
    </li>
  )
}

function WeekLegend() {
  return (
    <ul className="room-legend week-time-legend" aria-label="Keterangan warna">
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
      <li>
        <span className="flag-dot flag-dot--warning" aria-hidden="true" />
        Perlu penyesuaian
      </li>
      <li>Logo = ormawa</li>
    </ul>
  )
}

// Desktop: satu baris per hari, semua berbagi sumbu jam 08.00-17.00.
export function WeekTimeBoard({
  days,
  onOpen,
}: {
  days: WeekDay[]
  onOpen: (usage: RoomUsage) => void
}) {
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())
  const toggle = (iso: string) =>
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(iso)) next.delete(iso)
      else next.add(iso)
      return next
    })
  const now = nowMinute()
  const showNow = days.some((day) => day.today) && now >= BOARD_FROM_MIN && now <= BOARD_TO_MIN

  return (
    <>
      <div className="week-time-board">
        <div className="week-time-head" aria-hidden="true">
          <span className="week-time-corner">Hari</span>
          <span className="week-time-hours">
            {HOUR_LABELS.map((hour, index) => (
              <span key={hour} style={{ left: `${(index / 9) * 100}%` }}>
                {String(hour).padStart(2, '0')}
              </span>
            ))}
          </span>
          <span />
        </div>
        <div className="week-time-body">
          <ol className="week-time-rows" aria-label="Papan tujuh hari">
            {days.map((day) => (
              <WeekTimeRow
                key={day.iso}
                day={day}
                expanded={expanded.has(day.iso)}
                onToggle={() => toggle(day.iso)}
                onOpen={onOpen}
              />
            ))}
          </ol>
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
      <WeekLegend />
    </>
  )
}

const AGENDA_ID = 'week-agenda'

function MapRow({
  day,
  selected,
  onSelect,
  onKey,
  tabRef,
}: {
  day: WeekDay
  selected: boolean
  onSelect: () => void
  onKey: (event: KeyboardEvent<HTMLButtonElement>) => void
  tabRef: (el: HTMLButtonElement | null) => void
}) {
  const classes = ['week-map-row']
  if (selected) classes.push('week-map-row--selected')
  if (day.today) classes.push('week-map-row--today')
  return (
    <button
      type="button"
      role="tab"
      ref={tabRef}
      id={`week-map-${day.iso}`}
      className={classes.join(' ')}
      aria-selected={selected}
      aria-controls={AGENDA_ID}
      aria-label={dayAriaLabel(day)}
      tabIndex={selected ? 0 : -1}
      onClick={onSelect}
      onKeyDown={onKey}
    >
      <span className="week-map-label" aria-hidden="true">
        <span className="week-map-weekday">{day.weekday}</span>
        <span className="week-map-number">{day.dayNumber}</span>
      </span>
      <span className="week-map-track" aria-hidden="true">
        {day.bars
          .filter((bar) => bar.lane < MAX_LANES)
          .map((bar) => {
            const from = percentOf(bar.startMin)
            const width = Math.max(percentOf(bar.endMin) - from, MIN_BAR_PERCENT)
            return (
              <span
                key={bar.scheduled.usage.id}
                className={`week-map-bar week-map-bar--${bar.scheduled.usage.status}`}
                style={
                  {
                    left: `${Math.min(from, 100 - width)}%`,
                    width: `${width}%`,
                    '--lane': bar.lane,
                  } as CSSProperties
                }
              />
            )
          })}
      </span>
      <span className="week-map-count" aria-hidden="true">
        {day.closures.length > 0 && <Icon name="warning" />}
        {day.items.length}
      </span>
    </button>
  )
}

function DayAgenda({ day, onOpen }: { day: WeekDay; onOpen: (usage: RoomUsage) => void }) {
  const [open, setOpen] = useState(false)
  const rest = day.items.length - AGENDA_ROWS
  const shown = open ? day.items : day.items.slice(0, AGENDA_ROWS)
  return (
    <section
      id={AGENDA_ID}
      role="tabpanel"
      aria-labelledby={`week-map-${day.iso}`}
      className="week-agenda"
    >
      <header className="week-agenda-head">
        <h2>
          {day.label}
          {day.today ? ' · Hari ini' : ''}
        </h2>
        <span className="count-chip">{countText(day)}</span>
      </header>
      <ClosureChips day={day} />
      {day.items.length === 0 ? (
        <div className="week-agenda-empty">
          <Icon name="room" />
          <strong>Kosong</strong>
          <p>Tidak ada kegiatan tercatat. Cek Papan ruangan untuk jam kosong.</p>
          <Link className="week-attention-link" to="/ruangan">
            Buka Papan ruangan
          </Link>
        </div>
      ) : (
        <ul className="week-rows">
          {shown.map((item) => (
            <li key={item.usage.id}>
              <WeekRow item={item} onOpen={onOpen} />
            </li>
          ))}
        </ul>
      )}
      {rest > 0 && (
        <button
          type="button"
          className="week-agenda-more"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? 'Tampilkan lebih sedikit' : `${rest} kegiatan lagi`}
        </button>
      )}
    </section>
  )
}

// Mobile dan tablet: peta pekan tujuh baris, lalu agenda untuk hari yang dipilih.
export function WeekMapAgenda({
  days,
  onOpen,
}: {
  days: WeekDay[]
  onOpen: (usage: RoomUsage) => void
}) {
  const [selected, setSelected] = useState(() =>
    Math.max(
      0,
      days.findIndex((day) => day.today),
    ),
  )
  const tabs = useRef<(HTMLButtonElement | null)[]>([])

  const move = (index: number) => {
    const next = Math.min(Math.max(index, 0), days.length - 1)
    setSelected(next)
    tabs.current[next]?.focus()
  }
  const onKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') move(selected + 1)
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') move(selected - 1)
    else if (event.key === 'Home') move(0)
    else if (event.key === 'End') move(days.length - 1)
    else return
    event.preventDefault()
  }

  const day = days[selected]
  return (
    <div className="week-mobile">
      <div className="week-map" role="tablist" aria-label="Pilih hari">
        {days.map((item, index) => (
          <MapRow
            key={item.iso}
            day={item}
            selected={index === selected}
            onSelect={() => setSelected(index)}
            onKey={onKey}
            tabRef={(el) => {
              tabs.current[index] = el
            }}
          />
        ))}
      </div>
      <DayAgenda key={day.iso} day={day} onOpen={onOpen} />
    </div>
  )
}
