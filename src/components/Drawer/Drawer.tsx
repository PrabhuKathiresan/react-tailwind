import React from 'react'
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle, Transition } from '@headlessui/react'
import { buildClassName } from '../../utils/build-classname'
import { REDUCED_MOTION_FADE } from '../../utils/reduced-motion'
import { Button } from '../Button'
import ChevronLeftIcon from '../Icons/ChevronLeft.svg'
import XIcon from '../Icons/X.svg'
import { useBreakpoint, useResponsiveValue } from '../../hooks/use-breakpoint'
import { useCloseOnBack } from '../../hooks/use-close-on-back'
import { useHeldWhileClosing } from '../../hooks/use-held-while-closing'
import type { AlignmentMap, DrawerProps, SizeMap } from './Drawer.types'
import { useLabels } from '../LabelsProvider'

const alignmentMap: AlignmentMap = {
  center: 'items-center justify-center h-full',
  start: 'justify-start h-full',
  end: 'justify-end h-full',
  top: 'items-start justify-center w-full',
  bottom: 'items-end justify-center h-full',
}

const SAFE_TOP = 'border-t-[length:env(safe-area-inset-top,0px)] border-t-transparent'
const SAFE_BOTTOM = 'border-b-[length:env(safe-area-inset-bottom,0px)] border-b-transparent'

const panelAlignmentMap: AlignmentMap = {
  // Never taller than the screen, less a margin: past it, a centred panel overflows both
  // edges, its title and actions off screen and out of reach, instead of scrolling within.
  center: 'data-[closed]:scale-95 rounded-2xl max-h-[min(calc(100dvh-2rem),100%)]',
  // Panels that reach the top or bottom of the screen keep clear of the status bar
  // and the home indicator (0 in most browsers; real in an edge-to-edge app WebView
  // or a standalone web app). A transparent border rather than padding: the border
  // is outside the scrolling area, so a sticky title stops below the status bar
  // and content never scrolls under it. The panel's background fills it.
  start: `data-[closed]:-translate-x-1/2 rounded-r-2xl ${SAFE_TOP} ${SAFE_BOTTOM}`,
  end: `data-[closed]:translate-x-1/2 rounded-l-2xl ${SAFE_TOP} ${SAFE_BOTTOM}`,
  top: `data-[closed]:-translate-y-1/2 rounded-b-2xl ${SAFE_TOP}`,
  // Bottom sheets clear the home indicator on notched phones (0 elsewhere). Never
  // taller than the container: with the keyboard up it's shorter than 88dvh, and a
  // bottom-anchored panel past its top is off screen and can't be scrolled to.
  bottom:
    'data-[closed]:translate-y-full rounded-t-2xl md:rounded-t-3xl max-h-[min(88dvh,100%)] pb-[env(safe-area-inset-bottom,0px)]',
}

const panelSizeMap: SizeMap = {
  xs: 'max-w-xs',
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  full: 'w-full',
}

