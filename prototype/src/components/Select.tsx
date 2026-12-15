import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './ui'

export type SelectOption = { value: string; label: string; icon?: ReactNode; description?: string }

export function Select({
  id,
  label,
  value,
  onChange,
  options,
  className = '',
}: {
  id?: string
  label: string
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  className?: string
}) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const listboxId = useId()
  const [open, setOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(() =>
    Math.max(
      0,
      options.findIndex((o) => o.value === value),
    ),
  )
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null)
  const [coords, setCoords] = useState<{
    top: number
    left: number
    minWidth: number
    origin: string
  } | null>(null)

  const selectedOption = options.find((o) => o.value === value) ?? options[0]

  const updatePosition = useCallback(() => {
    const el = triggerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const viewportW = window.innerWidth
    const viewportH = window.innerHeight
    const estHeight = Math.min(320, options.length * 48 + 20)
    const spaceBelow = viewportH - rect.bottom - 12
    const openUp = spaceBelow < estHeight && rect.top > spaceBelow
    const minWidth = Math.max(rect.width, 180)
    const maxLeft = Math.max(12, viewportW - Math.min(minWidth, 340) - 12)
    const left = Math.max(12, Math.min(rect.left, maxLeft))
    const top = openUp
      ? Math.max(12, rect.top - Math.min(estHeight, rect.top - 12) - 6)
      : rect.bottom + 6
    setCoords({
      top,
      left,
      minWidth,
      origin: openUp ? 'bottom left' : 'top left',
    })
  }, [options.length])

  const closeMenu = useCallback((returnFocus = false) => {
    setOpen(false)
    if (returnFocus) {
      triggerRef.current?.focus()
    }
  }, [])

  const openMenu = useCallback(
    (initialIndex?: number) => {
      const idx =
        initialIndex ??
        Math.max(
          0,
          options.findIndex((o) => o.value === value),
        )
      setHighlightedIndex(idx)
      setPortalTarget(
        (triggerRef.current?.closest('dialog') as HTMLElement | null) ?? document.body,
      )
      updatePosition()
      setOpen(true)
    },
    [options, updatePosition, value],
  )

  useLayoutEffect(() => {
    if (!open) return
    updatePosition()
    const onResizeOrScroll = () => updatePosition()
    window.addEventListener('resize', onResizeOrScroll)
    window.addEventListener('scroll', onResizeOrScroll, true)
    return () => {
      window.removeEventListener('resize', onResizeOrScroll)
      window.removeEventListener('scroll', onResizeOrScroll, true)
    }
  }, [open, updatePosition])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (target && (triggerRef.current?.contains(target) || panelRef.current?.contains(target))) {
        return
      }
      closeMenu(false)
    }
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        closeMenu(true)
      }
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('keydown', onKeyDown, true)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('keydown', onKeyDown, true)
    }
  }, [open, closeMenu])

  const selectAt = (index: number) => {
    const opt = options[index]
    if (!opt) return
    onChange(opt.value)
    closeMenu(true)
  }

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        openMenu()
      } else {
        setHighlightedIndex((prev) =>
          event.key === 'ArrowDown'
            ? (prev + 1) % options.length
            : (prev - 1 + options.length) % options.length,
        )
      }
      return
    }
    if (event.key === 'Home' && open) {
      event.preventDefault()
      setHighlightedIndex(0)
      return
    }
    if (event.key === 'End' && open) {
      event.preventDefault()
      setHighlightedIndex(options.length - 1)
      return
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (!open) {
        openMenu()
      } else {
        selectAt(highlightedIndex)
      }
      return
    }
    if (event.key === 'Tab' && open) {
      closeMenu(false)
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        data-state={open ? 'open' : 'closed'}
        className={`custom-select ${className}`}
        onClick={() => (open ? closeMenu(false) : openMenu())}
        onKeyDown={handleTriggerKeyDown}
      >
        <span>{selectedOption?.label ?? ''}</span>
        <span aria-hidden="true">
          <Icon name="down" />
        </span>
      </button>
      {open &&
        portalTarget &&
        coords &&
        createPortal(
          <div
            ref={panelRef}
            id={listboxId}
            role="listbox"
            aria-label={label}
            className="select-panel"
            style={{
              top: coords.top,
              left: coords.left,
              minWidth: coords.minWidth,
              transformOrigin: coords.origin,
            }}
          >
            <div className="select-viewport">
              {options.map((option, index) => {
                const isSelected = option.value === value
                const isHighlighted = index === highlightedIndex
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    data-state={isSelected ? 'checked' : 'unchecked'}
                    data-highlighted={isHighlighted ? '' : undefined}
                    className="select-option"
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onClick={() => selectAt(index)}
                  >
                    {option.icon && (
                      <span className="select-option-icon" aria-hidden="true">
                        {option.icon}
                      </span>
                    )}
                    <span className="select-option-copy">
                      <span>{option.label}</span>
                      {option.description && (
                        <span className="select-option-description">{option.description}</span>
                      )}
                    </span>
                    {isSelected && (
                      <span className="select-check" aria-hidden="true">
                        <Icon name="check" />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>,
          portalTarget,
        )}
    </>
  )
}
