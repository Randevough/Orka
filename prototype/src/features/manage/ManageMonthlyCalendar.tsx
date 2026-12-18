import { appAcademicMonthIndex } from '../../lib/clock'
import { useState } from 'react'
import { Badge, Button, Icon } from '../../components/ui'
import { roomStatus } from '../../fixtures'
import { roomNames } from '../../room-fixtures'
import type { RoomUsage } from '../../room-fixtures'
import type { ProgramDetail } from '../../timeline-types'

type MonthMeta = {
  key: string // YYYY-MM
  name: string
  year: string
  startWeekday: number // 0=Sen .. 6=Min
  days: number
}

const PERIOD_MONTHS: Record<'2026/2027' | '2025/2026', MonthMeta[]> = {
  '2026/2027': [
    { key: '2026-09', name: 'September', year: '2026', startWeekday: 1, days: 30 },
    { key: '2026-10', name: 'Oktober', year: '2026', startWeekday: 3, days: 31 },
    { key: '2026-11', name: 'November', year: '2026', startWeekday: 6, days: 30 },
    { key: '2026-12', name: 'Desember', year: '2026', startWeekday: 1, days: 31 },
    { key: '2027-01', name: 'Januari', year: '2027', startWeekday: 4, days: 31 },
    { key: '2027-02', name: 'Februari', year: '2027', startWeekday: 0, days: 28 },
    { key: '2027-03', name: 'Maret', year: '2027', startWeekday: 0, days: 31 },
    { key: '2027-04', name: 'April', year: '2027', startWeekday: 3, days: 30 },
    { key: '2027-05', name: 'Mei', year: '2027', startWeekday: 5, days: 31 },
    { key: '2027-06', name: 'Juni', year: '2027', startWeekday: 1, days: 30 },
    { key: '2027-07', name: 'Juli', year: '2027', startWeekday: 3, days: 31 },
    { key: '2027-08', name: 'Agustus', year: '2027', startWeekday: 6, days: 31 },
  ],
  '2025/2026': [
    { key: '2025-09', name: 'September', year: '2025', startWeekday: 0, days: 30 },
    { key: '2025-10', name: 'Oktober', year: '2025', startWeekday: 2, days: 31 },
    { key: '2025-11', name: 'November', year: '2025', startWeekday: 5, days: 30 },
    { key: '2025-12', name: 'Desember', year: '2025', startWeekday: 0, days: 31 },
    { key: '2026-01', name: 'Januari', year: '2026', startWeekday: 3, days: 31 },
    { key: '2026-02', name: 'Februari', year: '2026', startWeekday: 6, days: 28 },
    { key: '2026-03', name: 'Maret', year: '2026', startWeekday: 6, days: 31 },
    { key: '2026-04', name: 'April', year: '2026', startWeekday: 2, days: 30 },
    { key: '2026-05', name: 'Mei', year: '2026', startWeekday: 4, days: 31 },
    { key: '2026-06', name: 'Juni', year: '2026', startWeekday: 0, days: 30 },
    { key: '2026-07', name: 'Juli', year: '2026', startWeekday: 2, days: 31 },
    { key: '2026-08', name: 'Agustus', year: '2026', startWeekday: 5, days: 31 },
  ],
}

const MONTH_NUMBER_MAP: Record<string, string> = {
  Januari: '01',
  Februari: '02',
  Maret: '03',
  April: '04',
  Mei: '05',
  Juni: '06',
  Juli: '07',
  Agustus: '08',
  September: '09',
  Oktober: '10',
  November: '11',
  Desember: '12',
}

type CalendarEntry =
  | {
      id: string
      kind: 'program'
      monthKey: string
      day: number | null
      title: string
      subtitle: string
      statusLabel: string
      tone: string
      program: ProgramDetail
      editable: boolean
    }
  | {
      id: string
      kind: 'room'
      monthKey: string
      day: number
      title: string
      subtitle: string
      statusLabel: string
      tone: string
      usage: RoomUsage
    }

