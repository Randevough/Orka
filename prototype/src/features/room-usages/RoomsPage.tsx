import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Badge, Button, Icon } from '../../components/ui'
import { Select } from '../../components/Select'
import type { SelectOption } from '../../components/Select'
import { OrgLogo } from '../../components/Organizations'
import { organizations } from '../../components/organizations-data'
import { roomStatus } from '../../fixtures'
import { roomNames } from '../../room-fixtures'
import { freeSlotsFor, hasClosureInWeek, usagesForWeek } from '../../lib/schedule-source'
import type { FreeSlot, RoomId } from '../../lib/schedule-source'
import { ShareMenu } from '../../components/ShareMenu'
import { pickParam, withParams } from '../../lib/url-state.ts'
import type { RoomUsage } from '../../room-fixtures'
import { archiveRoomUsages } from '../../archive-fixtures'
import {
  addDays,
  appToday,
  formatShortDate,
  formatWeekLabel,
  isoWeekday,
  weekStartOf,
} from '../../lib/clock'
import { UsageDetail } from './UsageDetail'
import { useAccess } from '../../app/access-context'
import { UnifiedScheduleModal } from './UnifiedScheduleModal'
import { FinderDialog } from './FinderDialog'

const periodOptions: SelectOption[] = [
  { value: '2026/2027', label: '2026 / 2027', description: 'Periode aktif' },
  { value: '2025/2026', label: '2025 / 2026', description: 'Arsip (hanya baca)' },
]

const thisWeekStart = weekStartOf(appToday())
const weekOptions: (SelectOption & { param: string })[] = [
  {
    value: thisWeekStart,
    param: thisWeekStart,
    label: formatWeekLabel(thisWeekStart),
    description: 'Minggu ini',
  },
  {
    value: addDays(thisWeekStart, 7),
    param: addDays(thisWeekStart, 7),
    label: formatWeekLabel(addDays(thisWeekStart, 7)),
  },
]

const orgOptions: SelectOption[] = [
  { value: 'all', label: 'Semua ormawa', icon: <Icon name="filter" /> },
  { value: 'hima', label: 'Hima A', icon: <OrgLogo id="hima" /> },
]

function groupByDay(list: RoomUsage[]): { day: string; usages: RoomUsage[] }[] {
  const groups: { day: string; usages: RoomUsage[] }[] = []
  for (const usage of list) {
    const label = usage.day || usage.date
    const existing = groups.find((g) => g.day === label)
    if (existing) existing.usages.push(usage)
    else groups.push({ day: label, usages: [usage] })
  }
  return groups
}

