import React, { useEffect, useRef, useState } from 'react'
import type { MobileHeaderProps, MobileHeaderAction } from './MobileHeader.types'
import { buildClassName } from '../../utils/build-classname'
import { TOUCH_TARGET_CLASS } from '../../utils/touch-target'
import { ActionSheet } from '../ActionSheet'
import { useLabels } from '../LabelsProvider'

function ChevronLeftIcon() {
  return (
    <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg className="size-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
      />
    </svg>
  )
}

function MoreIcon() {
  return (
    <svg className="size-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="5" r="1.75" />
      <circle cx="12" cy="12" r="1.75" />
      <circle cx="12" cy="19" r="1.75" />
    </svg>
  )
}

function ClearIcon() {
  return (
    <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  )
}

export function MobileHeader({
  title,
  titleAs: TitleElement = 'div',
  subtitle,
  titleAlign = 'center',
  onBack,
  backLabel: backLabelProp,
  leading,
  actions,
  maxVisibleActions,
  overflowLabel: overflowLabelProp,
  trailing,
  searchable = false,
  searchValue: externalSearchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  sticky = true,
  transparent = false,
  bottomSlot,
  className = '',
}: MobileHeaderProps) {
  const labels = useLabels()
  const backLabel = backLabelProp ?? labels.back
  const overflowLabel = overflowLabelProp ?? labels.moreActions
  const [isSearchActive, setIsSearchActive] = useState(false)
  const searchToggleRef = useRef<HTMLButtonElement>(null)
  // Leaving search puts focus back on the search button, rather than losing
  // it to the page when the search field goes away.
  const closingSearch = useRef(false)
  const closeSearch = () => {
    closingSearch.current = true
    setIsSearchActive(false)
  }
  useEffect(() => {
    if (!isSearchActive && closingSearch.current) {
      closingSearch.current = false
      searchToggleRef.current?.focus()
    }
  }, [isSearchActive])
  const [internalSearchValue, setInternalSearchValue] = useState('')
  const [isOverflowOpen, setIsOverflowOpen] = useState(false)
  const hasLeadingSlot = Boolean(onBack || leading) || titleAlign === 'center'

  // The overflow button takes one of the visible slots.
  const allActions = actions ?? []
  const shouldOverflow = maxVisibleActions !== undefined && allActions.length > maxVisibleActions
  const visibleActions = shouldOverflow
    ? allActions.slice(0, Math.max(maxVisibleActions - 1, 0))
    : allActions
  const overflowActions = shouldOverflow ? allActions.slice(visibleActions.length) : []

  const searchValue = externalSearchValue !== undefined ? externalSearchValue : internalSearchValue

  const handleSearchInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setInternalSearchValue(val)
    onSearchChange?.(val)
  }

  const handleClearSearch = () => {
    setInternalSearchValue('')
    onSearchChange?.('')
  }

  return (
    <header
      className={buildClassName(
        'w-full transition-colors select-none z-30',
        sticky && 'sticky top-0',
        transparent
          ? 'bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-line-muted'
          : 'bg-surface border-b border-line shadow-xs',
        'pt-[env(safe-area-inset-top,0px)]',
        className,
      )}
      data-testid="mobile-header"
    >
      {/* Main Header Row: 64px, the height of a standard phone top bar, so a
          title and a subtitle line both have room. */}
      <div className="h-16 px-4 flex items-center justify-between gap-2 relative">
        {/* Search Mode Header View */}
        {searchable && isSearchActive ? (
          <div
            className="flex-1 flex items-center gap-2"
            data-testid="mobile-header-search-container"
          >
            <div className="relative flex-1 flex items-center">
              <span className="absolute left-3 pointer-events-none">
                <SearchIcon />
              </span>
              <input
                type="text"
                value={searchValue}
                onChange={handleSearchInput}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder || labels.search}
                enterKeyHint="search"
                onKeyDown={(event) => {
                  if (event.key === 'Escape') closeSearch()
                }}
                autoFocus
                // 16px text: iOS zooms the page into any field with smaller text.
                className="w-full pl-9 pr-8 py-2 text-base bg-surface-sunken text-gray-900 dark:text-white placeholder:text-subtle rounded-full border border-transparent focus:border-focus-ring focus:outline-hidden transition-all"
                data-testid="mobile-header-search-input"
              />
              {searchValue && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label={labels.clearSearch}
                  className="absolute right-2.5 p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                >
                  <ClearIcon />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={closeSearch}
              className="text-xs font-semibold text-primary-fg px-2 py-1.5 rounded-lg hover:bg-primary-subtle cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : (
          <>
            {/* Left Leading / Back Section. Omitted for a left-aligned title with nothing
                before it, so the title lines up with the page content; kept for a centred
                title, where the empty slot balances the actions. */}
            {hasLeadingSlot && (
              <div
                className={buildClassName(
                  'flex items-center gap-1 shrink-0 z-10',
                  // A Back button is its own 40px target; reserve the width only for other content.
                  !onBack && 'min-w-[40px]',
                )}
                data-testid="mobile-header-leading"
              >
                {onBack ? (
                  <button
                    type="button"
                    onClick={onBack}
                    aria-label={backLabel}
                    // 40px tall, hanging into the row padding: the chevron sits on the content
                    // edge, with no right padding, so the title follows ~10px after it. On touch
                    // screens the tap layer makes it 44px.
                    className={buildClassName(
                      'relative flex min-h-10 min-w-8 items-center justify-start gap-0.5 pl-2.5 pr-0 sm:pr-2 -ml-2.5 text-primary-fg rounded-xl transition-colors cursor-pointer',
                      TOUCH_TARGET_CLASS,
                    )}
                    data-testid="mobile-header-back-btn"
                  >
                    <ChevronLeftIcon />
                    <span className="text-xs font-semibold hidden sm:inline">{backLabel}</span>
                  </button>
                ) : (
                  leading
                )}
              </div>
            )}

            {/* Title & Subtitle Section */}
            <div
              className={buildClassName(
                'flex-1 min-w-0',
                // The row's gap already separates a left title from a leading element;
                // a centred title keeps even padding.
                titleAlign === 'center' ? 'px-2' : 'pr-2',
                titleAlign === 'center'
                  ? 'absolute inset-x-12 text-center pointer-events-none flex flex-col items-center justify-center'
                  : 'text-left',
              )}
            >
              {title && (
                <TitleElement
                  className="m-0 text-lg leading-6 font-semibold text-gray-900 dark:text-white truncate pointer-events-auto"
                  data-testid="mobile-header-title"
                >
                  {title}
                </TitleElement>
              )}
              {subtitle && (
                <div
                  // Clipped sideways only (still ending in …), so a control in the
                  // subtitle, like a switcher, can have a tap area taller than the line.
                  className="text-[13px] leading-5 text-gray-500 dark:text-gray-400 whitespace-nowrap text-ellipsis overflow-x-clip pointer-events-auto"
                  data-testid="mobile-header-subtitle"
                >
                  {subtitle}
                </div>
              )}
            </div>

            {/* Right Actions Section */}
            <div className="flex items-center gap-1 min-w-[40px] shrink-0 justify-end z-10">
              {searchable && (
                <button
                  type="button"
                  ref={searchToggleRef}
                  onClick={() => setIsSearchActive(true)}
                  aria-label={labels.search}
                  className={buildClassName(
                    'relative p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors cursor-pointer',
                    TOUCH_TARGET_CLASS,
                  )}
                  data-testid="mobile-header-search-toggle"
                >
                  <SearchIcon />
                </button>
              )}

              {visibleActions.map((action: MobileHeaderAction) => {
                const badgeColor = {
                  danger: 'bg-danger text-white',
                  info: 'bg-info text-white',
                  success: 'bg-emerald-700 text-white',
                }[action.badgeVariant || 'danger']

                return (
                  <button
                    key={action.id}
                    type="button"
                    disabled={action.disabled}
                    onClick={action.onClick}
                    aria-label={action.label}
                    className={buildClassName(
                      'p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors relative cursor-pointer',
                      TOUCH_TARGET_CLASS,
                      action.disabled && 'opacity-40 cursor-not-allowed pointer-events-none',
                    )}
                    data-testid={`mobile-header-action-${action.id}`}
                  >
                    <span className="text-base">{action.icon}</span>
                    {action.badge !== undefined && action.badge !== null && (
                      <span
                        className={buildClassName(
                          // Placed from the left, so a wide badge ("99+") grows away from the icon.
                          'absolute top-1 left-[calc(100%-18px)] min-w-[14px] h-3.5 px-0.5 rounded-full whitespace-nowrap text-[9px] font-bold flex items-center justify-center shadow-xs',
                          badgeColor,
                        )}
                        data-testid={`mobile-header-badge-${action.id}`}
                      >
                        {action.badge}
                      </span>
                    )}
                  </button>
                )
              })}

              {overflowActions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsOverflowOpen(true)}
                  aria-label={overflowLabel}
                  aria-haspopup="dialog"
                  aria-expanded={isOverflowOpen}
                  className={buildClassName(
                    'relative p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors cursor-pointer',
                    TOUCH_TARGET_CLASS,
                  )}
                  data-testid="mobile-header-overflow"
                >
                  <MoreIcon />
                </button>
              )}

              {trailing}
            </div>
          </>
        )}
      </div>

      {overflowActions.length > 0 && (
        <ActionSheet
          isOpen={isOverflowOpen}
          onClose={() => setIsOverflowOpen(false)}
          actions={overflowActions.map((action) => ({
            id: action.id,
            label: action.label,
            icon: action.icon,
            disabled: action.disabled,
            onClick: action.onClick,
          }))}
        />
      )}

      {/* Optional Bottom Sub-Header Slot (e.g. Category tabs or filter bar) */}
      {bottomSlot && (
        <div
          className="px-3 py-2 border-t border-line-muted"
          data-testid="mobile-header-bottom-slot"
        >
          {bottomSlot}
        </div>
      )}
    </header>
  )
}

MobileHeader.displayName = 'MobileHeader'
