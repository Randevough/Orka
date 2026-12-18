import { Badge, Dialog, Icon } from '../../components/ui'
import { OrgLogo } from '../../components/Organizations'
import { organizations } from '../../components/organizations-data'
import { roomStatus } from '../../fixtures'
import { roomNames } from '../../room-fixtures'
import type { RoomUsage } from '../../room-fixtures'

function UsageStatus({ usage }: { usage: RoomUsage }) {
  return (
    <div className="status-pair">
      <Badge tone={roomStatus[usage.status].tone}>{roomStatus[usage.status].label}</Badge>
      {usage.adjustment && (
        <Badge tone="warning" variant="flag">
          Perlu penyesuaian
        </Badge>
      )}
      {usage.dispute && (
        <Badge tone="review" variant="flag">
          Peninjauan
        </Badge>
      )}
    </div>
  )
}

export function UsageDetail({
  usage,
  archive,
  onClose,
}: {
  usage: RoomUsage
  archive: boolean
  onClose: () => void
}) {
  return (
    <Dialog title={usage.title} wide onClose={onClose}>
      <div className="room-detail">
        {archive && <Badge>Arsip · hanya baca</Badge>}
        <UsageStatus usage={usage} />
        <p className="muted-copy">{roomStatus[usage.status].detail}</p>
        <dl className="room-facts">
          <div>
            <dt>Ruangan</dt>
            <dd>{roomNames[usage.room]}</dd>
          </div>
          <div>
            <dt>Tanggal pemakaian</dt>
            <dd>{usage.date}</dd>
          </div>
          <div>
            <dt>Waktu pemakaian</dt>
            <dd>
              {usage.time}
              <small>Termasuk persiapan dan beres-beres</small>
            </dd>
          </div>
          <div>
            <dt>Ormawa pemakai</dt>
            <dd className="room-org">
              <OrgLogo id={usage.org} />
              {organizations[usage.org].name}
            </dd>
          </div>
          <div>
            <dt>Proker terkait</dt>
            <dd>
              {usage.program ?? 'Pemakaian mandiri'}
              {usage.session && <small>{usage.session}</small>}
            </dd>
          </div>
          <div>
            <dt>Pembaruan terakhir</dt>
            <dd>
              {usage.updated}
              <small>Oleh akun resmi {organizations[usage.org].name}</small>
            </dd>
          </div>
        </dl>
        {usage.note && (
          <div
            className={`feedback-panel ${usage.adjustment || usage.dispute ? 'feedback-panel--warning' : ''}`}
          >
            <Icon name="info" />
            <span>{usage.note}</span>
          </div>
        )}
        <div className="room-contact">
          <h3>Koordinasi dengan PIC</h3>
          <p>
            Kontak tersedia bagi akun ormawa atau BEM terverifikasi, sesuai persetujuan pemilik
            kontak.
          </p>
        </div>
        <p className="field-help">
          Status izin adalah laporan PIC. Keputusan izin tetap melalui jalur resmi kampus.
        </p>
      </div>
    </Dialog>
  )
}
