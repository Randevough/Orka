import { Button, Icon } from '../../components/ui'
import type { InlineConflictResult } from './inlineConflict'

// Dua varian: blokir (harus diubah) dan peringatan (tetap bisa disimpan). Hasil bebas hanya info.
export function InlineConflictBanner({
  result,
  showVerifiedContact,
  onContactPreview,
  onChangeSlot,
  onDetachRoom,
  onRetry,
}: {
  result: InlineConflictResult
  showVerifiedContact: boolean
  onContactPreview?: (orgName: string) => void
  onChangeSlot?: () => void
  onDetachRoom?: () => void
  onRetry?: () => void
}) {
  const variant = result.blocked
    ? 'blocker'
    : result.kind === 'pending' || result.kind === 'error'
      ? 'warning'
      : 'info'
  const toneClass =
    variant === 'blocker'
      ? 'inline-conflict-banner--danger'
      : variant === 'warning'
        ? 'inline-conflict-banner--warning'
        : ''

  return (
    <div
      className={`inline-conflict-banner ${toneClass}`}
      data-variant={variant}
      role={result.blocked ? 'alert' : 'status'}
      aria-live="polite"
    >
      <Icon name={variant === 'info' ? 'info' : 'warning'} />
      <div>
        <strong>
          {variant === 'blocker'
            ? 'Tidak bisa disimpan: '
            : variant === 'warning'
              ? 'Perlu dicek: '
              : ''}
          {result.title}
        </strong>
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
        {(variant === 'blocker' && (onChangeSlot || onDetachRoom)) || result.kind === 'error' ? (
          <div className="inline-conflict-actions">
            {result.kind === 'error' && onRetry && <Button onClick={onRetry}>Cek lagi</Button>}
            {variant === 'blocker' && onChangeSlot && (
              <Button onClick={onChangeSlot}>Ganti slot</Button>
            )}
            {(variant === 'blocker' || result.kind === 'error') && onDetachRoom && (
              <Button onClick={onDetachRoom}>Lepas ruangan</Button>
            )}
          </div>
        ) : null}
      </div>
    </div>
  )
}
