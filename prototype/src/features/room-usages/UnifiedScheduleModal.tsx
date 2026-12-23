import { useState } from 'react'
import { Button, Dialog, Icon } from '../../components/ui'
import { SlidingTabs } from '../../components/ui/SlidingTabs'
import { Select } from '../../components/Select'
import { OrgLogo } from '../../components/Organizations'
import { useToast } from '../../lib/toast-context'
import { addDays, appToday } from '../../lib/clock'
import { roomNames } from '../../room-fixtures'
import type { RoomUsage } from '../../room-fixtures'
import { evaluateInlineConflict } from './inlineConflict'
import { FinderDialog } from './FinderDialog'
import { InlineConflictBanner } from './InlineConflictBanner'
import { OptionChips } from './schedule-form/Chips'
import { SessionFields } from './schedule-form/SessionFields'
import { canSave, createSession, roomConflict } from './schedule-form/formState'
import type { RoomId, SessionForm } from './schedule-form/formState'

type ScheduleMode = 'program' | 'room'

type Origin = {
  purpose: string
  room: RoomId
  date: string
  start: string
  end: string
  label: string
}

function hhmm(iso: string) {
  return iso.slice(11, 16)
}

function originOf(usage: RoomUsage): Origin {
  const draft = usage.draft
  const date = draft ? draft.start.slice(0, 10) : ''
  const start = draft ? hhmm(draft.start) : ''
  const end = draft ? hhmm(draft.end) : ''
  return {
    purpose: usage.title,
    room: usage.room,
    date,
    start,
    end,
    label: `${roomNames[usage.room]} · ${usage.date} ${start.replace(':', '.')}–${end.replace(':', '.')} WIB`,
  }
}

function originChanges(origin: Origin, next: Omit<Origin, 'label'>) {
  const rows: { label: string; before: string; after: string }[] = []
  if (origin.purpose !== next.purpose)
    rows.push({ label: 'Keperluan', before: origin.purpose, after: next.purpose || '(kosong)' })
  if (origin.room !== next.room)
    rows.push({ label: 'Ruangan', before: roomNames[origin.room], after: roomNames[next.room] })
  if (origin.date !== next.date)
    rows.push({ label: 'Tanggal', before: origin.date, after: next.date || '(kosong)' })
  if (origin.start !== next.start || origin.end !== next.end)
    rows.push({
      label: 'Jam (WIB)',
      before: `${origin.start}–${origin.end}`,
      after: `${next.start}–${next.end}`,
    })
  return rows
}

