import { useState } from 'react'
import { motion } from 'motion/react'
import { Badge, Button } from '../../components/ui'
import { Timeline } from '../Timeline'
import { archiveProgramDetails } from '../../archive-fixtures'
import type { ProgramDetail } from '../../timeline-types'
import { useAccess } from '../../app/access-context'
import { ProgramDrawer } from './ProgramDrawer'
import { useProgramsOutlet } from './programs-context'

export default function TimelinePage() {
  const { period } = useAccess()
  const { filter } = useProgramsOutlet()
  const [program, setProgram] = useState<ProgramDetail | null>(null)
  const archive = period === '2025/2026'

  return (
    <motion.section
      className="calendar-canvas"
      aria-label="Timeline pengerjaan proker"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
    >
      {archive ? (
        <div className="calendar-panel" style={{ padding: 20 }}>
          <div className="programs-summary-line" style={{ marginBottom: 16 }}>
            <span>September 2025 – Agustus 2026</span>
            <Badge>Arsip (hanya baca)</Badge>
          </div>
          <div className="agenda-unified-list">
            {archiveProgramDetails.map((item) => (
              <article className="agenda-unified-card" key={item.id}>
                <div className="agenda-unified-main">
                  <strong>{item.name}</strong>
                  <div className="agenda-unified-meta">
                    <span>Pengerjaan: {item.work}</span>
                    <span>Pelaksanaan: {item.occurrences[0]?.when}</span>
                  </div>
                </div>
                <Button onClick={() => setProgram(item)}>Lihat detail</Button>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <div className="calendar-panel" style={{ overflow: 'hidden' }}>
          <Timeline filter={filter} empty={false} onOpen={setProgram} />
        </div>
      )}

      {program && (
        <ProgramDrawer
          program={program}
          archive={archive}
          canEdit={false}
          onClose={() => setProgram(null)}
        />
      )}
    </motion.section>
  )
}
