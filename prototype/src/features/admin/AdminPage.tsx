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
import { RoomCoordination } from '../RoomCoordination'
import { useAccess } from '../../app/access-context'
import { useToast } from '../../lib/toast-context'
import { withViewTransition } from '../../lib/motion'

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

  if (account === 'public') {
    return <Navigate to="/masuk" replace />
  }

  if (account !== 'bem') {
    return (
      <section className="not-found-page" aria-labelledby="admin-guard-title">
        <span className="state-icon">
          <Icon name="shield" />
        </span>
        <h1 id="admin-guard-title">Khusus pengelola platform BEM</h1>
        <p>
          Akun resmi ormawa tidak otomatis memiliki hak pengelola platform. Gunakan Jadwal Ormawaku
          untuk mengelola agenda ormawamu.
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
          <h1 id="admin-page-title">Kelola Platform</h1>
          <p>
            Tata kelola akun resmi ormawa, ruangan kampus, periode akademik, dan peninjauan
            sengketa.
          </p>
        </div>
      </section>

      <section className="workspace-section" aria-label="Panel pengelolaan BEM">
        <div className="manage-toolbar">
          <SlidingTabs
            label="Bagian Kelola Platform"
            value={tab}
            onChange={setTab}
            options={[
              { value: 'overview', label: 'Tindak lanjut', count: 3 },
              {
                value: 'organizations',
                label: 'Ormawa & akses',
                count: platformOrganizations.filter((o) => o.status === 'pending').length,
              },
              { value: 'rooms', label: 'Ruangan' },
              { value: 'periods', label: 'Periode & arsip' },
              { value: 'disputes', label: 'Peninjauan', count: 1 },
              { value: 'history', label: 'Riwayat' },
            ]}
          />
        </div>

        <div className="agenda-unified-list" style={{ paddingTop: 20 }}>
          {tab === 'overview' && (
            <>
              <article className="agenda-unified-card">
                <div className="agenda-unified-main">
                  <Badge tone="warning">2 akun menunggu verifikasi</Badge>
                  <strong>Verifikasi akun resmi ormawa</strong>
                  <p style={{ color: 'var(--muted)', fontSize: 'var(--font-small)' }}>
                    Hima B Contoh dan UKM Seni Contoh menunggu pengaitan akun Google resmi.
                  </p>
                </div>
                <div className="agenda-unified-actions">
                  <Button
                    variant="primary"
                    onClick={() =>
                      showToast(
                        'Hima B Contoh dan UKM Seni Contoh diverifikasi sebagai akun resmi.',
                        'success',
                      )
                    }
                  >
                    Verifikasi semua
                  </Button>
                  <Button onClick={() => setTab('organizations')}>Lihat daftar</Button>
                </div>
              </article>
              <article className="agenda-unified-card">
                <div className="agenda-unified-main">
                  <Badge tone="review">1 peninjauan izin aktif</Badge>
                  <strong>Laporan izin bertentangan · Ruang Rapat Contoh</strong>
                  <p style={{ color: 'var(--muted)', fontSize: 'var(--font-small)' }}>
                    Koreksi sengketa hanya oleh pengelola BEM dan tercatat pada riwayat audit.
                  </p>
                </div>
                <Button onClick={() => setDisputeOpen(true)}>Tinjau sengketa</Button>
              </article>
              <article className="agenda-unified-card">
                <div className="agenda-unified-main">
                  <Badge tone="warning">Penutupan aktif · Aula Contoh</Badge>
                  <strong>Informasi ruangan tidak tersedia</strong>
                  <p style={{ color: 'var(--muted)', fontSize: 'var(--font-small)' }}>
                    20–22 November 2026 karena perawatan kampus.
                  </p>
                </div>
                <Button onClick={() => setClosureOpen(true)}>Catat / kelola penutupan</Button>
              </article>
            </>
          )}

          {tab === 'organizations' &&
            platformOrganizations.map((org) => (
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
                    <span>{org.email}</span>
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
                      onClick={() => showToast(`Akun resmi ${org.name} diverifikasi.`, 'success')}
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
              {platformRooms.map((r) => (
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
                  <Button
                    onClick={() => showToast(`Perubahan info ${r.name} tersimpan.`, 'success')}
                  >
                    Simpan cepat info
                  </Button>
                </article>
              ))}
            </>
          )}

          {tab === 'periods' &&
            platformPeriods.map((p) => (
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
                    <Button onClick={() => setArchiveOpen(true)}>
                      Buka arsip &amp; koreksi BEM
                    </Button>
                  )}
                  {p.status === 'active' && (
                    <Button variant="danger" onClick={() => setArchivePeriodName(p.name)}>
                      Arsipkan periode
                    </Button>
                  )}
                </div>
              </article>
            ))}

          {tab === 'disputes' && (
            <article className="agenda-unified-card">
              <div className="agenda-unified-main">
                <Badge tone="warning">Menunggu klarifikasi kampus</Badge>
                <strong>Ruang Rapat Contoh · 18 November 2026 · 13.00–15.00 WIB</strong>
                <p style={{ color: 'var(--muted)', fontSize: 'var(--font-small)' }}>
                  Hima A Contoh melaporkan izin bertentangan dengan catatan disetujui milik BEM
                  Contoh.
                </p>
              </div>
              <Button variant="primary" onClick={() => setDisputeOpen(true)}>
                Tinjau &amp; catat koreksi BEM
              </Button>
            </article>
          )}

          {tab === 'history' &&
            platformHistory.map((h) => (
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
                placeholder="Contoh: Ruang Seminar Contoh"
                onChange={(e) => setRoomName(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="admin-room-location">Lokasi gedung</label>
              <input
                id="admin-room-location"
                value={roomLocation}
                placeholder="Contoh: Gedung Kemahasiswaan Lt. 2"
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
                  PIC tidak lagi dapat mengubah proker atau pemakaian pada periode ini. Koreksi
                  setelah arsip hanya melalui jalur khusus BEM dengan audit.
                </p>
              </div>
            </div>
          </div>
        </Dialog>
      )}

      {archiveOpen && (
        <Dialog title="Arsip 2025 / 2026 · Jalur BEM" wide onClose={() => setArchiveOpen(false)}>
          <div className="room-form">
            <Badge>Arsip · hanya baca (koreksi khusus BEM ber-audit)</Badge>
            <div style={{ display: 'grid', gap: 10 }}>
              {archivedPrograms.map((item) => (
                <div className="urgent-row" key={item.name}>
                  <div className="urgent-row-info">
                    <strong>{item.name}</strong>
                    <span>
                      {item.owner} · {item.when}
                    </span>
                  </div>
                  <Button
                    onClick={() =>
                      showToast(
                        `Koreksi arsip "${item.name}" dicatat di riwayat audit BEM.`,
                        'info',
                      )
                    }
                  >
                    Koreksi arsip (audit)
                  </Button>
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
                  showToast('Hasil klarifikasi sengketa dicatat di riwayat audit BEM.', 'success')
                  setDisputeOpen(false)
                }}
              >
                Catat hasil klarifikasi BEM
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
              Hanya pengelola BEM yang dapat mencatat hasil koreksi sengketa dengan jejak audit,
              tetap mematuhi batas satu izin disetujui per slot beririsan.
            </p>
          </div>
        </Dialog>
      )}

      {closureOpen && (
        <RoomCoordination
          role="bem"
          onClose={() => setClosureOpen(false)}
          onProgram={() => setClosureOpen(false)}
        />
      )}
    </>
  )
}
