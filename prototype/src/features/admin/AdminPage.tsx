import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { Badge, Button, Dialog, Icon } from '../../components/ui'
import { SlidingTabs } from '../../components/ui/SlidingTabs'
import { OrgLogo } from '../../components/Organizations'
import { organizations } from '../../components/organizations-data'
import { roomStatus } from '../../fixtures'
import {
  accountStatus,
  archivedPrograms,
  archivedUsages,
  disputeUsages,
  platformHistory,
  platformOrganizations,
  platformPeriods,
  platformRooms,
} from '../../platform-fixtures'
import type { PlatformOrg, PlatformPeriod, PlatformRoom } from '../../platform-fixtures'
import { RoomCoordination } from '../RoomCoordination'
import { useAccess } from '../../app/access-context'
import { useToast } from '../../lib/toast-context'
import { withViewTransition } from '../../lib/motion'
import { appToday, formatShortDate } from '../../lib/clock'

type AdminTab = 'overview' | 'organizations' | 'rooms' | 'periods' | 'disputes' | 'history'

export default function AdminPage() {
  const navigate = useNavigate()
  const { account } = useAccess()
  const { showToast } = useToast()
  const [tab, setTab] = useState<AdminTab>('overview')
  const [closureOpen, setClosureOpen] = useState(false)
  const [archiveOpen, setArchiveOpen] = useState(false)
  const [roomFormOpen, setRoomFormOpen] = useState(false)
  const [roomName, setRoomName] = useState('')
  const [roomLocation, setRoomLocation] = useState('')
  const [revokeOrgName, setRevokeOrgName] = useState<string | null>(null)
  const [archivePeriodName, setArchivePeriodName] = useState<string | null>(null)
  const [disputeOpen, setDisputeOpen] = useState(false)
  const [orgs, setOrgs] = useState<PlatformOrg[]>(platformOrganizations)
  const [rooms, setRooms] = useState<PlatformRoom[]>(platformRooms)
  const [periods, setPeriods] = useState<PlatformPeriod[]>(platformPeriods)
  const [disputeResolved, setDisputeResolved] = useState(false)
  const [correctedArchive, setCorrectedArchive] = useState<string[]>([])
  const [auditTrail, setAuditTrail] = useState<typeof platformHistory>([])

  const recordAudit = (title: string, detail: string) =>
    setAuditTrail((prev) => [
      { date: formatShortDate(appToday()), actor: 'Admin utama', title, detail },
      ...prev,
    ])
  const pendingOrgs = orgs.filter((o) => o.status === 'pending')
  const openDisputes = disputeResolved ? 0 : 1

  if (account === 'public') {
    return <Navigate to="/masuk" replace />
  }

  if (account !== 'admin') {
    return (
      <section className="not-found-page" aria-labelledby="admin-guard-title">
        <span className="state-icon">
          <Icon name="shield" />
        </span>
        <h1 id="admin-guard-title">Khusus Admin utama</h1>
        <p>
          Akun ormawa, termasuk BEM, tidak memiliki hak Admin utama. Gunakan Jadwal Ormawaku untuk
          mengelola agenda ormawamu.
        </p>
        <Button variant="primary" onClick={() => withViewTransition(() => navigate('/kelola'))}>
          Buka Jadwal Ormawaku
        </Button>
      </section>
    )
  }

  return (
    <>
      <section className="page-heading" aria-labelledby="admin-page-title">
        <div>
          <h1 id="admin-page-title">Admin</h1>
          <p>
            Tata kelola akun resmi ormawa, ruangan kampus, periode akademik, dan peninjauan
            sengketa.
          </p>
        </div>
      </section>

      <section className="workspace-section" aria-label="Panel Admin utama">
        <div className="manage-toolbar">
          <SlidingTabs
            label="Bagian Admin"
            value={tab}
            onChange={setTab}
            options={[
              {
                value: 'overview',
                label: 'Tindak lanjut',
                count: pendingOrgs.length + openDisputes + 1,
              },
              {
                value: 'organizations',
                label: 'Ormawa & akses',
                count: pendingOrgs.length,
              },
              { value: 'rooms', label: 'Ruangan' },
              { value: 'periods', label: 'Periode & arsip' },
              { value: 'disputes', label: 'Peninjauan', count: openDisputes },
              { value: 'history', label: 'Riwayat' },
            ]}
          />
        </div>

        <div className="agenda-unified-list" style={{ paddingTop: 20 }}>
          {tab === 'overview' && (
            <>
              {pendingOrgs.length > 0 && (
                <article className="agenda-unified-card">
                  <div className="agenda-unified-main">
                    <Badge tone="warning">{pendingOrgs.length} akun menunggu verifikasi</Badge>
                    <strong>Verifikasi akun resmi ormawa</strong>
                    <p style={{ color: 'var(--muted)', fontSize: 'var(--font-small)' }}>
                      {pendingOrgs.map((o) => o.name).join(' dan ')} menunggu pengaitan akun Google
                      resmi. Verifikasi dilakukan satu per satu.
                    </p>
                  </div>
                  <Button variant="primary" onClick={() => setTab('organizations')}>
                    Lihat daftar
                  </Button>
                </article>
              )}
              {!disputeResolved && (
                <article className="agenda-unified-card">
                  <div className="agenda-unified-main">
                    <Badge tone="review">1 peninjauan izin aktif</Badge>
                    <strong>Laporan izin bertentangan · Ruang Rapat</strong>
                    <p style={{ color: 'var(--muted)', fontSize: 'var(--font-small)' }}>
                      Hanya Admin utama yang menyelesaikan sengketa dan tercatat pada riwayat audit.
                    </p>
                  </div>
                  <Button onClick={() => setDisputeOpen(true)}>Tinjau sengketa</Button>
                </article>
              )}
              <article className="agenda-unified-card">
                <div className="agenda-unified-main">
                  <Badge tone="warning">Penutupan aktif · Aula</Badge>
                  <strong>Informasi ruangan tidak tersedia</strong>
                  <p style={{ color: 'var(--muted)', fontSize: 'var(--font-small)' }}>
                    18–20 Desember 2026 karena perawatan kampus.
                  </p>
                </div>
                <Button onClick={() => setClosureOpen(true)}>Catat penutupan</Button>
              </article>
            </>
          )}

          {tab === 'organizations' &&
            orgs.map((org) => (
              <article className="agenda-unified-card" key={org.id}>
                <div className="agenda-unified-main">
                  <div className="room-org">
                    <OrgLogo id={org.id} />
                    <strong>{org.name}</strong>
                    <Badge tone={accountStatus[org.status].tone}>
                      {accountStatus[org.status].label}
                    </Badge>
                  </div>
                  <div className="agenda-unified-meta">
                    <span>Akun Google resmi</span>
                    <span>·</span>
                    <span>
                      {org.consent ? 'Persetujuan WA aktif' : 'Kontak WA belum disetujui'}
                    </span>
                    <span>·</span>
                    <span>Diperbarui {org.updated}</span>
                  </div>
                </div>
                <div className="agenda-unified-actions">
                  {org.status === 'pending' && (
                    <Button
                      variant="primary"
                      onClick={() => {
                        setOrgs((prev) =>
                          prev.map((o) => (o.id === org.id ? { ...o, status: 'active' } : o)),
                        )
                        recordAudit(
                          'Akun ormawa diverifikasi',
                          `Akun resmi ${org.name} mendapat hak pengelolaan ormawa.`,
                        )
                        showToast(`Akun resmi ${org.name} diverifikasi.`, 'success')
                      }}
                    >
                      Verifikasi akun
                    </Button>
                  )}
                  {org.status === 'active' && (
                    <Button variant="danger" onClick={() => setRevokeOrgName(org.name)}>
                      Cabut akses
                    </Button>
                  )}
                </div>
              </article>
            ))}

          {tab === 'rooms' && (
            <>
              <div className="manage-section-heading" style={{ marginBottom: 4 }}>
                <h2>Daftar ruangan kampus</h2>
                <div className="manage-header-actions">
                  <Button onClick={() => setClosureOpen(true)}>Catat ruangan tidak tersedia</Button>
                  <Button variant="primary" onClick={() => setRoomFormOpen(true)}>
                    <Icon name="plus" />
                    Tambah ruangan
                  </Button>
                </div>
              </div>
              {rooms.map((r) => (
                <article className="agenda-unified-card" key={r.id}>
                  <div className="agenda-unified-main">
                    <div className="status-pair">
                      <strong>{r.name}</strong>
                      <Badge tone={r.active ? 'success' : 'neutral'}>
                        {r.active ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                      {r.closure && <Badge tone="warning">Tutup: {r.closure}</Badge>}
                    </div>
                    <span style={{ color: 'var(--muted)', fontSize: 'var(--font-small)' }}>
                      {r.location}
                    </span>
                  </div>
                </article>
              ))}
            </>
          )}

          {tab === 'periods' &&
            periods.map((p) => (
              <article className="agenda-unified-card" key={p.id}>
                <div className="agenda-unified-main">
                  <div className="status-pair">
                    <strong>{p.name}</strong>
                    <Badge
                      tone={
                        p.status === 'active'
                          ? 'success'
                          : p.status === 'archived'
                            ? 'neutral'
                            : 'info'
                      }
                    >
                      {p.status === 'active'
                        ? 'Aktif'
                        : p.status === 'archived'
                          ? 'Arsip · hanya baca'
                          : 'Draf'}
                    </Badge>
                  </div>
                  <span style={{ color: 'var(--muted)', fontSize: 'var(--font-small)' }}>
                    {p.start} sampai {p.end}
                  </span>
                </div>
                <div className="agenda-unified-actions">
                  {p.status === 'archived' && (
                    <Button onClick={() => setArchiveOpen(true)}>Buka arsip &amp; koreksi</Button>
                  )}
                  {p.status === 'active' && (
                    <Button variant="danger" onClick={() => setArchivePeriodName(p.name)}>
                      Arsipkan periode
                    </Button>
                  )}
                </div>
              </article>
            ))}

          {tab === 'disputes' && disputeResolved && (
            <p className="field-help">Tidak ada peninjauan izin yang aktif.</p>
          )}
          {tab === 'disputes' && !disputeResolved && (
            <article className="agenda-unified-card">
              <div className="agenda-unified-main">
                <Badge tone="warning">Menunggu klarifikasi kampus</Badge>
                <strong>Ruang Rapat · 16 Desember 2026 · 13.00–15.00 WIB</strong>
                <p style={{ color: 'var(--muted)', fontSize: 'var(--font-small)' }}>
                  Hima A melaporkan izin bertentangan dengan catatan disetujui milik BEM.
                </p>
              </div>
              <Button variant="primary" onClick={() => setDisputeOpen(true)}>
                Tinjau &amp; catat hasil
              </Button>
            </article>
          )}

          {tab === 'history' &&
            [...auditTrail, ...platformHistory].map((h) => (
              <article className="agenda-unified-card" key={`${h.date}-${h.title}`}>
                <div className="agenda-unified-main">
                  <strong>{h.title}</strong>
                  <p style={{ color: 'var(--muted)', fontSize: 'var(--font-small)' }}>{h.detail}</p>
                  <div className="agenda-unified-meta">
                    <span>{h.actor}</span>
                    <span>·</span>
                    <span>{h.date}</span>
                  </div>
                </div>
              </article>
            ))}
        </div>
      </section>

      {roomFormOpen && (
        <Dialog
          title="Tambah ruangan kampus"
          onClose={() => setRoomFormOpen(false)}
          footer={
            <>
              <Button onClick={() => setRoomFormOpen(false)}>Batal</Button>
              <Button
                variant="primary"
                onClick={() => {
                  if (!roomName.trim()) {
                    showToast('Nama ruangan wajib diisi.', 'danger')
                    return
                  }
                  setRooms((prev) => [
                    ...prev,
                    {
                      id: `room-${prev.length + 1}`,
                      name: roomName.trim(),
                      location: roomLocation.trim() || 'Lokasi belum diisi',
                      active: true,
                    },
                  ])
                  recordAudit(
                    'Ruangan ditambahkan',
                    `${roomName.trim()} ditambahkan ke daftar ruangan.`,
                  )
                  showToast(`Ruangan "${roomName.trim()}" disimpan.`, 'success')
                  setRoomName('')
                  setRoomLocation('')
                  setRoomFormOpen(false)
                }}
              >
                Simpan ruangan
              </Button>
            </>
          }
        >
          <div className="room-form">
            <div className="field">
              <label htmlFor="admin-room-name">Nama ruangan</label>
              <input
                id="admin-room-name"
                value={roomName}
                placeholder="Misalnya: Ruang Seminar"
                onChange={(e) => setRoomName(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="admin-room-location">Lokasi gedung</label>
              <input
                id="admin-room-location"
                value={roomLocation}
                placeholder="Misalnya: Gedung Kemahasiswaan Lt. 2"
                onChange={(e) => setRoomLocation(e.target.value)}
              />
            </div>
          </div>
        </Dialog>
      )}

      {revokeOrgName && (
        <Dialog
          title="Konfirmasi pencabutan akses ormawa"
          onClose={() => setRevokeOrgName(null)}
          footer={
            <>
              <Button onClick={() => setRevokeOrgName(null)}>Batal</Button>
              <Button
                variant="danger"
                onClick={() => {
                  setOrgs((prev) =>
                    prev.map((o) => (o.name === revokeOrgName ? { ...o, status: 'revoked' } : o)),
                  )
                  recordAudit('Akses akun ormawa dicabut', `Akses ${revokeOrgName} dicabut.`)
                  showToast(
                    `Akses ${revokeOrgName} dicabut dan semua sesi aktif diakhiri.`,
                    'success',
                  )
                  setRevokeOrgName(null)
                }}
              >
                Konfirmasi cabut akses
              </Button>
            </>
          }
        >
          <div className="room-form">
            <div className="inline-conflict-banner inline-conflict-banner--danger" role="alert">
              <Icon name="warning" />
              <div>
                <strong>Cabut akses &amp; akhiri semua sesi aktif {revokeOrgName}?</strong>
                <p>
                  Seluruh sesi aktif akun resmi akan diakhiri. Data proker dan riwayat ormawa tetap
                  tersimpan.
                </p>
              </div>
            </div>
          </div>
        </Dialog>
      )}

      {archivePeriodName && (
        <Dialog
          title="Konfirmasi pengarsipan periode"
          onClose={() => setArchivePeriodName(null)}
          footer={
            <>
              <Button onClick={() => setArchivePeriodName(null)}>Batal</Button>
              <Button
                variant="danger"
                onClick={() => {
                  setPeriods((prev) =>
                    prev.map((p) =>
                      p.name === archivePeriodName ? { ...p, status: 'archived' } : p,
                    ),
                  )
                  recordAudit(
                    'Periode diarsipkan',
                    `Periode ${archivePeriodName} menjadi hanya baca.`,
                  )
                  showToast(`Periode ${archivePeriodName} diarsipkan.`, 'success')
                  setArchivePeriodName(null)
                }}
              >
                Arsipkan periode
              </Button>
            </>
          }
        >
          <div className="room-form">
            <div className="inline-conflict-banner inline-conflict-banner--warning" role="alert">
              <Icon name="warning" />
              <div>
                <strong>Periode {archivePeriodName} akan menjadi hanya baca</strong>
                <p>
                  Pengurus tidak lagi dapat mengubah proker atau pemakaian pada periode ini. Koreksi
                  setelah arsip hanya melalui Admin utama dengan audit.
                </p>
              </div>
            </div>
          </div>
        </Dialog>
      )}

      {archiveOpen && (
        <Dialog
          title="Arsip 2025 / 2026 · Koreksi Admin utama"
          wide
          onClose={() => setArchiveOpen(false)}
        >
          <div className="room-form">
            <Badge>Arsip · hanya baca (koreksi Admin utama ber-audit)</Badge>
            <div style={{ display: 'grid', gap: 10 }}>
              {archivedPrograms.map((item) => (
                <div className="urgent-row" key={item.name}>
                  <div className="urgent-row-info">
                    <strong>{item.name}</strong>
                    <span>
                      {item.owner} · {item.when}
                    </span>
                  </div>
                  {correctedArchive.includes(item.name) ? (
                    <Badge tone="info">Koreksi dicatat</Badge>
                  ) : (
                    <Button
                      onClick={() => {
                        setCorrectedArchive((prev) => [...prev, item.name])
                        recordAudit('Koreksi arsip dicatat', `Koreksi arsip "${item.name}".`)
                        showToast(`Koreksi arsip "${item.name}" dicatat di riwayat audit.`, 'info')
                      }}
                    >
                      Koreksi arsip (audit)
                    </Button>
                  )}
                </div>
              ))}
              {archivedUsages.map((item) => (
                <div className="urgent-row" key={item.name}>
                  <div className="urgent-row-info">
                    <strong>{item.name}</strong>
                    <span>
                      {item.owner} · {item.when} · {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Dialog>
      )}

      {disputeOpen && (
        <Dialog
          title="Peninjauan laporan izin bertentangan"
          wide
          onClose={() => setDisputeOpen(false)}
          footer={
            <>
              <Button onClick={() => setDisputeOpen(false)}>Tutup</Button>
              <Button
                variant="primary"
                onClick={() => {
                  setDisputeResolved(true)
                  recordAudit(
                    'Hasil klarifikasi sengketa dicatat',
                    'Peninjauan laporan izin bertentangan ditutup oleh Admin utama.',
                  )
                  showToast('Hasil klarifikasi sengketa dicatat di riwayat audit.', 'success')
                  setDisputeOpen(false)
                }}
              >
                Catat hasil klarifikasi
              </Button>
            </>
          }
        >
          <div className="room-form">
            <Badge tone="warning">Menunggu klarifikasi kampus</Badge>
            {disputeUsages.map((u) => (
              <div className="urgent-row" key={u.id}>
                <div className="urgent-row-info">
                  <strong>{u.title}</strong>
                  <span>
                    {organizations[u.org].name} · {u.date} ({u.time} WIB)
                  </span>
                </div>
                <Badge tone={roomStatus[u.status].tone}>{roomStatus[u.status].label}</Badge>
              </div>
            ))}
            <p className="field-help">
              Hanya Admin utama yang dapat mencatat hasil koreksi sengketa dengan jejak audit, tetap
              mematuhi batas satu izin disetujui per slot beririsan.
            </p>
          </div>
        </Dialog>
      )}

      {closureOpen && (
        <RoomCoordination
          role="admin"
          onClose={() => setClosureOpen(false)}
          onProgram={() => setClosureOpen(false)}
        />
      )}
    </>
  )
}