export function UnifiedScheduleModal({
  initialMode = 'program',
  prefill,
  onClose,
  onSaved,
  editUsage,
}: {
  initialMode?: ScheduleMode
  prefill?: { room: RoomId; date: string; start: string; end: string }
  editUsage?: RoomUsage
  onClose: () => void
  onSaved?: (summary: string) => void
}) {
  const { showToast } = useToast()
  const origin = editUsage ? originOf(editUsage) : null
  const [mode, setMode] = useState<ScheduleMode>(editUsage ? 'room' : initialMode)
  const [confirmDiscard, setConfirmDiscard] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Proker: inti (nama + kapan) dan detail opsional lewat chip.
  const [name, setName] = useState('')
  const [sessions, setSessions] = useState<SessionForm[]>([createSession(1)])
  const [showCollab, setShowCollab] = useState(false)
  const [collabBem, setCollabBem] = useState(false)
  const [collabArt, setCollabArt] = useState(false)
  const [showWork, setShowWork] = useState(false)
  const [workStart, setWorkStart] = useState(appToday())
  const [workEnd, setWorkEnd] = useState(addDays(appToday(), 14))
  const [openEnd, setOpenEnd] = useState(false)

  // Pakai ruangan saja.
  const [purpose, setPurpose] = useState(origin?.purpose ?? '')
  const [room, setRoom] = useState<RoomId>(origin?.room ?? prefill?.room ?? 'rapat')
  const [date, setDate] = useState(origin?.date ?? prefill?.date ?? addDays(appToday(), 7))
  const [start, setStart] = useState(origin?.start ?? prefill?.start ?? '13:00')
  const [end, setEnd] = useState(origin?.end ?? prefill?.end ?? '15:00')
  const [finderOpen, setFinderOpen] = useState(false)
  const [linkedProgram, setLinkedProgram] = useState('none')
  const standaloneConflict = evaluateInlineConflict({
    room,
    date,
    start,
    end,
    excludeId: editUsage?.id,
  })

  const changes = origin
    ? originChanges(origin, { purpose: purpose.trim(), room, date, start, end })
    : []
  const requestClose = () => {
    if (origin && changes.length > 0) setConfirmDiscard(true)
    else onClose()
  }

  const patchSession = (id: number, patch: Partial<SessionForm>) =>
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s
        const next = { ...s, ...patch }
        if (patch.showRoom && !s.showRoom) {
          next.roomStart = s.startTime || '13:00'
          next.roomEnd = s.startTime ? s.endTime : '15:00'
        }
        return next
      }),
    )

  const first = sessions[0]
  const dateOnly = first.precision === 'date'
  const toggleFirst = (key: 'showTime' | 'showRoom') =>
    patchSession(first.id, {
      [key]: !first[key],
      ...(key === 'showTime' && first.showTime ? { startTime: '', endTime: '' } : {}),
    })

  const chips = [
    {
      id: 'time',
      label: 'Jam',
      active: first.showTime,
      disabledReason: dateOnly ? undefined : 'Pilih tanggal pasti dulu',
    },
    { id: 'collab', label: 'Kolaborator', active: showCollab },
    { id: 'work', label: 'Pengerjaan', active: showWork },
    { id: 'session', label: 'Sesi lain', active: sessions.length > 1 },
    {
      id: 'room',
      label: 'Ruangan',
      active: first.showRoom,
      disabledReason: dateOnly ? undefined : 'Pilih tanggal pasti dulu',
    },
  ].map((chip) => ({ ...chip, label: `+ ${chip.label}` }))

  const onChip = (id: string) => {
    if (id === 'time') toggleFirst('showTime')
    if (id === 'room') toggleFirst('showRoom')
    if (id === 'collab') setShowCollab((v) => !v)
    if (id === 'work') setShowWork((v) => !v)
    if (id === 'session')
      setSessions((prev) =>
        prev.length > 1 ? prev.slice(0, 1) : [...prev, createSession(prev.length + 1, 14)],
      )
  }

  const programSaveable = canSave(name, sessions)
  const blocked =
    mode === 'room' ? standaloneConflict.blocked : sessions.some((s) => roomConflict(s)?.blocked)

  const handleSubmit = () => {
    if (mode === 'program') {
      if (!name.trim()) {
        setFormError('Nama proker wajib diisi.')
        return
      }
      if (!programSaveable) {
        setFormError('Perbaiki bentrokan atau penutupan ruangan sebelum menyimpan.')
        return
      }
      const linked = sessions.filter((s) => s.showRoom && s.precision === 'date').length
      const summary =
        linked > 0
          ? `Proker "${name.trim()}" dan ${linked} pemakaian ruangan terpisah tersimpan.`
          : `Proker "${name.trim()}" tersimpan.`
      showToast(summary, 'success')
      onSaved?.(summary)
      onClose()
      return
    }
    if (!purpose.trim()) {
      setFormError('Keperluan pemakaian ruangan wajib diisi.')
      return
    }
    if (standaloneConflict.blocked) {
      setFormError('Ruangan tidak tersedia atau beririsan dengan izin disetujui.')
      return
    }
    const summary = editUsage
      ? `Perubahan pemakaian ${roomNames[room]} untuk "${purpose.trim()}" tersimpan.`
      : `Pemakaian ${roomNames[room]} untuk "${purpose.trim()}" dicatat sebagai Rencana.`
    showToast(summary, 'success')
    onSaved?.(summary)
    onClose()
  }

  return (
    <Dialog
      title={editUsage ? 'Edit rencana ruangan' : 'Tambah jadwal'}
      wide
      onClose={requestClose}
      footer={
        <>
          <Button onClick={requestClose}>Batal</Button>
          <Button
            variant="primary"
            disabled={blocked || (origin !== null && changes.length === 0)}
            onClick={handleSubmit}
          >
            {mode === 'program'
              ? 'Simpan proker'
              : editUsage
                ? 'Simpan perubahan'
                : 'Simpan pemakaian ruangan'}
            <Icon name="check" />
          </Button>
        </>
      }
    >
      <div className="room-form program-form">
        {!editUsage && (
          <SlidingTabs
            label="Jenis jadwal"
            value={mode}
            onChange={(next) => {
              setMode(next)
              setFormError(null)
            }}
            options={[
              { value: 'program', label: 'Proker', icon: 'calendar' },
              { value: 'room', label: 'Pakai ruangan saja', icon: 'room' },
            ]}
          />
        )}

        {origin && (
          <div className="feedback-panel" role="status">
            <Icon name="info" />
            <span>
              <strong>Mengganti: {editUsage?.title}</strong> · {origin.label}
            </span>
          </div>
        )}
        {confirmDiscard && (
          <div className="inline-conflict-banner inline-conflict-banner--warning" role="alert">
            <Icon name="warning" />
            <span>Buang {changes.length} perubahan?</span>
            <Button onClick={() => setConfirmDiscard(false)}>Lanjut edit</Button>
            <Button onClick={onClose}>Buang perubahan</Button>
          </div>
        )}

        <div className="room-owner">
          <OrgLogo id="hima" />
          <div>
            <strong>Hima A</strong>
            <p>Ormawa pengelola utama · Periode aktif 2026 / 2027</p>
          </div>
        </div>

        {formError && (
          <div className="inline-conflict-banner inline-conflict-banner--danger" role="alert">
            <Icon name="warning" />
            <span>{formError}</span>
          </div>
        )}

        {mode === 'program' ? (
          <>
            <div className="field">
              <label htmlFor="unified-program-name">Nama proker</label>
              <input
                id="unified-program-name"
                value={name}
                placeholder="Misalnya: Forum berbagi mahasiswa"
                onChange={(e) => {
                  setName(e.target.value)
                  setFormError(null)
                }}
              />
            </div>

            <SessionFields
              session={first}
              label="Pelaksanaan"
              onPatch={(patch) => patchSession(first.id, patch)}
            />

            <OptionChips chips={chips} onToggle={onChip} />

            {showCollab && (
              <fieldset className="room-link-choice">
                <legend>Kolaborator</legend>
                <p className="field-help">
                  Hima A tetap pengelola utama. Kolaborator tampil bersama tanpa hak edit otomatis.
                </p>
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
            )}

            {showWork && (
              <div className="field">
                <div className="field-pair">
                  <div className="field">
                    <label htmlFor="work-start-date">Mulai pengerjaan</label>
                    <input
                      id="work-start-date"
                      type="date"
                      value={workStart}
                      onChange={(e) => setWorkStart(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="work-end-date">Akhir pengerjaan</label>
                    <input
                      id="work-end-date"
                      type="date"
                      disabled={openEnd}
                      value={workEnd}
                      onChange={(e) => setWorkEnd(e.target.value)}
                    />
                  </div>
                </div>
                <label className="choice">
                  <input
                    type="checkbox"
                    checked={openEnd}
                    onChange={(e) => setOpenEnd(e.target.checked)}
                  />
                  Akhir pengerjaan belum pasti
                </label>
              </div>
            )}

            {sessions.slice(1).map((session, idx) => (
              <div className="program-session-card" key={session.id}>
                <div className="manage-section-heading">
                  <strong>Sesi {idx + 2}</strong>
                  <Button
                    variant="ghost"
                    onClick={() => setSessions((prev) => prev.filter((s) => s.id !== session.id))}
                  >
                    Hapus sesi
                  </Button>
                </div>
                <SessionFields
                  session={session}
                  label={`Sesi ${idx + 2}`}
                  onPatch={(patch) => patchSession(session.id, patch)}
                />
                <OptionChips
                  chips={[
                    {
                      id: 'time',
                      label: '+ Jam',
                      active: session.showTime,
                      disabledReason:
                        session.precision === 'date' ? undefined : 'Pilih tanggal pasti dulu',
                    },
                    {
                      id: 'room',
                      label: '+ Ruangan',
                      active: session.showRoom,
                      disabledReason:
                        session.precision === 'date' ? undefined : 'Pilih tanggal pasti dulu',
                    },
                  ]}
                  onToggle={(id) =>
                    patchSession(
                      session.id,
                      id === 'time'
                        ? { showTime: !session.showTime }
                        : { showRoom: !session.showRoom },
                    )
                  }
                />
              </div>
            ))}

            <p className="field-help">
              Rencana ruangan yang belum disetujui batal otomatis setelah 168 jam (7 hari) tanpa
              pembaruan atau konfirmasi pengurus.
            </p>
          </>
        ) : (
          <>
            <div className="field">
              <label htmlFor="standalone-purpose">Keperluan pemakaian</label>
              <input
                id="standalone-purpose"
                value={purpose}
                placeholder="Misalnya: Rapat evaluasi bulanan"
                onChange={(e) => {
                  setPurpose(e.target.value)
                  setFormError(null)
                }}
              />
            </div>
            <Button variant="secondary" onClick={() => setFinderOpen(true)}>
              Cari ruangan kosong
            </Button>
            <div className="field">
              <label htmlFor="standalone-room">Ruangan</label>
              <Select
                id="standalone-room"
                label="Ruangan"
                value={room}
                onChange={(v) => setRoom(v as RoomId)}
                options={[
                  { value: 'aula', label: roomNames.aula },
                  { value: 'rapat', label: roomNames.rapat },
                ]}
              />
            </div>
            <div className="field">
              <label htmlFor="standalone-date">Tanggal (WIB)</label>
              <input
                id="standalone-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="field-pair">
              <div className="field">
                <label htmlFor="standalone-start">Jam mulai (WIB)</label>
                <input
                  id="standalone-start"
                  type="time"
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="standalone-end">Jam selesai (WIB)</label>
                <input
                  id="standalone-end"
                  type="time"
                  value={end}
                  onChange={(e) => setEnd(e.target.value)}
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="standalone-link">Kaitkan ke sesi proker · opsional</label>
              <Select
                id="standalone-link"
                label="Kaitkan ke sesi proker"
                value={linkedProgram}
                onChange={setLinkedProgram}
                options={[
                  { value: 'none', label: 'Pemakaian mandiri (rapat / kegiatan rutin)' },
                  { value: 'closure-s3', label: 'Lokakarya tiga sesi · Sesi 3 (26 Desember 2026)' },
                ]}
              />
            </div>
            {changes.length > 0 && (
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
            )}
            <InlineConflictBanner
              result={standaloneConflict}
              onChangeSlot={() => document.getElementById('standalone-start')?.focus()}
            />
            {finderOpen && (
              <FinderDialog
                initial={{ date, start, end }}
                onClose={() => setFinderOpen(false)}
                onPick={(pick) => {
                  setFinderOpen(false)
                  setRoom(pick.room)
                  setDate(pick.date)
                  setStart(pick.start)
                  setEnd(pick.end)
                }}
              />
            )}
            <p className="field-help">
              Termasuk waktu persiapan dan beres-beres. Rencana tanpa pembaruan/konfirmasi selama
              168 jam (7 hari) batal otomatis.
            </p>
          </>
        )}
      </div>
    </Dialog>
  )
}
