import { useState } from 'react'
import { Badge, Button, Dialog, Icon } from '../components/ui'
import { Select } from '../components/Select'
import { reviewPrograms } from '../timeline-scenarios'
import type { ProgramDetail } from '../timeline-types'
import { useToast } from '../lib/toast-context'

export function RoomCoordination({
  role,
  onClose,
  onProgram,
  onClearedAdjustment,
  showDevTools,
}: {
  role: 'admin' | 'pic'
  onClose: () => void
  onProgram: (p: ProgramDetail) => void
  onClearedAdjustment?: () => void
  showDevTools?: boolean
}) {
  const { showToast } = useToast()
  const devEnabled =
    showDevTools ?? (typeof window !== 'undefined' && window.location.search.includes('dev=1'))
  const [screen, setScreen] = useState<'form' | 'impact' | 'done'>('form')
  const [room, setRoom] = useState('aula')
  const [reopened, setReopened] = useState(false)
  const [adjustmentCleared, setAdjustmentCleared] = useState(false)
  const [report, setReport] = useState(false)
  return (
    <Dialog
      title={
        role === 'admin'
          ? screen === 'impact'
            ? 'Pemakaian terdampak'
            : screen === 'done'
              ? 'Tinjauan penutupan selesai'
              : 'Catat ruangan tidak tersedia'
          : 'Tindak lanjut pemakaian'
      }
      wide
      onClose={onClose}
    >
      <div className="room-coordination">
        <span className="section-kicker">{role === 'admin' ? 'Admin utama' : 'Hima A'}</span>
        {role === 'admin' && screen === 'form' && (
          <>
            <p className="muted-copy">
              Catat informasi dari kampus agar pemakaian terdampak bisa ditindaklanjuti.
            </p>
            <div className="field">
              <label htmlFor="closure-room">Ruangan</label>
              <Select
                id="closure-room"
                label="Ruangan tidak tersedia"
                value={room}
                onChange={setRoom}
                options={[{ value: 'aula', label: 'Aula Utama' }]}
              />
            </div>
            <div className="field-pair">
              <div className="field">
                <label htmlFor="closure-start">Mulai</label>
                <input id="closure-start" defaultValue="18 Desember 2026 · 00.00" readOnly />
              </div>
              <div className="field">
                <label htmlFor="closure-end">Selesai</label>
                <input id="closure-end" defaultValue="21 Desember 2026 · 00.00" readOnly />
              </div>
            </div>
            <div className="field">
              <label htmlFor="closure-reason">Informasi dari kampus</label>
              <textarea
                id="closure-reason"
                defaultValue="Aula Utama tidak dapat digunakan pada 18–20 Desember karena perawatan."
              />
            </div>
            <p className="context-note">
              <Icon name="info" />
              Admin utama mencatat informasi. Keputusan izin tetap melalui kampus.
            </p>
            <Button variant="primary" onClick={() => setScreen('impact')}>
              Tinjau pemakaian terdampak
            </Button>
          </>
        )}
        {role === 'admin' && screen === 'impact' && (
          <>
            <h3>Dua pemakaian perlu penyesuaian</h3>
            <p>Ruang dan waktu yang ditutup tidak menerima pengajuan atau persetujuan baru.</p>
            {[
              ['Lokakarya tiga sesi · sesi 2', 'Hima A', '19 Desember · 08.00–12.00'],
              ['Koordinasi kegiatan bersama', 'BEM', '20 Desember · 09.00–11.00'],
            ].map(([name, org, when]) => (
              <div className="program-room" key={name}>
                <Icon name="room" />
                <div>
                  <strong>{name}</strong>
                  <p>
                    {org} · {when}
                  </p>
                  <div className="status-pair">
                    <Badge tone="success">Disetujui</Badge>
                    <Badge tone="warning">Perlu penyesuaian</Badge>
                  </div>
                </div>
              </div>
            ))}
            <div className="feedback-panel">
              <Icon name="info" />
              <span>
                Status izin tidak otomatis dibatalkan. Pengurus menentukan ganti ruang, geser,
                tunda, atau batal. Semua pemakaian yang beririsan wajib ditandai.
              </span>
            </div>
            <div className="wizard-actions">
              <Button onClick={() => setScreen('form')}>Kembali</Button>
              <Button variant="primary" onClick={() => setScreen('done')}>
                Konfirmasi tinjauan
              </Button>
            </div>
          </>
        )}
        {role === 'admin' && screen === 'done' && (
          <div className="review-complete">
            <Icon name="check" />
            <h3>Tinjauan penutupan selesai</h3>
            <p>Tinjauan penutupan ruangan telah dicatat untuk tindak lanjut Pengurus.</p>
            <Button onClick={() => setScreen('form')}>Kembali ke formulir</Button>
          </div>
        )}
        {role === 'pic' && (
          <>
            <div className="program-room">
              <Icon name="room" />
              <div>
                <strong>Aula · Lokakarya sesi 2</strong>
                <p>19 Desember 2026 · 08.00–12.00</p>
                <div className="status-pair">
                  <Badge tone="success">Disetujui</Badge>
                  {!adjustmentCleared && (
                    <Badge tone="warning">
                      {reopened ? 'Perlu penyesuaian · ruangan dibuka ulang' : 'Perlu penyesuaian'}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            <div className="feedback-panel">
              <Icon name="warning" />
              <span>
                {adjustmentCleared
                  ? 'Penanda Perlu penyesuaian dilepas setelah Pengurus memastikan izin masih berlaku (tercatat di riwayat audit).'
                  : reopened
                    ? 'Aula dibuka kembali lebih awal. Penanda Perlu penyesuaian tetap aktif sampai Pengurus atau Admin utama memastikan ulang izin melalui kampus; catatan yang dibatalkan atau diganti tetap menjadi riwayat.'
                    : 'Admin utama mencatat aula tidak tersedia 18–20 Desember. Jadwal proker belum diubah. Pilih tindak lanjut sesuai kebutuhan kegiatan.'}
              </span>
            </div>
            <div className="wizard-actions">
              {reopened && !adjustmentCleared && (
                <Button
                  variant="primary"
                  onClick={() => {
                    setAdjustmentCleared(true)
                    onClearedAdjustment?.()
                    showToast(
                      'Izin dipastikan ulang & penanda Perlu penyesuaian dilepas (tercatat di riwayat audit).',
                      'success',
                    )
                  }}
                >
                  Pastikan izin masih berlaku & lepas penanda
                  <Icon name="check" />
                </Button>
              )}
              <Button
                variant={reopened && !adjustmentCleared ? 'secondary' : 'primary'}
                onClick={() => onProgram(reviewPrograms.closure)}
              >
                Ubah ruang / geser jadwal / batalkan
              </Button>
            </div>
            <section className="report-section">
              <h3>Menemukan kendala lain?</h3>
              <p>
                Laporan ini terkait pemakaian milik ormawamu. Penutupan untuk seluruh pengguna
                dicatat oleh Admin utama.
              </p>
              <label className="field" htmlFor="pic-report">
                <span>Kendala pemakaian</span>
                <textarea id="pic-report" placeholder="Tuliskan kendala operasional ruangan" />
              </label>
              <Button onClick={() => setReport(true)}>Tinjau laporan</Button>
              {report && (
                <p role="status" className="context-note">
                  Laporan kendala dicatat untuk ditinjau Admin utama.
                </p>
              )}
            </section>
            {devEnabled && (
              <details className="internal-scenario">
                <summary>Ruang uji UI</summary>
                <label className="choice">
                  <input
                    type="checkbox"
                    checked={reopened}
                    onChange={(e) => setReopened(e.target.checked)}
                  />
                  Ruangan dibuka kembali lebih awal
                </label>
              </details>
            )}
          </>
        )}
      </div>
    </Dialog>
  )
}
