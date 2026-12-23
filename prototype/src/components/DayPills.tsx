import type { KeyboardEvent } from 'react'
import { motion } from 'motion/react'
import { Icon } from './ui'

export type DayPillItem = {
  iso: string
  weekday: string
  dayNumber: number
  count: number
  closures: number
  today: boolean
  disabled?: boolean
  label: string
}

const MAX_DOTS = 3

function Density({ count, closures }: { count: number; closures: number }) {
  const dots = Math.min(count, closures > 0 ? MAX_DOTS - 1 : MAX_DOTS)
  return (
    <span className="day-pill-density" aria-hidden="true">
      {Array.from({ length: dots }, (_, index) => (
        <span className="day-pill-dot" key={index} />
      ))}
      {count > dots && closures === 0 && <span className="day-pill-more">+</span>}
      {closures > 0 && <Icon name="warning" className="day-pill-warning" />}
    </span>
  )
}

// Pil tujuh hari: dipakai Minggu ini (mobile) dan Papan ruangan. Panah kiri/kanan memindahkan pilihan.
export function DayPills({
  days,
  selected,
  onSelect,
  label,
  idPrefix,
  layoutId,
  panelId,
}: {
  days: DayPillItem[]
  selected: string
  onSelect: (iso: string) => void
  label: string
  idPrefix: string
  layoutId: string
  panelId?: (iso: string) => string
}) {
  const enabled = days.filter((day) => !day.disabled)
  const move = (iso: string) => {
    onSelect(iso)
    document.getElementById(`${idPrefix}-${iso}`)?.focus()
  }
  const onKeyDown = (event: KeyboardEvent) => {
    const index = enabled.findIndex((day) => day.iso === selected)
    let next = -1
    if (event.key === 'ArrowRight') next = Math.min(index + 1, enabled.length - 1)
    else if (event.key === 'ArrowLeft') next = Math.max(index - 1, 0)
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = enabled.length - 1
    if (next < 0) return
    event.preventDefault()
    move(enabled[next].iso)
  }

  return (
    <div className="day-pills" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
      {days.map((day) => {
        const isSelected = day.iso === selected
        return (
          <button
            key={day.iso}
            id={`${idPrefix}-${day.iso}`}
            type="button"
            role="tab"
            aria-selected={isSelected}
            aria-disabled={day.disabled || undefined}
            aria-controls={panelId?.(day.iso)}
            aria-label={day.label}
            tabIndex={isSelected ? 0 : -1}
            className={`day-pill ${day.today ? 'day-pill--today' : ''} ${isSelected ? 'day-pill--selected' : ''} ${day.disabled ? 'day-pill--disabled' : ''}`}
            onClick={() => {
              if (!day.disabled) onSelect(day.iso)
            }}
          >
            {isSelected && (
              <motion.span
                layoutId={layoutId}
                className="day-pill-bg"
                aria-hidden="true"
                transition={{ type: 'spring', stiffness: 480, damping: 36 }}
              />
            )}
            <span className="day-pill-weekday" aria-hidden="true">
              {day.weekday}
            </span>
            <span className="day-pill-number" aria-hidden="true">
              {day.dayNumber}
            </span>
            <Density count={day.count} closures={day.closures} />
          </button>
        )
      })}
    </div>
  )
}
