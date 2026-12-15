import { Badge, Icon } from '../components/ui'
import { OrgStack } from '../components/Organizations'
import { organizations } from '../components/organizations-data'
import { months } from '../fixtures'
import { timelinePrograms, missingTimelines } from '../timeline-fixtures'
import type { ProgramDetail } from '../timeline-types'

// Desember 2026 = kolom 4 (index 3) dalam tahun akademik Sep 2026–Agu 2027.
const CURRENT_MONTH_INDEX = 3

export function Timeline({
  filter,
  empty,
  onOpen,
}: {
  filter: string
  empty: boolean
  onOpen: (program: ProgramDetail) => void
}) {
  const programs = empty ? [] : timelinePrograms[filter]
  return (
    <div className="timeline-view">
      <div className="timeline-intro">
        <p className="timeline-lead">
          Rentang pengerjaan (kapsul) dipisahkan dari tanggal pelaksanaan (penanda belah ketupat).
        </p>
        <span className="timeline-key">
          <span className="timeline-key-pill" /> Pengerjaan
          <span className="timeline-key-diamond" /> Pelaksanaan
          <span className="timeline-key-now" /> Bulan berjalan
        </span>
      </div>
      {!programs.length ? (
        <div className="page-state">
          <Icon name="calendar" />
          <h2>Belum ada timeline tercatat</h2>
          <p>Pilih periode atau ormawa lain untuk melihat rencana pengerjaan.</p>
        </div>
      ) : (
        <>
          <div
            className="timeline-scroll"
            tabIndex={0}
            role="region"
            aria-label="Timeline pengerjaan, geser horizontal untuk melihat seluruh bulan"
          >
            <div className="timeline-table" role="table" aria-label="Pengerjaan proker per bulan">
              <div className="timeline-header" role="row">
                <span role="columnheader">Proker &amp; penyelenggara</span>
                <div className="timeline-months">
                  {months.map((m, idx) => (
                    <span
                      role="columnheader"
                      key={m.name}
                      className={idx === CURRENT_MONTH_INDEX ? 'is-current-month' : undefined}
                    >
                      {m.name.slice(0, 3)}
                      <small>{m.year}</small>
                    </span>
                  ))}
                </div>
              </div>
              {programs.map((p) => {
                const isNarrow = p.width === 1
                return (
                  <div
                    className={`timeline-row org-${organizations[p.orgIds[0]].color}`}
                    role="row"
                    key={p.id}
                  >
                    <div className="timeline-identity" role="cell">
                      <button onClick={() => onOpen(p)}>
                        <strong>{p.name}</strong>
                        <span>
                          <OrgStack ids={p.orgIds} />
                          {organizations[p.orgIds[0]].name}
                        </span>
                      </button>
                    </div>
                    <div className="timeline-track" role="cell">
                      <span
                        className="timeline-current-line"
                        style={{ gridColumn: CURRENT_MONTH_INDEX + 1 }}
                        aria-hidden="true"
                      />
                      {p.column !== null ? (
                        <>
                          <button
                            className={`timeline-bar timeline-bar--capsule ${isNarrow ? 'timeline-bar--narrow' : ''}`}
                            style={{ gridColumn: `${p.column} / span ${p.width}` }}
                            onClick={() => onOpen(p)}
                            title={p.work}
                            aria-label={`${p.name}. Pengerjaan ${p.work}. ${p.precision}. Buka detail.`}
                          >
                            {!isNarrow && <span>{p.work}</span>}
                          </button>
                          {isNarrow && p.column < 12 && (
                            <span
                              className="timeline-bar-outside-label"
                              style={{ gridColumn: `${p.column + 1} / span 3` }}
                              aria-hidden="true"
                            >
                              {p.work}
                            </span>
                          )}
                        </>
                      ) : (
                        <button className="timeline-unknown" onClick={() => onOpen(p)}>
                          Timeline belum diisi <Icon name="arrow" />
                        </button>
                      )}
                      {p.markers?.map((marker) => (
                        <button
                          key={marker.column}
                          className={`execution-marker execution-marker--diamond ${marker.tentative ? 'is-tentative' : ''}`}
                          style={{ gridColumn: marker.column }}
                          onClick={() => onOpen(p)}
                          title={`Pelaksanaan: ${marker.label}`}
                          aria-label={`${p.name}, pelaksanaan ${marker.label}${marker.tentative ? ', tanggal belum ditentukan' : ''}. Buka detail.`}
                        >
                          <span className="diamond-pin" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          <div className="timeline-mobile">
            {programs.map((p) => (
              <button className="timeline-mobile-card" key={p.id} onClick={() => onOpen(p)}>
                <span className="timeline-mobile-top">
                  <OrgStack ids={p.orgIds} />
                  <Icon name="chevron" />
                </span>
                <strong>{p.name}</strong>
                <span>{p.work}</span>
                <Badge tone={p.column === null ? 'warning' : 'neutral'}>{p.precision}</Badge>
                <small>Pelaksanaan: {p.occurrences[0]?.when}</small>
              </button>
            ))}
          </div>
          <div className="timeline-footnote">
            <Icon name="info" />
            <p>
              <strong>{missingTimelines[filter]} proker belum mengisi timeline.</strong> Rentang
              pengerjaan tidak disimpulkan dari tanggal pelaksanaan. Buka proker untuk melihat
              seluruh sesi.
            </p>
          </div>
        </>
      )}
    </div>
  )
}
