import React, { useEffect, useId, useRef, useState } from 'react'
import type { FloatingActionButtonProps, FABSpeedDialAction } from './FloatingActionButton.types'
import { buildClassName } from '../../utils/build-classname'
import { useLabels } from '../LabelsProvider'

export function FloatingActionButton({
  icon,
  activeIcon,
  label,
  collapsed = false,
  variant = 'primary',
  size = 'md',
  position = 'bottom-right',
  speedDialActions,
  isOpen: externalIsOpen,
  onToggle,
  disabled = false,
  onClick,
  'aria-label': ariaLabel,
  containerClass = '',
  className = '',
}: FloatingActionButtonProps) {
  const labels = useLabels()
  const [internalIsOpen, setInternalIsOpen] = useState(false)

  const isSpeedDial = Array.isArray(speedDialActions) && speedDialActions.length > 0
  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen
  const mainRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  const setOpen = (next: boolean) => {
    setInternalIsOpen(next)
    onToggle?.(next)
  }
  const toggleOpen = () => setOpen(!isOpen)

  // Open: focus goes to the first action, and Escape closes the menu with
  // focus back on the button that opened it.
  useEffect(() => {
    if (!isSpeedDial || !isOpen) return
    menuRef.current?.querySelector<HTMLButtonElement>('button:not([disabled])')?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setInternalIsOpen(false)
      onToggle?.(false)
      mainRef.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isSpeedDial, isOpen, onToggle])

  const handleMainClick = () => {
    if (disabled) return
    if (isSpeedDial) {
      toggleOpen()
    } else {
      onClick?.()
    }
  }

  const handleSubActionClick = (action: FABSpeedDialAction) => {
    if (action.disabled) return
    action.onClick?.()
    setOpen(false)
  }

  const positionClasses = {
    'bottom-right': 'fixed bottom-6 right-6 z-40',
    'bottom-left': 'fixed bottom-6 left-6 z-40',
    'bottom-center': 'fixed bottom-6 left-1/2 -translate-x-1/2 z-40',
    inline: 'relative inline-flex z-10',
  }[position]

  const variantClasses = {
    primary: 'bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/30',
    secondary:
      'bg-surface-raised hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-100 border border-line shadow-lg',
    danger: 'bg-red-600 hover:bg-red-700 active:bg-red-800 text-white shadow-lg shadow-red-600/30',
    // Lighter with an edge in dark mode, or it disappears into a dark page.
    dark: 'bg-gray-900 hover:bg-black active:bg-black dark:bg-gray-700 dark:hover:bg-gray-600 dark:active:bg-gray-600 dark:border dark:border-gray-500 text-white shadow-lg shadow-gray-900/40',
  }[variant]

  const extended = Boolean(label) && !collapsed
  const sizeClasses = {
    sm: extended ? 'px-3.5 py-2 text-xs gap-2 rounded-full' : 'p-2.5 text-xs rounded-full',
    md: extended ? 'px-5 py-3 text-sm gap-2.5 rounded-full' : 'p-3.5 text-sm rounded-full',
    lg: extended ? 'px-6 py-4 text-base gap-3 rounded-full' : 'p-4 text-base rounded-full',
  }[size]

  return (
    <div className={buildClassName(positionClasses, containerClass)} data-testid="fab-container">
      {/* Speed Dial Backdrop Overlay */}
      {isSpeedDial && isOpen && (
        <div
          className="fixed inset-0 bg-black/25 backdrop-blur-xs z-30 transition-opacity duration-200"
          onClick={() => toggleOpen()}
          data-testid="fab-backdrop"
        />
      )}

      {/* Speed Dial Sub-Actions List */}
      {isSpeedDial && (
        <div
          ref={menuRef}
          id={menuId}
          // Closed, the actions are only faded out, so hide them from Tab and
          // screen readers too.
          aria-hidden={!isOpen || undefined}
          className={buildClassName(
            'absolute bottom-full mb-3 flex flex-col gap-2.5 z-40 transition-all duration-200 origin-bottom',
            position === 'bottom-left'
              ? 'items-start left-0'
              : position === 'bottom-center'
                ? 'items-center left-1/2 -translate-x-1/2'
                : 'items-end right-0',
            isOpen
              ? 'scale-100 opacity-100 pointer-events-auto'
              : 'scale-90 opacity-0 pointer-events-none',
            // Reduce motion: fades without the zoom. Not REDUCED_MOTION_FADE: bottom-center centres
            // the menu with a translate.
            'motion-reduce:scale-100',
          )}
          data-testid="fab-speed-dial-menu"
        >
          {speedDialActions.map((action) => {
            const isDanger = action.theme === 'danger'
            const isPrimary = action.theme === 'primary'

            return (
              <button
                key={action.id}
                type="button"
                disabled={action.disabled}
                tabIndex={isOpen ? undefined : -1}
                onClick={() => handleSubActionClick(action)}
                className={buildClassName(
                  'flex items-center gap-2.5 py-2 px-3.5 rounded-full text-xs font-semibold shadow-md transition-all duration-150 cursor-pointer group',
                  action.disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
                  !action.disabled &&
                    (isDanger
                      ? 'bg-red-600 text-white hover:bg-red-700'
                      : isPrimary
                        ? 'bg-primary text-white hover:bg-primary-hover'
                        : 'bg-surface-raised text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 border border-line'),
                )}
                data-testid={`fab-action-${action.id}`}
              >
                <span className="text-sm">{action.icon}</span>
                <span className="whitespace-nowrap">{action.label}</span>
              </button>
            )
          })}
        </div>
      )}

      {/* Primary Floating Action Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={handleMainClick}
        aria-label={ariaLabel || (typeof label === 'string' ? label : labels.floatingAction)}
        ref={mainRef}
        aria-expanded={isSpeedDial ? isOpen : undefined}
        aria-controls={isSpeedDial ? menuId : undefined}
        className={buildClassName(
          'inline-flex items-center justify-center font-semibold transition-all duration-200 cursor-pointer select-none z-40 active:scale-95',
          disabled && 'opacity-50 cursor-not-allowed pointer-events-none shadow-none',
          variantClasses,
          sizeClasses,
          className,
        )}
        data-testid="fab-button"
      >
        <span
          className={buildClassName('transition-transform duration-200', isOpen && 'rotate-45')}
        >
          {isOpen && activeIcon ? activeIcon : icon}
        </span>
        {label && (
          // Folds to nothing when collapsed, rather than unmounting, so the width animates.
          <span
            aria-hidden={collapsed || undefined}
            className={buildClassName(
              'overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-200 motion-reduce:transition-none',
              collapsed ? 'max-w-0 opacity-0' : 'max-w-48 opacity-100',
            )}
          >
            {label}
          </span>
        )}
      </button>
    </div>
  )
}

FloatingActionButton.displayName = 'FloatingActionButton'
