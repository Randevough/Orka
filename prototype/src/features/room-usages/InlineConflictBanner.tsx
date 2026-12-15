import { Icon } from '../../components/ui'
import type { InlineConflictResult } from './inlineConflict'

export function InlineConflictBanner({
  result,
  showVerifiedContact,
  onContactPreview,
}: {
  result: InlineConflictResult
  showVerifiedContact: boolean
  onContactPreview?: (orgName: string) => void
}) {
  const toneClass =
    result.kind === 'approved' || result.kind === 'closed' || result.kind === 'invalid'
      ? 'inline-conflict-banner--danger'
      : result.kind === 'pending'
        ? 'inline-conflict-banner--warning'
        : ''

  return (
    <div
      className={`inline-conflict-banner ${toneClass}`}
      role={result.blocked ? 'alert' : 'status'}
      aria-live="polite"
    >
      <Icon name={result.kind === 'free' ? 'info' : 'warning'} />
      <div>
        <strong>{result.title}</strong>
        <p>{result.detail}</p>
        {showVerifiedContact && result.waContactLabel && result.orgName && (
          <button
            type="button"
            className="wa-inline-link"
            onClick={() => onContactPreview?.(result.orgName!)}
          >
            {result.waContactLabel}
          </button>
        )}
      </div>
    </div>
  )
}
