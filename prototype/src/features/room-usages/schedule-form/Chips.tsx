import { Icon } from '../../../components/ui'

export type ChipDef = { id: string; label: string; active: boolean; disabledReason?: string }

export function OptionChips({
  chips,
  onToggle,
}: {
  chips: ChipDef[]
  onToggle: (id: string) => void
}) {
  return (
    <div className="option-chips" role="group" aria-label="Tambahkan detail opsional">
      {chips.map((chip) => (
        <button
          type="button"
          key={chip.id}
          className="option-chip"
          aria-pressed={chip.active}
          disabled={Boolean(chip.disabledReason)}
          title={chip.disabledReason}
          onClick={() => onToggle(chip.id)}
        >
          <Icon name={chip.active ? 'check' : 'plus'} />
          {chip.label}
        </button>
      ))}
    </div>
  )
}
