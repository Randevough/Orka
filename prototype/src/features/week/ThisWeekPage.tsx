import { Link } from 'react-router'
import { Icon } from '../../components/ui'
import { ShareMenu } from '../../components/ShareMenu'
import { useAccess } from '../../app/access-context'
import {
  addDays,
  appToday,
  formatShortDate,
  formatWeekLabel,
  getAppNow,
  isoWeekday,
} from '../../lib/clock'
import { confirmAllOffer } from '../../lib/routine-check'
import type { ConfirmableUsage } from '../../lib/routine-check'
import { allScheduled } from '../../lib/schedule-source'
import { roomNames } from '../../room-fixtures'
import { managedUsages } from '../../manage-fixtures'
import { wibLocalToInstant } from '../../lib/clock'

const DAY_NAMES = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']
const VISIBLE_STATUSES = new Set(['planned', 'pending', 'approved'])

const STATUS_LABEL: Record<string, string> = {
  planned: 'Rencana',
  pending: 'Menunggu persetujuan',
  approved: 'Disetujui',
}

export default function ThisWeekPage() {
  const { account, pilotSettings } = useAccess()
  const today = appToday()
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i))
  const items = allScheduled()
    .filter((s) => VISIBLE_STATUSES.has(s.usage.status) && days.includes(s.isoDate))
    .sort((a, b) => (a.isoDate + a.start).localeCompare(b.isoDate + b.start))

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

  const weekLabel = formatWeekLabel(today)
  const summary = `Jadwal 7 hari ke depan (${weekLabel}): ${items.length} kegiatan terjadwal.`

  return (
    <section aria-labelledby="week-title" className="week-page">
      <div className="page-heading">
        <div>
          <h1 id="week-title">Minggu ini</h1>
          <p>
            7 hari ke depan, mulai {formatShortDate(today)}. Ruangan dan kegiatan ormawa dalam satu
            daftar.
          </p>
        </div>
        <ShareMenu summary={summary} />
      </div>

      {isPengurus && (
        <aside className="week-attention" aria-label="Perlu dicek">
          <h2>
            <Icon name="warning" />
            Perlu dicek ({attentionCount})
          </h2>
          <p>
            {attentionCount > 0
              ? `${needsAttention} jadwal perlu penyesuaian atau ditinjau, ${dueCount} jadwal perlu dikonfirmasi.`
              : 'Tidak ada jadwal yang perlu dicek sekarang.'}
          </p>
          <Link className="week-attention-link" to="/jadwalku">
            Buka Jadwalku
          </Link>
        </aside>
      )}

      <ol className="week-days">
        {days.map((day) => {
          const dayItems = items.filter((s) => s.isoDate === day)
          return (
            <li key={day} className="week-day">
              <h2>
                {DAY_NAMES[isoWeekday(day) - 1]}, {formatShortDate(day)}
                {day === today && <span className="week-today"> · Hari ini</span>}
              </h2>
              {dayItems.length === 0 ? (
                <p className="week-empty">Belum ada jadwal.</p>
              ) : (
                <ul className="week-items">
                  {dayItems.map((s) => (
                    <li key={s.usage.id} className="week-item">
                      <span className="week-time">
                        {s.start}–{s.end}
                      </span>
                      <span className="week-info">
                        <strong>{s.usage.title}</strong>
                        <span>
                          {roomNames[s.usage.room]} · {s.orgName} · {STATUS_LABEL[s.usage.status]}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
