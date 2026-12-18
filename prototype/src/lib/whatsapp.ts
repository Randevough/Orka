import { WHATSAPP_CONTACT_FIXTURES } from './contracts'
import type { AccessState, AccountPreview, Id } from './contracts'

const DIGITS = /^[1-9][0-9]{1,14}$/

export function buildWhatsAppUrl(phoneDigits: string, text: string): string | null {
  if (!DIGITS.test(phoneDigits)) return null
  return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(text)}`
}

// X6: ringkasan tanpa nomor.
export function buildShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}

export function isSafeWhatsAppUrl(value: string): boolean {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return false
  }
  if (url.origin !== 'https://wa.me' || url.username || url.password || url.hash) return false
  const segments = url.pathname.split('/').filter(Boolean)
  if (segments.length !== 1 || !DIGITS.test(segments[0])) return false
  const texts = url.searchParams.getAll('text')
  return texts.length === 1 && texts[0].length > 0 && [...url.searchParams.keys()].length === 1
}

// Hanya Pengurus aktif, organisasi tujuan berbeda, dan sudah memberi persetujuan.
export function projectWhatsAppUrl(
  access: AccessState,
  targetOrgId: Id,
  text: string,
): string | undefined {
  if (access.status !== 'active' || access.role !== 'pengurus') return undefined
  if (access.orgId === targetOrgId) return undefined
  const contact = WHATSAPP_CONTACT_FIXTURES.find((c) => c.orgId === targetOrgId)
  if (!contact || !contact.consent) return undefined
  return buildWhatsAppUrl(contact.phoneDigits, text) ?? undefined
}

// Pratinjau akun di prototipe dipetakan ke status akses; 'active' adalah Pengurus Hima A.
export function accessStateOf(account: AccountPreview): AccessState {
  switch (account) {
    case 'public':
      return { status: 'public' }
    case 'unverified':
    case 'revoked':
      return { status: account, accountId: 'preview-account' }
    case 'admin':
      return { status: 'active', role: 'admin', accountId: 'preview-admin' }
    case 'active':
      return { status: 'active', role: 'pengurus', accountId: 'preview-account', orgId: 'hima' }
  }
}
