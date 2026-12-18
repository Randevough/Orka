import { useCoordinationLink } from '../app/use-coordination-link'

// Tombol "Chat WhatsApp <Ormawa>" hanya untuk Pengurus yang sudah masuk.
export function CoordinationLink({
  orgId,
  orgName,
  message,
}: {
  orgId: string
  orgName: string
  message: string
}) {
  const build = useCoordinationLink()
  const href = build(orgId, message)
  if (!href) return null
  return (
    <a className="wa-inline-link" href={href} target="_blank" rel="noopener noreferrer">
      Chat WhatsApp {orgName}
    </a>
  )
}
