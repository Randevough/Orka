import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { Badge, Icon } from '../../components/ui'
import { DayPills } from '../../components/DayPills'
import type { DayPillItem } from '../../components/DayPills'
import { FlagDots, SpanBar, StatusMark } from '../../components/BoardMarks'
import { usageLabel } from '../../components/board-labels'
import { OrgLogo } from '../../components/Organizations'
import { dotTime } from '../../lib/clock'
import { prefersReducedMotion } from '../../lib/motion'
import { dayAriaLabel, spanPercent } from '../../lib/week-view'
import type { WeekDay } from '../../lib/week-view'
import type { ScheduledUsage } from '../../lib/schedule-source'
import { roomNames, roomShortNames } from '../../room-catalog'
import type { RoomUsage } from '../../room-fixtures'

const MAX_CARDS = 4
const MAX_CLOSURES = 2

function ClosureChips({ day }: { day: WeekDay }) {
  if (day.closures.length === 0) return null
  const shown = day.closures.slice(0, MAX_CLOSURES)
  const rest = day.closures.length - shown.length
  return (
    <ul className="closure-chips" aria-label="Penutupan ruangan">
      {shown.map((closure) => (
        <li className="closure-chip" key={`${closure.room}-${closure.startDate}`}>
          <Icon name="warning" />
          <span title={closure.reason}>{roomNames[closure.room]} ditutup</span>
        </li>
      ))}
      {rest > 0 && <li className="closure-chip">+{rest} penutupan</li>}
    </ul>
  )
}

function WeekCard({ item, onOpen }: { item: ScheduledUsage; onOpen: (usage: RoomUsage) => void }) {
  const { usage } = item
  const start = dotTime(item.start)
  const end = dotTime(item.end)
  return (
    <button
      type="button"
      className="week-card"
      onClick={() => onOpen(usage)}
      aria-label={usageLabel(usage, roomNames[usage.room], start, end)}
    >
      <span className="week-card-time">
        {start}–{end}
      </span>
      <strong className="week-card-title" title={usage.title}>
        {usage.title}
      </strong>
      <SpanBar {...spanPercent(item.start, item.end)} />
      <span className="week-card-foot">
        <OrgLogo id={usage.org} />
        <span className="week-card-room">{roomShortNames[usage.room]}</span>
        <FlagDots usage={usage} />
        <StatusMark status={usage.status} />
      </span>
    </button>
  )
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
        <SpanBar {...spanPercent(item.start, item.end)} />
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

// Desktop: tujuh kolom, satu per hari, terbaca sekali pandang.
export function WeekBoard({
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

  return (
    <ol className="week-board" aria-label="Papan tujuh hari">
      {days.map((day) => {
        const open = expanded.has(day.iso)
        const shown = open ? day.items : day.items.slice(0, MAX_CARDS)
        const rest = day.items.length - MAX_CARDS
        return (
          <li key={day.iso} className={`week-col ${day.today ? 'week-col--today' : ''}`}>
            <header className="week-col-head">
              <h2 aria-label={day.label}>
                <span className="week-col-weekday" aria-hidden="true">
                  {day.weekday}
                </span>
                <span className="week-col-number" aria-hidden="true">
                  {day.dayNumber}
                </span>
              </h2>
              <span className="week-col-tags">
                {day.today && <span className="today-pill">Hari ini</span>}
                <span className="count-chip">
                  {day.items.length === 0 ? 'Kosong' : `${day.items.length} kegiatan`}
                </span>
              </span>
            </header>
            <ClosureChips day={day} />
            {day.items.length === 0 ? (
              <div className="week-empty-box">Kosong</div>
            ) : (
              <ul className="week-cards">
                {shown.map((item) => (
                  <li key={item.usage.id}>
                    <WeekCard item={item} onOpen={onOpen} />
                  </li>
                ))}
              </ul>
            )}
            {rest > 0 && (
              <button
                type="button"
                className="week-more"
                aria-expanded={open}
                onClick={() => toggle(day.iso)}
              >
                {open ? 'Tampilkan lebih sedikit' : `+${rest} lainnya`}
              </button>
            )}
          </li>
        )
      })}
    </ol>
  )
}

function pillItems(days: WeekDay[]): DayPillItem[] {
  return days.map((day) => ({
    iso: day.iso,
    weekday: day.weekday,
    dayNumber: day.dayNumber,
    count: day.items.length,
    closures: day.closures.length,
    today: day.today,
    label: dayAriaLabel(day),
  }))
}

// Mobile dan tablet: pil hari yang menempel di atas, panel per hari digeser dengan scroll-snap.
export function WeekPanes({
  days,
  onOpen,
}: {
  days: WeekDay[]
  onOpen: (usage: RoomUsage) => void
}) {
  const [selected, setSelected] = useState(0)
  const scroller = useRef<HTMLDivElement>(null)
  const target = useRef<number | null>(null)

  const choose = (iso: string) => {
    const index = days.findIndex((day) => day.iso === iso)
    if (index < 0) return
    setSelected(index)
    const el = scroller.current
    if (!el || typeof el.scrollTo !== 'function') return
    const left = index * el.clientWidth
    if (Math.abs(el.scrollLeft - left) < 1) {
      target.current = null
      return
    }
    target.current = index
    el.scrollTo({ left, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  const onScroll = () => {
    const el = scroller.current
    if (!el || el.clientWidth === 0) return
    const index = Math.round(el.scrollLeft / el.clientWidth)
    if (target.current !== null) {
      if (index === target.current) target.current = null
      return
    }
    if (index !== selected && index >= 0 && index < days.length) setSelected(index)
  }

  return (
    <div className="week-mobile">
      <div className="week-pills-sticky">
        <DayPills
          days={pillItems(days)}
          selected={days[selected].iso}
          onSelect={choose}
          label="Pilih hari"
          idPrefix="week-pill"
          layoutId="week-day-pill"
          panelId={(iso) => `week-pane-${iso}`}
        />
      </div>
      <div
        className="week-panes"
        ref={scroller}
        onScroll={onScroll}
        onPointerDown={() => {
          target.current = null
        }}
      >
        {days.map((day, index) => (
          <section
            key={day.iso}
            id={`week-pane-${day.iso}`}
            role="tabpanel"
            aria-labelledby={`week-pill-${day.iso}`}
            className="week-pane"
            inert={index !== selected}
          >
            <header className="week-pane-head">
              <h2>
                {day.label}
                {day.today ? ' · Hari ini' : ''}
              </h2>
              <span className="count-chip">
                {day.items.length === 0 ? 'Kosong' : `${day.items.length} kegiatan`}
              </span>
            </header>
            <ClosureChips day={day} />
            {day.items.length === 0 ? (
              <div className="week-pane-empty">
                <Icon name="room" />
                <strong>Kosong</strong>
                <p>Tidak ada kegiatan tercatat. Cek Papan ruangan untuk jam kosong.</p>
                <Link className="week-attention-link" to="/ruangan">
                  Buka Papan ruangan
                </Link>
              </div>
            ) : (
              <ul className="week-rows">
                {day.items.map((item) => (
                  <li key={item.usage.id}>
                    <WeekRow item={item} onOpen={onOpen} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}
