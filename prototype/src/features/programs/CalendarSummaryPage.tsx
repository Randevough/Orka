import { useState } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'motion/react'
import { Badge, Button, Icon } from '../../components/ui'
import { Select } from '../../components/Select'
import { OrgStack } from '../../components/Organizations'
import {
  organizations,
  monthOrganizations,
  filteredMonthOrganizations,
} from '../../components/organizations-data'
import type { OrgId } from '../../components/organizations-data'
import { himaScenario, months } from '../../fixtures'
import type { EventPreview, MonthPreview } from '../../fixtures'
import { archiveMonths } from '../../archive-fixtures'
import { timelineSummary } from '../../timeline-fixtures'
import { reviewPrograms, reviewOptions } from '../../timeline-scenarios'
import type { ProgramDetail } from '../../timeline-types'
import { useAccess } from '../../app/access-context'
import { getMonthParam } from '../../lib/months'
import { ProgramDrawer } from './ProgramDrawer'
import { useProgramsOutlet } from './programs-context'

const scenarioOptions = [
  { value: 'normal', label: 'Normal' },
  { value: 'empty', label: 'Kosong' },
  { value: 'loading', label: 'Memuat' },
  { value: 'error', label: 'Gagal memuat' },
]

// Desember 2026 = index 3 dalam tahun akademik Sep 2026–Agu 2027
const CURRENT_MONTH_INDEX = 3

type Scenario = 'normal' | 'empty' | 'loading' | 'error'

const gridVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.022,
    },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.19,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
}

function formatEventCue(event: EventPreview): string {
  if (event.tentative) return 'Tentatif'
  const datePart = event.when.split('·')[0]?.trim()
  return datePart ? datePart.replace(/\s+\d{2}\.\d{2}.*$/, '') : event.when
}

function MonthCard({
  month,
  isCurrent,
  onOpen,
  orgIds,
  fallback,
  working,
}: {
  month: MonthPreview
  isCurrent: boolean
  onOpen: () => void
  orgIds: OrgId[]
  fallback: boolean
  working: number
}) {
  const isEmpty = month.count === 0 && working === 0
  const isQuiet = month.count === 0
  const extraCount = Math.max(0, month.count - 2)

  return (
    <motion.button
      type="button"
      variants={cardVariants}
      className={`month-card ${isQuiet ? 'month-card--empty' : ''} ${isCurrent ? 'month-card--current' : ''}`}
      onClick={onOpen}
      data-month-name={month.name}
      aria-label={`${month.name} ${month.year}${isCurrent ? ', bulan ini' : ''}, ${working} proker dalam pengerjaan, ${month.count} ada pelaksanaan, ${month.tentative} tentatif. Buka kalender bulan.${orgIds.length ? ` Penyelenggara: ${orgIds.map((id) => organizations[id].name).join(', ')}` : ''}`}
    >
      <span className="month-card-heading">
        <span className="month-card-title-wrap">
          <span className="month-name">{month.name}</span>{' '}
          <span className="month-year">{month.year}</span>
          {isCurrent && <span className="month-current-pill">Bulan ini</span>}
        </span>
        {month.count > 0 && (
          <span className="month-card-count-chip" aria-hidden="true">
            {month.count}
          </span>
        )}
      </span>
      <span className="month-card-events">
        {month.count === 0 ? (
          <span className="quiet-month">
            <span>{isEmpty ? 'Belum ada jadwal' : 'Belum ada pelaksanaan'}</span>
          </span>
        ) : (
          <>
            {month.events.slice(0, 2).map((event) => (
              <span
                className={`event-teaser ${event.tentative ? 'event-teaser--tentative' : ''}`}
                key={event.name}
              >
                <span className="event-name">{event.name}</span>
                <span className="event-org">
                  {formatEventCue(event)}, {event.org}
                </span>
              </span>
            ))}
            {extraCount > 0 && <span className="month-more-meta">+{extraCount} lainnya</span>}
          </>
        )}
      </span>
      {!isEmpty && (
        <span className="month-card-footer month-card-footer--compact">
          <span className="month-footer-meta">
            {working} pengerjaan
            {month.tentative > 0 ? `, ${month.tentative} tentatif` : ''}
          </span>
          {orgIds.length > 0 && <OrgStack ids={orgIds} fallback={fallback} />}
        </span>
      )}
    </motion.button>
  )
}

