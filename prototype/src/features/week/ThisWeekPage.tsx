import { useState } from 'react'
import { Link } from 'react-router'
import { Icon } from '../../components/ui'
import { ShareMenu } from '../../components/ShareMenu'
import { useAccess } from '../../app/access-context'
import { appToday, formatWeekLabel, getAppNow, wibLocalToInstant } from '../../lib/clock'
import { DESKTOP_QUERY, useMediaQuery } from '../../lib/use-media-query'
import { confirmAllOffer } from '../../lib/routine-check'
import type { ConfirmableUsage } from '../../lib/routine-check'
import { buildWeek, summaryLine } from '../../lib/week-view'
import { managedUsages } from '../../manage-fixtures'
import type { RoomUsage } from '../../room-fixtures'
import { UsageDetail } from '../room-usages/UsageDetail'
import { WeekMapAgenda, WeekTimeBoard } from './WeekViews'

export default function ThisWeekPage() {
  const { account, pilotSettings } = useAccess()
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const [detail, setDetail] = useState<RoomUsage | null>(null)
  const today = appToday()
  const days = buildWeek(today, today)

  const isPengurus = account === 'active'
  const now = getAppNow()
  const confirmables: ConfirmableUsage[] = managedUsages.map((m) => ({
    usageId: m.usage.id,
    version: m.version,
    status: m.usage.status,
    expiresAt: m.confirmable ? m.expiresAt : null,
    endsAt: m.usage.draft ? wibLocalToInstant(m.usage.draft.end) : now.toISOString(),
    own: true,
    inActivePeriod: true,
    kind: 'usage',
  }))
  const dueCount = confirmAllOffer(pilotSettings, confirmables, now).items.length
  const needsAttention = managedUsages.filter((m) => m.usage.adjustment || m.usage.dispute).length
  const attentionCount = needsAttention + dueCount

  const summary = summaryLine(formatWeekLabel(today), days)

  return (
    <section aria-labelledby="week-title" className="week-page">
      <div className="page-heading">
        <div>
          <h1 id="week-title">Minggu ini</h1>
          <p>{summary}</p>
        </div>
        <ShareMenu summary={`Jadwal 7 hari ke depan: ${summary}`} />
      </div>

      {isPengurus && (
        <aside className="week-attention" aria-label="Perlu dicek">
          <Icon name="warning" />
          <p>
            <strong>Perlu dicek ({attentionCount})</strong>{' '}
            {attentionCount > 0
              ? `${needsAttention} jadwal perlu penyesuaian atau ditinjau, ${dueCount} jadwal perlu dikonfirmasi.`
              : 'Tidak ada jadwal yang perlu dicek sekarang.'}
          </p>
          <Link className="week-attention-link" to="/jadwalku">
            Buka Jadwalku
          </Link>
        </aside>
      )}

      {isDesktop ? (
        <WeekTimeBoard days={days} onOpen={setDetail} />
      ) : (
        <WeekMapAgenda days={days} onOpen={setDetail} />
      )}

      {detail && <UsageDetail usage={detail} archive={false} onClose={() => setDetail(null)} />}
    </section>
  )
}
