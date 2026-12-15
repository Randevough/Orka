import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Badge, Button, Icon } from '../../components/ui'
import { SlidingTabs } from '../../components/ui/SlidingTabs'
import { Select } from '../../components/Select'
import { OrgLogo } from '../../components/Organizations'
import { Timeline } from '../Timeline'
import { archiveProgramDetails } from '../../archive-fixtures'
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

export default function TimelinePage() {
  const navigate = useNavigate()
  const { period, setPeriod } = useAccess()
  const [filter, setFilter] = useState('all')
  const [program, setProgram] = useState<ProgramDetail | null>(null)
  const archive = period === '2025/2026'

  return (
    <>
      <div className="calendar-view-switch">
        <SlidingTabs
          label="Tampilan kalender proker"
          value="timeline"
          onChange={(next) => {
            if (next === 'summary') withViewTransition(() => navigate('/kalender'))
            else if (next === 'calendar')
              withViewTransition(() => navigate(`/kalender/${getMonthParam(period, 1)}`))
          }}
          options={[
            { value: 'summary', label: 'Ringkasan', icon: 'grid' },
            { value: 'timeline', label: 'Timeline', icon: 'clock' },
            { value: 'calendar', label: 'Kalender', icon: 'calendar' },
          ]}
        />
      </div>

      <section className="page-heading" aria-labelledby="timeline-page-title">
        <div>
          <p className="page-eyebrow">TIMELINE PENGERJAAN PROKER</p>
          <h1 id="timeline-page-title">Pengerjaan dan pelaksanaan dalam satu garis waktu.</h1>
          <p>
            Rentang pengerjaan memakai tanggal wajib (Q-10); jam pelaksanaan bersifat opsional dan
            proker lintas periode ditandai panah tanpa digandakan.
          </p>
        </div>
      </section>

      <section className="calendar-panel" aria-label="Filter timeline proker">
        <div className="calendar-toolbar">
          <div className="period-control">
            <span className="control-icon">
              <Icon name="calendar" />
            </span>
            <label htmlFor="timeline-period">
              <span>Tahun akademik</span>
              <Select
                id="timeline-period"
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
              id="timeline-org"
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
            <Icon name="clock" />
            Presisi tanggal &amp; bulan (Q-10)
          </span>
        </div>

        <div className="calendar-content">
          {archive ? (
            <div className="agenda-unified-list" style={{ paddingTop: 20 }}>
              {archiveProgramDetails.map((item) => (
                <article className="agenda-unified-card" key={item.id}>
                  <div className="agenda-unified-main">
                    <strong>{item.name}</strong>
                    <div className="agenda-unified-meta">
                      <span>Pengerjaan: {item.work}</span>
                      <span>·</span>
                      <span>Pelaksanaan: {item.occurrences[0]?.when}</span>
                    </div>
                    <div className="status-pair">
                      <Badge tone={item.tone}>{item.status}</Badge>
                      <Badge>Arsip · hanya baca</Badge>
                    </div>
                  </div>
                  <Button onClick={() => setProgram(item)}>Lihat detail</Button>
                </article>
              ))}
            </div>
          ) : (
            <Timeline filter={filter} empty={false} onOpen={(p) => setProgram(p)} />
          )}
        </div>
      </section>

      {program && (
        <ProgramDrawer
          program={program}
          archive={archive}
          canEdit={false}
          onClose={() => setProgram(null)}
        />
      )}
    </>
  )
}
