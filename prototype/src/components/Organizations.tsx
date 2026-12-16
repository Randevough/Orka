import { useState } from 'react'
import { organizations } from './organizations-data'
import type { OrgId } from './organizations-data'

export function OrgLogo({
  id,
  label = false,
  forceFallback = false,
}: {
  id: OrgId
  label?: boolean
  forceFallback?: boolean
}) {
  const org = organizations[id]
  const [failed, setFailed] = useState(false)
  return (
    <span
      className={`org-logo org-${org.color} ${forceFallback || failed ? '' : 'org-logo--brand'}`}
      role={label ? 'img' : undefined}
      aria-label={label ? `${org.name}, logo contoh` : undefined}
      aria-hidden={label ? undefined : true}
    >
      {forceFallback || failed ? (
        <span>{org.initials}</span>
      ) : (
        <img src={org.logo} alt="" onError={() => setFailed(true)} />
      )}
    </span>
  )
}

export function OrgStack({
  ids,
  limit = 4,
  fallback = false,
}: {
  ids: OrgId[]
  limit?: number
  fallback?: boolean
}) {
  if (!ids.length) return null
  return (
    <span
      className="org-stack"
      role="img"
      aria-label={`Penyelenggara contoh: ${ids.map((id) => organizations[id].name).join(', ')}`}
    >
      {ids.slice(0, limit).map((id) => (
        <OrgLogo key={id} id={id} forceFallback={fallback} />
      ))}
      {ids.length > limit && (
        <span className="org-overflow" aria-hidden="true">
          +{ids.length - limit}
        </span>
      )}
    </span>
  )
}
