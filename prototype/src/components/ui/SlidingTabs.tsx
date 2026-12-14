import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Icon } from '../ui'

export type SlidingTabOption<T extends string> = {
  value: T
  label: string
  icon?: 'grid' | 'clock' | 'calendar' | 'list' | 'room' | 'settings'
}

export function SlidingTabs<T extends string>({
  label,
  value,
  options,
  onChange,
  className = '',
}: {
  label: string
  value: T
  options: readonly SlidingTabOption<T>[]
  onChange: (value: T) => void
  className?: string
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null)

  const measure = useCallback(() => {
    const activeEl = buttonRefs.current[value]
    if (!activeEl) return
    setIndicator({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
    })
  }, [value])

  useLayoutEffect(() => {
    measure()
  }, [measure, options.length])

  useEffect(() => {
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])

  return (
    <div ref={containerRef} className={`sliding-tabs ${className}`} role="group" aria-label={label}>
      {indicator && indicator.width > 0 && (
        <span
          className="sliding-tabs-indicator"
          aria-hidden="true"
          style={{
            width: `${indicator.width}px`,
            transform: `translateX(${indicator.left}px)`,
          }}
        />
      )}
      {options.map((option) => (
        <button
          key={option.value}
          ref={(el) => {
            buttonRefs.current[option.value] = el
          }}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.icon && <Icon name={option.icon} />}
          {option.label}
        </button>
      ))}
    </div>
  )
}
