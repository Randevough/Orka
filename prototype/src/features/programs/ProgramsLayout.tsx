import { appAcademicMonthIndex } from '../../lib/clock'
import { Suspense, useState } from 'react'
import {
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router'
import { Button, Dialog, Icon } from '../../components/ui'
import { SlidingTabs } from '../../components/ui/SlidingTabs'
import { Select } from '../../components/Select'
import { OrgLogo } from '../../components/Organizations'
import { useAccess } from '../../app/access-context'
import { getMonthParam, resolveMonthParam } from '../../lib/months'
import { ShareMenu } from '../../components/ShareMenu'
import { pickParam, withParams } from '../../lib/url-state.ts'
import type { ProgramsOutletContext } from './programs-context'

const periodOptions = [
  { value: '2026/2027', label: '2026 / 2027', description: 'Periode aktif' },
  { value: '2025/2026', label: '2025 / 2026', description: 'Arsip (hanya baca)' },
]

const orgOptions = [
  { value: 'all', label: 'Semua ormawa', icon: <Icon name="filter" /> },
  { value: 'hima', label: 'Hima A', icon: <OrgLogo id="hima" /> },
]

const ORG_VALUES = ['all', 'hima'] as const
const VIEW_PARAM_VALUES = ['setahun', 'bulan', 'timeline'] as const

const DEFAULT_CURRENT_MONTH_INDEX = appAcademicMonthIndex()

export default function ProgramsLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { bulan } = useParams<{ bulan?: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const { period, setPeriod } = useAccess()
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
  // Filter ormawa hidup di URL (?ormawa=hima); nilai tak dikenal kembali ke semua ormawa.
  const filter = pickParam(searchParams.get('ormawa'), ORG_VALUES, 'all')
  const setFilter = (next: string) =>
    setSearchParams(withParams(searchParams, { ormawa: next }, { ormawa: 'all' }), {
      replace: true,
    })
  const keptQuery = new URLSearchParams()
  if (filter !== 'all') keptQuery.set('ormawa', filter)
  if (devMode) keptQuery.set('dev', '1')
  const devQuery = keptQuery.toString() ? `?${keptQuery.toString()}` : ''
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
      navigate(`/kalender/${getMonthParam(nextPeriod, lastMonthIndex)}${devQuery}`)
    }
  }

  const handleTabChange = (next: 'summary' | 'timeline' | 'calendar') => {
    if (next === 'summary') {
      navigate(`/kalender${devQuery}`)
    } else if (next === 'timeline') {
      navigate(`/timeline${devQuery}`)
    } else {
      navigate(`/kalender/${getMonthParam(period, lastMonthIndex)}${devQuery}`)
    }
  }

  // Tautan bagikan memakai ?tampilan=…; arahkan ke tampilan yang sesuai, nilai rusak jatuh ke Setahun.
  const entryView = searchParams.get('tampilan')
  if (location.pathname === '/kalender' && entryView !== null) {
    const view = pickParam(entryView, VIEW_PARAM_VALUES, 'setahun')
    const monthParam = searchParams.get('bulan')
    const resolvedEntry = monthParam ? resolveMonthParam(monthParam) : null
    const target =
      view === 'timeline'
        ? `/timeline${devQuery}`
        : view === 'bulan'
          ? `/kalender/${resolvedEntry ? resolvedEntry.param : getMonthParam(period, lastMonthIndex)}${devQuery}`
          : `/kalender${devQuery}`
    return <Navigate to={target} replace />
  }

  const shareView =
    activeTab === 'timeline' ? 'timeline' : activeTab === 'calendar' ? 'bulan' : 'setahun'
  const shareQuery = new URLSearchParams({ tampilan: shareView })
  if (shareView === 'bulan' && bulan) shareQuery.set('bulan', bulan)
  if (filter !== 'all') shareQuery.set('ormawa', filter)
  const shareTarget = `/kalender?${shareQuery.toString()}`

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
          <div className="programs-title-actions">
            <ShareMenu
              summary={`Kalender proker ${displayPeriod}${filter === 'hima' ? ' (Hima A)' : ''}`}
              target={shareTarget}
            />
            <Button variant="ghost" className="guide-button" onClick={() => setGuideOpen(true)}>
              <Icon name="info" />
              Panduan
            </Button>
          </div>
        </div>

        <div className="programs-control-strip">
          <SlidingTabs
            layoutId="programs-view-pill"
            label="Tampilan kalender proker"
            value={activeTab}
            onChange={handleTabChange}
            options={[
              { value: 'summary', label: 'Setahun', icon: 'grid' },
              { value: 'calendar', label: 'Bulan', icon: 'calendar' },
              { value: 'timeline', label: 'Timeline', icon: 'clock' },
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
