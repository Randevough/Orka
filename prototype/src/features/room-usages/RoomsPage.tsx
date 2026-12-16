import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Badge, Button, Icon } from '../../components/ui'
import { Select } from '../../components/Select'
import { organizations } from '../../components/organizations-data'
import { roomStatus } from '../../fixtures'
import { roomNames, roomViews, usageExamples } from '../../room-fixtures'
import type { RoomUsage } from '../../room-fixtures'
import { archiveRoomUsages } from '../../archive-fixtures'
import { UsageDetail } from '../Rooms'
import { useAccess } from '../../app/access-context'
import { withViewTransition } from '../../lib/motion'
import { UnifiedScheduleModal } from './UnifiedScheduleModal'

const periodOptions = [
  { value: '2026/2027', label: '2026 / 2027', description: 'Periode aktif' },
  { value: '2025/2026', label: '2025 / 2026', description: 'Arsip (hanya baca)' },
]

const roomPills = [
  { value: 'all', label: 'Semua' },
  { value: 'aula', label: roomNames.aula },
  { value: 'rapat', label: roomNames.rapat },
]

const weekOptions = [
  { value: 'week1', label: '16–22 November 2026' },
  { value: 'week2', label: '23–29 November 2026' },
]

const orgOptions = [
  { value: 'all', label: 'Semua ormawa' },
  { value: 'hima', label: 'Hima A Contoh' },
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
  const [week, setWeek] = useState('week1')
  const [room, setRoom] = useState('all')
  const [org, setOrg] = useState('all')
  const [detail, setDetail] = useState<RoomUsage | null>(null)
  const [addOpen, setAddOpen] = useState(false)

  const isArchive = period === '2025/2026'
  const signedIn = account !== 'public'

  const items: RoomUsage[] = isArchive
    ? archiveRoomUsages.filter(
        (u) => (room === 'all' || u.room === room) && (org === 'all' || u.org === org),
      )
    : (roomViews[`${week}:${room}:${org}`] ?? []).map((index) => usageExamples[index])

  const grouped = groupByDay(items)
  const hasFilter = room !== 'all' || org !== 'all'

  return (
    <div className="rooms-workspace">
      <header className="programs-header-band">
        <div className="programs-title-row">
          <div className="programs-title-group">
            <h1 id="rooms-page-title">Pemakaian Ruangan</h1>
            {isArchive && <Badge>Arsip (hanya baca)</Badge>}
          </div>
          <div className="manage-header-actions">
            {signedIn && !isArchive ? (
              <Button variant="primary" onClick={() => setAddOpen(true)}>
                <Icon name="plus" />
                Catat pemakaian ruangan
              </Button>
            ) : !signedIn ? (
              <Button
                variant="secondary"
                onClick={() => withViewTransition(() => navigate('/masuk'))}
              >
                Masuk sebagai PIC
              </Button>
            ) : null}
          </div>
        </div>
        <p className="programs-summary-line">
          Slot tanpa catatan bukan jaminan ruangan kosong; tetap cek dan urus izin melalui jalur
          resmi kampus.
        </p>
      </header>

      <div className="rooms-layout">
        <aside className="rooms-rail" aria-label="Filter pemakaian ruangan">
          <div className="rooms-rail-card">
            <div className="rooms-rail-head">
              <h2>Filter</h2>
              {hasFilter && (
                <button
                  type="button"
                  className="rooms-rail-reset"
                  onClick={() => {
                    setRoom('all')
                    setOrg('all')
                  }}
                >
                  Reset
                </button>
              )}
            </div>
            <div className="field">
              <span className="field-label-inline">Ruangan</span>
              <div className="room-option-list" role="group" aria-label="Filter ruangan">
                {roomPills.map((opt) => {
                  const active = room === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      className={`room-option-btn ${active ? 'is-active' : ''}`}
                      aria-pressed={active}
                      onClick={() => setRoom(opt.value)}
                    >
                      {active ? (
                        <Icon name="check" className="room-option-icon" />
                      ) : (
                        <span className="room-option-dot" aria-hidden="true" />
                      )}
                      <span>{opt.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
            <div className="rooms-rail-divider" aria-hidden="true" />
            <div className="rooms-rail-secondary">
              <div className="field">
                <label htmlFor="rooms-period">Periode</label>
                <Select
                  id="rooms-period"
                  label="Periode akademik"
                  value={period}
                  onChange={(val) => setPeriod(val as '2026/2027' | '2025/2026')}
                  options={periodOptions}
                />
              </div>
              {!isArchive && (
                <div className="field">
                  <label htmlFor="rooms-week">Minggu</label>
                  <Select
                    id="rooms-week"
                    label="Rentang minggu"
                    value={week}
                    onChange={setWeek}
                    options={weekOptions}
                  />
                </div>
              )}
              <div className="field">
                <label htmlFor="rooms-org">Ormawa</label>
                <Select
                  id="rooms-org"
                  label="Filter ormawa"
                  value={org}
                  onChange={setOrg}
                  options={orgOptions}
                />
              </div>
            </div>
          </div>

          {!isArchive && (room === 'all' || room === 'aula') && week === 'week1' && (
            <div className="rooms-closure rooms-closure--rail" role="status">
              <Icon name="warning" />
              <div>
                <strong>Aula Contoh ditutup 20–22 November 2026</strong>
                <p>
                  Dicatat BEM berdasarkan informasi perawatan kampus. Pengajuan baru pada rentang
                  ini diblokir.
                </p>
              </div>
            </div>
          )}
        </aside>

        <section className="rooms-canvas" aria-label="Agenda pemakaian ruangan">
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
                    Belum ada pemakaian tercatat. Tetap cek dan urus izin melalui jalur resmi
                    kampus.
                  </p>
                </div>
              ) : (
                grouped.map((group) => (
                  <div className="ledger-day-group" key={group.day}>
                    <h3 className="ledger-day-heading">{group.day}</h3>
                    <div className="ledger-day-rows">
                      {group.usages.map((usage) => {
                        const tone = usage.dispute
                          ? 'review'
                          : usage.adjustment
                            ? 'warning'
                            : roomStatus[usage.status].tone
                        return (
                          <button
                            type="button"
                            className={`ledger-row ledger-row--${tone}`}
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
                              {usage.adjustment && <Badge tone="warning">Perlu penyesuaian</Badge>}
                              {usage.dispute && <Badge tone="review">Peninjauan</Badge>}
                              <Icon name="chevron" />
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>

      {detail && <UsageDetail usage={detail} archive={isArchive} onClose={() => setDetail(null)} />}

      {addOpen && <UnifiedScheduleModal initialMode="room" onClose={() => setAddOpen(false)} />}
    </div>
  )
}
