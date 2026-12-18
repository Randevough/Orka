import { organizations } from './organizations-data'
import type { OrgId } from './organizations-data'

export function OrgLogo({ id, label = false }: { id: OrgId; label?: boolean }) {
  const org = organizations[id]
  return (
    <span
      className={`org-logo org-${org.color}`}
      role={label ? 'img' : undefined}
      aria-label={label ? `${org.name}, monogram ${org.initials}` : undefined}
      aria-hidden={label ? undefined : true}
    >
      <span>{org.initials}</span>
    </span>
  )
}

export function OrgStack({ ids, limit = 4 }: { ids: OrgId[]; limit?: number }) {
  if (!ids.length) return null
  return (
    <span
      className="org-stack"
      role="img"
      aria-label={`Penyelenggara: ${ids.map((id) => organizations[id].name).join(', ')}`}
    >
      {ids.slice(0, limit).map((id) => (
        <OrgLogo key={id} id={id} />
      ))}
      {ids.length > limit && (
        <span className="org-overflow" aria-hidden="true">
          +{ids.length - limit}
        </span>
      )}
    </span>
  )
}
