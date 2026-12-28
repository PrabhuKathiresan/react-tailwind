import { forwardRef, useState } from 'react'
import { buildClassName } from '../../utils/build-classname'
import { Drawer } from '../Drawer'
import { useKeyboardInset } from '../../hooks/use-keyboard-inset'
import type { StickyActionBarProps } from './StickyActionBar.types'
import { useLabels } from '../LabelsProvider'

const ChevronUpIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <polyline points="18 15 12 9 6 15" />
  </svg>
)

export const StickyActionBar = forwardRef<HTMLDivElement, StickyActionBarProps>((props, ref) => {
  const labels = useLabels()
  const {
    summaryContent,
    actionsContent,
    drawerContent,
    drawerTitle = labels.summaryDetails,
    position = 'fixed',
    containerMaxWidth = 'max-w-5xl',
    safeArea = true,
    bottomOffset,
    followKeyboard = false,
    className,
    style,
    ...restProps
  } = props

  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const keyboardInset = useKeyboardInset(followKeyboard && position === 'fixed')
  const bottom = keyboardInset ? `${keyboardInset}px` : bottomOffset

  const positionClass =
    position === 'fixed'
      ? 'fixed bottom-0 left-0 right-0 z-30'
      : position === 'sticky'
        ? 'sticky bottom-0 z-30'
        : 'relative z-10'

  return (
    <>
      <div
        ref={ref}
        className={buildClassName(
          positionClass,
          'border-t border-line bg-white/90 p-3.5 backdrop-blur-md shadow-lg dark:bg-gray-900/90 transition-all',
          safeArea && 'pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))]',
          className,
        )}
        style={bottom && position !== 'relative' ? { bottom, ...style } : style}
        data-testid="sticky-action-bar"
        {...restProps}
      >
        <div
          className={buildClassName(
            'mx-auto flex flex-wrap items-center justify-between gap-3',
            containerMaxWidth,
          )}
        >
          {/* Summary Content Slot */}
          {summaryContent && (
            // With less than 7rem left for the summary, the actions move to their own line.
            <div className="flex flex-[1_1_7rem] items-center gap-2">
              {drawerContent ? (
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(true)}
                  className="flex items-center gap-2 text-left transition-opacity hover:opacity-80 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-ring rounded-lg p-1 -m-1"
                  // Named by what it shows (e.g. the total), plus what tapping does;
                  // an aria-label here would hide the summary from screen readers.
                  aria-haspopup="dialog"
                  aria-expanded={isDrawerOpen}
                  data-testid="summary-trigger"
                >
                  <div>{summaryContent}</div>
                  <span className="sr-only">{`, show ${drawerTitle}`}</span>
                  <ChevronUpIcon className="size-4 text-primary-fg shrink-0" />
                </button>
              ) : (
                <div>{summaryContent}</div>
              )}
            </div>
          )}

          {/* Actions Stack Slot */}
          {actionsContent && (
            <div
              className="flex flex-wrap items-center justify-end gap-2 max-w-full ml-auto"
              data-testid="actions-stack"
            >
              {actionsContent}
            </div>
          )}
        </div>
      </div>

      {/* Optional Expandable Details Drawer */}
      {drawerContent && (
        <Drawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          align="bottom"
          size="full"
          title={drawerTitle}
          showBackButton
          contentClass="px-4 pb-6 max-h-[calc(100svh-6rem)] overflow-y-auto"
        >
          {drawerContent}
        </Drawer>
      )}
    </>
  )
})

StickyActionBar.displayName = 'StickyActionBar'
