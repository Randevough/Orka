import { useId } from 'react'
import { motion } from 'motion/react'
import { Icon } from '../ui'

export type SlidingTabOption<T extends string> = {
  value: T
  label: string
  icon?: 'grid' | 'clock' | 'calendar' | 'list' | 'room' | 'settings'
  count?: number
}

export function SlidingTabs<T extends string>({
  label,
  value,
  options,
  onChange,
  className = '',
  layoutId,
}: {
  label: string
  value: T
  options: readonly SlidingTabOption<T>[]
  onChange: (value: T) => void
  className?: string
  layoutId?: string
}) {
  const fallbackId = useId()
  const pillId = layoutId ?? `sliding-pill-${fallbackId}`

  return (
    <div className={`sliding-tabs ${className}`} role="group" aria-label={label}>
      {options.map((option) => {
        const isActive = value === option.value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
          >
            {isActive && (
              <motion.span
                layoutId={pillId}
                className="sliding-tabs-indicator"
                aria-hidden="true"
                transition={{ type: 'spring', stiffness: 460, damping: 34, mass: 0.85 }}
              />
            )}
            <span className="sliding-tabs-label">
              {option.icon && <Icon name={option.icon} />}
              {option.label}
              {option.count !== undefined && option.count > 0 && (
                <span className="sliding-tabs-count">{option.count}</span>
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}
