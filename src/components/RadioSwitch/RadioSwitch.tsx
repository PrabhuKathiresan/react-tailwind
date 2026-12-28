import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { buildClassName } from '../../utils/build-classname'
import { TOUCH_TARGET_CLASS } from '../../utils/touch-target'
import type {
  RadioSwitchItem,
  RadioSwitchProps,
  RadioSwitchSize,
  RadioSwitchTheme,
} from './RadioSwitch.types'

const SIZE_CONTAINER_CLASS: Record<RadioSwitchSize, string> = {
  // Compact, to sit inside a field (e.g. an Input's endAdornment).
  xs: 'p-0.5 gap-0.5 rounded-md text-xs',
  // As tall as a md field (40px), to stand beside one.
  sm: 'p-1 gap-1 rounded-lg text-xs',
  md: 'p-2 gap-1.5 rounded-xl text-sm',
  lg: 'p-2 gap-2 rounded-2xl text-base',
}

const SIZE_ITEM_CLASS: Record<RadioSwitchSize, string> = {
  xs: 'px-2.5 py-1 text-xs rounded',
  sm: 'px-1.5 sm:px-4 py-[7px] text-xs rounded-md min-w-[64px]',
  md: 'px-1.5 sm:px-5 py-2.5 text-sm rounded-lg min-w-[76px]',
  lg: 'px-2 sm:px-7 py-3 text-base rounded-xl min-w-[92px]',
}

const SIZE_ITEM_DESC_CLASS: Record<RadioSwitchSize, string> = {
  xs: 'px-2.5 py-1 text-xs rounded',
  sm: 'px-1.5 sm:px-4 py-2.5 text-xs rounded-md min-w-[80px]',
  md: 'px-1.5 sm:px-5 py-3 text-sm rounded-lg min-w-[96px]',
  lg: 'px-2 sm:px-7 py-3.5 text-base rounded-xl min-w-[112px]',
}

const SIZE_RADIUS_CLASS: Record<RadioSwitchSize, string> = {
  xs: 'rounded',
  sm: 'rounded-md',
  md: 'rounded-lg',
  lg: 'rounded-lg',
}

const THEME_SWITCH_CLASS: Record<RadioSwitchTheme, string> = {
  primary: 'bg-primary text-white shadow-xs',
  secondary: 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-xs',
  dark: 'bg-gray-900 dark:bg-black text-white shadow-xs',
  // The info colours, as a selected Chip: clear on a white field without a solid fill.
  tinted: 'bg-info-subtle ring-1 ring-inset ring-info-ring-subtle',
}

/**
 * A small set of mutually exclusive options as one pill, with a highlight that
 * slides to the chosen one. A radio group for assistive tech: one Tab stop,
 * the arrow keys (and Home/End) choose and move focus together, and disabled
 * options are skipped.
 */
