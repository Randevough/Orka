import { useState } from 'react'
import { Badge, Button, Dialog, Icon } from '../../components/ui'
import { OverflowMenu } from '../../components/ui/OverflowMenu'
import { OrgStack } from '../../components/Organizations'
import { organizations } from '../../components/organizations-data'
import { useToast } from '../../lib/toast-context'
import { getAppNow } from '../../lib/clock'
import { executedBlockReason } from '../../lib/schedule-source'
import type { ProgramDetail } from '../../timeline-types'
import {
  buildRefreshedImpactSnapshot,
  computeAffectedRoomUsages,
  isTerminalRoomUsage,
} from './programImpact'
import type { EditableSession, ImpactSnapshot } from './programImpact'

const MONTH_AXIS = ['S', 'O', 'N', 'D', 'J', 'F', 'M', 'A', 'M', 'J', 'J', 'A'] as const

function formatWorkRange(work: string): string {
  const parts = work.split(/\s*[–—-]\s*/)
  if (parts.length === 2 && parts[0].trim() === parts[1].trim()) {
    return parts[0].trim()
  }
  return work
}

type Change = { label: string; before: string; after: string }

function collectChanges({
  program,
  name,
  work,
  openEnd,
  collabBem,
  collabArt,
  sessions,
  originalSessions,
}: {
  program: ProgramDetail
  name: string
  work: string
  openEnd: boolean
  collabBem: boolean
  collabArt: boolean
  sessions: EditableSession[]
  originalSessions: ProgramDetail['occurrences']
}): Change[] {
  const list: Change[] = []
  if (name !== program.name) list.push({ label: 'Nama proker', before: program.name, after: name })
  if (work !== program.work) list.push({ label: 'Pengerjaan', before: program.work, after: work })
  if (openEnd !== program.openEnd)
    list.push({
      label: 'Akhir pengerjaan',
      before: program.openEnd ? 'Belum pasti' : 'Pasti',
      after: openEnd ? 'Belum pasti' : 'Pasti',
    })
  const collab = (bem: boolean, art: boolean) =>
    [bem && 'BEM', art && 'UKM Seni'].filter(Boolean).join(', ') || 'Tanpa kolaborator'
  const beforeCollab = collab(program.orgIds.includes('bem'), program.orgIds.includes('art'))
  const afterCollab = collab(collabBem, collabArt)
  if (beforeCollab !== afterCollab)
    list.push({ label: 'Kolaborator', before: beforeCollab, after: afterCollab })
  sessions.forEach((session, index) => {
    const original = originalSessions[index]
    if (!original) {
      list.push({ label: `Sesi ${index + 1}`, before: 'Belum ada', after: session.when })
    } else if (session.when !== original.when || session.status !== original.status) {
      list.push({
        label: `Sesi ${index + 1}`,
        before: `${original.when} (${original.status})`,
        after: `${session.when} (${session.status})`,
      })
    }
  })
  return list
}

