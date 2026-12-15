import { useState } from 'react'
import { flushSync } from 'react-dom'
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
import type { MonthPreview } from '../../fixtures'
import { archiveMonths } from '../../archive-fixtures'
import { timelineSummary } from '../../timeline-fixtures'
import { reviewPrograms, reviewOptions } from '../../timeline-scenarios'
import type { ProgramDetail } from '../../timeline-types'
import { useAccess } from '../../app/access-context'
import { getMonthParam } from '../../lib/months'
import { withViewTransition } from '../../lib/motion'
import { ProgramDrawer } from './ProgramDrawer'
import { useProgramsOutlet } from './programs-context'

const scenarioOptions = [
  { value: 'normal', label: 'Normal' },
  { value: 'empty', label: 'Kosong' },
  { value: 'loading', label: 'Memuat' },
  { value: 'error', label: 'Gagal memuat' },
]

type Scenario = 'normal' | 'empty' | 'loading' | 'error'

function MonthCard({
  month,
  index,
  onOpen,
  orgIds,
  fallback,
  working,
  transitioning,
}: {
  month: MonthPreview
  index: number
  onOpen: () => void
  orgIds: OrgId[]
  fallback: boolean
  working: number
  transitioning: boolean
}) {
  const isEmpty = month.count === 0 && working === 0
  const extraCount = Math.max(0, month.count - 2)

  return (
    <motion.button
      type="button"
      className={`month-card ${isEmpty ? 'month-card--empty' : ''}`}
      style={transitioning ? { viewTransitionName: 'orka-month-surface' } : undefined}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.26,
        delay: Math.min(index, 7) * 0.024,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={
        isEmpty ? undefined : { y: -2, transition: { type: 'spring', stiffness: 420, damping: 28 } }
      }
      whileTap={{ scale: 0.985 }}
      onClick={onOpen}
      data-month-name={month.name}
      aria-label={`${month.name} ${month.year}, ${working} proker dalam pengerjaan, ${month.count} ada pelaksanaan, ${month.tentative} tentatif. Buka kalender bulan.${orgIds.length ? ` Penyelenggara: ${orgIds.map((id) => organizations[id].name).join(', ')}` : ''}`}
    >
      <span className="month-card-heading">
        <span>
          <span className="month-name">{month.name}</span>{' '}
          <span className="month-year">{month.year}</span>
        </span>
        {!isEmpty && (
          <span className="month-card-count-hero" aria-hidden="true">
            {month.count}
          </span>
        )}
      </span>
      <span className="month-card-events">
        {month.count === 0 ? (
          <span className="quiet-month">
            <span className="quiet-line" />
            <span>Belum ada pelaksanaan tercatat</span>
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
                  {event.org}
                  {event.tentative ? ' (Tentatif)' : ''}
                </span>
              </span>
            ))}
            {extraCount > 0 && <span className="month-more-badge">+{extraCount} lainnya</span>}
          </>
        )}
      </span>
      {orgIds.length > 0 && (
        <span className="month-organizations">
          <OrgStack ids={orgIds} fallback={fallback} />
        </span>
      )}
      <span className="month-indicators">
        <span>
          <strong>{working}</strong> Pengerjaan
        </span>
        <span>
          <strong>{month.count}</strong> Pelaksanaan
        </span>
      </span>
      <span className="month-card-footer">
        <span className="month-count">
          {month.count} <span>proker</span>
        </span>
        <span className="card-footer-right">
          {month.tentative > 0 && <Badge>{month.tentative} tentatif</Badge>}
          <Icon name="arrow" />
        </span>
      </span>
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
  const [activeTransitionIndex, setActiveTransitionIndex] = useState<number | null>(null)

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
    flushSync(() => setActiveTransitionIndex(index))
    setLastMonthIndex(index)
    const param = getMonthParam(period, index)
    withViewTransition(() => navigate(`/kalender/${param}${devQuery}`))
  }

  return (
    <section className="calendar-canvas" aria-label="Ringkasan 12 bulan">
      <div className="programs-summary-line">
        <span>
          {archive ? 'September 2025 — Agustus 2026' : 'September 2026 — Agustus 2027'}
          {totalExecutions > 0 && busiest && busiest.count > 0 ? (
            <>
              {' — '}
              <strong>{totalExecutions}</strong> pelaksanaan di <strong>{activeMonthCount}</strong>{' '}
              bulan; terpadat di{' '}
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
            <Button onClick={() => setScenario('normal')}>
              Coba lagi
              <Icon name="arrow" />
            </Button>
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
            <div className="month-grid">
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
                    index={index}
                    working={summaryItem.work}
                    orgIds={cardOrgs}
                    fallback={fallbackLogos}
                    transitioning={activeTransitionIndex === index}
                    onOpen={() => openMonth(index)}
                  />
                )
              })}
            </div>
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
