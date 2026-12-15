import { useState } from 'react'
import { Button, Dialog, Icon } from '../../components/ui'
import { SlidingTabs } from '../../components/ui/SlidingTabs'
import { Select } from '../../components/Select'
import { OrgLogo } from '../../components/Organizations'
import { useToast } from '../../lib/toast-context'
import { roomNames } from '../../room-fixtures'
import { evaluateInlineConflict } from './inlineConflict'
import { InlineConflictBanner } from './InlineConflictBanner'

type ScheduleMode = 'program' | 'room'

type SessionFormItem = {
  id: number
  precision: 'date' | 'month'
  date: string
  startTime: string
  endTime: string
  month: string
  includeRoom: boolean
  room: 'aula' | 'rapat'
  roomStart: string
  roomEnd: string
}

const roomOptions = [
  { value: 'aula', label: roomNames.aula },
  { value: 'rapat', label: roomNames.rapat },
]

export function UnifiedScheduleModal({
  initialMode = 'program',
  onClose,
  onSaved,
}: {
  initialMode?: ScheduleMode
  onClose: () => void
  onSaved?: (summary: string) => void
}) {
  const { showToast } = useToast()
  const [mode, setMode] = useState<ScheduleMode>(initialMode)

  // Mode Proker
  const [name, setName] = useState('')
  const [collabBem, setCollabBem] = useState(false)
  const [collabArt, setCollabArt] = useState(false)
  const [hasWorkRange, setHasWorkRange] = useState(false)
  const [workStart, setWorkStart] = useState('2026-11-01')
  const [workEnd, setWorkEnd] = useState('2026-12-20')
  const [openEnd, setOpenEnd] = useState(false)
  const [sessions, setSessions] = useState<SessionFormItem[]>([
    {
      id: 1,
      precision: 'date',
      date: '2026-12-05',
      startTime: '09:00',
      endTime: '12:00',
      month: '2026-12',
      includeRoom: false,
      room: 'aula',
      roomStart: '08:00',
      roomEnd: '13:00',
    },
  ])

  // Mode Pakai ruangan saja
  const [purpose, setPurpose] = useState('')
  const [standaloneRoom, setStandaloneRoom] = useState<'aula' | 'rapat'>('rapat')
  const [standaloneDate, setStandaloneDate] = useState('2026-12-05')
  const [standaloneStart, setStandaloneStart] = useState('13:00')
  const [standaloneEnd, setStandaloneEnd] = useState('15:00')
  const [linkedProgram, setLinkedProgram] = useState('none')

  const [formError, setFormError] = useState<string | null>(null)

  const patchSession = (id: number, patch: Partial<SessionFormItem>) => {
    setSessions((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item
        const next = { ...item, ...patch }
        if (patch.includeRoom && !item.includeRoom) {
          next.roomStart = item.startTime || '08:00'
          next.roomEnd = item.endTime || '12:00'
        }
        return next
      }),
    )
  }

  const standaloneConflict = evaluateInlineConflict({
    room: standaloneRoom,
    date: standaloneDate,
    start: standaloneStart,
    end: standaloneEnd,
  })

  const sessionConflicts = sessions.map((session) =>
    session.precision === 'date' && session.includeRoom
      ? evaluateInlineConflict({
          room: session.room,
          date: session.date,
          start: session.roomStart,
          end: session.roomEnd,
        })
      : null,
  )

  const hasBlockedRoom =
    mode === 'room'
      ? standaloneConflict.blocked
      : sessionConflicts.some((res) => res?.blocked === true)

  const handleSubmit = () => {
    if (mode === 'program') {
      if (!name.trim()) {
        setFormError('Nama proker wajib diisi.')
        return
      }
      if (hasWorkRange && !workStart) {
        setFormError('Tanggal mulai pengerjaan wajib diisi (Q-10).')
        return
      }
      if (hasBlockedRoom) {
        setFormError('Perbaiki bentrokan atau penutupan ruangan sebelum menyimpan.')
        return
      }
      const linkedRoomCount = sessions.filter((s) => s.precision === 'date' && s.includeRoom).length
      const summary =
        linkedRoomCount > 0
          ? `Proker "${name.trim()}" dan ${linkedRoomCount} pemakaian ruangan terpisah tersimpan (simulasi).`
          : `Proker "${name.trim()}" tersimpan (simulasi).`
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
    const summary = `Pemakaian ${roomNames[standaloneRoom]} untuk "${purpose.trim()}" dicatat sebagai Rencana (simulasi).`
    showToast(summary, 'success')
    onSaved?.(summary)
    onClose()
  }

  return (
    <Dialog title="Tambah jadwal" wide onClose={onClose}>
      <div className="room-form program-form">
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

        <div className="room-owner">
          <OrgLogo id="hima" />
          <div>
            <strong>Hima A Contoh</strong>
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
                placeholder="Contoh: Forum berbagi mahasiswa"
                onChange={(e) => {
                  setName(e.target.value)
                  setFormError(null)
                }}
              />
            </div>

            <fieldset className="room-link-choice">
              <legend>Penyelenggara kolaborasi · opsional</legend>
              <p className="field-help">
                Hima A tetap pengelola utama. Kolaborator tampil bersama tanpa hak edit otomatis.
              </p>
              <label className="choice">
                <input
                  type="checkbox"
                  checked={collabBem}
                  onChange={(e) => setCollabBem(e.target.checked)}
                />
                BEM Contoh
              </label>
              <label className="choice">
                <input
                  type="checkbox"
                  checked={collabArt}
                  onChange={(e) => setCollabArt(e.target.checked)}
                />
                UKM Seni Contoh
              </label>
            </fieldset>

            <div className="field">
              <label className="choice">
                <input
                  type="checkbox"
                  checked={hasWorkRange}
                  onChange={(e) => setHasWorkRange(e.target.checked)}
                />
                Isi rentang pengerjaan (persiapan sampai selesai · tanggal wajib)
              </label>
              <div className="morph-collapse" data-open={hasWorkRange}>
                <div className="morph-collapse-inner">
                  <div className="field-pair" style={{ paddingTop: 10 }}>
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
              </div>
            </div>

            <div className="field">
              <div className="manage-section-heading">
                <h3>Sesi pelaksanaan ({sessions.length})</h3>
                <Button
                  onClick={() =>
                    setSessions((prev) => [
                      ...prev,
                      {
                        id: prev.length + 1,
                        precision: 'date',
                        date: '2026-12-12',
                        startTime: '09:00',
                        endTime: '11:00',
                        month: '2026-12',
                        includeRoom: false,
                        room: 'rapat',
                        roomStart: '08:30',
                        roomEnd: '11:30',
                      },
                    ])
                  }
                >
                  <Icon name="plus" />
                  Tambah sesi
                </Button>
              </div>

              {sessions.map((session, idx) => {
                const conflict = sessionConflicts[idx]
                return (
                  <div className="program-session-card" key={session.id}>
                    <div className="manage-section-heading">
                      <strong>Sesi {idx + 1}</strong>
                      {sessions.length > 1 && (
                        <Button
                          variant="ghost"
                          onClick={() =>
                            setSessions((prev) => prev.filter((item) => item.id !== session.id))
                          }
                        >
                          Hapus sesi
                        </Button>
                      )}
                    </div>

                    <div className="field">
                      <label htmlFor={`session-precision-${session.id}`}>Ketepatan jadwal</label>
                      <Select
                        id={`session-precision-${session.id}`}
                        label="Ketepatan jadwal sesi"
                        value={session.precision}
                        onChange={(val) =>
                          patchSession(session.id, {
                            precision: val as 'date' | 'month',
                            includeRoom: val === 'month' ? false : session.includeRoom,
                          })
                        }
                        options={[
                          {
                            value: 'date',
                            label: 'Tanggal pasti (jam opsional)',
                            description: 'Bisa sekalian catat pemakaian ruangan.',
                          },
                          {
                            value: 'month',
                            label: 'Bulan saja (tentatif)',
                            description: 'Cocok saat tanggal belum ditetapkan.',
                          },
                        ]}
                      />
                    </div>

                    {session.precision === 'month' ? (
                      <div className="field">
                        <label htmlFor={`session-month-${session.id}`}>Bulan perkiraan</label>
                        <input
                          id={`session-month-${session.id}`}
                          type="month"
                          value={session.month}
                          onChange={(e) => patchSession(session.id, { month: e.target.value })}
                        />
                      </div>
                    ) : (
                      <>
                        <div className="field-pair">
                          <div className="field">
                            <label htmlFor={`session-date-${session.id}`}>
                              Tanggal pelaksanaan
                            </label>
                            <input
                              id={`session-date-${session.id}`}
                              type="date"
                              value={session.date}
                              onChange={(e) => patchSession(session.id, { date: e.target.value })}
                            />
                          </div>
                          <div className="field">
                            <label htmlFor={`session-start-${session.id}`}>
                              Jam mulai (opsional · WIB)
                            </label>
                            <input
                              id={`session-start-${session.id}`}
                              type="time"
                              value={session.startTime}
                              onChange={(e) =>
                                patchSession(session.id, { startTime: e.target.value })
                              }
                            />
                          </div>
                        </div>
                        <div className="field">
                          <label htmlFor={`session-end-${session.id}`}>
                            Jam selesai (opsional · WIB)
                          </label>
                          <input
                            id={`session-end-${session.id}`}
                            type="time"
                            value={session.endTime}
                            onChange={(e) => patchSession(session.id, { endTime: e.target.value })}
                          />
                        </div>

                        <label className="choice">
                          <input
                            type="checkbox"
                            checked={session.includeRoom}
                            onChange={(e) =>
                              patchSession(session.id, { includeRoom: e.target.checked })
                            }
                          />
                          Sekalian catat ruangan?
                        </label>

                        <div className="morph-collapse" data-open={session.includeRoom}>
                          <div className="morph-collapse-inner">
                            <div style={{ display: 'grid', gap: 12, paddingTop: 12 }}>
                              <p className="field-help">
                                Tersimpan sebagai pemakaian ruangan terpisah yang terhubung ke sesi
                                ini (izin tetap diurus terpisah ke kampus).
                              </p>
                              <div className="field">
                                <label htmlFor={`session-room-${session.id}`}>Ruangan</label>
                                <Select
                                  id={`session-room-${session.id}`}
                                  label="Pilih ruangan sesi"
                                  value={session.room}
                                  onChange={(val) =>
                                    patchSession(session.id, { room: val as 'aula' | 'rapat' })
                                  }
                                  options={roomOptions}
                                />
                              </div>
                              <div className="field-pair">
                                <div className="field">
                                  <label htmlFor={`session-room-start-${session.id}`}>
                                    Mulai pakai (WIB)
                                  </label>
                                  <input
                                    id={`session-room-start-${session.id}`}
                                    type="time"
                                    value={session.roomStart}
                                    onChange={(e) =>
                                      patchSession(session.id, { roomStart: e.target.value })
                                    }
                                  />
                                </div>
                                <div className="field">
                                  <label htmlFor={`session-room-end-${session.id}`}>
                                    Selesai pakai (WIB)
                                  </label>
                                  <input
                                    id={`session-room-end-${session.id}`}
                                    type="time"
                                    value={session.roomEnd}
                                    onChange={(e) =>
                                      patchSession(session.id, { roomEnd: e.target.value })
                                    }
                                  />
                                </div>
                              </div>
                              {conflict && (
                                <InlineConflictBanner
                                  result={conflict}
                                  showVerifiedContact
                                  onContactPreview={(org) =>
                                    showToast(
                                      `Kontak WhatsApp PIC ${org} dibuka (simulasi).`,
                                      'info',
                                    )
                                  }
                                />
                              )}
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )
              })}
            </div>

            <p className="field-help">
              Rencana ruangan yang belum disetujui batal otomatis setelah 168 jam (7 hari) tanpa
              pembaruan atau konfirmasi PIC.
            </p>
          </>
        ) : (
          <>
            <div className="field">
              <label htmlFor="standalone-purpose">Keperluan pemakaian</label>
              <input
                id="standalone-purpose"
                value={purpose}
                placeholder="Contoh: Rapat evaluasi bulanan"
                onChange={(e) => {
                  setPurpose(e.target.value)
                  setFormError(null)
                }}
              />
            </div>

            <div className="field">
              <label htmlFor="standalone-room">Ruangan</label>
              <Select
                id="standalone-room"
                label="Ruangan"
                value={standaloneRoom}
                onChange={(val) => setStandaloneRoom(val as 'aula' | 'rapat')}
                options={roomOptions}
              />
            </div>

            <div className="field">
              <label htmlFor="standalone-date">Tanggal (WIB)</label>
              <input
                id="standalone-date"
                type="date"
                value={standaloneDate}
                onChange={(e) => setStandaloneDate(e.target.value)}
              />
            </div>

            <div className="field-pair">
              <div className="field">
                <label htmlFor="standalone-start">Jam mulai (WIB)</label>
                <input
                  id="standalone-start"
                  type="time"
                  value={standaloneStart}
                  onChange={(e) => setStandaloneStart(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="standalone-end">Jam selesai (WIB)</label>
                <input
                  id="standalone-end"
                  type="time"
                  value={standaloneEnd}
                  onChange={(e) => setStandaloneEnd(e.target.value)}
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
                  {
                    value: 'closure-s3',
                    label: 'Lokakarya tiga sesi · Sesi 3 (28 November 2026)',
                  },
                ]}
              />
            </div>

            <InlineConflictBanner
              result={standaloneConflict}
              showVerifiedContact
              onContactPreview={(org) =>
                showToast(`Kontak WhatsApp PIC ${org} dibuka (simulasi).`, 'info')
              }
            />

            <p className="field-help">
              Termasuk waktu persiapan dan beres-beres. Rencana tanpa pembaruan/konfirmasi selama
              168 jam (7 hari) batal otomatis.
            </p>
          </>
        )}

        <div className="wizard-actions">
          <Button onClick={onClose}>Batal</Button>
          <Button variant="primary" disabled={hasBlockedRoom} onClick={handleSubmit}>
            {mode === 'program' ? 'Simpan proker' : 'Simpan pemakaian ruangan'}
            <Icon name="check" />
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
