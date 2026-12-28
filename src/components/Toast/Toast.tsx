import React, { useEffect, useState } from 'react'
import { Transition } from '@headlessui/react'
import XIcon from '../Icons/X.svg'
import CheckCircle from '../Icons/CircleCheck.svg'
import AlertCircle from '../Icons/CircleAlert.svg'
import Info from '../Icons/Info.svg'
import AlertTriangle from '../Icons/TriangleAlert.svg'

import { Button } from '../Button'
import { TextContent } from '../TextContent'
import { buildClassName } from '../../utils/build-classname'
import { REDUCED_MOTION_FADE } from '../../utils/reduced-motion'

import type { ToastProps, ToastType, ToastVariant } from './Toast.types'
import { useLabels } from '../LabelsProvider'

/**
 * Icons for each toast type
 */
const iconMap: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle className="size-5 text-success" />,
  error: <AlertCircle className="size-5 text-danger" />,
  info: <Info className="size-5 text-info" />,
  warning: <AlertTriangle className="size-5 text-warning" />,
}

const filledIconMap: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle className="size-5 text-current" />,
  error: <AlertCircle className="size-5 text-current" />,
  info: <Info className="size-5 text-current" />,
  warning: <AlertTriangle className="size-5 text-current" />,
}

const textColorMap: Record<ToastType, string> = {
  success: 'text-success-fg',
  error: 'text-danger-fg',
  info: 'text-info-fg',
  warning: 'text-warning-fg',
}

const progressBarColorMap: Record<ToastType, string> = {
  success: 'bg-success',
  error: 'bg-danger',
  info: 'bg-info',
  warning: 'bg-warning',
}

const variantStyleMap: Record<ToastVariant, Record<ToastType, string>> = {
  accent: {
    success:
      'bg-surface border-l-4 border-success text-gray-900 dark:text-gray-100 shadow-lg border-y border-r border-line',
    error:
      'bg-surface border-l-4 border-danger text-gray-900 dark:text-gray-100 shadow-lg border-y border-r border-line',
    info: 'bg-surface border-l-4 border-info text-gray-900 dark:text-gray-100 shadow-lg border-y border-r border-line',
    warning:
      'bg-surface border-l-4 border-warning text-gray-900 dark:text-gray-100 shadow-lg border-y border-r border-line',
  },
  filled: {
    // Dark text on green and amber: white is under 4.5:1 on both, in either mode.
    success: 'bg-success text-gray-900 shadow-lg',
    error: 'bg-danger text-white shadow-lg',
    info: 'bg-info text-white shadow-lg',
    warning: 'bg-warning text-gray-900 shadow-lg',
  },
  outlined: {
    success: 'bg-surface border-2 border-success text-gray-900 dark:text-gray-100 shadow-md',
    error: 'bg-surface border-2 border-danger text-gray-900 dark:text-gray-100 shadow-md',
    info: 'bg-surface border-2 border-info text-gray-900 dark:text-gray-100 shadow-md',
    warning: 'bg-surface border-2 border-warning text-gray-900 dark:text-gray-100 shadow-md',
  },
  glass: {
    success:
      'backdrop-blur-md bg-white/85 dark:bg-gray-900/85 border border-emerald-500/30 text-gray-900 dark:text-gray-100 shadow-xl',
    error:
      'backdrop-blur-md bg-white/85 dark:bg-gray-900/85 border border-rose-500/30 text-gray-900 dark:text-gray-100 shadow-xl',
    info: 'backdrop-blur-md bg-white/85 dark:bg-gray-900/85 border border-info/30 text-gray-900 dark:text-gray-100 shadow-xl',
    warning:
      'backdrop-blur-md bg-white/85 dark:bg-gray-900/85 border border-amber-500/30 text-gray-900 dark:text-gray-100 shadow-xl',
  },
}