function parseIndonesianDate(text: string): { monthKey: string; day: number | null } | null {
  const fullMatch =
    /\b(\d{1,2})\s+(Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)\s+(\d{4})\b/.exec(
      text,
    )
  if (fullMatch) {
    const day = Number(fullMatch[1])
    const monthNum = MONTH_NUMBER_MAP[fullMatch[2]]
    const year = fullMatch[3]
    if (monthNum && day >= 1 && day <= 31) {
      return { monthKey: `${year}-${monthNum}`, day }
    }
  }
  const monthOnlyMatch =
    /\b(Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)\s+(\d{4})\b/.exec(
      text,
    )
  if (monthOnlyMatch) {
    const monthNum = MONTH_NUMBER_MAP[monthOnlyMatch[1]]
    const year = monthOnlyMatch[2]
    if (monthNum) {
      return { monthKey: `${year}-${monthNum}`, day: null }
    }
  }
  return null
}

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

export function ManageMonthlyCalendar({
  period,
  isArchive,
  filter,
  programs,
  usages,
  onOpenProgram,
  onOpenUsage,
}: {
  period: '2026/2027' | '2025/2026'
  isArchive: boolean
  filter: 'all' | 'programs' | 'rooms'
  programs: { program: ProgramDetail; editable: boolean }[]
  usages: RoomUsage[]
  onOpenProgram: (program: ProgramDetail, editable: boolean) => void
  onOpenUsage: (usage: RoomUsage) => void
}) {
  const monthsList = PERIOD_MONTHS[period]
  const defaultIndex = period === '2025/2026' ? 5 : appAcademicMonthIndex() // Februari 2026 (arsip) / bulan berjalan (aktif)
  const [monthIndexByPeriod, setMonthIndexByPeriod] = useState<Record<string, number>>({
    '2026/2027': appAcademicMonthIndex(),
    '2025/2026': 5,
  })
  const monthIndex = monthIndexByPeriod[period] ?? defaultIndex
  const currentMonth = monthsList[monthIndex] ?? monthsList[defaultIndex]
  const [selectedDay, setSelectedDay] = useState<number | null>(null)

  const setMonthIndex = (next: number) => {
    setMonthIndexByPeriod((prev) => ({ ...prev, [period]: next }))
    setSelectedDay(null)
  }

  const allEntries: CalendarEntry[] = []

  if (filter === 'all' || filter === 'programs') {
    for (const { program, editable } of programs) {
      program.occurrences.forEach((session, idx) => {
        const parsed = parseIndonesianDate(session.when)
        if (!parsed || parsed.monthKey !== currentMonth.key) return
        allEntries.push({
          id: `prog-${program.id}-${session.id ?? idx}`,
          kind: 'program',
          monthKey: parsed.monthKey,
          day: parsed.day,
          title: program.name,
          subtitle: `Sesi ${idx + 1} · ${session.when}`,
          statusLabel: session.status,
          tone: session.tone,
          program,
          editable: !isArchive && editable,
        })
      })
    }
  }

  if (filter === 'all' || filter === 'rooms') {
    for (const usage of usages) {
      const parsed = parseIndonesianDate(usage.date)
      if (!parsed || parsed.monthKey !== currentMonth.key || parsed.day === null) continue
      const statusMeta = roomStatus[usage.status]
      allEntries.push({
        id: `room-${usage.id}`,
        kind: 'room',
        monthKey: parsed.monthKey,
        day: parsed.day,
        title: usage.title,
        subtitle: `${roomNames[usage.room]} · ${usage.time} WIB`,
        statusLabel: usage.adjustment ? 'Perlu penyesuaian' : statusMeta.label,
        tone: usage.adjustment ? 'warning' : statusMeta.tone,
        usage,
      })
    }
  }

  const datedEntries = allEntries.filter(
    (entry): entry is CalendarEntry & { day: number } => entry.day !== null,
  )
  const tentativeEntries = allEntries.filter((entry) => entry.day === null)

  const entriesByDay = new Map<number, (CalendarEntry & { day: number })[]>()
  for (const entry of datedEntries) {
    const existing = entriesByDay.get(entry.day) ?? []
    existing.push(entry)
    entriesByDay.set(entry.day, existing)
  }

  const totalCells = Math.ceil((currentMonth.startWeekday + currentMonth.days) / 7) * 7
  const cells = Array.from({ length: totalCells }, (_, idx) => {
    const dayNum = idx - currentMonth.startWeekday + 1
    if (dayNum < 1 || dayNum > currentMonth.days) {
      return { outside: true as const, day: null, items: [] as (CalendarEntry & { day: number })[] }
    }
    return {
      outside: false as const,
      day: dayNum,
      items: entriesByDay.get(dayNum) ?? [],
    }
  })

  const activeDayEntries = selectedDay !== null ? (entriesByDay.get(selectedDay) ?? []) : []

  return (
    <div className="manage-calendar-wrap" aria-label="Kalender Bulanan ormawa">
      <div className="manage-calendar-bar">
        <div>
          <strong className="manage-calendar-month-title">
            {currentMonth.name} {currentMonth.year}
          </strong>
          <span className="manage-calendar-summary">
            {datedEntries.length} jadwal bertanggal
            {tentativeEntries.length > 0 ? ` · ${tentativeEntries.length} tentatif` : ''}
            {isArchive ? ' · Arsip hanya baca' : ''}
          </span>
        </div>
        <div className="manage-calendar-nav">
          <Button
            className="icon-button"
            aria-label="Bulan sebelumnya"
            disabled={monthIndex <= 0}
            onClick={() => setMonthIndex(monthIndex - 1)}
          >
            <Icon name="back" />
          </Button>
          <select
            aria-label="Pilih bulan kalender"
            className="manage-month-select"
            value={monthIndex}
            onChange={(e) => setMonthIndex(Number(e.target.value))}
          >
            {monthsList.map((m, idx) => (
              <option key={m.key} value={idx}>
                {m.name} {m.year}
              </option>
            ))}
          </select>
          <Button
            className="icon-button"
            aria-label="Bulan berikutnya"
            disabled={monthIndex >= monthsList.length - 1}
            onClick={() => setMonthIndex(monthIndex + 1)}
          >
            <Icon name="arrow" />
          </Button>
        </div>
      </div>

      <div className="manage-calendar-legend" aria-label="Legenda jenis jadwal">
        <span className="manage-legend-item">
          <span className="manage-legend-dot manage-legend-dot--program" aria-hidden="true" />
          Sesi proker
        </span>
        <span className="manage-legend-item">
          <span className="manage-legend-dot manage-legend-dot--room" aria-hidden="true" />
          Pemakaian ruangan
        </span>
        {isArchive && <Badge>Arsip · hanya baca</Badge>}
      </div>

      <div
        className="manage-cal-grid"
        role="grid"
        aria-label={`Kalender bulanan ${currentMonth.name} ${currentMonth.year}`}
      >
        <div className="manage-cal-weekdays" role="row">
          {WEEKDAYS.map((dayName) => (
            <span key={dayName} role="columnheader" className="manage-cal-weekday">
              {dayName}
            </span>
          ))}
        </div>

        <div className="manage-cal-cells" role="rowgroup">
          {cells.map((cell, idx) => {
            if (cell.outside) {
              return <div key={`out-${idx}`} className="manage-cal-cell manage-cal-cell--outside" />
            }
            const isSelected = selectedDay === cell.day
            const hasProgram = cell.items.some((i) => i.kind === 'program')
            const hasRoom = cell.items.some((i) => i.kind === 'room')
            return (
              <div
                key={cell.day}
                role="gridcell"
                aria-selected={isSelected}
                className={`manage-cal-cell ${isSelected ? 'manage-cal-cell--selected' : ''} ${cell.items.length > 0 ? 'manage-cal-cell--busy' : ''}`}
              >
                <button
                  type="button"
                  className="manage-cal-day-btn"
                  aria-label={`${cell.day} ${currentMonth.name} ${currentMonth.year}, ${cell.items.length} jadwal`}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedDay(isSelected ? null : cell.day)}
                >
                  <span className="manage-cal-day-num">{cell.day}</span>
                  {cell.items.length > 0 && (
                    <span className="manage-cal-dots" aria-hidden="true">
                      {hasProgram && (
                        <span className="manage-legend-dot manage-legend-dot--program" />
                      )}
                      {hasRoom && <span className="manage-legend-dot manage-legend-dot--room" />}
                    </span>
                  )}
                </button>
                {cell.items.length > 0 && (
                  <div className="manage-cal-events">
                    {cell.items.slice(0, 2).map((entry) => (
                      <button
                        key={entry.id}
                        type="button"
                        className={`manage-cal-pill manage-cal-pill--${entry.kind}`}
                        onClick={() => {
                          if (entry.kind === 'program') {
                            onOpenProgram(entry.program, entry.editable)
                          } else {
                            onOpenUsage(entry.usage)
                          }
                        }}
                      >
                        <span className="manage-cal-pill-text">{entry.title}</span>
                      </button>
                    ))}
                    {cell.items.length > 2 && (
                      <button
                        type="button"
                        className="manage-cal-more"
                        onClick={() => setSelectedDay(cell.day)}
                      >
                        +{cell.items.length - 2} lagi
                      </button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {selectedDay !== null && (
        <section
          className="manage-cal-selected"
          aria-label={`Jadwal tanggal ${selectedDay} ${currentMonth.name} ${currentMonth.year}`}
        >
          <div className="manage-cal-selected-head">
            <h3>
              {selectedDay} {currentMonth.name} {currentMonth.year}
            </h3>
            <Button variant="ghost" onClick={() => setSelectedDay(null)}>
              Tutup
            </Button>
          </div>
          {activeDayEntries.length === 0 ? (
            <p className="field-help">
              Belum ada jadwal tercatat pada tanggal ini untuk filter aktif.
            </p>
          ) : (
            <div className="manage-cal-selected-list">
              {activeDayEntries.map((entry) => (
                <article className="agenda-unified-card" key={`sel-${entry.id}`}>
                  <div className="agenda-unified-main">
                    <div className="status-pair">
                      <Badge tone={entry.kind === 'program' ? 'info' : 'neutral'}>
                        {entry.kind === 'program' ? 'Proker' : 'Ruangan'}
                      </Badge>
                      <Badge tone={entry.tone}>{entry.statusLabel}</Badge>
                      {isArchive && <Badge>Arsip · hanya baca</Badge>}
                    </div>
                    <strong>{entry.title}</strong>
                    <div className="agenda-unified-meta">
                      <span>{entry.subtitle}</span>
                    </div>
                  </div>
                  <div className="agenda-unified-actions">
                    <Button
                      onClick={() => {
                        if (entry.kind === 'program') {
                          onOpenProgram(entry.program, entry.editable)
                        } else {
                          onOpenUsage(entry.usage)
                        }
                      }}
                    >
                      {entry.kind === 'program' && entry.editable
                        ? 'Detail & edit'
                        : 'Lihat detail'}
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {datedEntries.length === 0 && tentativeEntries.length === 0 && (
        <p className="field-help" style={{ marginTop: 12 }}>
          Belum ada jadwal untuk filter aktif pada {currentMonth.name} {currentMonth.year}. Pilih
          bulan lain untuk melihat jadwal ormawa.
        </p>
      )}

      {tentativeEntries.length > 0 && (
        <div className="manage-cal-tentative">
          <h3>Rencana tentatif (bulan saja) · {currentMonth.name}</h3>
          {tentativeEntries.map((entry) => (
            <article className="agenda-unified-card" key={`tent-${entry.id}`}>
              <div className="agenda-unified-main">
                <div className="status-pair">
                  <Badge tone="info">Proker · tentatif</Badge>
                  <Badge tone={entry.tone}>{entry.statusLabel}</Badge>
                </div>
                <strong>{entry.title}</strong>
                <div className="agenda-unified-meta">
                  <span>{entry.subtitle}</span>
                </div>
              </div>
              {entry.kind === 'program' && (
                <Button onClick={() => onOpenProgram(entry.program, entry.editable)}>
                  {entry.editable ? 'Detail & edit' : 'Lihat detail'}
                </Button>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
