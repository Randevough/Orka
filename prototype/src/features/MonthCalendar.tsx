import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Badge, Button, Icon } from '../components/ui'
import { SlidingTabs } from '../components/ui/SlidingTabs'
import { OrgLogo, OrgStack } from '../components/Organizations'
import { organizations } from '../components/organizations-data'
import type { OrgId } from '../components/organizations-data'
import type { EventPreview } from '../fixtures'

export type CalendarEvent = EventPreview & {
  orgIds: OrgId[]
  id: string
  fromPrevious: boolean
  toNext: boolean
}
export type CalendarFixture = {
  cells: { day: number; outside: boolean; label: string; events: number[] }[]
  weeks: number
  events: CalendarEvent[]
  tentative: (EventPreview & { orgIds: OrgId[] })[]
  segments: {
    event: number
    week: number
    lane: number
    start: number
    end: number
    continuesBefore: boolean
    continuesAfter: boolean
  }[]
  overflow: { week: number; column: number; count: number; dayIndex: number }[]
}

function AgendaEvent({
  event,
  onOpen,
}: {
  event: EventPreview & { orgIds: OrgId[] }
  onOpen: (event: EventPreview) => void
}) {
  return (
    <button
      className={`agenda-event org-${organizations[event.orgIds[0]].color}`}
      onClick={() => onOpen(event)}
    >
      <span className="agenda-date">
        <Icon name={event.tentative ? 'clock' : 'calendar'} />
        <span>{event.when}</span>
      </span>
      <span className="agenda-event-copy">
        <strong>{event.name}</strong>
        <span>{event.org}</span>
      </span>
      <OrgStack ids={event.orgIds} />
      <Icon name="chevron" />
    </button>
  )
}

function defaultSelectedDay(fixture: CalendarFixture): number | null {
  const withEvent = fixture.cells.findIndex((day) => !day.outside && day.events.length > 0)
  if (withEvent >= 0) return withEvent
  const firstInMonth = fixture.cells.findIndex((day) => !day.outside)
  return firstInMonth >= 0 ? firstInMonth : null
}