export default function CalendarSummaryPage() {
  const navigate = useNavigate()
  const { period, fallbackLogos, setFallbackLogos } = useAccess()
  const { filter, setLastMonthIndex, devMode } = useProgramsOutlet()
  const [scenario, setScenario] = useState<Scenario>('normal')
  const [drawerProgram, setDrawerProgram] = useState<ProgramDetail | null>(null)
  const [reviewKey, setReviewKey] = useState('revised')

  const archive = period === '2025/2026'
  const devQuery = devMode ? '?dev=1' : ''

  const visibleMonths = archive
    ? archiveMonths.map((m) =>
        filter === 'hima'
          ? {
              ...m,
              events: m.events.filter((e) => e.org.includes('Hima A')),
              count: m.events.filter((e) => e.org.includes('Hima A')).length,
            }
          : m,
      )
    : months.map((m) => {
        if (scenario === 'empty') return { ...m, count: 0, tentative: 0, events: [] }
        if (filter === 'hima') {
          const sample = himaScenario[m.name]
          return { ...m, count: sample.count, tentative: sample.tentative, events: sample.events }
        }
        return m
      })

  const totalExecutions = visibleMonths.reduce((sum, m) => sum + m.count, 0)
  const activeMonthCount = visibleMonths.filter((m) => m.count > 0).length
  const busiest = visibleMonths.reduce<MonthPreview | null>(
    (best, m) => (!best || m.count > best.count ? m : best),
    null,
  )

  const openMonth = (index: number) => {
    setLastMonthIndex(index)
    const param = getMonthParam(period, index)
    navigate(`/kalender/${param}${devQuery}`)
  }

  return (
    <section className="calendar-canvas" aria-label="Ringkasan 12 bulan">
      <div className="programs-summary-line">
        <span>
          {archive ? 'September 2025 – Agustus 2026' : 'September 2026 – Agustus 2027'}
          {totalExecutions > 0 && busiest && busiest.count > 0 ? (
            <>
              {' · '}
              <strong>{totalExecutions}</strong> pelaksanaan di <strong>{activeMonthCount}</strong>{' '}
              bulan, terpadat di{' '}
              <strong>
                {busiest.name} ({busiest.count})
              </strong>
            </>
          ) : null}
        </span>
        {archive && <Badge>Arsip (hanya baca)</Badge>}
      </div>

      <div aria-live="polite" aria-busy={scenario === 'loading'}>
        {scenario === 'error' ? (
          <div className="page-state">
            <span className="state-icon">
              <Icon name="warning" />
            </span>
            <h2>Kalender belum bisa dimuat</h2>
            <p>Pilihan periode dan filter tetap tersedia. Coba muat ulang kalender.</p>
            <Button onClick={() => setScenario('normal')}>Coba lagi</Button>
          </div>
        ) : scenario === 'loading' ? (
          <div className="month-grid" role="status" aria-label="Memuat kalender">
            {months.map((m) => (
              <div className="month-card month-card--skeleton" key={m.name} aria-hidden="true">
                <span className="skeleton-line" />
                <span className="skeleton-line short" />
              </div>
            ))}
          </div>
        ) : (
          <>
            {scenario === 'empty' && !archive && (
              <div className="empty-notice">
                <Icon name="info" />
                <span>Belum ada proker tercatat pada periode dan filter ini.</span>
              </div>
            )}
            <motion.div
              key={`${period}-${filter}-${scenario}`}
              className="month-grid"
              variants={gridVariants}
              initial="hidden"
              animate="visible"
            >
              {visibleMonths.map((month, index) => {
                const summaryItem = archive
                  ? {
                      work: month.count,
                      orgIds: month.count > 0 ? (['bem', 'hima'] as OrgId[]) : [],
                    }
                  : scenario === 'empty'
                    ? { work: 0, orgIds: [] as OrgId[] }
                    : (timelineSummary[filter]?.[index] ?? { work: 0, orgIds: [] as OrgId[] })

                const cardOrgs: OrgId[] =
                  archive || scenario === 'empty'
                    ? summaryItem.orgIds
                    : filter === 'hima'
                      ? (filteredMonthOrganizations[index] ?? [])
                      : (monthOrganizations[index] ?? [])

                return (
                  <MonthCard
                    key={`${month.name}-${month.year}`}
                    month={month}
                    isCurrent={!archive && index === CURRENT_MONTH_INDEX}
                    working={summaryItem.work}
                    orgIds={cardOrgs}
                    fallback={fallbackLogos}
                    onOpen={() => openMonth(index)}
                  />
                )
              })}
            </motion.div>
          </>
        )}
      </div>

      {devMode && (
        <details className="internal-scenario" style={{ marginTop: 12 }}>
          <summary>Ruang uji UI</summary>
          <div className="tools-grid" style={{ paddingTop: 12 }}>
            <div className="field">
              <label htmlFor="calendar-scenario">Keadaan halaman</label>
              <Select
                id="calendar-scenario"
                label="Keadaan halaman"
                value={scenario}
                onChange={(val) => setScenario(val as Scenario)}
                options={scenarioOptions}
              />
            </div>
            <div className="field">
              <label htmlFor="review-program">Buka skenario detail proker</label>
              <Select
                id="review-program"
                label="Skenario detail proker"
                value={reviewKey}
                onChange={setReviewKey}
                options={reviewOptions}
              />
              <Button
                style={{ marginTop: 8 }}
                onClick={() => setDrawerProgram(reviewPrograms[reviewKey])}
              >
                Buka drawer proker
              </Button>
            </div>
            <label className="choice">
              <input
                type="checkbox"
                checked={fallbackLogos}
                onChange={(e) => setFallbackLogos(e.target.checked)}
              />
              Uji fallback inisial logo ormawa
            </label>
          </div>
        </details>
      )}

      {drawerProgram && (
        <ProgramDrawer
          program={drawerProgram}
          archive={archive}
          canEdit={false}
          onClose={() => setDrawerProgram(null)}
        />
      )}
    </section>
  )
}
