import { parseTimeToMinutes } from '../../lib/months'
import { roomNames } from '../../room-catalog'
import type { RoomId } from '../../room-catalog'
import { checkRoomSlot } from '../../lib/schedule-source'

export type InlineConflictResult = {
  blocked: boolean
  kind: 'free' | 'pending' | 'approved' | 'closed' | 'invalid' | 'error'
  title: string
  detail: string
  orgName?: string
  orgId?: string
  // Pesan WhatsApp berbahasa Indonesia untuk pengurus ormawa yang beririsan.
  waMessage?: string
}

export function coordinationMessage(
  orgName: string,
  room: RoomId,
  date: string,
  start: string,
  end: string,
): string {
  return `Halo pengurus ${orgName}, kami dari Hima A. Jadwal kami di ${roomNames[room]} pada ${date} pukul ${start.replace(':', '.')}–${end.replace(':', '.')} WIB beririsan dengan jadwal kalian. Boleh kita koordinasikan?`
}

export function evaluateInlineConflict({
  room,
  date,
  start,
  end,
  simulatedOutcome,
  excludeId,
}: {
  room: RoomId
  date: string
  start: string
  end: string
  simulatedOutcome?: 'auto' | 'pending' | 'approved' | 'closed' | 'error'
  excludeId?: string
}): InlineConflictResult {
  if (simulatedOutcome === 'error') throw new Error('slot check unavailable')
  if (simulatedOutcome === 'closed') {
    return {
      blocked: true,
      kind: 'closed',
      title: `${roomNames[room]} sedang ditutup`,
      detail:
        'Admin utama mencatat ruangan tidak tersedia pada rentang ini. Ubah ruangan atau waktu.',
    }
  }
  if (simulatedOutcome === 'approved') {
    return {
      blocked: true,
      kind: 'approved',
      title: 'Beririsan dengan izin yang sudah disetujui',
      detail: 'Admin utama · 13.00–15.00 WIB. Pengajuan baru ditolak sampai ruang atau jam diubah.',
      orgName: 'BEM',
      orgId: 'bem',
      waMessage: coordinationMessage('BEM', room, date, start, end),
    }
  }
  if (simulatedOutcome === 'pending') {
    return {
      blocked: false,
      kind: 'pending',
      title: 'Beririsan dengan rencana / menunggu keputusan lain',
      detail: 'UKM Seni · 08.00–12.00 WIB. Kamu tetap dapat menyimpan sambil berkoordinasi.',
      orgName: 'UKM Seni',
      orgId: 'art',
      waMessage: coordinationMessage('UKM Seni', room, date, start, end),
    }
  }

  const startMin = parseTimeToMinutes(start)
  const endMin = parseTimeToMinutes(end)
  if (!date || startMin === null || endMin === null || endMin === startMin) {
    return {
      blocked: true,
      kind: 'invalid',
      title: 'Jam selesai tidak boleh sama dengan jam mulai (WIB)',
      detail:
        'Isi jam mulai dan selesai. Jam selesai lebih awal dari mulai dihitung lewat tengah malam.',
    }
  }

  const { closure: closed, overlaps: matching } = checkRoomSlot(
    room,
    date,
    startMin,
    endMin,
    excludeId,
  )
  if (closed) {
    return {
      blocked: true,
      kind: 'closed',
      title: `${roomNames[room]} tidak tersedia`,
      detail: `${closed.label} Pengajuan baru diblokir sampai waktu atau ruangan diubah.`,
    }
  }

  const describe = (m: (typeof matching)[number]) =>
    `${m.usage.title} · ${m.start.replace(':', '.')}–${m.end.replace(':', '.')} WIB`

  const approved = matching.find((m) => m.usage.status === 'approved')
  if (approved) {
    return {
      blocked: true,
      kind: 'approved',
      title: 'Beririsan dengan izin yang sudah disetujui',
      detail: `${approved.orgName} · ${describe(approved)} (Disetujui). Ubah ruangan atau jam untuk menyimpan.`,
      orgName: approved.orgName,
      orgId: approved.usage.org,
      waMessage: coordinationMessage(approved.orgName, room, date, start, end),
    }
  }

  const pending = matching[0]
  if (pending) {
    return {
      blocked: false,
      kind: 'pending',
      title: 'Beririsan dengan rencana lain yang belum disetujui',
      detail: `${pending.orgName} · ${describe(pending)} (Rencana / menunggu). Kamu tetap boleh menyimpan sambil koordinasi pengurus.`,
      orgName: pending.orgName,
      orgId: pending.usage.org,
      waMessage: coordinationMessage(pending.orgName, room, date, start, end),
    }
  }

  return {
    blocked: false,
    kind: 'free',
    title: 'Belum ada pemakaian tercatat pada rentang ini',
    detail: 'Tetap cek dan urus izin melalui jalur resmi kampus. Interval dihitung dalam WIB.',
  }
}