export const RadioSwitch = <T extends string = string>({
  label,
  'aria-labelledby': labelledBy,
  id,
  items,
  selected,
  name,
  size = 'md',
  theme = 'primary',
  disabled = false,
  bordered = true,
  onChange,
  wrapperClass,
  switchClass,
  contentClass,
  descriptionClass,
}: RadioSwitchProps<T>) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [style, setStyle] = useState({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false,
    animate: false,
  })
  // The highlight slides only when the choice changes; placing it the first
  // time, or after a resize, is instant rather than sweeping in from a corner.
  const placedFor = useRef<T | null>(null)
  // Set by an arrow key, so focus follows the choice once it re-renders.
  const focusChosen = useRef(false)

  const getLabel = (i: RadioSwitchItem<T>) => (typeof i === 'string' ? i : i.label)
  const getValue = (i: RadioSwitchItem<T>): T => (typeof i === 'string' ? i : i.value)
  const getDescription = (i: RadioSwitchItem<T>) =>
    typeof i === 'string' ? '' : (i.description ?? '')
  const labelContent = (i: RadioSwitchItem<T>) =>
    typeof i === 'string' || !i.icon ? (
      getLabel(i)
    ) : (
      <span className="inline-flex max-w-full items-center justify-center gap-1.5">
        <span aria-hidden="true" className="inline-flex shrink-0">
          {i.icon}
        </span>
        <span className="min-w-0 break-words">{i.label}</span>
      </span>
    )
  const isItemDisabled = (i: RadioSwitchItem<T>) =>
    disabled || (typeof i === 'string' ? false : Boolean(i.disabled))

  const hasDescription = items.some((i) => typeof i !== 'string' && Boolean(i.description))
  const enabledItems = items.filter((it) => !isItemDisabled(it))
  // The one Tab stop: the chosen option, or the first that can be chosen.
  const chosenEnabled = enabledItems.some((it) => getValue(it) === selected)
  const tabStop = chosenEnabled
    ? selected
    : enabledItems[0] !== undefined
      ? getValue(enabledItems[0])
      : undefined

  // Position calculation for GPU sliding highlight
  useLayoutEffect(() => {
    if (!containerRef.current) return

    const updatePosition = () => {
      if (!containerRef.current) return
      const activeEl = containerRef.current.querySelector(
        '[data-selected="true"]',
      ) as HTMLElement | null
      if (!activeEl) {
        placedFor.current = null
        setStyle((current) => (current.ready ? { ...current, ready: false } : current))
        return
      }
      const parentRect = containerRef.current.getBoundingClientRect()
      const rect = activeEl.getBoundingClientRect()
      const animate = placedFor.current !== null && placedFor.current !== selected
      placedFor.current = selected
      const left = activeEl.offsetLeft || rect.left - parentRect.left
      const top = activeEl.offsetTop || rect.top - parentRect.top
      const width = activeEl.offsetWidth || rect.width
      const height = activeEl.offsetHeight || rect.height
      setStyle((current) =>
        // Already there: keep a slide that's under way. The observer also reports once each time
        // it starts, right after the choice changes.
        current.ready &&
        current.left === left &&
        current.top === top &&
        current.width === width &&
        current.height === height
          ? current
          : { left, top, width, height, ready: true, animate },
      )
    }

    updatePosition()
    const resizeObserver = new ResizeObserver(() => {
      // A resize re-places the highlight under the same choice, without a slide.
      placedFor.current = selected
      updatePosition()
    })
    resizeObserver.observe(containerRef.current)
    return () => resizeObserver.disconnect()
  }, [selected, items, size])

  useEffect(() => {
    if (!focusChosen.current) return
    focusChosen.current = false
    containerRef.current?.querySelector<HTMLButtonElement>('[data-selected="true"]')?.focus()
  }, [selected])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (enabledItems.length === 0) return
    const currentIndex = enabledItems.findIndex((it) => getValue(it) === selected)
    let next: RadioSwitchItem<T> | undefined

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      next = enabledItems[(currentIndex + 1) % enabledItems.length]
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      next =
        enabledItems[(Math.max(currentIndex, 0) - 1 + enabledItems.length) % enabledItems.length]
    } else if (e.key === 'Home') {
      next = enabledItems[0]
    } else if (e.key === 'End') {
      next = enabledItems[enabledItems.length - 1]
    }
    if (next === undefined) return

    e.preventDefault()
    const value = getValue(next)
    if (value === selected) return
    focusChosen.current = true
    onChange(value)
  }

  return (
    <div
      ref={containerRef}
      id={id}
      role="radiogroup"
      aria-label={labelledBy ? undefined : label}
      aria-labelledby={labelledBy}
      aria-disabled={disabled || undefined}
      onKeyDown={handleKeyDown}
      className={buildClassName(
        // isolate: its options' z-10 (above the sliding highlight) stays inside the switch, so it
        // never paints over a sticky header or a menu it sits under.
        'relative isolate inline-grid grid-flow-col auto-cols-fr items-stretch bg-gray-100 dark:bg-gray-800/80',
        bordered && 'border border-line',
        SIZE_CONTAINER_CLASS[size],
        disabled && 'opacity-60',
        wrapperClass,
      )}
    >
      {name && <input type="hidden" name={name} value={selected} />}

      {/* GPU Sliding highlight background */}
      <div
        aria-hidden="true"
        className={buildClassName(
          'absolute left-0 top-0 pointer-events-none',
          // One curve and length for the highlight and the labels' colour, so
          // a label turns light as the highlight arrives under it, not before.
          style.animate &&
            'transition-transform duration-200 ease-[cubic-bezier(.32,.72,0,1)] motion-reduce:transition-none',
          THEME_SWITCH_CLASS[theme],
          SIZE_RADIUS_CLASS[size],
          style.ready ? 'opacity-100' : 'opacity-0',
          switchClass,
        )}
        style={{
          transform: `translate3d(${style.left}px, ${style.top}px, 0)`,
          width: style.width,
          height: style.height,
        }}
      />

      {/* Item Buttons */}
      {items.map((item) => {
        const itemVal = getValue(item)
        const isSelected = selected === itemVal
        const disabledState = isItemDisabled(item)

        return (
          <button
            key={itemVal}
            type="button"
            role="radio"
            aria-checked={isSelected}
            tabIndex={itemVal === tabStop ? 0 : -1}
            disabled={disabledState}
            data-radio-item
            data-value={itemVal}
            data-selected={isSelected ? 'true' : undefined}
            onClick={() => {
              if (!disabledState && !isSelected) onChange(itemVal)
            }}
            className={buildClassName(
              'relative z-10 appearance-none m-0 select-none group flex flex-col items-center justify-center w-full text-center font-semibold',
              TOUCH_TARGET_CLASS,
              'transition-[color,background-color,transform] duration-200 ease-[cubic-bezier(.32,.72,0,1)] motion-reduce:transition-none',
              // The label changes colour as the highlight passes under it: sooner or later, it's
              // briefly unreadable.
              isSelected &&
                '[transition-delay:30ms,0ms,0ms] [transition-duration:70ms,200ms,200ms]',
              // A light press, so a tap registers before the highlight lands.
              !disabledState && 'active:scale-[0.97]',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-ring',
              SIZE_RADIUS_CLASS[size],
              hasDescription ? SIZE_ITEM_DESC_CLASS[size] : SIZE_ITEM_CLASS[size],
              disabledState ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
              // Until the highlight has measured itself (first paint, or no
              // layout), the chosen option carries its colour, so its text
              // never sits unreadable on the track.
              isSelected && !style.ready && THEME_SWITCH_CLASS[theme],
              isSelected
                ? theme === 'secondary'
                  ? 'text-gray-900 dark:text-white'
                  : theme === 'tinted'
                    ? 'text-info-fg'
                    : 'text-white'
                : buildClassName(
                    'text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white',
                    !disabledState && 'hover:bg-black/[0.04] dark:hover:bg-white/[0.06]',
                  ),
            )}
          >
            {getDescription(item) ? (
              <div
                className={buildClassName(
                  'flex flex-col items-center justify-center gap-1 max-w-full',
                  contentClass,
                )}
              >
                <span className="font-semibold leading-tight text-center max-w-full break-words">
                  {labelContent(item)}
                </span>
                <span
                  className={buildClassName(
                    'text-[12px] leading-tight opacity-80 font-normal text-center max-w-full break-words',
                    descriptionClass,
                  )}
                >
                  {getDescription(item)}
                </span>
              </div>
            ) : (
              <span
                className={buildClassName(
                  'max-w-full break-words leading-tight text-center',
                  contentClass,
                )}
              >
                {labelContent(item)}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

RadioSwitch.displayName = 'RadioSwitch'