export function MonthCalendar({
  name,
  year,
  fixture,
  orgIds,
  controls,
  onBack,
  onPrevious,
  onNext,
  onOpen,
}: {
  name: string
  year: string
  fixture: CalendarFixture
  orgIds: OrgId[]
  controls?: ReactNode
  onBack: () => void
  onPrevious?: () => void
  onNext?: () => void
  onOpen: (event: EventPreview) => void
}) {
  const [view, setView] = useState<'calendar' | 'agenda'>(() =>
    matchMedia('(max-width: 639px)').matches ? 'agenda' : 'calendar',
  )
  const [prevFixture, setPrevFixture] = useState(fixture)
  const [dayIndex, setDayIndex] = useState<number | null>(() => defaultSelectedDay(fixture))
  const [focusDay, setFocusDay] = useState(() => fixture.cells.findIndex((day) => !day.outside))
  const dayRefs = useRef<(HTMLButtonElement | null)[]>([])
  const heading = useRef<HTMLHeadingElement>(null)
  const previousMonthKey = useRef(`${name}-${year}`)

  if (prevFixture !== fixture) {
    setPrevFixture(fixture)
    setDayIndex(defaultSelectedDay(fixture))
    setFocusDay(fixture.cells.findIndex((day) => !day.outside))
  }

  useEffect(() => {
    const nextKey = `${name}-${year}`
    if (previousMonthKey.current !== nextKey) {
      previousMonthKey.current = nextKey
      heading.current?.focus()
    }
  }, [name, year])

  const selected = dayIndex === null ? null : fixture.cells[dayIndex]

  return (
    <div className="month-detail-page">
      <div className="month-subbar">
        <div className="month-subbar-nav">
          <Button
            className="icon-button"
            aria-label="Bulan sebelumnya"
            disabled={!onPrevious}
            onClick={onPrevious}
          >
            <Icon name="back" />
          </Button>
          <h2 ref={heading} tabIndex={-1} className="month-subbar-title">
            {name} <span>{year}</span>
          </h2>
          <Button
            className="icon-button"
            aria-label="Bulan berikutnya"
            disabled={!onNext}
            onClick={onNext}
          >
            <Icon name="arrow" />
          </Button>
          <span className="sr-only" role="status" aria-live="polite">
            {fixture.events.length + fixture.tentative.length} kegiatan ditampilkan pada {name}{' '}
            {year}.
          </span>
        </div>

        <div className="month-subbar-actions">
          {controls}
          <SlidingTabs
            layoutId="month-view-mode"
            label="Tampilan detail bulan"
            value={view}
            onChange={setView}
            options={[
              { value: 'calendar', label: 'Grid', icon: 'grid' },
              { value: 'agenda', label: 'Agenda', icon: 'list' },
            ]}
          />
          <Button variant="ghost" onClick={onBack}>
            Semua bulan
          </Button>
        </div>
      </div>

      {view === 'calendar' ? (
        <div className="month-split-layout">
          <div className="month-split-main">
            <section
              className="calendar-panel detail-calendar-panel"
              aria-label={`Detail kalender ${name} ${year}`}
            >
              <div className="org-legend" aria-label="Legenda penyelenggara">
                {orgIds.length ? (
                  orgIds.map((id) => (
                    <span key={id}>
                      <OrgLogo id={id} />
                      <span>{organizations[id].name}</span>
                    </span>
                  ))
                ) : (
                  <span>Belum ada penyelenggara tercatat pada bulan ini.</span>
                )}
              </div>
              <div
                className="date-calendar"
                role="grid"
                aria-label={`${name} ${year}, pilih tanggal dengan tombol panah`}
              >
                <div role="row" className="weekday-row">
                  {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((day) => (
                    <span role="columnheader" key={day}>
                      {day}
                    </span>
                  ))}
                </div>
                {Array.from({ length: fixture.weeks }, (_, week) => (
                  <div className="calendar-week" role="row" key={week}>
                    <div className="week-dates">
                      {fixture.cells.slice(week * 7, week * 7 + 7).map((day, column) => {
                        const index = week * 7 + column
                        return (
                          <div
                            role="gridcell"
                            className={`date-cell ${day.outside ? 'date-cell--outside' : ''} ${dayIndex === index ? 'date-cell--selected' : ''}`}
                            key={index}
                            aria-selected={dayIndex === index}
                          >
                            <button
                              ref={(node) => {
                                dayRefs.current[index] = node
                              }}
                              disabled={day.outside}
                              tabIndex={focusDay === index && !day.outside ? 0 : -1}
                              aria-label={`${day.label}, ${day.events.length} jadwal`}
                              onFocus={() => setFocusDay(index)}
                              onClick={() => setDayIndex(index)}
                              onKeyDown={(event) => {
                                const delta = {
                                  ArrowLeft: -1,
                                  ArrowRight: 1,
                                  ArrowUp: -7,
                                  ArrowDown: 7,
                                }[event.key]
                                let next: number
                                if (delta !== undefined)
                                  next = Math.max(
                                    0,
                                    Math.min(fixture.cells.length - 1, index + delta),
                                  )
                                else if (event.key === 'Home') next = week * 7
                                else if (event.key === 'End') next = week * 7 + 6
                                else return
                                event.preventDefault()
                                while (fixture.cells[next]?.outside && next !== index)
                                  next += next > index ? -1 : 1
                                dayRefs.current[next]?.focus()
                              }}
                            >
                              <span className="date-number-wrap">
                                {dayIndex === index && !day.outside && (
                                  <motion.span
                                    layoutId="selected-day-pill"
                                    className="date-pill-bg"
                                    aria-hidden="true"
                                    transition={{ type: 'spring', stiffness: 520, damping: 36 }}
                                  />
                                )}
                                <span
                                  className="date-number-label"
                                  aria-hidden={day.outside || undefined}
                                >
                                  {day.outside ? '' : day.day}
                                </span>
                              </span>
                            </button>
                          </div>
                        )
                      })}
                    </div>
                    <div className="week-events">
                      {fixture.segments
                        .filter((segment) => segment.week === week && segment.lane < 3)
                        .map((segment, index) => {
                          const event = fixture.events[segment.event]
                          return (
                            <button
                              key={index}
                              className={`calendar-event org-${organizations[event.orgIds[0]].color} ${segment.continuesBefore ? 'continues-before' : ''} ${segment.continuesAfter ? 'continues-after' : ''}`}
                              style={{
                                gridColumn: `${segment.start + 1} / ${segment.end + 2}`,
                                gridRow: segment.lane + 1,
                              }}
                              onClick={() => onOpen(event)}
                              aria-label={`${event.name}, ${event.org}, ${event.when}${segment.continuesBefore ? ', lanjutan dari sebelumnya' : ''}${segment.continuesAfter ? ', berlanjut ke berikutnya' : ''}`}
                            >
                              <span className="continuation-mark" aria-hidden="true">
                                {segment.continuesBefore ? '‹' : ''}
                              </span>
                              <OrgStack ids={event.orgIds} limit={2} />
                              <span className="calendar-event-title">{event.name}</span>
                              <span className="continuation-mark" aria-hidden="true">
                                {segment.continuesAfter ? '›' : ''}
                              </span>
                            </button>
                          )
                        })}
                      {fixture.overflow
                        .filter((item) => item.week === week)
                        .map((item) => (
                          <button
                            key={item.column}
                            className="calendar-overflow"
                            style={{ gridColumn: item.column + 1, gridRow: 4 }}
                            onClick={() => setDayIndex(item.dayIndex)}
                            aria-label={`${item.count} jadwal lainnya pada ${fixture.cells[item.dayIndex].label}`}
                          >
                            +{item.count}
                            <span> lainnya</span>
                          </button>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="tentative-section">
              <div className="tentative-heading">
                <div>
                  <h3>Tanggal belum ditentukan</h3>
                  <p>Jadwal bulan ini yang tanggal pastinya menyusul.</p>
                </div>
                <Badge>{fixture.tentative.length} tentatif</Badge>
              </div>
              {fixture.tentative.length ? (
                <div className="tentative-list">
                  {fixture.tentative.map((event) => (
                    <AgendaEvent key={event.name} event={event} onOpen={onOpen} />
                  ))}
                </div>
              ) : (
                <p className="tentative-empty">Tidak ada rencana hanya-bulan pada bulan ini.</p>
              )}
            </section>
          </div>

          <aside
            className="month-split-aside"
            aria-label={selected ? `Jadwal ${selected.label}` : 'Detail hari terpilih'}
          >
            <div className="selected-day-card">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={selected ? selected.label : 'empty'}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.14 }}
                  className="selected-day-content"
                >
                  <div className="selected-day-heading">
                    <h3>{selected ? selected.label : 'Pilih tanggal'}</h3>
                    {selected && <Badge>{selected.events.length} jadwal</Badge>}
                  </div>
                  {selected ? (
                    selected.events.length ? (
                      <div className="selected-day-list">
                        {selected.events.map((index) => (
                          <AgendaEvent event={fixture.events[index]} key={index} onOpen={onOpen} />
                        ))}
                      </div>
                    ) : (
                      <p className="muted-copy">Belum ada proker tercatat untuk tanggal ini.</p>
                    )
                  ) : (
                    <p className="muted-copy">
                      Klik tanggal pada kalender untuk melihat seluruh proker di hari tersebut.
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </aside>
        </div>
      ) : (
        <section className="calendar-panel" aria-label={`Daftar agenda ${name} ${year}`}>
          <div className="month-agenda">
            {fixture.events.length ? (
              fixture.events.map((event) => (
                <AgendaEvent key={event.id} event={event} onOpen={onOpen} />
              ))
            ) : (
              <div className="page-state page-state--compact">
                <Icon name="calendar" />
                <h3>Belum ada jadwal pasti tercatat</h3>
                <p>
                  Belum ada proker pada bulan dan filter ini. Rencana tentatif tetap ditampilkan
                  terpisah.
                </p>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
