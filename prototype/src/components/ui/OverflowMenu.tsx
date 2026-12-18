import { useEffect, useId, useRef, useState } from 'react'
import type { ComponentProps } from 'react'
import { Button, Icon } from '../ui'

export type OverflowMenuItem = {
  label: string
  danger?: boolean
  onSelect: () => void
}

export function OverflowMenu({
  label,
  items,
  triggerText,
  icon = 'ellipsis',
}: {
  label: string
  items: OverflowMenuItem[]
  triggerText?: string
  icon?: ComponentProps<typeof Icon>['name']
}) {
  const [open, setOpen] = useState(false)
  const [pendingFocusIndex, setPendingFocusIndex] = useState<number>(0)
  const wrapRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    const targetIdx = Math.max(0, Math.min(items.length - 1, pendingFocusIndex))
    itemRefs.current[targetIdx]?.focus()
  }, [open, pendingFocusIndex, items.length])

  useEffect(() => {
    if (!open) return
    const handlePointerDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        event.preventDefault()
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown, true)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown, true)
    }
  }, [open])

  if (!items.length) return null

  const openMenuAt = (index: number) => {
    setPendingFocusIndex(index)
    setOpen(true)
  }

  return (
    <div ref={wrapRef} className="overflow-menu-wrap">
      <Button
        ref={triggerRef}
        variant="ghost"
        className="overflow-menu-trigger"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => {
          if (open) setOpen(false)
          else openMenuAt(0)
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault()
            openMenuAt(0)
          } else if (event.key === 'ArrowUp') {
            event.preventDefault()
            openMenuAt(items.length - 1)
          }
        }}
      >
        <Icon name={icon} />
        {triggerText}
      </Button>
      {open && (
        <div
          id={menuId}
          className="overflow-menu-popover"
          role="menu"
          aria-label={label}
          onKeyDown={(event) => {
            const currentIndex = itemRefs.current.findIndex((el) => el === document.activeElement)
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              const next = currentIndex < 0 ? 0 : (currentIndex + 1) % items.length
              itemRefs.current[next]?.focus()
            } else if (event.key === 'ArrowUp') {
              event.preventDefault()
              const prev =
                currentIndex < 0
                  ? items.length - 1
                  : (currentIndex - 1 + items.length) % items.length
              itemRefs.current[prev]?.focus()
            } else if (event.key === 'Home') {
              event.preventDefault()
              itemRefs.current[0]?.focus()
            } else if (event.key === 'End') {
              event.preventDefault()
              itemRefs.current[items.length - 1]?.focus()
            } else if (event.key === 'Tab') {
              setOpen(false)
            }
          }}
        >
          {items.map((item, idx) => (
            <button
              key={item.label}
              ref={(node) => {
                itemRefs.current[idx] = node
              }}
              type="button"
              role="menuitem"
              tabIndex={-1}
              className={`overflow-menu-item ${item.danger ? 'overflow-menu-item--danger' : ''}`}
              onClick={() => {
                setOpen(false)
                item.onSelect()
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
