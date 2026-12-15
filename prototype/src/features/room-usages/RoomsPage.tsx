import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Badge, Button, Icon } from '../../components/ui'
import { Select } from '../../components/Select'
import { OrgLogo } from '../../components/Organizations'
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

const roomOptions = [
  { value: 'all', label: 'Semua ruangan' },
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
                variant="primary"
                onClick={() => withViewTransition(() => navigate('/masuk'))}
              >
                Masuk sebagai PIC
                <Icon name="arrow" />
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
            <div className="field">
              <label htmlFor="rooms-period">Periode akademik</label>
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
                <label htmlFor="rooms-week">Rentang minggu</label>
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
              <label htmlFor="rooms-filter">Ruangan</label>
              <Select
                id="rooms-filter"
                label="Filter ruangan"
                value={room}
                onChange={setRoom}
                options={roomOptions}
              />
            </div>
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
            {hasFilter && (
              <Button
                variant="ghost"
                onClick={() => {
                  setRoom('all')
                  setOrg('all')
                }}
              >
                Reset filter
              </Button>
            )}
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
            <div className="rooms-content">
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
                items.map((usage) => (
                  <article className="usage-card" key={usage.id}>
                    <div className="usage-date">
                      <strong>{usage.time}</strong>
                      <span>{usage.day}</span>
                    </div>
                    <div className="usage-body">
                      <h3>{usage.title}</h3>
                      <div className="usage-room">
                        <Icon name="room" />
                        <span>{roomNames[usage.room]}</span>
                        {usage.program && <span>— {usage.program}</span>}
                      </div>
                      <div className="room-org">
                        <OrgLogo id={usage.org} />
                        <span>{organizations[usage.org].name}</span>
                      </div>
                      <div className="status-pair">
                        <Badge tone={roomStatus[usage.status].tone}>
                          {roomStatus[usage.status].label}
                        </Badge>
                        {usage.adjustment && <Badge tone="warning">Perlu penyesuaian</Badge>}
                        {usage.dispute && <Badge tone="danger">Dalam peninjauan</Badge>}
                      </div>
                    </div>
                    <Button onClick={() => setDetail(usage)}>Detail</Button>
                  </article>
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
