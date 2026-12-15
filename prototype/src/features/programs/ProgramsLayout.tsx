import { Suspense, useState } from 'react'
import { Outlet, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { Button, Dialog, Icon } from '../../components/ui'
import { SlidingTabs } from '../../components/ui/SlidingTabs'
import { Select } from '../../components/Select'
import { OrgLogo } from '../../components/Organizations'
import { useAccess } from '../../app/access-context'
import { getMonthParam, resolveMonthParam } from '../../lib/months'
import { withViewTransition } from '../../lib/motion'
import type { ProgramsOutletContext } from './programs-context'

const periodOptions = [
  { value: '2026/2027', label: '2026 / 2027', description: 'Periode aktif' },
  { value: '2025/2026', label: '2025 / 2026', description: 'Arsip (hanya baca)' },
]

const orgOptions = [
  { value: 'all', label: 'Semua ormawa', icon: <Icon name="filter" /> },
  { value: 'hima', label: 'Hima A Contoh', icon: <OrgLogo id="hima" /> },
]

// Desember 2026 = index 3 dalam tahun akademik Sep 2026–Agu 2027 (D-39 static fixture).
const DEFAULT_CURRENT_MONTH_INDEX = 3

export default function ProgramsLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { bulan } = useParams<{ bulan?: string }>()
  const [searchParams] = useSearchParams()
  const { period, setPeriod } = useAccess()
  const [filter, setFilter] = useState('all')
  const [prevBulan, setPrevBulan] = useState(bulan)
  const [lastMonthIndex, setLastMonthIndex] = useState(() => {
    const initial = bulan ? resolveMonthParam(bulan) : null
    return initial ? initial.index : DEFAULT_CURRENT_MONTH_INDEX
  })
  const [guideOpen, setGuideOpen] = useState(false)

  if (prevBulan !== bulan) {
    setPrevBulan(bulan)
    const resolved = bulan ? resolveMonthParam(bulan) : null
    if (resolved) {
      setLastMonthIndex(resolved.index)
    }
  }

  const devMode = searchParams.get('dev') === '1'
  const devQuery = devMode ? '?dev=1' : ''
  const resolvedBulan = bulan ? resolveMonthParam(bulan) : null
  const displayPeriod = resolvedBulan ? resolvedBulan.period : period

  const activeTab: 'summary' | 'timeline' | 'calendar' = location.pathname.startsWith('/timeline')
    ? 'timeline'
    : bulan
      ? 'calendar'
      : 'summary'

  const handlePeriodChange = (val: string) => {
    const nextPeriod = val as '2026/2027' | '2025/2026'
    setPeriod(nextPeriod)
    if (bulan) {
      withViewTransition(() =>
        navigate(`/kalender/${getMonthParam(nextPeriod, lastMonthIndex)}${devQuery}`),
      )
    }
  }

  const handleTabChange = (next: 'summary' | 'timeline' | 'calendar') => {
    if (next === 'summary') {
      withViewTransition(() => navigate(`/kalender${devQuery}`))
    } else if (next === 'timeline') {
      withViewTransition(() => navigate(`/timeline${devQuery}`))
    } else {
      withViewTransition(() =>
        navigate(`/kalender/${getMonthParam(period, lastMonthIndex)}${devQuery}`),
      )
    }
  }

  const outletContext: ProgramsOutletContext = {
    filter,
    setFilter,
    lastMonthIndex,
    setLastMonthIndex,
    devMode,
  }

  return (
    <div className="programs-workspace">
      <header className="programs-header-band">
        <div className="programs-title-row">
          <div className="programs-title-group">
            <h1 id="page-title">Kalender Proker</h1>
            <div className="programs-period-inline">
              <Select
                id="period"
                label="Tahun akademik"
                value={displayPeriod}
                onChange={handlePeriodChange}
                options={periodOptions}
                className="period-select"
              />
            </div>
          </div>
          <Button variant="ghost" className="guide-button" onClick={() => setGuideOpen(true)}>
            <Icon name="info" />
            Panduan
          </Button>
        </div>

        <div className="programs-control-strip">
          <SlidingTabs
            layoutId="programs-view-pill"
            label="Tampilan kalender proker"
            value={activeTab}
            onChange={handleTabChange}
            options={[
              { value: 'summary', label: 'Ringkasan', icon: 'grid' },
              { value: 'timeline', label: 'Timeline', icon: 'clock' },
              { value: 'calendar', label: 'Kalender', icon: 'calendar' },
            ]}
          />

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
      </header>

      <Suspense
        fallback={
          <div className="route-fallback" role="status" aria-live="polite">
            Memuat tampilan…
          </div>
        }
      >
        <Outlet context={outletContext} />
      </Suspense>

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
    </div>
  )
}
