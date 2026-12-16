import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { motion } from 'motion/react'
import { Badge, Button, Dialog, Icon } from '../../components/ui'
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
import { ProgramDrawer } from './ProgramDrawer'
import { useProgramsOutlet } from './programs-context'

export default function MonthDetailPage() {
  const { bulan } = useParams<{ bulan: string }>()
  const navigate = useNavigate()
  const { filter, devMode } = useProgramsOutlet()
  const [program, setProgram] = useState<ProgramDetail | null>(null)
  const [eventDetail, setEventDetail] = useState<EventPreview | null>(null)

  const info = resolveMonthParam(bulan)
  if (!info) {
    return <NotFoundPage />
  }

  const isArchive = info.period === '2025/2026'
  const devQuery = devMode ? '?dev=1' : ''

  if (isArchive) {
    const archiveMonth = archiveMonths[info.index]
    const filteredEvents =
      filter === 'hima'
        ? archiveMonth.events.filter((e) => e.org.includes('Hima A'))
        : archiveMonth.events

    return (
      <motion.div
        key={bulan}
        className="month-detail-page"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="month-subbar">
          <div className="month-subbar-nav">
            <Button
              className="icon-button"
              aria-label="Bulan sebelumnya"
              disabled={info.index === 0}
              onClick={() =>
                navigate(`/kalender/${getMonthParam('2025/2026', info.index - 1)}${devQuery}`)
              }
            >
              <Icon name="back" />
            </Button>
            <h2>
              {info.name} <span>{info.year}</span>
            </h2>
            <Button
              className="icon-button"
              aria-label="Bulan berikutnya"
              disabled={info.index === 11}
              onClick={() =>
                navigate(`/kalender/${getMonthParam('2025/2026', info.index + 1)}${devQuery}`)
              }
            >
              <Icon name="arrow" />
            </Button>
            <Badge>Arsip (hanya baca)</Badge>
          </div>
          <Button variant="ghost" onClick={() => navigate(`/kalender${devQuery}`)}>
            Semua bulan
          </Button>
        </div>

        <section className="calendar-panel" style={{ padding: 24 }}>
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
              <Badge>Arsip (hanya baca)</Badge>
              <p>
                <strong>Penyelenggara:</strong> {eventDetail.org}
              </p>
              <p>
                <strong>Jadwal:</strong> {eventDetail.when}
              </p>
            </div>
          </Dialog>
        )}
      </motion.div>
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
    <motion.div
      key={bulan}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
    >
      <MonthCalendar
        name={info.name}
        year={info.year}
        fixture={fixture}
        orgIds={orgIds}
        onBack={() => navigate(`/kalender${devQuery}`)}
        onPrevious={
          info.index > 0
            ? () => navigate(`/kalender/${getMonthParam('2026/2027', info.index - 1)}${devQuery}`)
            : undefined
        }
        onNext={
          info.index < 11
            ? () => navigate(`/kalender/${getMonthParam('2026/2027', info.index + 1)}${devQuery}`)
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
            {eventDetail.tentative && <Badge>Tentatif, tanggal belum ditentukan</Badge>}
          </div>
        </Dialog>
      )}
    </motion.div>
  )
}
