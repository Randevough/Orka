import { useLocation } from 'react-router'
import { OverflowMenu } from './ui/OverflowMenu'
import { useToast } from '../lib/toast-context'
import { buildShareUrl } from '../lib/whatsapp'
import { shareablePath } from '../lib/url-state'

// Bagikan tampilan publik: hanya path + filter/periode/tampilan, tanpa data akun.
export function ShareMenu({ summary, target }: { summary: string; target?: string }) {
  const location = useLocation()
  const { showToast } = useToast()
  const url = `${window.location.origin}${target ?? shareablePath(location.pathname, location.search)}`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      showToast('Tautan disalin', 'success')
    } catch {
      showToast('Tautan tidak bisa disalin otomatis. Salin dari bilah alamat.', 'warning')
    }
  }

  const shareWhatsApp = () => {
    window.open(buildShareUrl(`${summary}\n${url}`), '_blank', 'noopener,noreferrer')
  }

  return (
    <OverflowMenu
      label="Bagikan"
      triggerText="Bagikan"
      icon="share"
      items={[
        { label: 'Salin tautan', onSelect: () => void copy() },
        { label: 'Bagikan ke WhatsApp', onSelect: shareWhatsApp },
      ]}
    />
  )
}
