import { Icon } from './ui'
import { roomStatus } from '../fixtures'
import type { RoomUsage } from '../room-fixtures'

const SHORT_STATUS = {
  planned: 'Rencana',
  pending: 'Menunggu',
  approved: 'Disetujui',
} as const

// Status ringkas: titik atau centang plus teks pendek, tidak pernah hanya warna.
export function StatusMark({ status }: { status: RoomUsage['status'] }) {
  if (status !== 'planned' && status !== 'pending' && status !== 'approved') return null
  return (
    <span className={`status-mark status-mark--${status}`} title={roomStatus[status].label}>
      {status === 'approved' ? (
        <Icon name="check" className="status-mark-check" />
      ) : (
        <span className="status-mark-dot" aria-hidden="true" />
      )}
      {SHORT_STATUS[status]}
    </span>
  )
}

// Penanda "Perlu penyesuaian" dan "Peninjauan": titik kecil dengan teks untuk pembaca layar.
export function FlagDots({ usage }: { usage: RoomUsage }) {
  return (
    <>
      {usage.adjustment && (
        <span className="flag-dot flag-dot--warning" role="img" aria-label="Perlu penyesuaian" />
      )}
      {usage.dispute && (
        <span className="flag-dot flag-dot--review" role="img" aria-label="Peninjauan" />
      )}
    </>
  )
}

// Posisi jam dalam sehari kerja 08.00-17.00; hiasan saja.
export function SpanBar({ left, width }: { left: number; width: number }) {
  return (
    <span className="span-bar" aria-hidden="true">
      <span className="span-bar-fill" style={{ left: `${left}%`, width: `${width}%` }} />
    </span>
  )
}
