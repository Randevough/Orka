import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { Badge, Button, Dialog, Icon } from '../../components/ui'
import { SlidingTabs } from '../../components/ui/SlidingTabs'
import { OverflowMenu } from '../../components/ui/OverflowMenu'
import { Select } from '../../components/Select'
import { OrgLogo, OrgStack } from '../../components/Organizations'
import { organizations } from '../../components/organizations-data'
import { roomStatus } from '../../fixtures'
import { roomNames } from '../../room-fixtures'
import type { RoomUsage } from '../../room-fixtures'
import { managedHistory, managedPrograms, managedUsages } from '../../manage-fixtures'
import { archiveProgramDetails, archiveRoomUsages } from '../../archive-fixtures'
import type { ProgramDetail } from '../../timeline-types'
import { UsageDetail } from '../room-usages/UsageDetail'
import { RoomCoordination } from '../RoomCoordination'
import { ProgramDrawer } from '../programs/ProgramDrawer'
import { UnifiedScheduleModal } from '../room-usages/UnifiedScheduleModal'
import { ManageMonthlyCalendar } from './ManageMonthlyCalendar'
import { useAccess } from '../../app/access-context'
import { useToast } from '../../lib/toast-context'
import { withViewTransition } from '../../lib/motion'
import { getAppNow, wibLocalToInstant } from '../../lib/clock'
import {
  confirmAll,
  confirmAllOffer,
  confirmOne,
  formatDeadline,
  formatRoutineCheck,
} from '../../lib/routine-check'
import type { ConfirmableUsage } from '../../lib/routine-check'
import type { ConfirmationItem } from '../../lib/contracts'
import { BatchConfirmSheet } from './BatchConfirmSheet'

type ViewMode = 'agenda' | 'calendar'
type FilterMode = 'all' | 'programs' | 'rooms' | 'history'

const periodOptions = [
  { value: '2026/2027', label: '2026 / 2027', description: 'Periode aktif' },
  { value: '2025/2026', label: '2025 / 2026', description: 'Arsip · hanya baca' },
]