export const Toast: React.FC<ToastProps & { isTop?: boolean }> = ({
  id,
  title,
  message,
  type,
  variant = 'accent',
  action,
  icon,
  showProgressBar = true,
  duration = 4000,
  isPaused = false,
  onClose,
  className,
  isTop = true,
}) => {
  const labels = useLabels()
  const [progress, setProgress] = useState(100)

  useEffect(() => {
    if (!showProgressBar || !duration || isPaused) return

    const intervalTime = 50
    const step = (intervalTime / duration) * 100

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev <= 0) {
          clearInterval(timer)
          return 0
        }
        return prev - step
      })
    }, intervalTime)

    return () => clearInterval(timer)
  }, [showProgressBar, duration, isPaused])

  const enterFrom = isTop ? 'opacity-0 -translate-y-3 scale-95' : 'opacity-0 translate-y-3 scale-95'
  const leaveTo = isTop ? 'opacity-0 -translate-y-2 scale-95' : 'opacity-0 translate-y-2 scale-95'

  const renderedIcon = icon ?? (variant === 'filled' ? filledIconMap[type] : iconMap[type])

  return (
    <Transition
      appear
      show
      enter="transform transition duration-300 ease-out"
      enterFrom={enterFrom}
      enterTo="opacity-100 translate-y-0 scale-100"
      leave="transition duration-200 ease-in"
      leaveFrom="opacity-100 translate-y-0 scale-100"
      leaveTo={leaveTo}
    >
      <div
        role="status"
        id={id.toString()}
        className={buildClassName(
          // Never wider than the viewport minus a 16px gutter each side; the container sets a phone's width.
          'relative overflow-hidden flex items-start gap-3 rounded-xl px-4 py-3.5 min-w-[min(280px,calc(100vw-2rem))] max-w-[min(28rem,calc(100vw-2rem))] max-sm:max-w-none transition-all',
          REDUCED_MOTION_FADE,
          variantStyleMap[variant][type],
          className,
        )}
      >
        {/* Icon */}
        <div className="shrink-0 mt-0.5">
          {variant === 'filled' ? (
            renderedIcon
          ) : (
            <TextContent className={buildClassName(textColorMap[type])}>{renderedIcon}</TextContent>
          )}
        </div>

        {/* Content Body */}
        {/* A long message scrolls on phones, so a toast never covers the whole screen. */}
        <div className="flex-1 min-w-0 wrap-break-word flex flex-col gap-0.5 max-sm:max-h-[40dvh] max-sm:overflow-y-auto">
          {title && (
            <div
              className={buildClassName(
                'font-semibold text-sm leading-snug',
                variant === 'filled' ? 'text-current' : 'text-gray-900 dark:text-gray-100',
              )}
            >
              {title}
            </div>
          )}
          <div
            className={buildClassName(
              'text-sm font-medium leading-relaxed',
              variant === 'filled' ? 'text-current' : 'text-gray-700 dark:text-gray-300',
            )}
          >
            {message}
          </div>

          {/* Action Button */}
          {action && (
            <div className="mt-1.5">
              <button
                type="button"
                onClick={action.onClick}
                className={buildClassName(
                  'text-xs font-semibold underline underline-offset-2 transition-opacity rounded-sm',
                  'focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-current',
                  variant === 'filled'
                    ? 'text-current hover:opacity-85'
                    : 'text-primary hover:opacity-80 dark:text-primary-fg',
                )}
              >
                {action.label}
              </button>
            </div>
          )}
        </div>

        {/* Close button */}
        <Button
          onClick={onClose}
          aria-label={labels.closeToast}
          className={buildClassName(
            'shrink-0 mt-0.5 opacity-60 hover:opacity-100 focus-visible:opacity-100 transition',
            variant === 'filled' && 'text-current hover:text-current focus-visible:outline-current',
          )}
          iconOnly
          size="xs"
          variant="plain"
          theme={variant === 'filled' ? 'primary' : 'secondary'}
        >
          <XIcon className="size-4" />
        </Button>

        {/* Progress Bar Countdown */}
        {showProgressBar && duration > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/10 dark:bg-white/10 overflow-hidden">
            <div
              className={buildClassName(
                'h-full transition-all duration-75 ease-linear',
                variant === 'filled' ? 'bg-current/70' : progressBarColorMap[type],
              )}
              style={{ width: `${Math.max(0, progress)}%` }}
            />
          </div>
        )}
      </div>
    </Transition>
  )
}

Toast.displayName = 'Toast'
