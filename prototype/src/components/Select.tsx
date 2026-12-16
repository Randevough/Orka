import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './ui'

export type SelectOption = {
  value: string
  label: string
  icon?: ReactNode
  description?: string
  statusBadge?: string
}

export function Select({
  id,
  label,
  value,
  onChange,
  options,
  className = '',
  searchable = false,
  searchPlaceholder = 'Cari…',
  emptyText = 'Tidak ditemukan',
}: {
  id?: string
  label: string
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  className?: string
  searchable?: boolean
  searchPlaceholder?: string
  emptyText?: string
}) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const listboxId = useId()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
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
  const normalizedQuery = query.trim().toLowerCase()
  const visibleOptions =
    searchable && normalizedQuery
      ? options.filter(
          (o) =>
            o.label.toLowerCase().includes(normalizedQuery) ||
            (o.description?.toLowerCase().includes(normalizedQuery) ?? false) ||
            (o.statusBadge?.toLowerCase().includes(normalizedQuery) ?? false),
        )
      : options

  const updatePosition = useCallback(() => {
    const el = triggerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const viewportW = window.innerWidth
    const viewportH = window.innerHeight
    const estHeight = Math.min(340, options.length * 48 + (searchable ? 68 : 20))
    const spaceBelow = viewportH - rect.bottom - 12
    const openUp = spaceBelow < estHeight && rect.top > spaceBelow
    const minWidth = Math.max(rect.width, searchable ? 256 : 180)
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
  }, [options.length, searchable])

  const closeMenu = useCallback((returnFocus = false) => {
    setOpen(false)
    setQuery('')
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
      setQuery('')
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
    if (!open || !searchable) return
    searchInputRef.current?.focus()
  }, [open, searchable])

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

  const selectOption = (opt: SelectOption | undefined) => {
    if (!opt) return
    onChange(opt.value)
    closeMenu(true)
  }

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        openMenu()
      } else if (visibleOptions.length > 0) {
        setHighlightedIndex((prev) =>
          event.key === 'ArrowDown'
            ? (prev + 1) % visibleOptions.length
            : (prev - 1 + visibleOptions.length) % visibleOptions.length,
        )
      }
      return
    }
    if (event.key === 'Home' && open && visibleOptions.length > 0) {
      event.preventDefault()
      setHighlightedIndex(0)
      return
    }
    if (event.key === 'End' && open && visibleOptions.length > 0) {
      event.preventDefault()
      setHighlightedIndex(visibleOptions.length - 1)
      return
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (!open) {
        openMenu()
      } else {
        selectOption(visibleOptions[highlightedIndex])
      }
      return
    }
    if (event.key === 'Tab' && open) {
      closeMenu(false)
    }
  }

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (visibleOptions.length === 0) return
      setHighlightedIndex((prev) =>
        event.key === 'ArrowDown'
          ? (prev + 1) % visibleOptions.length
          : (prev - 1 + visibleOptions.length) % visibleOptions.length,
      )
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      selectOption(visibleOptions[highlightedIndex] ?? visibleOptions[0])
      return
    }
    if (event.key === 'Tab') {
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
            className={`select-panel ${searchable ? 'select-panel--searchable' : ''}`}
            style={{
              top: coords.top,
              left: coords.left,
              minWidth: coords.minWidth,
              transformOrigin: coords.origin,
            }}
          >
            {searchable && (
              <div className="select-search-wrap">
                <input
                  ref={searchInputRef}
                  type="search"
                  className="select-search-input"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setHighlightedIndex(0)
                  }}
                  onKeyDown={handleSearchKeyDown}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                />
              </div>
            )}
            <div id={listboxId} role="listbox" aria-label={label} className="select-viewport">
              {visibleOptions.length === 0 ? (
                <div className="select-empty" role="status">
                  {emptyText}
                </div>
              ) : (
                visibleOptions.map((option, index) => {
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
                      onClick={() => selectOption(option)}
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
                      {option.statusBadge && (
                        <span className="select-option-status">{option.statusBadge}</span>
                      )}
                      {isSelected && (
                        <span className="select-check" aria-hidden="true">
                          <Icon name="check" />
                        </span>
                      )}
                    </button>
                  )
                })
              )}
            </div>
          </div>,
          portalTarget,
        )}
    </>
  )
}