export default function ManagePage() {
  const navigate = useNavigate()
  const { account, setAccount, period, setPeriod, pilotSettings } = useAccess()
  const { showToast } = useToast()

  const [viewMode, setViewMode] = useState<ViewMode>('agenda')
  const [filter, setFilter] = useState<FilterMode>('all')
  const [addModalMode, setAddModalMode] = useState<'program' | 'room' | null>(null)
  const [editingUsage, setEditingUsage] = useState<RoomUsage | undefined>(undefined)
  const [activeProgram, setActiveProgram] = useState<{
    program: ProgramDetail
    editable: boolean
  } | null>(null)
  const [detailUsage, setDetailUsage] = useState<RoomUsage | null>(null)
  const [coordUsageId, setCoordUsageId] = useState<string | null>(null)
  const [cancelUsage, setCancelUsage] = useState<RoomUsage | null>(null)
  const [disputeUsage, setDisputeUsage] = useState<RoomUsage | null>(null)
  const [securityOpen, setSecurityOpen] = useState(false)
  const [confirmRevoke, setConfirmRevoke] = useState(false)

  // Presentation state lokal
  const [statusMap, setStatusMap] = useState<Record<string, RoomUsage['status']>>(() =>
    Object.fromEntries(managedUsages.map((m) => [m.usage.id, m.usage.status])),
  )
  const [renewals, setRenewals] = useState<Record<string, { expiresAt: string; version: number }>>(
    {},
  )
  const [batchOpen, setBatchOpen] = useState(false)
  const [clarification, setClarification] = useState('')
  const [clearedAdjustmentIds, setClearedAdjustmentIds] = useState<string[]>([])

  if (account === 'public') {
    return <Navigate to="/masuk" replace />
  }

  if (account === 'admin') {
    return <Navigate to="/admin" replace />
  }

  if (account === 'unverified' || account === 'revoked') {
    return (
      <section className="not-found-page" aria-labelledby="access-state-title">
        <span className="state-icon">
          <Icon name="shield" />
        </span>
        <h1 id="access-state-title">
          {account === 'unverified'
            ? 'Menunggu verifikasi Admin utama'
            : 'Akses pengelolaan dicabut'}
        </h1>
        <p>
          {account === 'unverified'
            ? 'Akun Google resmi ormawa belum diverifikasi oleh Admin utama. Kalender dan pemakaian ruangan publik tetap dapat diakses.'
            : 'Akses akun resmi ini telah dicabut oleh Admin utama. Hubungi Admin utama untuk klarifikasi atau serah terima akses.'}
        </p>
        <Button variant="primary" onClick={() => withViewTransition(() => navigate('/kalender'))}>
          Lihat kalender publik
        </Button>
      </section>
    )
  }

  const isArchive = period === '2025/2026'

  const now = getAppNow()
  const currentUsages = managedUsages.map((item) => {
    const status = statusMap[item.usage.id] ?? item.usage.status
    const adjustment = item.usage.adjustment && !clearedAdjustmentIds.includes(item.usage.id)
    const renewal = renewals[item.usage.id]
    return {
      ...item,
      confirmed: Boolean(renewal),
      expiresAt: renewal?.expiresAt ?? item.expiresAt,
      version: renewal?.version ?? item.version,
      usage: { ...item.usage, status, adjustment },
    }
  })

  const toConfirmable = (item: (typeof currentUsages)[number]): ConfirmableUsage => ({
    usageId: item.usage.id,
    version: item.version,
    status: item.usage.status,
    expiresAt: item.confirmable ? item.expiresAt : null,
    endsAt: item.usage.draft ? wibLocalToInstant(item.usage.draft.end) : now.toISOString(),
    own: true,
    inActivePeriod: !isArchive,
    kind: 'usage',
  })
  const confirmables = currentUsages.map(toConfirmable)
  const offer = confirmAllOffer(pilotSettings, confirmables, now)
  const offerIds = new Set(offer.items.map((i) => i.usageId))
  const routineLabel = formatRoutineCheck(pilotSettings.routineCampusCheck)
  const nextCheckLabel = offer.nextCheckAt
    ? formatDeadline(offer.nextCheckAt).replace('Batas ', '')
    : ''

  const urgentItems = isArchive
    ? []
    : currentUsages.filter(
        (u) =>
          u.usage.adjustment ||
          u.usage.dispute ||
          offerIds.has(u.usage.id) ||
          (u.confirmable &&
            !u.confirmed &&
            (u.usage.status === 'planned' || u.usage.status === 'pending') &&
            u.expiresAt !== null &&
            Date.parse(u.expiresAt) > now.getTime() &&
            Date.parse(u.expiresAt) - now.getTime() <= 72 * 3600 * 1000),
      )

  const applyResults = (results: ConfirmationItem[]) => {
    setRenewals((prev) => {
      const next = { ...prev }
      for (const r of results) {
        if (r.outcome === 'confirmed') {
          next[r.usageId] = { expiresAt: r.usage.expiresAt as string, version: r.usage.version }
        }
      }
      return next
    })
  }

  const handleConfirmOne = (id: string, title: string) => {
    const item = currentUsages.find((u) => u.usage.id === id)
    if (!item) return
    const result = confirmOne(
      { usageId: id, expectedVersion: item.version },
      toConfirmable(item),
      now,
    )
    applyResults([result])
    showToast(
      result.outcome === 'confirmed'
        ? `"${title}" diperpanjang 7 hari (168 jam).`
        : 'Batas konfirmasi sudah lewat, rencana tidak bisa diperpanjang.',
      result.outcome === 'confirmed' ? 'success' : 'danger',
    )
  }

  const runBatch = (targets: { usageId: string; expectedVersion: number }[]) => {
    const results = confirmAll(
      targets,
      (id) => confirmables.find((c) => c.usageId === id),
      getAppNow(),
    )
    applyResults(results)
    return results
  }

  const handleInlineStatusChange = (usage: RoomUsage, nextStatus: RoomUsage['status']) => {
    if (nextStatus === 'approved' && usage.dispute) {
      setDisputeUsage(usage)
      return
    }
    setStatusMap((prev) => ({ ...prev, [usage.id]: nextStatus }))
    showToast(`Status "${usage.title}" diubah ke ${roomStatus[nextStatus].label}.`, 'success')
  }

  const archiveHimaPrograms = archiveProgramDetails.filter((p) => p.orgIds.includes('hima'))
  const archiveHimaUsages = archiveRoomUsages.filter((u) => u.org === 'hima')

  return (
    <>
      <section className="page-heading" aria-labelledby="manage-page-title">
        <div>
          <h1 id="manage-page-title">Jadwal Ormawaku</h1>
          <div className="manage-identity" style={{ marginTop: 14 }}>
            <OrgLogo id="hima" />
            <div>
              <strong>Hima A</strong>
              <span>Akun Google resmi · terverifikasi</span>
            </div>
            {isArchive && <Badge>Arsip · hanya baca</Badge>}
          </div>
        </div>
        <div className="manage-header-actions">
          <Button onClick={() => setSecurityOpen(true)}>
            <Icon name="shield" />
            Serah terima pengurus
          </Button>
          {!isArchive && (
            <Button variant="primary" onClick={() => setAddModalMode('program')}>
              <Icon name="plus" />
              Tambah jadwal
            </Button>
          )}
        </div>
      </section>

      <AnimatePresence initial={false}>
        {urgentItems.length > 0 && (
          <motion.section
            key="urgent-strip"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="urgent-strip"
            aria-label="Perlu dicek"
          >
            <div className="urgent-strip-head">
              <h2>
                <Icon name="warning" />
                Perlu dicek ({urgentItems.length})
              </h2>
              {offer.items.length > 1 ? (
                <Button variant="primary" onClick={() => setBatchOpen(true)}>
                  <Icon name="check" />
                  Konfirmasi {offer.items.length} yang jatuh tempo
                </Button>
              ) : !pilotSettings.routineCampusCheck ? (
                <span className="urgent-strip-hint">Batas cek rutin belum diatur</span>
              ) : null}
            </div>
            <div className="urgent-strip-list">
              <AnimatePresence initial={false}>
                {urgentItems.map((item) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0, marginTop: 0, paddingTop: 0, paddingBottom: 0 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="urgent-row"
                    key={item.usage.id}
                  >
                    <div className="urgent-row-info">
                      <strong>{item.usage.title}</strong>
                      <span>
                        {roomNames[item.usage.room]} · {item.usage.date} ({item.usage.time}) ·{' '}
                        {item.usage.adjustment
                          ? 'Ruangan perlu penyesuaian'
                          : item.usage.dispute
                            ? 'Laporan izin bertentangan sedang ditinjau'
                            : item.expiresAt
                              ? formatDeadline(item.expiresAt)
                              : item.deadline}
                      </span>
                    </div>
                    <div>
                      {item.usage.adjustment ? (
                        <Button onClick={() => setCoordUsageId(item.usage.id)}>
                          Tindak lanjut
                        </Button>
                      ) : item.usage.dispute ? (
                        <Button onClick={() => setDisputeUsage(item.usage)}>
                          Lihat peninjauan
                        </Button>
                      ) : (
                        <Button
                          className="one-click-btn"
                          onClick={() => handleConfirmOne(item.usage.id, item.usage.title)}
                        >
                          <Icon name="check" />
                          Masih jalan
                        </Button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <section className="workspace-section" aria-label="Ruang kerja Jadwal Ormawaku">
        <div className="manage-toolbar">
          <div className="manage-toolbar-tabs">
            <SlidingTabs
              label="Tampilan Jadwal Ormawaku"
              value={viewMode}
              onChange={setViewMode}
              options={[
                { value: 'agenda', label: 'Daftar Agenda', icon: 'list' },
                { value: 'calendar', label: 'Kalender Bulanan', icon: 'calendar' },
              ]}
            />
            <SlidingTabs
              label="Filter jadwal ormawa"
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: 'Semua' },
                { value: 'programs', label: 'Proker' },
                { value: 'rooms', label: 'Ruangan' },
                { value: 'history', label: 'Riwayat' },
              ]}
            />
          </div>
          <div className="field">
            <Select
              id="manage-period"
              label="Periode akademik"
              value={period}
              onChange={(val) => setPeriod(val as '2026/2027' | '2025/2026')}
              options={periodOptions}
            />
          </div>
        </div>

        <div className="manage-list-heading">
          <div>
            <h2>
              {isArchive
                ? viewMode === 'calendar' && filter !== 'history'
                  ? 'Kalender Bulanan · Arsip 2025 / 2026'
                  : 'Arsip Jadwal Ormawa 2025 / 2026'
                : viewMode === 'calendar' && filter !== 'history'
                  ? 'Kalender Bulanan · Hima A'
                  : filter === 'history'
                    ? 'Riwayat akun resmi Hima A'
                    : 'Daftar agenda'}
            </h2>
            <p>
              {isArchive
                ? 'Periode lampau otomatis hanya baca. Hubungi Admin utama bila diperlukan koreksi arsip ber-audit.'
                : 'Pilih proker untuk membuka detail dan mengubahnya, atau perbarui status ruangan langsung di baris.'}
            </p>
          </div>
          {isArchive && <Badge>Arsip · hanya baca</Badge>}
        </div>

        {filter === 'history' ? (
          <div className="agenda-unified-list">
            {managedHistory.map((entry) => (
              <article className="agenda-unified-card" key={`${entry.date}-${entry.title}`}>
                <div className="agenda-unified-main">
                  <strong>{entry.title}</strong>
                  <p style={{ color: 'var(--muted)', fontSize: 'var(--font-small)' }}>
                    {entry.detail}
                  </p>
                  <div className="agenda-unified-meta">
                    <span>{entry.actor}</span>
                    <span>·</span>
                    <span>{entry.date}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : viewMode === 'calendar' ? (
          <ManageMonthlyCalendar
            period={period}
            isArchive={isArchive}
            filter={filter}
            programs={
              isArchive
                ? archiveHimaPrograms.map((program) => ({ program, editable: false }))
                : managedPrograms
            }
            usages={isArchive ? archiveHimaUsages : currentUsages.map((item) => item.usage)}
            onOpenProgram={(program, editable) => setActiveProgram({ program, editable })}
            onOpenUsage={(usage) => setDetailUsage(usage)}
          />
        ) : isArchive ? (
          <div className="agenda-unified-list">
            {(filter === 'all' || filter === 'programs') &&
              archiveHimaPrograms.map((prog) => (
                <article className="agenda-unified-card" key={prog.id}>
                  <button
                    type="button"
                    className="agenda-unified-main agenda-unified-main-btn"
                    onClick={() => setActiveProgram({ program: prog, editable: false })}
                  >
                    <div className="status-pair">
                      <span className="meta-tag">Proker</span>
                      <Badge tone={prog.tone}>{prog.status}</Badge>
                      <Badge>Arsip · hanya baca</Badge>
                    </div>
                    <strong>{prog.name}</strong>
                    <div className="agenda-unified-meta">
                      <span>Pelaksanaan: {prog.occurrences[0]?.when}</span>
                      <span>·</span>
                      <span>Pengerjaan: {prog.work}</span>
                    </div>
                  </button>
                  <Button onClick={() => setActiveProgram({ program: prog, editable: false })}>
                    Lihat detail
                  </Button>
                </article>
              ))}
            {(filter === 'all' || filter === 'rooms') &&
              archiveHimaUsages.map((usage) => (
                <article className="agenda-unified-card" key={usage.id}>
                  <button
                    type="button"
                    className="agenda-unified-main agenda-unified-main-btn"
                    onClick={() => setDetailUsage(usage)}
                  >
                    <div className="status-pair">
                      <span className="meta-tag">Ruangan</span>
                      <Badge tone={roomStatus[usage.status].tone}>
                        {roomStatus[usage.status].label}
                      </Badge>
                      <Badge>Arsip · hanya baca</Badge>
                    </div>
                    <strong>{usage.title}</strong>
                    <div className="agenda-unified-meta">
                      <span>{roomNames[usage.room]}</span>
                      <span>·</span>
                      <span>
                        {usage.date} · {usage.time} WIB
                      </span>
                    </div>
                  </button>
                  <Button onClick={() => setDetailUsage(usage)}>Lihat detail</Button>
                </article>
              ))}
          </div>
        ) : (
          <div className="agenda-unified-list">
            {(filter === 'all' || filter === 'programs') &&
              managedPrograms.map(({ program, editable }) => (
                <article className="agenda-unified-card" key={program.id}>
                  <button
                    type="button"
                    className="agenda-unified-main agenda-unified-main-btn"
                    onClick={() => setActiveProgram({ program, editable })}
                  >
                    <div className="status-pair">
                      <span className="meta-tag">Proker</span>
                      <Badge tone={program.tone}>{program.status}</Badge>
                      {!editable && <span className="meta-tag">Kolaborator · baca saja</span>}
                    </div>
                    <strong className="agenda-card-title">{program.name}</strong>
                    <div className="agenda-unified-meta">
                      <OrgStack ids={program.orgIds} />
                      <span>{program.orgIds.map((id) => organizations[id].name).join(' + ')}</span>
                      <span>·</span>
                      <span>{program.occurrences.length} sesi</span>
                      <span>·</span>
                      <span>Pengerjaan: {program.work}</span>
                    </div>
                    {program.rooms.length > 0 && (
                      <div className="agenda-room-chips">
                        {program.rooms.map((r) => (
                          <Badge
                            key={`${r.name}-${r.when}`}
                            tone={r.attention ? 'warning' : r.tone}
                          >
                            {r.name} · {r.attention ? 'Perlu penyesuaian' : r.status}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </button>
                  <div className="agenda-unified-actions">
                    <Button onClick={() => setActiveProgram({ program, editable })}>
                      {editable ? 'Detail & edit' : 'Lihat detail'}
                    </Button>
                  </div>
                </article>
              ))}

            {(filter === 'all' || filter === 'rooms') &&
              currentUsages.map((item) => {
                const { usage, confirmed } = item
                const isTerminal = usage.status === 'cancelled' || usage.status === 'rejected'
                return (
                  <article className="agenda-unified-card" key={usage.id}>
                    <button
                      type="button"
                      className="agenda-unified-main agenda-unified-main-btn"
                      onClick={() => setDetailUsage(usage)}
                    >
                      <div className="status-pair">
                        <span className="meta-tag">Ruangan</span>
                        {usage.adjustment && <Badge tone="warning">Perlu penyesuaian</Badge>}
                        {usage.dispute && <Badge tone="review">Peninjauan</Badge>}
                      </div>
                      <strong className="agenda-card-title">{usage.title}</strong>
                      <div className="agenda-unified-meta">
                        <span>{roomNames[usage.room]}</span>
                        <span>·</span>
                        <span>
                          {usage.date} · {usage.time} WIB
                        </span>
                        <span>·</span>
                        <span>
                          {confirmed
                            ? 'Diperpanjang 7 hari'
                            : item.expiresAt
                              ? formatDeadline(item.expiresAt)
                              : item.deadline}
                        </span>
                      </div>
                    </button>

                    <div className="agenda-unified-actions">
                      {isTerminal ? (
                        <Badge tone={roomStatus[usage.status].tone}>
                          {roomStatus[usage.status].label}
                        </Badge>
                      ) : (
                        <Select
                          label={`Status izin ${usage.title}`}
                          className={`status-pill-select status-pill-select--${roomStatus[usage.status].tone}`}
                          value={usage.status}
                          onChange={(next) =>
                            handleInlineStatusChange(usage, next as RoomUsage['status'])
                          }
                          options={[
                            { value: 'planned', label: 'Rencana' },
                            { value: 'pending', label: 'Menunggu keputusan' },
                            { value: 'approved', label: 'Disetujui' },
                            { value: 'rejected', label: 'Ditolak' },
                          ]}
                        />
                      )}

                      {usage.adjustment ? (
                        <Button variant="primary" onClick={() => setCoordUsageId(usage.id)}>
                          Tindak lanjut
                        </Button>
                      ) : item.confirmable && !isTerminal ? (
                        <Button
                          className="one-click-btn"
                          data-confirmed={confirmed}
                          onClick={() => handleConfirmOne(usage.id, usage.title)}
                        >
                          <Icon name="check" />
                          {confirmed ? 'Diperpanjang' : 'Masih jalan'}
                        </Button>
                      ) : isTerminal ? (
                        <Button onClick={() => setAddModalMode('room')}>Buat rencana baru</Button>
                      ) : null}

                      <OverflowMenu
                        label={`Aksi lainnya untuk ${usage.title}`}
                        items={[
                          {
                            label: 'Lihat detail',
                            onSelect: () => setDetailUsage(usage),
                          },
                          ...(!isTerminal &&
                          (usage.status === 'planned' || usage.status === 'pending')
                            ? [
                                {
                                  label: 'Edit rencana',
                                  onSelect: () => {
                                    setEditingUsage(usage)
                                    setAddModalMode('room')
                                  },
                                },
                              ]
                            : []),
                          ...(usage.status === 'approved'
                            ? [
                                {
                                  label: 'Buat pengganti',
                                  onSelect: () => setAddModalMode('room'),
                                },
                              ]
                            : []),
                          ...(!isTerminal
                            ? [
                                {
                                  label: 'Batalkan pemakaian',
                                  danger: true,
                                  onSelect: () => setCancelUsage(usage),
                                },
                              ]
                            : []),
                        ]}
                      />
                    </div>
                  </article>
                )
              })}
          </div>
        )}
      </section>

      {batchOpen && (
        <BatchConfirmSheet
          items={offer.items.map((i) => {
            const u = currentUsages.find((c) => c.usage.id === i.usageId)!
            return {
              ...i,
              title: u.usage.title,
              detail: `${roomNames[u.usage.room]} · ${u.usage.date} (${u.usage.time}) WIB`,
            }
          })}
          scopeLabel={`Rencana Hima A yang batasnya jatuh sebelum cek rutin kampus (${routineLabel ?? ''}).`}
          nextCheckLabel={nextCheckLabel}
          onRun={runBatch}
          onClose={() => setBatchOpen(false)}
        />
      )}

      {addModalMode && (
        <UnifiedScheduleModal
          initialMode={addModalMode}
          editUsage={editingUsage}
          onClose={() => {
            setAddModalMode(null)
            setEditingUsage(undefined)
          }}
        />
      )}

      {activeProgram && (
        <ProgramDrawer
          program={activeProgram.program}
          canEdit={activeProgram.editable}
          archive={isArchive}
          onClose={() => setActiveProgram(null)}
        />
      )}

      {detailUsage && (
        <UsageDetail usage={detailUsage} archive={isArchive} onClose={() => setDetailUsage(null)} />
      )}

      {coordUsageId && (
        <RoomCoordination
          role="pic"
          onClose={() => setCoordUsageId(null)}
          onClearedAdjustment={() => {
            setClearedAdjustmentIds((prev) =>
              prev.includes(coordUsageId) ? prev : [...prev, coordUsageId],
            )
          }}
          onProgram={(prog) => {
            setCoordUsageId(null)
            setActiveProgram({ program: prog, editable: true })
          }}
        />
      )}

      {cancelUsage && (
        <Dialog
          title="Konfirmasi pembatalan pemakaian"
          onClose={() => setCancelUsage(null)}
          footer={
            <>
              <Button onClick={() => setCancelUsage(null)}>Kembali</Button>
              <Button
                variant="danger"
                onClick={() => {
                  setStatusMap((prev) => ({ ...prev, [cancelUsage.id]: 'cancelled' }))
                  showToast(`Pemakaian "${cancelUsage.title}" dibatalkan.`, 'success')
                  setCancelUsage(null)
                }}
              >
                Batalkan pemakaian
              </Button>
            </>
          }
        >
          <div className="room-form">
            <p>
              Membatalkan <strong>{cancelUsage.title}</strong> ({roomNames[cancelUsage.room]} ·{' '}
              {cancelUsage.date}, {cancelUsage.time} WIB) akan langsung melepas slot di Orka.
            </p>
            <p className="field-help">
              Bila izin sudah diajukan/disetujui kampus, pastikan pembatalannya juga disampaikan ke
              pihak kampus.
            </p>
          </div>
        </Dialog>
      )}

      {disputeUsage && (
        <Dialog
          title="Laporan izin bertentangan"
          wide
          onClose={() => {
            setDisputeUsage(null)
            setClarification('')
          }}
          footer={
            <>
              <Button
                onClick={() => {
                  setDisputeUsage(null)
                  setClarification('')
                }}
              >
                Tutup
              </Button>
              <Button
                variant="primary"
                disabled={clarification.trim().length === 0}
                onClick={() => {
                  showToast('Klarifikasi ditambahkan untuk Admin utama.', 'success')
                  setClarification('')
                  setDisputeUsage(null)
                }}
              >
                Tambah klarifikasi
              </Button>
            </>
          }
        >
          <div className="room-form">
            <div className="inline-conflict-banner inline-conflict-banner--danger" role="alert">
              <Icon name="warning" />
              <div>
                <strong>Laporan kamu ditahan</strong>
                <p>
                  Slot {roomNames[disputeUsage.room]} · {disputeUsage.date} ({disputeUsage.time}{' '}
                  WIB) sudah memiliki catatan izin disetujui milik ormawa lain.
                </p>
              </div>
            </div>
            <p className="field-help">
              Status sebelumnya dipertahankan dan catatan masuk antrean peninjauan Admin utama untuk
              klarifikasi jalur resmi kampus. Hanya Admin utama yang mencatat hasilnya.
            </p>
            <div className="field">
              <label htmlFor="dispute-clarification">Klarifikasi untuk Admin utama</label>
              <textarea
                id="dispute-clarification"
                value={clarification}
                onChange={(e) => setClarification(e.target.value)}
                placeholder="Contoh: izin kami terbit lebih dulu dari kampus"
              />
            </div>
          </div>
        </Dialog>
      )}

      {securityOpen && (
        <Dialog
          title={confirmRevoke ? 'Konfirmasi keluarkan semua perangkat' : 'Serah terima pengurus'}
          focusKey={confirmRevoke ? 'confirm' : 'info'}
          onClose={() => {
            setSecurityOpen(false)
            setConfirmRevoke(false)
          }}
          footer={
            !confirmRevoke ? (
              <>
                <Button onClick={() => setSecurityOpen(false)}>Tutup</Button>
                <Button variant="danger" onClick={() => setConfirmRevoke(true)}>
                  Keluarkan semua perangkat
                </Button>
              </>
            ) : (
              <>
                <Button onClick={() => setConfirmRevoke(false)}>Kembali</Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    setSecurityOpen(false)
                    setConfirmRevoke(false)
                    setAccount('public')
                    showToast(
                      'Seluruh sesi aktif akun resmi diakhiri. Silakan masuk ulang.',
                      'info',
                    )
                    withViewTransition(() => navigate('/masuk'))
                  }}
                >
                  Ya, keluarkan semua perangkat
                </Button>
              </>
            )
          }
        >
          {!confirmRevoke ? (
            <div className="room-form">
              <p>
                Pergantian pengurus ormawa memakai akun Google resmi yang sama. Mengganti password
                Google saja tidak otomatis mengeluarkan sesi Orka yang masih aktif di perangkat
                lama.
              </p>
              <p className="field-help">
                Gunakan tindakan ini saat serah terima kepengurusan atau bila akses perlu diputus
                dari semua perangkat.
              </p>
            </div>
          ) : (
            <div className="room-form">
              <div className="inline-conflict-banner inline-conflict-banner--danger" role="alert">
                <Icon name="warning" />
                <div>
                  <strong>Semua perangkat yang memakai akun resmi ini akan keluar</strong>
                  <p>
                    Termasuk perangkat ini. Pengurus aktif perlu masuk ulang dengan akun Google
                    resmi setelah serah terima selesai.
                  </p>
                </div>
              </div>
            </div>
          )}
        </Dialog>
      )}
    </>
  )
}