function ChangeSummary({ changes }: { changes: Change[] }) {
  return (
    <section className="change-summary" aria-label="Ringkasan perubahan">
      <h3 className="section-title">Ringkasan perubahan</h3>
      <ul>
        {changes.map((c) => (
          <li key={c.label}>
            <strong>{c.label}</strong>
            <span>
              Sebelum: {c.before} → Sesudah: {c.after}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function ExecutedButton({ when, onMark }: { when: string; onMark: () => void }) {
  const reason = executedBlockReason(when, getAppNow())
  return (
    <div className="executed-action">
      <Button className="one-click-btn" disabled={reason !== null} onClick={onMark}>
        <Icon name="check" />
        Tandai terlaksana
      </Button>
      {reason && <span className="field-help">{reason}</span>}
    </div>
  )
}

export function ProgramDrawer({
  program,
  onClose,
  canEdit = false,
  archive = false,
  showDevTools,
}: {
  program: ProgramDetail
  onClose: () => void
  canEdit?: boolean
  archive?: boolean
  showDevTools?: boolean
}) {
  const { showToast } = useToast()
  const editable = canEdit && !archive
  const devEnabled =
    showDevTools ?? (typeof window !== 'undefined' && window.location.search.includes('dev=1'))

  const [name, setName] = useState(program.name)
  const [work, setWork] = useState(program.work)
  const [openEnd, setOpenEnd] = useState(program.openEnd)
  const [collabBem, setCollabBem] = useState(program.orgIds.includes('bem'))
  const [collabArt, setCollabArt] = useState(program.orgIds.includes('art'))
  const [sessions, setSessions] = useState<EditableSession[]>(
    program.occurrences.map((s, idx) => ({
      ...s,
      sessionId: s.id ?? `${program.id}-s${idx + 1}`,
    })),
  )
  const [rescheduleId, setRescheduleId] = useState<string | null>(null)
  const [rescheduleWhen, setRescheduleWhen] = useState('')
  const [showImpact, setShowImpact] = useState(false)
  const [cancelRemaining, setCancelRemaining] = useState(false)
  const [staleConflict, setStaleConflict] = useState(false)
  const [impactVersion, setImpactVersion] = useState(1)
  const [impactSnapshot, setImpactSnapshot] = useState<ImpactSnapshot | null>(null)
  const [confirmDiscard, setConfirmDiscard] = useState(false)

  const computedAffectedRooms = computeAffectedRoomUsages({
    sessions,
    rooms: program.rooms,
    cancelRemaining,
  })
  const displayedAffectedRooms = impactSnapshot?.rooms ?? computedAffectedRooms
  const hasRoomImpact = cancelRemaining || computedAffectedRooms.length > 0

  const sessionHasActiveRoom = (sessionId: string) =>
    program.rooms.some((room) => {
      if (isTerminalRoomUsage(room)) return false
      if (room.sessionId) return room.sessionId === sessionId
      return sessions.length === 1 && sessions[0].sessionId === sessionId
    })

  const executedSessions = sessions.filter((s) => s.status === 'Terlaksana')
  const remainingSessions = sessions.filter(
    (s) => s.status !== 'Terlaksana' && s.status !== 'Dibatalkan',
  )

  const markSessionExecuted = (sessionId: string) => {
    setSessions((prev) =>
      prev.map((s) =>
        s.sessionId === sessionId ? { ...s, status: 'Terlaksana', tone: 'success' } : s,
      ),
    )
    showToast('Sesi ditandai terlaksana.', 'success')
  }

  const originalSessions = program.occurrences
  const changes = collectChanges({
    program,
    name,
    work,
    openEnd,
    collabBem,
    collabArt,
    sessions,
    originalSessions,
  })

  const handleCancel = () => {
    if (changes.length === 0) onClose()
    else setConfirmDiscard(true)
  }

  const handleSave = () => {
    if (!name.trim()) {
      showToast('Nama proker tidak boleh kosong.', 'danger')
      return
    }
    if (computedAffectedRooms.length > 0) {
      setImpactSnapshot(null)
      setShowImpact(true)
      return
    }
    showToast('Perubahan proker tersimpan tanpa membatalkan ruangan.', 'success')
    onClose()
  }

  const handleConfirmImpact = () => {
    if (staleConflict && !impactSnapshot?.refreshed) return
    const msg = cancelRemaining
      ? executedSessions.length > 0
        ? `Selesai sebagian: sisa kegiatan & ${displayedAffectedRooms.length} ruangan terkait dibatalkan; sesi terlaksana dipertahankan.`
        : `Sisa kegiatan & ${displayedAffectedRooms.length} pemakaian ruangan terkait dibatalkan.`
      : `Perubahan jadwal & pembatalan ${displayedAffectedRooms.length} pemakaian ruangan terdampak disimpan.`
    showToast(msg, 'success')
    onClose()
  }

  const drawerFooter = showImpact ? (
    <>
      <Button
        onClick={() => {
          setShowImpact(false)
          setCancelRemaining(false)
          setImpactSnapshot(null)
          setStaleConflict(false)
        }}
      >
        Kembali ke editor
      </Button>
      <Button
        variant="danger"
        disabled={staleConflict && !impactSnapshot?.refreshed}
        onClick={handleConfirmImpact}
      >
        {cancelRemaining
          ? `Batalkan sisa kegiatan (${displayedAffectedRooms.length} ruangan terkait)`
          : `Konfirmasi & batalkan ${displayedAffectedRooms.length} ruangan terkait`}
      </Button>
    </>
  ) : editable ? (
    <>
      {confirmDiscard ? (
        <>
          <span className="footer-note" role="alert">
            Buang {changes.length} perubahan?
          </span>
          <Button onClick={() => setConfirmDiscard(false)}>Lanjut edit</Button>
          <Button variant="danger" onClick={onClose}>
            Buang perubahan
          </Button>
        </>
      ) : (
        <>
          <Button onClick={handleCancel}>Batal</Button>
          <Button variant="primary" disabled={changes.length === 0} onClick={handleSave}>
            {hasRoomImpact ? 'Tinjau dampak & simpan' : 'Simpan perubahan'}
            <Icon name="check" />
          </Button>
        </>
      )}
    </>
  ) : undefined

  return (
    <Dialog
      title={showImpact ? 'Tinjau dampak pemakaian ruangan' : program.name}
      focusKey={showImpact ? 'impact' : 'editor'}
      drawer
      footer={drawerFooter}
      onClose={onClose}
    >
      {showImpact ? (
        <div className="room-form">
          <div className="feedback-panel feedback-panel--warning">
            <Icon name="warning" />
            <span>
              <strong>Konfirmasi dampak wajib</strong>
              {cancelRemaining
                ? executedSessions.length > 0
                  ? `${executedSessions.length} sesi yang sudah terlaksana beserta riwayat ruangannya tetap dipertahankan. ${remainingSessions.length} sesi tersisa dan pemakaian nonterminal terkait akan dibatalkan.`
                  : 'Seluruh sesi tersisa dan pemakaian ruangan nonterminal terkait akan dibatalkan dan slot dilepas.'
                : 'Perubahan, penundaan, atau pembatalan sesi ini akan membatalkan pemakaian ruangan nonterminal terkait.'}
            </span>
          </div>

          {changes.length > 0 && <ChangeSummary changes={changes} />}

          {impactSnapshot?.refreshed && (
            <div className="feedback-panel" role="status" aria-live="polite">
              <Icon name="info" />
              <span>
                <strong>Versi dampak v{impactSnapshot.version} · terbaru</strong>
                {impactSnapshot.note}
              </span>
            </div>
          )}

          {displayedAffectedRooms.length > 0 ? (
            <div style={{ display: 'grid', gap: 10 }}>
              <h3>Pemakaian ruangan terdampak ({displayedAffectedRooms.length})</h3>
              {displayedAffectedRooms.map((room) => (
                <div className="program-room" key={`${room.id ?? room.name}-${room.when}`}>
                  <Icon name="room" />
                  <div>
                    <strong>{room.name}</strong>
                    <p>{room.when}</p>
                    <div className="status-pair">
                      <Badge tone={room.tone}>{room.status}</Badge>
                      <Badge tone="danger">Akan dibatalkan</Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="field-help">Tidak ada pemakaian ruangan aktif yang terdampak.</p>
          )}

          {staleConflict && !impactSnapshot?.refreshed && (
            <div className="inline-conflict-banner inline-conflict-banner--danger" role="alert">
              <Icon name="warning" />
              <div>
                <strong>Data proker atau ruangan berubah sejak pratinjau dibuka</strong>
                <p>Muat ulang dampak terbaru sebelum mengonfirmasi perubahan.</p>
                <Button
                  style={{ marginTop: 8 }}
                  onClick={() => {
                    const nextVersion = impactVersion + 1
                    setImpactVersion(nextVersion)
                    setImpactSnapshot(
                      buildRefreshedImpactSnapshot({
                        baseRooms: computedAffectedRooms,
                        nextVersion,
                      }),
                    )
                    showToast(`Dampak terbaru (v${nextVersion}) dimuat ulang.`, 'info')
                  }}
                >
                  Muat ulang dampak terbaru
                </Button>
              </div>
            </div>
          )}

          <p className="field-help">
            Jika izin sudah diajukan atau disetujui pihak kampus, koordinasikan pembatalannya lewat
            jalur resmi kampus setelah konfirmasi.
          </p>

          {devEnabled && (
            <details className="internal-scenario">
              <summary>Ruang uji UI</summary>
              <label className="choice">
                <input
                  type="checkbox"
                  checked={staleConflict}
                  onChange={(e) => {
                    setStaleConflict(e.target.checked)
                    setImpactSnapshot(null)
                  }}
                />
                Simulasi konflik versi (stale) saat konfirmasi
              </label>
            </details>
          )}
        </div>
      ) : (
        <div className="program-detail">
          <div className="manage-section-heading" style={{ marginBottom: 4 }}>
            <div className="program-org">
              <OrgStack ids={program.orgIds} />
              <span>{program.orgIds.map((id) => organizations[id].name).join(' + ')}</span>
            </div>
            {editable && (
              <OverflowMenu
                label="Aksi lanjutan proker"
                items={[
                  {
                    label:
                      executedSessions.length > 0
                        ? 'Batalkan sisa kegiatan'
                        : 'Batalkan seluruh proker',
                    danger: true,
                    onSelect: () => {
                      setCancelRemaining(true)
                      setImpactSnapshot(null)
                      setShowImpact(true)
                    },
                  },
                ]}
              />
            )}
          </div>

          <div className="status-pair">
            <Badge tone={program.tone}>{program.status}</Badge>
            {archive && <Badge>Arsip (hanya baca)</Badge>}
          </div>

          {editable ? (
            <section style={{ display: 'grid', gap: 14 }}>
              <div className="field">
                <label htmlFor="drawer-program-name">Nama proker</label>
                <input
                  id="drawer-program-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="drawer-program-work">Rentang pengerjaan (termasuk persiapan)</label>
                <input
                  id="drawer-program-work"
                  value={work}
                  onChange={(e) => setWork(e.target.value)}
                />
                <label className="choice" style={{ marginTop: 6 }}>
                  <input
                    type="checkbox"
                    checked={openEnd}
                    onChange={(e) => setOpenEnd(e.target.checked)}
                  />
                  Akhir pengerjaan belum pasti
                </label>
                <p className="field-help">
                  Mengubah rentang pengerjaan saja tidak membatalkan pemakaian ruangan.
                </p>
              </div>

              <fieldset className="room-link-choice">
                <legend>Penyelenggara kolaborasi</legend>
                <label className="choice">
                  <input
                    type="checkbox"
                    checked={collabBem}
                    onChange={(e) => setCollabBem(e.target.checked)}
                  />
                  BEM
                </label>
                <label className="choice">
                  <input
                    type="checkbox"
                    checked={collabArt}
                    onChange={(e) => setCollabArt(e.target.checked)}
                  />
                  UKM Seni
                </label>
              </fieldset>
            </section>
          ) : (
            <section className="program-work">
              <span className="section-kicker">
                <Icon name="clock" /> Pengerjaan
              </span>
              <h3>{formatWorkRange(program.work)}</h3>
              <p>{program.precision}, termasuk persiapan</p>
              {program.column !== null && (
                <div className="detail-mini-timeline-wrap">
                  <div
                    className="detail-mini-timeline"
                    aria-label={`Pengerjaan dalam periode: ${formatWorkRange(program.work)}`}
                  >
                    <span
                      style={{ gridColumn: `${program.column} / span ${program.width}` }}
                      className={program.openEnd ? 'is-open' : ''}
                      title={
                        program.openEnd
                          ? 'Akhir pengerjaan belum pasti'
                          : formatWorkRange(program.work)
                      }
                    />
                  </div>
                  <div className="detail-mini-axis" aria-hidden="true">
                    {MONTH_AXIS.map((letter, idx) => {
                      const col = idx + 1
                      const active = col >= program.column! && col < program.column! + program.width
                      return (
                        <span key={`${letter}-${idx}`} className={active ? 'is-active' : undefined}>
                          {letter}
                        </span>
                      )
                    })}
                  </div>
                </div>
              )}
              {(program.before || program.after) && (
                <span className="continuation-label">
                  {program.before ? '← Dimulai sebelum periode ini' : ''}
                  {program.before && program.after ? ' · ' : ''}
                  {program.after ? 'Berlanjut ke periode berikutnya →' : ''}
                </span>
              )}
            </section>
          )}

          {editable && changes.length > 0 && <ChangeSummary changes={changes} />}

          <section>
            <div className="manage-section-heading" style={{ marginBottom: 12 }}>
              <h3 className="section-title" style={{ margin: 0 }}>
                Pelaksanaan <span>{sessions.length} sesi</span>
              </h3>
              {editable && (
                <Button
                  onClick={() =>
                    setSessions((prev) => [
                      ...prev,
                      {
                        sessionId: `${program.id}-s${prev.length + 1}`,
                        when: '19 Desember 2026 · 09.00–11.00',
                        status: 'Terjadwal',
                        tone: 'neutral',
                      },
                    ])
                  }
                >
                  <Icon name="plus" />
                  Tambah sesi
                </Button>
              )}
            </div>

            <div className="session-list">
              {sessions.map((s, idx) => (
                <div className="session-action-row" key={s.sessionId}>
                  <div className="session-meta-col">
                    <span className="session-index">{String(idx + 1).padStart(2, '0')}</span>
                    <div>
                      <strong>{s.when.replace(/\s*·\s*/g, ', ')}</strong>
                      <div className="status-pair" style={{ marginTop: 4 }}>
                        <Badge tone={s.tone}>{s.status}</Badge>
                        {s.changed &&
                          s.status !== 'Terlaksana' &&
                          sessionHasActiveRoom(s.sessionId) && (
                            <Badge tone="warning">Perlu konfirmasi dampak</Badge>
                          )}
                      </div>
                    </div>
                  </div>
                  {editable && s.status !== 'Dibatalkan' && (
                    <div className="session-action-controls">
                      {s.status !== 'Terlaksana' && (
                        <ExecutedButton
                          when={s.when}
                          onMark={() => markSessionExecuted(s.sessionId)}
                        />
                      )}
                      {s.status !== 'Terlaksana' && (
                        <>
                          <Button
                            onClick={() => {
                              if (rescheduleId === s.sessionId) {
                                setRescheduleId(null)
                              } else {
                                setRescheduleId(s.sessionId)
                                setRescheduleWhen(s.when)
                              }
                            }}
                          >
                            Ubah jadwal
                          </Button>
                          <OverflowMenu
                            label={`Aksi sesi ${idx + 1}`}
                            items={[
                              {
                                label: 'Tunda (tanggal belum pasti)',
                                onSelect: () =>
                                  setSessions((prev) =>
                                    prev.map((item) =>
                                      item.sessionId === s.sessionId
                                        ? {
                                            ...item,
                                            when: 'Tanggal pengganti belum ditentukan',
                                            status: 'Ditunda',
                                            tone: 'warning',
                                            changed: 'postponed',
                                          }
                                        : item,
                                    ),
                                  ),
                              },
                              {
                                label: 'Batalkan sesi ini',
                                danger: true,
                                onSelect: () =>
                                  setSessions((prev) =>
                                    prev.map((item) =>
                                      item.sessionId === s.sessionId
                                        ? {
                                            ...item,
                                            status: 'Dibatalkan',
                                            tone: 'neutral',
                                            changed: 'cancelled',
                                          }
                                        : item,
                                    ),
                                  ),
                              },
                            ]}
                          />
                        </>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="morph-collapse" data-open={rescheduleId !== null}>
              <div className="morph-collapse-inner">
                {rescheduleId !== null && (
                  <div
                    className="feedback-panel"
                    style={{ marginTop: 10, display: 'grid', gap: 10 }}
                  >
                    <div className="field">
                      <label htmlFor="reschedule-session-input">Jadwal pengganti sesi (WIB)</label>
                      <input
                        id="reschedule-session-input"
                        value={rescheduleWhen}
                        onChange={(e) => {
                          const nextVal = e.target.value
                          setRescheduleWhen(nextVal)
                          setSessions((prev) =>
                            prev.map((item) =>
                              item.sessionId === rescheduleId
                                ? {
                                    ...item,
                                    when: nextVal || item.when,
                                    status: 'Jadwal diubah',
                                    tone: 'info',
                                    changed: 'rescheduled',
                                  }
                                : item,
                            ),
                          )
                        }}
                      />
                    </div>
                    <p className="field-help">
                      Perubahan langsung masuk ke draf dan diterapkan saat klik Simpan perubahan.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>

          <section>
            <h3 className="section-title">Pemakaian ruangan terkait</h3>
            {program.rooms.length === 0 ? (
              <p className="field-help">Belum ada pemakaian ruangan tercatat.</p>
            ) : (
              program.rooms.map((room) => (
                <div className="program-room" key={`${room.name}-${room.when}`}>
                  <Icon name="room" />
                  <div>
                    <strong>{room.name}</strong>
                    <p>{room.when}</p>
                    <div className="status-pair">
                      <Badge tone={room.tone}>{room.status}</Badge>
                      {room.attention && <Badge tone="warning">Perlu penyesuaian</Badge>}
                    </div>
                  </div>
                </div>
              ))
            )}
          </section>

          <section>
            <h3 className="section-title">Riwayat perubahan</h3>
            <ul className="program-history">
              {program.history.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </Dialog>
  )
}