// How much shorter than the window the visual viewport must be before it's
// taken to be the on-screen keyboard rather than the URL bar (≈ 56px).
const KEYBOARD_THRESHOLD = 150
export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose = () => {},
  closeOnOutsideClick = true,
  align: alignProp = 'end',
  size: sizeProp = 'md',
  backdrop = true,
  title: titleProp,
  description: descriptionProp,
  children: childrenProp,
  footer: footerProp,
  footerSticky = false,
  panelClass = '',
  contentClass = '',
  titleClass = '',
  descriptionClass = '',
  titleSticky = false,
  showBackButton = false,
  showCloseButton = true,
  dragHandle,
  phoneLayout = 'default',
  headerAction: headerActionProp,
}) => {
  const labels = useLabels()
  // Shown as they were while open until it has faded out, not as the caller has since reset them.
  const { title, description, children, footer, headerAction } = useHeldWhileClosing(isOpen, {
    title: titleProp,
    description: descriptionProp,
    children: childrenProp,
    footer: footerProp,
    headerAction: headerActionProp,
  })
  const align = useResponsiveValue(alignProp)
  const size = useResponsiveValue(sizeProp)
  const breakpoint = useBreakpoint()
  const fullscreen = phoneLayout === 'fullscreen' && breakpoint === 'compact'
  const showTitleSection = Boolean(title || description || showBackButton || showCloseButton)
  const shouldShowDragHandle = !fullscreen && (dragHandle ?? align === 'bottom')
  useCloseOnBack(fullscreen && isOpen, onClose)
  // The visible area while the on-screen keyboard is open; null otherwise.
  const [keyboardViewport, setKeyboardViewport] = React.useState<{
    top: number
    height: number
  } | null>(null)

  React.useEffect(() => {
    if (!isOpen) {
      setKeyboardViewport(null)
      return
    }

    // Follow the visual viewport only while the on-screen keyboard takes space
    // (it's then much shorter than the window), so the drawer and its footer
    // stay above the keyboard. Otherwise it's pinned to the edges: tracking every resize and
    // scroll in state re-rendered the drawer on each frame as the browser's
    // URL bar moved, and its sticky header and footer jumped while scrolling.
    let frame = 0
    const measure = () => {
      frame = 0
      const vv = window.visualViewport
      if (!vv) return
      const keyboardOpen = window.innerHeight - vv.height > KEYBOARD_THRESHOLD
      const top = Math.round(vv.offsetTop)
      const height = Math.round(vv.height)
      // The browser scrolls the visible area to the focused field, so the
      // drawer follows its offset as well as its height. An unchanged value
      // doesn't re-render.
      setKeyboardViewport((current) =>
        !keyboardOpen
          ? null
          : current && current.top === top && current.height === height
            ? current
            : { top, height },
      )
    }
    const updateHeight = () => {
      if (!frame) frame = window.requestAnimationFrame(measure)
    }

    measure()
    const vv = typeof window !== 'undefined' ? window.visualViewport : null
    vv?.addEventListener('resize', updateHeight)
    vv?.addEventListener('scroll', updateHeight)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      vv?.removeEventListener('resize', updateHeight)
      vv?.removeEventListener('scroll', updateHeight)
    }
  }, [isOpen])

  const handleDialogClose = () => {
    if (closeOnOutsideClick) {
      onClose?.()
    }
  }

  return (
    // Our own Transition rather than Dialog's `transition`, for `appear`: Dialog's skips its
    // enter when it mounts already open, so a drawer rendered only while open (or remounted
    // per opening) would appear without sliding in. Dialog takes its open state from it.
    <Transition show={isOpen} appear>
      <Dialog as="div" className="relative z-50 focus:outline-none" onClose={handleDialogClose}>
        {backdrop && (
          <DialogBackdrop
            transition
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-200 ease-out data-[closed]:opacity-0"
          />
        )}

        {/* Pinned to all four edges rather than given a height: mobile browsers
          move fixed edges with the URL bar on every frame, while 100dvh only
          updates once its animation ends (the drawer briefly came up short).
          With the keyboard open it takes the visible area's offset and height. */}
        <div
          className="fixed inset-0"
          style={
            keyboardViewport
              ? {
                  top: `${keyboardViewport.top}px`,
                  height: `${keyboardViewport.height}px`,
                  bottom: 'auto',
                }
              : undefined
          }
          data-testid="drawer-viewport"
        >
          <div className={buildClassName('flex', fullscreen ? 'h-full' : alignmentMap[align])}>
            <DialogPanel
              transition
              className={buildClassName(
                'w-full max-w-full bg-surface-raised shadow-xl flex flex-col min-w-0',
                'overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch] duration-200 ease-out data-[closed]:opacity-0',
                REDUCED_MOTION_FADE,
                ...(fullscreen
                  ? [
                      'h-full data-[closed]:translate-y-4',
                      // Focusing a field scrolls it into view; without this the browser lines it up
                      // with the panel's top, under the sticky bar. Clears the bar (3.5rem, its
                      // border and the status bar) and leaves room for the field's label.
                      'scroll-pt-[calc(3.5rem+1px+env(safe-area-inset-top,0px)+2.25rem)]',
                    ]
                  : [panelAlignmentMap[align], panelSizeMap[size], panelClass]),
              )}
              data-layout={fullscreen ? 'fullscreen' : undefined}
            >
              {/* Top drag handle indicator for mobile bottom sheet */}
              {shouldShowDragHandle && (
                <div
                  className="w-12 h-1.5 rounded-full bg-gray-300 dark:bg-gray-600 mx-auto my-2.5 shrink-0 cursor-grab"
                  data-testid="drawer-drag-handle"
                />
              )}

              {/* Phone full-screen bar: the only fixed part, so the fields keep the room. */}
              {fullscreen && (
                <div className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-1 border-b border-line bg-white pl-1 pr-3 pt-[env(safe-area-inset-top,0px)] box-content dark:bg-gray-800">
                  <Button
                    iconOnly
                    aria-label={labels.close}
                    variant="plain"
                    theme="secondary"
                    onClick={onClose}
                    className="shrink-0"
                  >
                    <XIcon className="size-5" />
                  </Button>
                  {title && (
                    <DialogTitle
                      as="h3"
                      className="min-w-0 flex-1 truncate text-base font-semibold text-gray-900 dark:text-white"
                    >
                      {title}
                    </DialogTitle>
                  )}
                  {headerAction && <div className="ml-auto shrink-0">{headerAction}</div>}
                </div>
              )}

              {/* Header Section */}
              {!fullscreen && showTitleSection && (
                <div
                  className={buildClassName(
                    'space-y-1 py-3 px-4 md:px-6 flex flex-col border-b border-line shrink-0',
                    titleSticky && 'sticky top-0 bg-surface-raised z-10',
                  )}
                >
                  <div className="flex items-center justify-between gap-3 min-w-0">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      {showBackButton && (
                        <Button
                          iconOnly
                          aria-label={labels.back}
                          variant="plain"
                          theme="secondary"
                          size="xs"
                          onClick={onClose}
                        >
                          <ChevronLeftIcon className="size-4" />
                        </Button>
                      )}
                      {title && (
                        <DialogTitle
                          as="h3"
                          className={buildClassName(
                            'text-lg font-semibold text-gray-900 dark:text-white truncate tracking-tight min-w-0',
                            titleClass,
                          )}
                        >
                          {title}
                        </DialogTitle>
                      )}
                    </div>

                    {showCloseButton && (
                      <Button
                        iconOnly
                        aria-label={labels.closeDrawer}
                        variant="plain"
                        theme="secondary"
                        size="xs"
                        onClick={onClose}
                        className="rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 shrink-0"
                      >
                        <XIcon className="size-4" />
                      </Button>
                    )}
                  </div>

                  {description && (
                    <p
                      className={buildClassName(
                        'text-sm text-gray-500 dark:text-gray-400 font-normal truncate',
                        descriptionClass,
                      )}
                    >
                      {description}
                    </p>
                  )}
                </div>
              )}

              {/* Content Body */}
              <div
                className={buildClassName(
                  'flex-1 p-4 md:p-6 space-y-4 min-w-0',
                  contentClass,
                  fullscreen && 'pb-[calc(1rem+env(safe-area-inset-bottom,0px))]',
                )}
              >
                {fullscreen && description && (
                  <p
                    className={buildClassName(
                      'text-sm text-gray-500 dark:text-gray-400',
                      descriptionClass,
                    )}
                  >
                    {description}
                  </p>
                )}
                {children}
              </div>

              {/* Footer Section (the phone full-screen bar carries the action instead) */}
              {!fullscreen && footer && (
                <div
                  className={buildClassName(
                    'p-4 border-t border-line-muted bg-surface-raised shrink-0 min-w-0',
                    footerSticky && 'sticky bottom-0 z-10',
                  )}
                >
                  {footer}
                </div>
              )}
            </DialogPanel>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}

Drawer.displayName = 'Drawer'