export default function RoomsPage() {
  const navigate = useNavigate()
  const { account, period, setPeriod } = useAccess()
  const [searchParams, setSearchParams] = useSearchParams()
  // Minggu, ruangan, dan ormawa hidup di URL; nilai tak dikenal kembali ke bawaan.
  const week = pickParam(
    searchParams.get('minggu'),
    weekOptions.map((opt) => opt.param),
    weekOptions[0].param,
  )
  const room = pickParam(searchParams.get('ruangan'), ['all', 'aula', 'rapat'] as const, 'all')
  const org = pickParam(searchParams.get('ormawa'), ['all', 'hima'] as const, 'all')
  const updateParams = (updates: Record<string, string | null>) =>
    setSearchParams(
      withParams(searchParams, updates, {
        minggu: weekOptions[0].param,
        ruangan: 'all',
        ormawa: 'all',
      }),
      { replace: true },
    )
  const setWeek = (value: string) => updateParams({ minggu: value })
  const setRoom = (value: string) => updateParams({ ruangan: value })
  const setOrg = (value: string) => updateParams({ ormawa: value })
  const [prefill, setPrefill] = useState<{
    room: RoomId
    date: string
    start: string
    end: string
  } | null>(null)
  const [detail, setDetail] = useState<RoomUsage | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [finderOpen, setFinderOpen] = useState(false)

  const isArchive = period === '2025/2026'
  const signedIn = account === 'active'
  const selectedWeekStart = week
  const weekIndex = Math.max(
    0,
    weekOptions.findIndex((opt) => opt.value === week),
  )

  const roomOptions: SelectOption[] = [
    { value: 'all', label: 'Semua ruangan' },
    {
      value: 'aula',
      label: roomNames.aula,
      statusBadge:
        !isArchive && hasClosureInWeek(selectedWeekStart, 'aula') ? 'Ditutup 18–20 Des' : undefined,
    },
    { value: 'rapat', label: roomNames.rapat },
  ]

  const items: RoomUsage[] = isArchive
    ? archiveRoomUsages.filter(
        (u) => (room === 'all' || u.room === room) && (org === 'all' || u.org === org),
      )
    : usagesForWeek(selectedWeekStart, room, org)

  const grouped = groupByDay(items)
  const hasFilter = room !== 'all' || org !== 'all'
  const showClosureBanner = !isArchive && hasClosureInWeek(selectedWeekStart, room)

  return (
    <div className="rooms-workspace">
      <header className="programs-header-band">
        <div className="programs-title-row">
          <div className="programs-title-group">
            <h1 id="rooms-page-title">Pemakaian Ruangan</h1>
            <div className="programs-period-inline">
              <Select
                id="rooms-period"
                label="Tahun akademik"
                value={period}
                onChange={(val) => setPeriod(val as '2026/2027' | '2025/2026')}
                options={periodOptions}
                className="period-select"
              />
            </div>
            {isArchive && <Badge>Arsip (hanya baca)</Badge>}
          </div>
          <div className="manage-header-actions">
            {!isArchive && (
              <Button variant="secondary" onClick={() => setFinderOpen(true)}>
                <Icon name="filter" />
                Cari ruangan kosong
              </Button>
            )}
            <ShareMenu summary={`Pemakaian ruangan ${formatWeekLabel(selectedWeekStart)}`} />
            {signedIn && !isArchive ? (
              <Button variant="primary" onClick={() => setAddOpen(true)}>
                <Icon name="plus" />
                Catat pemakaian ruangan
              </Button>
            ) : account === 'public' ? (
              <Button variant="secondary" onClick={() => navigate('/masuk')}>
                Masuk sebagai pengurus
              </Button>
            ) : null}
          </div>
        </div>
        <p className="programs-summary-line">
          Slot tanpa catatan bukan jaminan ruangan kosong; tetap cek dan urus izin melalui jalur
          resmi kampus.
        </p>

        <div className="rooms-control-strip" role="region" aria-label="Filter pemakaian ruangan">
          <div className="rooms-week-stepper">
            {!isArchive ? (
              <>
                <div className="week-stepper" role="group" aria-label="Navigasi minggu">
                  <button
                    type="button"
                    className="week-stepper-btn"
                    aria-label="Minggu sebelumnya"
                    disabled={weekIndex <= 0}
                    onClick={() => setWeek(weekOptions[weekIndex - 1].value)}
                  >
                    <Icon name="back" />
                  </button>
                  <Select
                    id="rooms-week"
                    label="Rentang minggu"
                    value={week}
                    onChange={setWeek}
                    options={weekOptions}
                    className="week-stepper-select"
                  />
                  <button
                    type="button"
                    className="week-stepper-btn"
                    aria-label="Minggu berikutnya"
                    disabled={weekIndex >= weekOptions.length - 1}
                    onClick={() => setWeek(weekOptions[weekIndex + 1].value)}
                  >
                    <Icon name="arrow" />
                  </button>
                </div>
                {week !== weekOptions[0].value && (
                  <Button
                    variant="ghost"
                    className="week-jump-btn"
                    onClick={() => setWeek(weekOptions[0].value)}
                  >
                    Minggu ini
                  </Button>
                )}
              </>
            ) : (
              <span className="rooms-archive-period-label">Arsip periode 2025 / 2026</span>
            )}
          </div>

          <div className="rooms-filter-controls">
            <Select
              id="rooms-room"
              label="Filter ruangan"
              value={room}
              onChange={setRoom}
              options={roomOptions}
              searchable
              searchPlaceholder="Cari ruangan..."
              emptyText="Ruangan tidak ditemukan"
              className="room-combobox-trigger"
            />
            <Select
              id="rooms-org"
              label="Filter ormawa"
              value={org}
              onChange={setOrg}
              options={orgOptions}
              className="org-select"
            />
            {hasFilter && (
              <Button
                variant="ghost"
                className="reset-filter"
                onClick={() => {
                  updateParams({ ruangan: null, ormawa: null })
                }}
              >
                Reset
              </Button>
            )}
          </div>
        </div>
      </header>

      <section className="rooms-canvas" aria-label="Agenda pemakaian ruangan">
        {showClosureBanner && (
          <div className="rooms-closure-banner" role="status">
            <Icon name="warning" />
            <p>
              <strong>Aula ditutup 18–20 Desember 2026.</strong> Dicatat Admin utama berdasarkan
              informasi perawatan kampus; pengajuan baru pada rentang ini diblokir.
            </p>
          </div>
        )}

        {!isArchive && (
          <AvailabilityBoard
            weekStart={selectedWeekStart}
            room={room}
            canBook={account === 'active'}
            onPick={setPrefill}
          />
        )}

        <div className="rooms-canvas-header">
          <h2>{isArchive ? 'Arsip pemakaian 2025 / 2026' : 'Daftar pemakaian tercatat'}</h2>
          <span>{items.length} catatan (WIB)</span>
        </div>

        <div className="rooms-panel">
          <div className="rooms-ledger">
            {items.length === 0 ? (
              <div className="page-state">
                <Icon name="room" />
                <h2>Belum ada pemakaian tercatat</h2>
                <p>
                  Belum ada pemakaian tercatat. Tetap cek dan urus izin melalui jalur resmi kampus.
                </p>
              </div>
            ) : (
              grouped.map((group) => (
                <div className="ledger-day-group" key={group.day}>
                  <h3 className="ledger-day-heading">{group.day}</h3>
                  <div className="ledger-day-rows">
                    {group.usages.map((usage) => (
                      <button
                        type="button"
                        className="ledger-row"
                        key={usage.id}
                        onClick={() => setDetail(usage)}
                        aria-label={`${usage.title}, ${roomNames[usage.room]}, ${usage.time} WIB, ${roomStatus[usage.status].label}. Buka detail.`}
                      >
                        <span className="ledger-time">{usage.time}</span>
                        <span className="ledger-main">
                          <strong>{usage.title}</strong>
                          <span className="ledger-meta">
                            {roomNames[usage.room]} · {organizations[usage.org].name}
                            {usage.program ? ` · ${usage.program}` : ''}
                          </span>
                        </span>
                        <span className="ledger-status">
                          <Badge tone={roomStatus[usage.status].tone}>
                            {roomStatus[usage.status].label}
                          </Badge>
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
                          <Icon name="chevron" />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {detail && <UsageDetail usage={detail} archive={isArchive} onClose={() => setDetail(null)} />}

      {addOpen && <UnifiedScheduleModal initialMode="room" onClose={() => setAddOpen(false)} />}

      {finderOpen && (
        <FinderDialog
          initial={{ date: appToday(), start: '13:00', end: '15:00' }}
          onClose={() => setFinderOpen(false)}
          onPick={(pick) => {
            setFinderOpen(false)
            setPrefill(pick)
          }}
        />
      )}

      {prefill && (
        <UnifiedScheduleModal
          initialMode="room"
          prefill={prefill}
          onClose={() => setPrefill(null)}
        />
      )}
    </div>
  )
}

const DAY_SHORT = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
const ROOM_IDS: RoomId[] = ['aula', 'rapat']

function dotted(time: string): string {
  return time.replace(':', '.')
}

function AvailabilityBoard({
  weekStart,
  room,
  canBook,
  onPick,
}: {
  weekStart: string
  room: string
  canBook: boolean
  onPick: (slot: { room: RoomId; date: string; start: string; end: string }) => void
}) {
  const today = appToday()
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)).filter((d) => d >= today)
  const rooms = ROOM_IDS.filter((id) => room === 'all' || room === id)

  return (
    <section className="room-board" aria-label="Papan ruangan">
      <h2>Papan ruangan</h2>
      <p className="room-board-note">
        Jam kosong 08.00–17.00 menurut catatan di sini, bukan jaminan.{' '}
        {canBook
          ? 'Ketuk jam kosong untuk mengisi form jadwal.'
          : 'Masuk sebagai pengurus untuk memesan dari papan ini.'}
      </p>
      {days.length === 0 && <p className="week-empty">Minggu ini sudah lewat.</p>}
      {days.map((date) => (
        <div className="room-board-day" key={date}>
          <h3>
            {DAY_SHORT[isoWeekday(date) - 1]}, {formatShortDate(date)}
          </h3>
          {rooms.map((id) => {
            const { closed, slots } = freeSlotsFor(id, date)
            return (
              <div className="room-board-row" key={id}>
                <span className="room-board-room">{roomNames[id]}</span>
                <span className="room-board-slots">
                  {closed ? (
                    <span className="room-board-closed">Ditutup</span>
                  ) : slots.length === 0 ? (
                    <span className="room-board-closed">Penuh</span>
                  ) : (
                    slots.map((slot: FreeSlot) =>
                      canBook ? (
                        <button
                          type="button"
                          className="room-board-slot"
                          key={slot.start}
                          aria-label={`Jam kosong ${roomNames[id]} ${formatShortDate(date)} ${dotted(slot.start)}–${dotted(slot.end)}. Isi form jadwal.`}
                          onClick={() =>
                            onPick({ room: id, date, start: slot.start, end: slot.end })
                          }
                        >
                          {dotted(slot.start)}–{dotted(slot.end)}
                        </button>
                      ) : (
                        <span className="room-board-slot room-board-slot--static" key={slot.start}>
                          {dotted(slot.start)}–{dotted(slot.end)}
                        </span>
                      ),
                    )
                  )}
                </span>
              </div>
            )
          })}
        </div>
      ))}
    </section>
  )
}
