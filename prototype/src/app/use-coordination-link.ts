import { useAccess } from './access-context'
import { accessStateOf, projectWhatsAppUrl } from '../lib/whatsapp'

// Tautan WhatsApp koordinasi: undefined untuk publik, akun belum aktif, ormawa sendiri,
// atau ormawa tanpa kontak yang disetujui. Nomor tidak pernah ditampilkan.
export function useCoordinationLink(): (orgId: string, text: string) => string | undefined {
  const { account } = useAccess()
  const access = accessStateOf(account)
  return (orgId, text) => projectWhatsAppUrl(access, orgId, text)
}
