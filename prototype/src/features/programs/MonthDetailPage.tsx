import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Badge, Button, Dialog, Icon } from '../../components/ui'
import { Select } from '../../components/Select'
import { OrgLogo } from '../../components/Organizations'
import { filteredMonthOrganizations, monthOrganizations } from '../../components/organizations-data'
import type { OrgId } from '../../components/organizations-data'
import { calendarFixtures } from '../../calendar-fixtures'
import { timelinePrograms } from '../../timeline-fixtures'
import { archiveMonths, archiveProgramDetails } from '../../archive-fixtures'
import type { EventPreview } from '../../fixtures'
import type { ProgramDetail } from '../../timeline-types'
import { MonthCalendar } from '../MonthCalendar'
import { NotFoundPage } from '../../app/NotFoundPage'
import { getMonthParam, resolveMonthParam } from '../../lib/months'
import { withViewTransition } from '../../lib/motion'
import { ProgramDrawer } from './ProgramDrawer'

const orgOptions = [
  { value: 'all', label: 'Semua ormawa', icon: <Icon name="filter" /> },
  { value: 'hima', label: 'Hima A Contoh', icon: <OrgLogo id="hima" /> },
]

export default function MonthDetailPage() {
  const { bulan } = useParams<{ bulan: string }>()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all')
  const [program, setProgram] = useState<ProgramDetail | null>(null)
  const [eventDetail, setEventDetail] = useState<EventPreview | null>(null)

  const info = resolveMonthParam(bulan)
  if (!info) {
    return <NotFoundPage />
  }

  const isArchive = info.period === '2025/2026'

  if (isArchive) {
    const archiveMonth = archiveMonths[info.index]
    const filteredEvents =
      filter === 'hima'
        ? archiveMonth.events.filter((e) => e.org.includes('Hima A'))
        : archiveMonth.events

    return (
      <div className="month-detail-page">
        <Button
          variant="ghost"
          className="back-to-year"
          onClick={() => withViewTransition(() => navigate('/kalender'))}
        >
          <Icon name="back" />
          Kalender tahunan
        </Button>
        <div className="detail-page-heading">
          <div>
            <p className="page-eyebrow">ARSIP KALENDER PROKER · 2025/2026</p>
            <h1>
              {info.name} <span>{info.year}</span>
            </h1>
            <div className="status-pair" style={{ marginTop: 8 }}>
              <Badge>Arsip · hanya baca</Badge>
            </div>
          </div>
          <div className="month-navigation">
            <Button
              className="icon-button"
              aria-label="Bulan sebelumnya"
              disabled={info.index === 0}
              onClick={() =>
                withViewTransition(() =>
                  navigate(`/kalender/${getMonthParam('2025/2026', info.index - 1)}`),
                )
              }
            >
              <Icon name="back" />
            </Button>
            <Button
              className="icon-button"
              aria-label="Bulan berikutnya"
              disabled={info.index === 11}
              onClick={() =>
                withViewTransition(() =>
                  navigate(`/kalender/${getMonthParam('2025/2026', info.index + 1)}`),
                )
              }
            >
              <Icon name="arrow" />
            </Button>
          </div>
        </div>

        <section className="calendar-panel" style={{ padding: 24 }}>
          <div className="filter-controls" style={{ marginBottom: 16 }}>
            <Select
              id="archive-month-org"
              label="Filter ormawa"
              value={filter}
              onChange={setFilter}
              options={orgOptions}
            />
          </div>
          {filteredEvents.length === 0 ? (
            <div className="page-state">
              <Icon name="calendar" />
              <h2>Belum ada catatan pada bulan arsip ini</h2>
              <p>Pilih bulan arsip lain atau kembali ke ringkasan periode 2025/2026.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {filteredEvents.map((ev) => (
                <article className="agenda-unified-card" key={ev.name}>
                  <div className="agenda-unified-main">
                    <strong>{ev.name}</strong>
                    <div className="agenda-unified-meta">
                      <span>{ev.org}</span>
                      <span>·</span>
                      <span>{ev.when}</span>
                    </div>
                  </div>
                  <Button
                    onClick={() => {
                      const match = archiveProgramDetails.find((p) => p.name === ev.name)
                      if (match) setProgram(match)
                      else setEventDetail(ev)
                    }}
                  >
                    Lihat detail
                  </Button>
                </article>
              ))}
            </div>
          )}
        </section>

        {program && (
          <ProgramDrawer
            program={program}
            archive
            canEdit={false}
            onClose={() => setProgram(null)}
          />
        )}
        {eventDetail && (
          <Dialog title={eventDetail.name} onClose={() => setEventDetail(null)}>
            <div className="event-detail">
              <Badge>Arsip · hanya baca</Badge>
              <p>
                <strong>Penyelenggara:</strong> {eventDetail.org}
              </p>
              <p>
                <strong>Jadwal:</strong> {eventDetail.when}
              </p>
            </div>
          </Dialog>
        )}
      </div>
    )
  }

  const fixtureKey = `2026/2027/${info.name}/${filter}`
  const fixture = calendarFixtures[fixtureKey] ?? calendarFixtures[`2026/2027/${info.name}/all`]
  const orgIds: OrgId[] =
    filter === 'hima'
      ? (filteredMonthOrganizations[info.index] ?? [])
      : (monthOrganizations[info.index] ?? [])

  const showEvent = (event: EventPreview) => {
    const detail = timelinePrograms.all.find((p) => p.name === event.name)
    if (detail) {
      setProgram(detail)
      return
    }
    setEventDetail(event)
  }

  return (
    <>
      <MonthCalendar
        name={info.name}
        year={info.year}
        fixture={fixture}
        orgIds={orgIds}
        controls={
          <div className="filter-controls">
            <Select
              id="detail-org-filter"
              label="Filter ormawa"
              value={filter}
              onChange={setFilter}
              options={orgOptions}
              className="org-select"
            />
            {filter !== 'all' && (
              <Button variant="ghost" className="reset-filter" onClick={() => setFilter('all')}>
                Reset
              </Button>
            )}
          </div>
        }
        onBack={() => withViewTransition(() => navigate('/kalender'))}
        onPrevious={
          info.index > 0
            ? () =>
                withViewTransition(() =>
                  navigate(`/kalender/${getMonthParam('2026/2027', info.index - 1)}`),
                )
            : undefined
        }
        onNext={
          info.index < 11
            ? () =>
                withViewTransition(() =>
                  navigate(`/kalender/${getMonthParam('2026/2027', info.index + 1)}`),
                )
            : undefined
        }
        onOpen={showEvent}
      />

      {program && (
        <ProgramDrawer
          program={program}
          archive={false}
          canEdit={false}
          onClose={() => setProgram(null)}
        />
      )}

      {eventDetail && (
        <Dialog title={eventDetail.name} onClose={() => setEventDetail(null)}>
          <div className="event-detail">
            <p>
              <strong>Penyelenggara:</strong> {eventDetail.org}
            </p>
            <p>
              <strong>Jadwal:</strong> {eventDetail.when}
            </p>
            {eventDetail.tentative && <Badge>Tentatif · tanggal belum ditentukan</Badge>}
          </div>
        </Dialog>
      )}
    </>
  )
}
