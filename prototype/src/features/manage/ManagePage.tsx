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
import { UsageDetail } from '../Rooms'
import { RoomCoordination } from '../RoomCoordination'
import { ProgramDrawer } from '../programs/ProgramDrawer'
import { UnifiedScheduleModal } from '../room-usages/UnifiedScheduleModal'
import { ManageMonthlyCalendar } from './ManageMonthlyCalendar'
import { useAccess } from '../../app/access-context'
import { useToast } from '../../lib/toast-context'
import { withViewTransition } from '../../lib/motion'

type ViewMode = 'agenda' | 'calendar'
type FilterMode = 'all' | 'programs' | 'rooms' | 'history'

const periodOptions = [
  { value: '2026/2027', label: '2026 / 2027', description: 'Periode aktif' },
  { value: '2025/2026', label: '2025 / 2026', description: 'Arsip · hanya baca' },
]

export default function ManagePage() {
  const navigate = useNavigate()
  const { account, setAccount, period, setPeriod, fallbackLogos } = useAccess()
  const { showToast } = useToast()

  const [viewMode, setViewMode] = useState<ViewMode>('agenda')
  const [filter, setFilter] = useState<FilterMode>('all')
  const [addModalMode, setAddModalMode] = useState<'program' | 'room' | null>(null)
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

  // Presentation state lokal (D-39)
  const [statusMap, setStatusMap] = useState<Record<string, RoomUsage['status']>>(() =>
    Object.fromEntries(managedUsages.map((m) => [m.usage.id, m.usage.status])),
  )
  const [confirmedIds, setConfirmedIds] = useState<string[]>([])
  const [clearedAdjustmentIds, setClearedAdjustmentIds] = useState<string[]>([])

  if (account === 'public') {
    return <Navigate to="/masuk" replace />
  }

  if (account === 'unverified' || account === 'revoked') {
    return (
      <section className="not-found-page" aria-labelledby="access-state-title">
        <span className="state-icon">
          <Icon name="shield" />
        </span>
        <h1 id="access-state-title">
          {account === 'unverified' ? 'Verifikasi BEM diperlukan' : 'Akses pengelolaan dicabut'}
        </h1>
        <p>
          {account === 'unverified'
            ? 'Akun Google resmi ormawa belum diverifikasi oleh pengelola BEM. Kalender dan pemakaian ruangan publik tetap dapat diakses.'
            : 'Akses akun resmi ini telah dicabut oleh BEM. Hubungi BEM untuk klarifikasi atau serah terima akses.'}
        </p>
        <Button variant="primary" onClick={() => withViewTransition(() => navigate('/kalender'))}>
          Lihat kalender publik
        </Button>
      </section>
    )
  }

  const isArchive = period === '2025/2026'

  const currentUsages = managedUsages.map((item) => {
    const status = statusMap[item.usage.id] ?? item.usage.status
    const adjustment = item.usage.adjustment && !clearedAdjustmentIds.includes(item.usage.id)
    const confirmed = confirmedIds.includes(item.usage.id)
    return {
      ...item,
      confirmed,
      usage: { ...item.usage, status, adjustment },
    }
  })

  const confirmableUrgent = isArchive
    ? []
    : currentUsages.filter(
        (u) =>
          u.confirmable &&
          !u.confirmed &&
          (u.usage.status === 'planned' || u.usage.status === 'pending'),
      )

  const urgentItems = isArchive
    ? []
    : currentUsages.filter(
        (u) =>
          u.usage.adjustment ||
          u.usage.dispute ||
          (u.confirmable &&
            !u.confirmed &&
            (u.usage.status === 'planned' || u.usage.status === 'pending')),
      )

  const handleConfirmOne = (id: string, title: string) => {
    setConfirmedIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
    showToast(`"${title}" diperpanjang 7 hari (168 jam).`, 'success')
  }

  const handleConfirmAll = () => {
    const ids = confirmableUrgent.map((u) => u.usage.id)
    setConfirmedIds((prev) => Array.from(new Set([...prev, ...ids])))
    showToast(`${ids.length} rencana dikonfirmasi masih jalan (+168 jam).`, 'success')
  }

  const handleInlineStatusChange = (usage: RoomUsage, nextStatus: RoomUsage['status']) => {
    // Skenario bentrok approved: r2 sedang dalam konflik dengan BEM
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
            <OrgLogo id="hima" forceFallback={fallbackLogos} />
            <div>
              <strong>Hima A Contoh</strong>
              <span>Akun resmi ormawa terverifikasi · hima-a@akun.invalid</span>
            </div>
            {isArchive && <Badge>Arsip · hanya baca</Badge>}
          </div>
        </div>
        <div className="manage-header-actions">
          <Button onClick={() => setSecurityOpen(true)}>
            <Icon name="shield" />
            Keamanan akses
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
            layout
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="urgent-strip"
            aria-label="Perlu dicek"
          >
            <div className="urgent-strip-head">
              <h2>
                <Icon name="warning" />
                Perlu dicek ({urgentItems.length})
              </h2>
              {confirmableUrgent.length > 1 && (
                <Button variant="primary" onClick={handleConfirmAll}>
                  <Icon name="check" />
                  Konfirmasi semua ({confirmableUrgent.length})
                </Button>
              )}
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
                  ? 'Kalender Bulanan · Hima A Contoh'
                  : filter === 'history'
                    ? 'Riwayat akun resmi Hima A Contoh'
                    : 'Daftar Agenda kronologis'}
            </h2>
            <p>
              {isArchive
                ? 'Periode lampau otomatis hanya baca. Hubungi BEM bila diperlukan koreksi arsip ber-audit.'
                : 'Klik proker untuk membuka detail & editor 1 pintu, atau perbarui status ruangan langsung di baris.'}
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
                      <OrgStack ids={program.orgIds} fallback={fallbackLogos} />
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
                        {usage.dispute && <Badge tone="danger">Dalam peninjauan</Badge>}
                      </div>
                      <strong className="agenda-card-title">{usage.title}</strong>
                      <div className="agenda-unified-meta">
                        <span>{roomNames[usage.room]}</span>
                        <span>·</span>
                        <span>
                          {usage.date} · {usage.time} WIB
                        </span>
                        <span>·</span>
                        <span>{confirmed ? 'Diperpanjang 7 hari' : item.deadline}</span>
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
                                  onSelect: () => setAddModalMode('room'),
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

      {addModalMode && (
        <UnifiedScheduleModal initialMode={addModalMode} onClose={() => setAddModalMode(null)} />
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
        <Dialog title="Konfirmasi pembatalan pemakaian" onClose={() => setCancelUsage(null)}>
          <div className="room-form">
            <p>
              Membatalkan <strong>{cancelUsage.title}</strong> ({roomNames[cancelUsage.room]} ·{' '}
              {cancelUsage.date}, {cancelUsage.time} WIB) akan langsung melepas slot di Orka.
            </p>
            <p className="field-help">
              Bila izin sudah diajukan/disetujui kampus, pastikan pembatalannya juga disampaikan ke
              pihak kampus.
            </p>
            <div className="wizard-actions">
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
            </div>
          </div>
        </Dialog>
      )}

      {disputeUsage && (
        <Dialog title="Laporan izin bertentangan" wide onClose={() => setDisputeUsage(null)}>
          <div className="room-form">
            <div className="inline-conflict-banner inline-conflict-banner--danger" role="alert">
              <Icon name="warning" />
              <div>
                <strong>Persetujuan kedua ditahan otomatis</strong>
                <p>
                  Slot {roomNames[disputeUsage.room]} · {disputeUsage.date} ({disputeUsage.time}{' '}
                  WIB) sudah memiliki catatan izin disetujui milik BEM Contoh.
                </p>
              </div>
            </div>
            <p className="field-help">
              Status sebelumnya dipertahankan dan catatan masuk antrean peninjauan BEM untuk
              klarifikasi jalur resmi kampus.
            </p>
            <div className="wizard-actions">
              <Button onClick={() => setDisputeUsage(null)}>Tutup</Button>
            </div>
          </div>
        </Dialog>
      )}

      {securityOpen && (
        <Dialog
          title={
            confirmRevoke ? 'Konfirmasi akhiri semua sesi aktif' : 'Keamanan akses & serah terima'
          }
          focusKey={confirmRevoke ? 'confirm' : 'info'}
          onClose={() => {
            setSecurityOpen(false)
            setConfirmRevoke(false)
          }}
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
              <div className="wizard-actions">
                <Button onClick={() => setSecurityOpen(false)}>Tutup</Button>
                <Button variant="danger" onClick={() => setConfirmRevoke(true)}>
                  Akhiri semua sesi aktif
                </Button>
              </div>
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
              <div className="wizard-actions">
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
                  Ya, akhiri semua sesi sekarang
                </Button>
              </div>
            </div>
          )}
        </Dialog>
      )}
    </>
  )
}
