import { useState } from 'react'
import { Button, Dialog, Icon } from '../../components/ui'
import type { ConfirmationItem, Instant } from '../../lib/contracts'
import { formatDeadline } from '../../lib/routine-check'

export type BatchItem = {
  usageId: string
  expectedVersion: number
  title: string
  detail: string
  expiresAt: Instant
}

const failureText: Record<Exclude<ConfirmationItem['outcome'], 'confirmed'>, string> = {
  expired: 'Gagal: sudah lewat batas',
  ineligible: 'Gagal: tidak lagi memenuhi syarat',
  stale: 'Gagal: data berubah, muat ulang',
  unavailable: 'Gagal: rencana tidak ditemukan',
}

export function BatchConfirmSheet({
  items,
  scopeLabel,
  nextCheckLabel,
  onRun,
  onClose,
}: {
  items: BatchItem[]
  scopeLabel: string
  nextCheckLabel: string
  onRun: (targets: { usageId: string; expectedVersion: number }[]) => ConfirmationItem[]
  onClose: () => void
}) {
  const [selected, setSelected] = useState(items)
  const [results, setResults] = useState<ConfirmationItem[] | null>(null)

  const run = () => {
    setResults(
      onRun(selected.map(({ usageId, expectedVersion }) => ({ usageId, expectedVersion }))),
    )
  }

  const resultFor = (id: string) => results?.find((r) => r.usageId === id)
  const okCount = results?.filter((r) => r.outcome === 'confirmed').length ?? 0

  return (
    <Dialog
      title={results ? 'Hasil konfirmasi' : `Konfirmasi ${selected.length} yang jatuh tempo`}
      description={`${scopeLabel} Batas cek rutin kampus: ${nextCheckLabel}.`}
      onClose={onClose}
      footer={
        results ? (
          <Button variant="primary" onClick={onClose}>
            Selesai
          </Button>
        ) : (
          <>
            <Button onClick={onClose}>Batal</Button>
            <Button variant="primary" disabled={selected.length === 0} onClick={run}>
              <Icon name="check" />
              Konfirmasi {selected.length} rencana
            </Button>
          </>
        )
      }
    >
      <ul className="batch-confirm-list" aria-label="Rencana yang dikonfirmasi">
        {selected.map((item) => {
          const result = resultFor(item.usageId)
          return (
            <li className="batch-confirm-row" key={item.usageId}>
              <div>
                <strong>{item.title}</strong>
                <span>{item.detail}</span>
                <span>{formatDeadline(item.expiresAt)}</span>
              </div>
              {!results && (
                <Button
                  aria-label={`Keluarkan ${item.title} dari daftar`}
                  onClick={() =>
                    setSelected((prev) => prev.filter((x) => x.usageId !== item.usageId))
                  }
                >
                  Keluarkan
                </Button>
              )}
              {result && (
                <span
                  className={
                    result.outcome === 'confirmed'
                      ? 'batch-confirm-result'
                      : 'batch-confirm-result batch-confirm-result--fail'
                  }
                >
                  {result.outcome === 'confirmed'
                    ? 'Berhasil +168 jam'
                    : failureText[result.outcome]}
                </span>
              )}
            </li>
          )
        })}
      </ul>
      <p className="batch-confirm-note">
        Izin yang sudah disetujui dan proker tidak ikut dikonfirmasi. Rencana yang lewat batas tidak
        bisa diperpanjang.
      </p>
      <p className="batch-confirm-live" role="status" aria-live="polite">
        {results ? `${okCount} dari ${results.length} rencana berhasil diperpanjang.` : ''}
      </p>
    </Dialog>
  )
}
