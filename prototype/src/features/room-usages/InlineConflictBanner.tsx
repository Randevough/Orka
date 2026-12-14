import { Icon } from '../../components/ui'
import { intervalsOverlapHalfOpen, parseTimeToMinutes } from '../../lib/months'
import { roomNames } from '../../room-fixtures'

export type InlineConflictResult = {
  blocked: boolean
  kind: 'free' | 'pending' | 'approved' | 'closed' | 'invalid'
  title: string
  detail: string
  orgName?: string
  waContactLabel?: string
}

type FixtureSlot = {
  room: 'aula' | 'rapat'
  date: string // YYYY-MM-DD
  start: string // HH:MM
  end: string // HH:MM
  kind: 'pending' | 'approved' | 'closed'
  orgName: string
  label: string
  waContactLabel?: string
}

// Skenario statis cek bentrok inline (D-14, D-15, D-35, D-48, Q-01 WIB, Q-04, Q-07 [mulai, selesai)).
const STATIC_SLOTS: FixtureSlot[] = [
  {
    room: 'aula',
    date: '2026-11-21',
    start: '00:00',
    end: '23:59',
    kind: 'closed',
    orgName: 'BEM Contoh',
    label: 'Aula ditutup 20–22 November 2026 (perawatan berdasarkan informasi kampus).',
  },
  {
    room: 'rapat',
    date: '2026-11-18',
    start: '13:00',
    end: '15:00',
    kind: 'approved',
    orgName: 'BEM Contoh',
    label: 'Koordinasi forum bersama · 13.00–15.00 WIB (Disetujui)',
    waContactLabel: 'Hubungi PIC BEM Contoh via WhatsApp (simulasi terverifikasi)',
  },
  {
    room: 'aula',
    date: '2026-11-16',
    start: '08:00',
    end: '12:00',
    kind: 'pending',
    orgName: 'UKM Seni Contoh',
    label: 'Persiapan pameran karya · 08.00–12.00 WIB (Rencana / menunggu)',
    waContactLabel: 'Hubungi PIC UKM Seni Contoh via WhatsApp (simulasi terverifikasi)',
  },
  {
    room: 'rapat',
    date: '2026-12-05',
    start: '09:00',
    end: '11:00',
    kind: 'pending',
    orgName: 'UKM Seni Contoh',
    label: 'Rapat persiapan akhir tahun · 09.00–11.00 WIB (Menunggu keputusan)',
    waContactLabel: 'Hubungi PIC UKM Seni Contoh via WhatsApp (simulasi terverifikasi)',
  },
]

export function evaluateInlineConflict({
  room,
  date,
  start,
  end,
  simulatedOutcome,
}: {
  room: 'aula' | 'rapat'
  date: string
  start: string
  end: string
  simulatedOutcome?: 'auto' | 'pending' | 'approved' | 'closed'
}): InlineConflictResult {
  if (simulatedOutcome === 'closed') {
    return {
      blocked: true,
      kind: 'closed',
      title: `${roomNames[room]} sedang ditutup`,
      detail: 'BEM mencatat ruangan tidak tersedia pada rentang ini. Ubah ruangan atau waktu.',
    }
  }
  if (simulatedOutcome === 'approved') {
    return {
      blocked: true,
      kind: 'approved',
      title: 'Beririsan dengan izin yang sudah disetujui',
      detail: 'BEM Contoh · 13.00–15.00 WIB. Pengajuan baru ditolak sampai ruang atau jam diubah.',
      orgName: 'BEM Contoh',
      waContactLabel: 'Hubungi PIC BEM Contoh via WhatsApp (simulasi terverifikasi)',
    }
  }
  if (simulatedOutcome === 'pending') {
    return {
      blocked: false,
      kind: 'pending',
      title: 'Beririsan dengan rencana / menunggu keputusan lain',
      detail: 'UKM Seni Contoh · 08.00–12.00 WIB. Kamu tetap dapat menyimpan sambil berkoordinasi.',
      orgName: 'UKM Seni Contoh',
      waContactLabel: 'Hubungi PIC UKM Seni Contoh via WhatsApp (simulasi terverifikasi)',
    }
  }

  const startMin = parseTimeToMinutes(start)
  const endMin = parseTimeToMinutes(end)
  if (!date || startMin === null || endMin === null || endMin <= startMin) {
    return {
      blocked: true,
      kind: 'invalid',
      title: 'Jam selesai harus setelah jam mulai (WIB)',
      detail:
        'Gunakan interval setengah terbuka [mulai, selesai), termasuk persiapan dan beres-beres.',
    }
  }

  const matching = STATIC_SLOTS.filter((slot) => {
    if (slot.room !== room || slot.date !== date) return false
    const s = parseTimeToMinutes(slot.start)
    const e = parseTimeToMinutes(slot.end)
    if (s === null || e === null) return false
    return intervalsOverlapHalfOpen(startMin, endMin, s, e)
  })

  const closed = matching.find((m) => m.kind === 'closed')
  if (closed) {
    return {
      blocked: true,
      kind: 'closed',
      title: `${roomNames[room]} tidak tersedia`,
      detail: `${closed.label} Pengajuan baru diblokir sampai waktu atau ruangan diubah.`,
    }
  }

  const approved = matching.find((m) => m.kind === 'approved')
  if (approved) {
    return {
      blocked: true,
      kind: 'approved',
      title: 'Beririsan dengan izin yang sudah disetujui',
      detail: `${approved.orgName} · ${approved.label}. Ubah ruangan atau jam untuk menyimpan.`,
      orgName: approved.orgName,
      waContactLabel: approved.waContactLabel,
    }
  }

  const pending = matching.find((m) => m.kind === 'pending')
  if (pending) {
    return {
      blocked: false,
      kind: 'pending',
      title: 'Beririsan dengan rencana lain yang belum disetujui',
      detail: `${pending.orgName} · ${pending.label}. Kamu tetap boleh menyimpan sambil koordinasi PIC.`,
      orgName: pending.orgName,
      waContactLabel: pending.waContactLabel,
    }
  }

  return {
    blocked: false,
    kind: 'free',
    title: 'Belum ada pemakaian tercatat pada rentang ini',
    detail: 'Tetap cek dan urus izin melalui jalur resmi kampus. Interval dihitung dalam WIB.',
  }
}

export function InlineConflictBanner({
  result,
  showVerifiedContact,
  onContactPreview,
}: {
  result: InlineConflictResult
  showVerifiedContact: boolean
  onContactPreview?: (orgName: string) => void
}) {
  const toneClass =
    result.kind === 'approved' || result.kind === 'closed' || result.kind === 'invalid'
      ? 'inline-conflict-banner--danger'
      : result.kind === 'pending'
        ? 'inline-conflict-banner--warning'
        : ''

  return (
    <div
      className={`inline-conflict-banner ${toneClass}`}
      role={result.blocked ? 'alert' : 'status'}
      aria-live="polite"
    >
      <Icon name={result.kind === 'free' ? 'info' : 'warning'} />
      <div>
        <strong>{result.title}</strong>
        <p>{result.detail}</p>
        {showVerifiedContact && result.waContactLabel && result.orgName && (
          <button
            type="button"
            className="wa-inline-link"
            onClick={() => onContactPreview?.(result.orgName!)}
          >
            {result.waContactLabel}
          </button>
        )}
      </div>
    </div>
  )
}
