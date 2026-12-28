import React, { useId, useState, useRef } from 'react'
import type { SwipeableTabsProps, SwipeableTabItem } from './SwipeableTabs.types'
import { buildClassName } from '../../utils/build-classname'

export function SwipeableTabs({
  items,
  activeId: externalActiveId,
  defaultActiveId,
  onChange,
  swipeable = true,
  threshold = 50,
  headerVariant = 'default',
  stretch = false,
  containerClass = '',
  headerClass = '',
  contentClass = '',
}: SwipeableTabsProps) {
  const [internalActiveId, setInternalActiveId] = useState<string>(
    defaultActiveId || items[0]?.id || '',
  )

  const activeId = externalActiveId !== undefined ? externalActiveId : internalActiveId
  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeId),
  )

  const baseId = useId()
  const tabId = (id: string) => `${baseId}-tab-${id}`
  const panelId = (id: string) => `${baseId}-panel-${id}`
  // A panel mounts the first time it's opened and then stays, so its state survives a switch.
  const openId = items[activeIndex]?.id ?? ''
  const [opened, setOpened] = useState(() => new Set([openId]))
  // Adjusted while rendering (React's pattern for state that follows a prop), so the panel shows at once.
  if (!opened.has(openId)) setOpened(new Set(opened).add(openId))

  const touchStartX = useRef<number>(0)
  const touchStartY = useRef<number>(0)
  const touchDeltaX = useRef<number>(0)
  const isSwipingHorizontal = useRef<boolean | null>(null)

  const handleTabChange = (item: SwipeableTabItem) => {
    if (item.disabled) return
    setInternalActiveId(item.id)
    onChange?.(item.id)
  }

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!swipeable) return
    touchStartX.current = e.touches[0].clientX
    touchStartY.current = e.touches[0].clientY
    touchDeltaX.current = 0
    isSwipingHorizontal.current = null
  }

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!swipeable) return
    const currentX = e.touches[0].clientX
    const currentY = e.touches[0].clientY
    const deltaX = currentX - touchStartX.current
    const deltaY = currentY - touchStartY.current

    if (isSwipingHorizontal.current === null) {
      if (Math.abs(deltaX) > 8 || Math.abs(deltaY) > 8) {
        isSwipingHorizontal.current = Math.abs(deltaX) > Math.abs(deltaY)
      }
    }

    if (isSwipingHorizontal.current) {
      touchDeltaX.current = deltaX
    }
  }

  const handleTouchEnd = () => {
    if (!swipeable || !isSwipingHorizontal.current) return

    const deltaX = touchDeltaX.current
    if (Math.abs(deltaX) >= threshold) {
      if (deltaX < 0 && activeIndex < items.length - 1) {
        // Swiped Left -> Go to Next Tab
        const nextItem = items[activeIndex + 1]
        if (nextItem && !nextItem.disabled) {
          handleTabChange(nextItem)
        }
      } else if (deltaX > 0 && activeIndex > 0) {
        // Swiped Right -> Go to Previous Tab
        const prevItem = items[activeIndex - 1]
        if (prevItem && !prevItem.disabled) {
          handleTabChange(prevItem)
        }
      }
    }

    touchDeltaX.current = 0
    isSwipingHorizontal.current = null
  }

  return (
    <div
      className={buildClassName('w-full flex flex-col', containerClass)}
      data-testid="swipeable-tabs"
    >
      {/* Header Tabs Navigation Bar */}
      <div
        className={buildClassName(
          'w-full flex items-center border-b border-line overflow-x-auto no-scrollbar select-none',
          // Stretched tabs share the width with no gaps, so five short labels fit a 320px screen.
          stretch && headerVariant === 'default' ? 'gap-0' : 'gap-1',
          headerVariant === 'segmented' &&
            'p-1 bg-gray-100 dark:bg-gray-800/80 rounded-2xl border-none gap-0',
          headerClass,
        )}
        role="tablist"
        data-testid="swipeable-tabs-header"
      >
        {items.map((item, index) => {
          const isActive = index === activeIndex
          const tabProps = {
            id: tabId(item.id),
            role: 'tab',
            'aria-selected': isActive,
            'aria-controls': panelId(item.id),
            tabIndex: isActive ? 0 : -1,
          } as const

          if (headerVariant === 'segmented') {
            return (
              <button
                key={item.id}
                {...tabProps}
                type="button"
                disabled={item.disabled}
                onClick={() => handleTabChange(item)}
                className={buildClassName(
                  'flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer',
                  item.disabled && 'opacity-40 cursor-not-allowed pointer-events-none',
                  isActive
                    ? 'bg-surface text-gray-900 dark:text-white shadow-xs'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white',
                )}
                data-testid={`swipeable-tab-btn-${item.id}`}
              >
                {item.icon && <span className="text-sm">{item.icon}</span>}
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-primary-subtle text-primary-fg font-bold">
                    {item.badge}
                  </span>
                )}
              </button>
            )
          }

          if (headerVariant === 'pills') {
            return (
              <button
                key={item.id}
                {...tabProps}
                type="button"
                disabled={item.disabled}
                onClick={() => handleTabChange(item)}
                className={buildClassName(
                  'flex items-center justify-center gap-1.5 py-1.5 px-3.5 rounded-full text-xs font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap',
                  stretch && 'flex-1',
                  item.disabled && 'opacity-40 cursor-not-allowed pointer-events-none',
                  isActive
                    ? 'bg-primary text-white shadow-xs'
                    : 'bg-surface-sunken text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700',
                )}
                data-testid={`swipeable-tab-btn-${item.id}`}
              >
                {item.icon && <span className="text-sm">{item.icon}</span>}
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-white/20 text-current font-bold">
                    {item.badge}
                  </span>
                )}
              </button>
            )
          }

          // Default Underline Tab Header
          return (
            <button
              key={item.id}
              {...tabProps}
              type="button"
              disabled={item.disabled}
              onClick={() => handleTabChange(item)}
              className={buildClassName(
                // Sized as Tabs' labels, so the two read alike side by side.
                'flex items-center justify-center gap-1.5 py-2.5 text-sm font-medium transition-all duration-150 cursor-pointer relative whitespace-nowrap border-b-2 -mb-px',
                stretch ? 'flex-1 px-2' : 'px-4',
                item.disabled && 'opacity-40 cursor-not-allowed pointer-events-none',
                isActive
                  ? 'border-primary text-primary-fg'
                  : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white',
              )}
              data-testid={`swipeable-tab-btn-${item.id}`}
            >
              {item.icon && <span className="text-sm">{item.icon}</span>}
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-primary-subtle text-primary-fg font-bold">
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Swipeable Viewport Content Area */}
      <div
        className={buildClassName('w-full overflow-hidden relative touch-pan-y', contentClass)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        data-testid="swipeable-tabs-viewport"
      >
        <div
          // Each panel at its own height, so the strip is as tall as the open one.
          // Reduce motion: a tapped tab's panel appears in place rather than sliding across.
          // A swipe still follows the finger: that movement is the person's own.
          className="flex w-full items-start transition-transform duration-300 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
          data-testid="swipeable-tabs-track"
        >
          {items.map((item, index) => {
            const isActive = index === activeIndex
            return (
              <div
                key={item.id}
                id={panelId(item.id)}
                role="tabpanel"
                aria-labelledby={tabId(item.id)}
                // Off screen: no height, and inert keeps Tab and screen readers out. Set on the
                // element, since React 18 and 19 treat the inert prop differently.
                ref={(element) => {
                  element?.toggleAttribute('inert', !isActive)
                }}
                className={buildClassName(
                  'w-full shrink-0 min-w-full',
                  !isActive && 'h-0 overflow-hidden',
                )}
                data-testid={`swipeable-tab-panel-${item.id}`}
              >
                {opened.has(item.id) && item.content}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

SwipeableTabs.displayName = 'SwipeableTabs'
