import { Dialog } from '../../components/ui'
import { useAccess } from '../../app/access-context'
import { FreeRoomFinder } from './FreeRoomFinder'
import type { FinderPick } from './FreeRoomFinder'

export function FinderDialog({
  initial,
  onPick,
  onClose,
}: {
  initial: { date: string; start: string; end: string }
  onPick: (pick: FinderPick) => void
  onClose: () => void
}) {
  const { account } = useAccess()
  return (
    <Dialog
      title="Cari ruangan kosong"
      description="Isi tanggal dan jam, lalu pilih ruangan yang cocok."
      onClose={onClose}
    >
      <FreeRoomFinder initial={initial} canPick={account === 'active'} onPick={onPick} />
    </Dialog>
  )
}
