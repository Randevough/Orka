import { roomStatus } from '../fixtures'
import type { RoomUsage } from '../room-fixtures'

export function usageLabel(usage: RoomUsage, roomName: string, start: string, end: string) {
  const flags = [usage.adjustment && 'perlu penyesuaian', usage.dispute && 'peninjauan']
    .filter(Boolean)
    .join(', ')
  return `${usage.title}, ${roomName}, ${start}–${end} WIB, ${roomStatus[usage.status].label}${flags ? `, ${flags}` : ''}. Buka detail.`
}
