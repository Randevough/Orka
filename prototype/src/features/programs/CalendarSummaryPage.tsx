import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Badge, Button, Dialog, Icon } from '../../components/ui'
import { SlidingTabs } from '../../components/ui/SlidingTabs'
import { Select } from '../../components/Select'
import { OrgLogo, OrgStack } from '../../components/Organizations'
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

const periodOptions = [
  { value: '2026/2027', label: '2026 / 2027', description: 'Periode aktif' },
  { value: '2025/2026', label: '2025 / 2026', description: 'Arsip · hanya baca' },
]

const orgOptions = [
  { value: 'all', label: 'Semua ormawa', icon: <Icon name="filter" /> },
  { value: 'hima', label: 'Hima A Contoh', icon: <OrgLogo id="hima" /> },
]

const scenarioOptions = [
  { value: 'normal', label: 'Normal' },
  { value: 'empty', label: 'Kosong' },
  { value: 'loading', label: 'Memuat' },
  { value: 'error', label: 'Gagal memuat' },
]

type Scenario = 'normal' | 'empty' | 'loading' | 'error'

function MonthCard({
  month,
  onOpen,
  orgIds,
  fallback,
  working,
  transitioning,
}: {
  month: MonthPreview
  onOpen: () => void
  orgIds: OrgId[]
  fallback: boolean
  working: number
  transitioning: boolean
}) {
  return (
    <button
      type="button"
      className={`month-card ${month.count === 0 && working === 0 ? 'month-card--empty' : ''}`}
      style={transitioning ? { viewTransitionName: 'orka-month-surface' } : undefined}
      onClick={onOpen}
      data-month-name={month.name}
      aria-label={`${month.name} ${month.year}, ${working} proker dalam pengerjaan, ${month.count} ada pelaksanaan, ${month.tentative} tentatif. Buka kalender bulan.${orgIds.length ? ` Penyelenggara: ${orgIds.map((id) => organizations[id].name).join(', ')}` : ''}`}
    >
      <span className="month-card-heading">
        <span className="month-name">{month.name}</span>
        <span className="month-year">{month.year}</span>
      </span>
      <span className="month-card-events">
        {month.count === 0 ? (
          <span className="quiet-month">
            <span className="quiet-line" />
            <span>Belum ada pelaksanaan tercatat</span>
          </span>
        ) : (
          month.events.slice(0, 2).map((event) => (
            <span className="event-teaser" key={event.name}>
              <span className={`event-dot ${event.tentative ? 'event-dot--outline' : ''}`} />
              <span>
                <span className="event-name">{event.name}</span>
                <span className="event-org">{event.org}</span>
              </span>
            </span>
          ))
        )}
      </span>
      {orgIds.length > 0 && (
        <span className="month-organizations">
          <OrgStack ids={orgIds} fallback={fallback} />
          <span className="org-stack-caption">Penyelenggara</span>
        </span>
      )}
      <span className="month-indicators">
        <span>
          <strong>{working}</strong> Dalam pengerjaan
        </span>
        <span>
          <strong>{month.count}</strong> Ada pelaksanaan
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
    </button>
  )
}

export default function CalendarSummaryPage() {
  const navigate = useNavigate()
  const { period, setPeriod, fallbackLogos, setFallbackLogos } = useAccess()
  const [filter, setFilter] = useState('all')
  const [scenario, setScenario] = useState<Scenario>('normal')
  const [guideOpen, setGuideOpen] = useState(false)
  const [drawerProgram, setDrawerProgram] = useState<ProgramDetail | null>(null)
  const [reviewKey, setReviewKey] = useState('revised')
  const [activeTransitionIndex, setActiveTransitionIndex] = useState<number | null>(null)

  const archive = period === '2025/2026'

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

  const openMonth = (index: number) => {
    setActiveTransitionIndex(index)
    const param = getMonthParam(period, index)
    withViewTransition(() => navigate(`/kalender/${param}`))
  }

  return (
    <>
      <div className="calendar-view-switch">
        <SlidingTabs
          label="Tampilan kalender proker"
          value="summary"
          onChange={(next) => {
            if (next === 'timeline') withViewTransition(() => navigate('/timeline'))
            else if (next === 'calendar') openMonth(1)
          }}
          options={[
            { value: 'summary', label: 'Ringkasan', icon: 'grid' },
            { value: 'timeline', label: 'Timeline', icon: 'clock' },
            { value: 'calendar', label: 'Kalender', icon: 'calendar' },
          ]}
        />
      </div>

      <div className="page-eyebrow">
        <span className="eyebrow-symbol">
          <Icon name="calendar" />
        </span>
        <span>RUANG KOORDINASI ORMAWA</span>
      </div>

      <section className="page-heading" aria-labelledby="page-title">
        <div>
          <h1 id="page-title">
            Satu kalender.
            <br className="mobile-break" /> Banyak rencana.
          </h1>
          <p>Lihat rencana proker bersama, temukan waktu yang pas untuk ormawamu.</p>
        </div>
        <Button className="guide-button" onClick={() => setGuideOpen(true)}>
          <Icon name="info" />
          Cara membaca kalender
        </Button>
      </section>

      <section className="calendar-panel" aria-label="Kalender proker tahunan">
        <div className="calendar-toolbar">
          <div className="period-control">
            <span className="control-icon">
              <Icon name="calendar" />
            </span>
            <label htmlFor="period">
              <span>Tahun akademik</span>
              <Select
                id="period"
                label="Tahun akademik"
                value={period}
                onChange={(val) => setPeriod(val as '2026/2027' | '2025/2026')}
                options={periodOptions}
                className="period-select"
              />
            </label>
          </div>
          <div className="filter-controls">
            <Select
              id="org"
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
        </div>

        <div className="calendar-meta">
          <span>
            <span className="tiny-dot" />
            {archive ? 'September 2025 — Agustus 2026' : 'September 2026 — Agustus 2027'}
            {archive && <Badge>Arsip · hanya baca</Badge>}
          </span>
          <span className="meta-description">
            <Icon name="grid" />
            Ringkasan 12 bulan
          </span>
        </div>

        <div className="calendar-content" aria-live="polite" aria-busy={scenario === 'loading'}>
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
      </section>

      <details className="internal-scenario" style={{ marginTop: 24 }}>
        <summary>Ruang uji UI · Kalender publik</summary>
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
            Uji fallback inisial logo ormawa (Q-09)
          </label>
        </div>
      </details>

      {guideOpen && (
        <Dialog title="Cara membaca kalender" onClose={() => setGuideOpen(false)}>
          <div className="guide-copy">
            <p>
              <strong>Dalam pengerjaan</strong> menunjukkan jumlah proker unik yang sedang
              dipersiapkan pada bulan tersebut.
            </p>
            <p>
              <strong>Ada pelaksanaan</strong> menunjukkan proker yang memiliki sesi pelaksanaan di
              bulan itu, termasuk yang masih tentatif (bulan saja).
            </p>
            <p>
              Proker yang bersamaan antarormawa tetap diperbolehkan. Pengecekan bentrokan ketat
              berlaku pada pemakaian ruangan.
            </p>
          </div>
        </Dialog>
      )}

      {drawerProgram && (
        <ProgramDrawer
          program={drawerProgram}
          archive={archive}
          canEdit={false}
          onClose={() => setDrawerProgram(null)}
        />
      )}
    </>
  )
}
